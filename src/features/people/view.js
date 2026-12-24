/* Personen: Verzeichnis, Profil, Rollen, Zugänge und sensible Daten. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import {
  can, canSeePerson, canSeePersonSensitive, isAdmin, isLead, activeMembership,
  areaRole, ROLE_LABELS, ACCESS_LABELS, areaRole as roleIn,
} from "../../core/permissions.js";
import { todayISO, monthKey, formatDuration, formatDate, formatEuro } from "../../core/format.js";
import {
  avatar, avatarStack, personName, areaChip, areaName, roleBadge, accessChip, emptyState,
  notice, field, selectField, textareaField, checkboxField, personOptions, roleOptions,
  statCard, tabs, sectionHead, personContact, sensitiveDataNotice,
} from "../../ui/components.js";
import { forbiddenPage, notFoundPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function areasOf(personId) {
  return store.db.memberships
    .filter((membership) => membership.personId === personId && membership.status === "active")
    .map((membership) => ({ ...membership, area: store.db.areas.find((area) => area.id === membership.areaId) }))
    .filter((entry) => entry.area);
}

function timeSummary(personId) {
  const month = monthKey(todayISO());
  const entries = store.db.timeEntries.filter((entry) => entry.personId === personId && entry.date.startsWith(month));
  const minutes = entries.reduce((total, entry) => {
    const start = Number(entry.start.slice(0, 2)) * 60 + Number(entry.start.slice(3));
    const end = Number(entry.end.slice(0, 2)) * 60 + Number(entry.end.slice(3));
    return total + Math.max(0, end - start - (entry.breakMinutes || 0));
  }, 0);
  return { entries, minutes };
}

function personCard(person) {
  const areas = areasOf(person.id);
  return `<a class="person-card" href="#/people/${attr(person.id)}">
    ${avatar(person, "avatar-lg")}
    <div class="main">
      <div class="row" style="gap:6px"><h3>${esc(person.name)}</h3>${person.isAdmin ? `<span class="chip brand">Admin</span>` : accessChip(person.access)}</div>
      <div class="sub">${esc(person.role || "")}</div>
      <div class="person-areas">${areas.slice(0, 4).map((membership) => `<span class="chip outline">${esc(membership.area.name)} · ${esc(ROLE_LABELS[membership.role])}</span>`).join("")}${!areas.length && person.access === "team" ? `<span class="chip warn">noch kein Bereich</span>` : ""}</div>
      ${(person.skills || []).length ? `<div class="tiny muted" style="margin-top:4px">${esc(person.skills.join(" · "))}</div>` : ""}
    </div>
  </a>`;
}

export function renderPeople() {
  const person = user();
  if (!can("people.view", { person })) return forbiddenPage("Personen nicht sichtbar");
  const query = String(store.ui.filters.people.search || "").toLowerCase();
  const access = store.ui.filters.people.access || "";
  const people = store.db.people
    .filter((entry) => entry.active !== false)
    .filter((entry) => (!access || entry.access === access) && (!query || `${entry.name} ${entry.role} ${entry.email} ${(entry.skills || []).join(" ")}`.toLowerCase().includes(query)))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
  const canApprove = (membership) => {
    const area = store.db.areas.find((entry) => entry.id === membership.areaId);
    return Boolean(area && (isAdmin(person) || (!area.sensitive && isLead(membership.areaId, person.id))));
  };
  const pending = store.db.memberships.filter((membership) => membership.status === "requested" && canApprove(membership));
  const canManage = can("people.manage", { person }) || isAdmin(person);

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Personen</div><h1>Wer macht was?</h1><p>Team, Einsatz- und Projektkräfte. Rollen und Zugänge werden dort gepflegt, wo sie gebraucht werden.</p></div><div class="page-actions">${canManage ? `<button type="button" class="btn btn-primary" data-action="person-new">${icon("user-plus")}Person</button>` : ""}</div></header>
      <div class="task-filters">
        <label class="filter-pill">${icon("search")}<input type="search" value="${attr(store.ui.filters.people.search || "")}" placeholder="Suchen" data-input="people-search" data-focus-key="people-search" style="border:0;background:transparent;min-height:24px;padding:0;width:160px" aria-label="Personen durchsuchen"></label>
        <label class="filter-pill">${icon("key")}<select data-change="people-filter" data-key="access" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Zugang filtern"><option value="">Alle Zugänge</option>${Object.entries(ACCESS_LABELS).map(([value, label]) => `<option value="${value}" ${access === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <span class="muted small">${people.length} Personen</span>
      </div>
      ${pending.length ? notice(`<strong>${pending.length} offene Beitrittsanfrage${pending.length === 1 ? "" : "n"}:</strong> ${pending.map((membership) => `${esc(personName(membership.personId))} → ${esc(areaName(membership.areaId))}`).join(", ")}<div class="row" style="margin-top:8px">${pending.slice(0, 4).map((membership) => `<button type="button" class="btn btn-sm btn-primary" data-action="approve-membership" data-id="${attr(membership.id)}">Bestätigen</button>`).join("")}</div>`, "warn", "user-plus") : ""}
      <div class="person-grid">${people.map(personCard).join("")}</div>
      ${!people.length ? emptyState("users", "Niemand gefunden", "Passe Suche oder Filter an.") : ""}
    </div>`,
    title: "Personen",
    crumbs: [{ label: "Personen" }],
  };
}

export function renderPerson({ params = {} } = {}) {
  const viewer = user();
  const person = store.db.people.find((entry) => entry.id === params.id);
  if (!person) return notFoundPage("Person");
  if (!canSeePerson(person, viewer)) return forbiddenPage("Person nicht sichtbar");
  const areas = areasOf(person.id);
  const sensitive = canSeePersonSensitive(person, viewer);
  const canManage = (can("people.manage", { person: viewer }) || isAdmin(viewer));
  const showTime = viewer.id === person.id || can("time.manage", { person: viewer }) || can("people.sensitive", { person: viewer });
  const time = timeSummary(person.id);
  const projects = store.db.funding.filter((project) => (person.projects || []).includes(project.name));

  const actions = [];
  if (canManage) actions.push(`<button type="button" class="btn btn-primary" data-action="person-edit" data-id="${attr(person.id)}">${icon("edit")}Bearbeiten</button>`);
  if (viewer.id === person.id) actions.push(`<a class="btn" href="#/settings">${icon("settings")}Profil und Darstellung</a>`);
  if (isAdmin(viewer)) actions.push(`<button type="button" class="btn" data-action="person-access" data-id="${attr(person.id)}">${icon("key")}Zugang ändern</button>`);

  const sensitiveBlock = sensitive ? `<section class="card card-pad">
    <div class="card-head"><h2>Sensible Daten</h2>${icon("lock")}</div>
    <dl class="meta-block">
      <div class="meta-row"><dt>Stundenlohn</dt><dd>${person.hourlyRate != null ? `${esc(formatEuro(person.hourlyRate))} pro Stunde` : "nicht hinterlegt"}</dd></div>
      <div class="meta-row"><dt>Auszahlung</dt><dd>${person.payout === "cash" ? "bar am Abend" : "Überweisung"}</dd></div>
      <div class="meta-row"><dt>Bankverbindung</dt><dd>${person.iban ? esc(person.iban) : "nicht hinterlegt"}${person.kinh ? `<br><span class="muted">${esc(person.kinh)}</span>` : ""}</dd></div>
      <div class="meta-row"><dt>Führungszeugnis</dt><dd>${person.fz ? "Eintrag vorhanden" : "kein Eintrag"}</dd></div>
    </dl>
    ${sensitiveDataNotice()}
  </section>` : "";

  const timeBlock = `<section class="card card-pad">
    <div class="card-head"><h2>Zeit im ${esc(monthKey(todayISO()).slice(5))}/${esc(todayISO().slice(0, 4))}</h2><a class="link small" href="#/time">Zeiten</a></div>
    <div class="stat-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${statCard("Erfasst", formatDuration(time.minutes), `${time.entries.length} Einträge`, "")}${statCard("Stundenlohn", person.hourlyRate != null && sensitive ? formatEuro(person.hourlyRate) : "geschützt", sensitive ? "pro Stunde" : "nur Finanzen", "")}</div>
  </section>`;

  return {
    html: `<div class="page">
      <div class="row" style="margin-bottom:14px"><a class="link small" href="#/people">← Alle Personen</a></div>
      <header class="page-header">
        <div class="row" style="align-items:center;gap:16px">${avatar(person, "avatar-xl")}<div><div class="page-kicker">${esc(person.isAdmin ? "Admin" : ACCESS_LABELS[person.access])}</div><h1>${esc(person.name)}</h1><p>${esc(person.role || "")}${person.email ? ` · ${esc(person.email)}` : ""}</p></div></div>
        <div class="page-actions">${actions.join("")}</div>
      </header>
      <div class="split">
        <div class="stack">
          <section class="card card-pad"><h2 style="margin-bottom:10px">Über ${esc(person.name.split(" ")[0])}</h2><p>${esc(person.note || "Noch keine Notiz.")}</p><div class="meta" style="margin-top:10px"><span class="meta-item">${icon("mail")}${personContact(person) || "keine Kontaktdaten"}</span><span class="meta-item">${icon("calendar")}dabei seit ${esc(formatDate(person.joinedAt || todayISO()))}</span></div></section>
          <section class="card card-pad"><div class="card-head"><h2>Bereiche und Rollen</h2><span class="chip">${areas.length}</span></div>${areas.length ? `<div class="stack-sm">${areas.map((membership) => `<div class="row" style="gap:8px">${areaChip(membership.areaId)}<span class="small">${esc(membership.area.name)}</span>${roleBadge(membership.role)}</div>`).join("")}</div>` : `<p class="muted small">Noch keinem Bereich zugeordnet.</p>`}</section>
          ${showTime ? timeBlock : ""}
          ${sensitiveBlock}
        </div>
        <div class="stack">
          <section class="card card-pad"><h2 style="margin-bottom:8px">Fähigkeiten</h2><div class="pill-row">${(person.skills || []).length ? person.skills.map((skill) => `<span class="chip">${esc(skill)}</span>`).join("") : `<span class="muted small">keine eingetragen</span>`}</div></section>
          <section class="card card-pad"><h2 style="margin-bottom:8px">Projekt</h2>${projects.length ? projects.map((project) => `<a class="link small" href="#/funding?project=${attr(project.id)}">${esc(project.name)}</a>`).join("<br>") : `<span class="muted small">Kein Projekt.</span>`}</section>
          <section class="card card-pad"><h2 style="margin-bottom:8px">Zugang</h2><p class="small">${person.access === "team" ? "Sieht das Team und alle nicht-sensiblen Bereiche." : person.access === "shift" ? "Sieht eigene Einsätze, Zeiten und Nachrichten." : "Sieht eigene Projektaufgaben, Einkauf und Inventar."}</p><div class="row">${accessChip(person.access)}${person.isAdmin ? `<span class="chip brand">Admin</span>` : ""}</div></section>
        </div>
      </div>
    </div>`,
    title: person.name,
    crumbs: [{ label: "Personen", to: "/people" }, { label: person.name }],
  };
}

export function openPersonForm(id = null) {
  const viewer = user();
  if (!(can("people.manage", { person: viewer }) || isAdmin(viewer))) return;
  const person = id ? store.db.people.find((entry) => entry.id === id) : null;
  const admin = isAdmin(viewer);
  const body = `<form data-form="person-save" data-id="${attr(person?.id || "")}">
    <div class="form-grid">
      ${field({ label: "Name", name: "name", value: person?.name || "", required: true })}
      ${field({ label: "Rolle / Aufgabe", name: "role", value: person?.role || "", placeholder: "z. B. Thekenkraft" })}
      ${field({ label: "E-Mail", name: "email", type: "email", value: person?.email || "" })}
      ${field({ label: "Telefon", name: "phone", value: person?.phone || "" })}
      ${admin ? selectField({ label: "Zugang", name: "access", value: person?.access || "team", options: Object.entries(ACCESS_LABELS).map(([value, label]) => ({ value, label })) }) : `<div class="field"><span>Zugang</span><div class="row" style="min-height:42px;align-items:center">${accessChip(person?.access || "team")}<span class="hint">nur Admins ändern</span></div></div>`}
      ${field({ label: "Fähigkeiten (mit Komma)", name: "skills", value: (person?.skills || []).join(", "), placeholder: "Theke, Ton, Presse" })}
      ${field({ label: "Stundenlohn (€)", name: "hourlyRate", type: "number", value: person?.hourlyRate ?? "", attrs: 'step="0.01" min="0"' })}
      ${selectField({ label: "Auszahlung", name: "payout", value: person?.payout || "transfer", options: [{ value: "transfer", label: "Überweisung" }, { value: "cash", label: "Bar am Abend" }] })}
      ${field({ label: "IBAN", name: "iban", value: person?.iban || "" })}
      ${admin ? `<div class="span-2">${checkboxField({ label: "Adminrechte", name: "isAdmin", checked: person?.isAdmin || false })}</div>` : ""}
      <div class="span-2">${textareaField({ label: "Notiz", name: "note", value: person?.note || "", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${person ? "Speichern" : "Anlegen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: person ? `Bearbeiten: ${person.name}` : "Neue Person", body, size: "wide" });
}

export function openAccessModal(id) {
  const viewer = user();
  if (!isAdmin(viewer)) return;
  const person = store.db.people.find((entry) => entry.id === id);
  if (!person) return;
  const areas = store.db.areas.filter((area) => !area.archived);
  const admin = isAdmin(viewer);
  const body = `<form data-form="person-access" data-id="${attr(person.id)}">
    <div class="form-grid">
      ${selectField({ label: "Zugangsart", name: "access", value: person.access, options: Object.entries(ACCESS_LABELS).map(([value, label]) => ({ value, label })) })}
      <div class="span-2">${checkboxField({ label: "Adminrechte", name: "isAdmin", checked: person.isAdmin })}</div>
    </div>
    <h3 style="margin:16px 0 8px">Bereiche und Rollen</h3>
    <div class="pers-bereiche" style="display:grid;gap:6px">${areas.map((area) => `<div class="pers-zeile" style="display:flex;gap:8px;align-items:center"><span style="flex:1">${esc(area.name)}</span><select name="area_${attr(area.id)}" style="width:auto;min-width:140px"><option value="">– nicht dabei –</option>${roleOptions("member").map((option) => `<option value="${attr(option.value)}" ${roleIn(area.id, person.id) === option.value ? "selected" : ""}>${esc(option.label)}</option>`).join("")}</select></div>`).join("")}</div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Zugang speichern</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: `Zugang: ${person.name}`, body, size: "wide" });
}
