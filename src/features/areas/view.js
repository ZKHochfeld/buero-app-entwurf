/* Bereiche: Übersicht, Team, Rollen und Einstellungen. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import {
  can, canSeeArea, visibleAreas, isMember, isLead, isAdmin, activeMembership,
  areaRole, ROLE_LABELS, canSeePerson, personById,
} from "../../core/permissions.js";
import { todayISO, formatDate, relativeDue, formatDateLong, formatTimestamp } from "../../core/format.js";
import {
  areaChip, areaName, avatar, personName, taskRow, statusChip, roleBadge, emptyState,
  notice, tabs, statCard, progressBar, dueChip, personOptions, roleOptions, field,
  textareaField, selectField, checkboxField, accessChip, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage, notFoundPage } from "../shared.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

function areaStats(area) {
  const tasks = store.db.tasks.filter((task) => task.areaId === area.id && isOpen(task));
  const overdue = tasks.filter((task) => task.dueDate && task.dueDate < todayISO());
  const free = tasks.filter((task) => !task.assigneeId);
  const members = store.db.memberships.filter((membership) => membership.areaId === area.id && membership.status === "active");
  return { tasks, overdue, free, members };
}

function areaCard(area, person) {
  const stats = areaStats(area);
  const role = areaRole(area.id, person.id);
  return `<a class="area-card" href="#/areas/${attr(area.id)}" style="--area-color:${attr(area.color)}">
    <div class="area-top"><span class="area-short">${esc(area.short)}</span><h3>${esc(area.name)}</h3>${area.sensitive ? `<span class="chip outline">${icon("lock")}sensibel</span>` : ""}</div>
    <div class="area-people">${stats.members.length ? stats.members.slice(0, 3).map((membership) => esc(personName(membership.personId))).join(", ") : "noch niemand dabei"}${stats.members.length > 3 ? ` +${stats.members.length - 3}` : ""}</div>
    <div class="area-stats">
      <span class="stat-mini ${stats.tasks.length ? "warn" : "ok"}">${stats.tasks.length} offen</span>
      ${stats.overdue.length ? `<span class="stat-mini crit">${stats.overdue.length} überfällig</span>` : ""}
      ${stats.free.length ? `<span class="stat-mini">${stats.free.length} frei</span>` : ""}
      ${role ? `<span class="stat-mini ok">${esc(ROLE_LABELS[role])}</span>` : `<span class="stat-mini">nicht dabei</span>`}
    </div>
  </a>`;
}

export function renderAreas() {
  const person = user();
  if (!person) return { html: "", title: "Bereiche" };
  if (!can("areas.view", { person })) return forbiddenPage("Bereiche nicht sichtbar");
  const areas = visibleAreas(person);
  const mine = areas.filter((area) => isMember(area.id, person.id));
  const rest = areas.filter((area) => !isMember(area.id, person.id));
  const locked = person.access === "team" && !isAdmin(person)
    ? store.db.areas.filter((area) => !area.archived && area.sensitive && !isMember(area.id, person.id))
    : [];
  const pending = store.db.memberships.filter((membership) => {
    const target = store.db.areas.find((entry) => entry.id === membership.areaId);
    return membership.status === "requested" && target && (isAdmin(person) || (!target.sensitive && isLead(membership.areaId, person.id)));
  });
  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Bereiche</div><h1>Arbeitsgebiete</h1><p>Ein Bereich ist ein Arbeitsgebiet. Wer mitmacht, sieht alle Aufgaben und kann mitarbeiten. Zuständig und Vertretung tragen die Verantwortung.</p></div>${isAdmin(person) ? `<div class="page-actions"><a class="btn" href="#/settings?tab=areas">${icon("settings")}Bereiche verwalten</a></div>` : ""}</header>
      ${pending.length ? notice(`<strong>${pending.length} Beitrittsanfrage${pending.length === 1 ? "" : "n"}:</strong> ${pending.slice(0, 3).map((membership) => `${esc(personName(membership.personId))} → ${esc(areaName(membership.areaId))}`).join(", ")}<div class="row" style="margin-top:8px">${pending.slice(0, 3).map((membership) => `<button type="button" class="btn btn-sm btn-primary" data-action="approve-membership" data-id="${attr(membership.id)}">Bestätigen</button>`).join("")}</div>`, "warn", "user-plus") : ""}
      ${mine.length ? `<div class="section-head"><h2>Deine Bereiche</h2><span class="muted small">${mine.length}</span></div><div class="area-grid">${mine.map((area) => areaCard(area, person)).join("")}</div>` : ""}
      <div class="section-head"><h2>${mine.length ? "Weitere Bereiche" : "Alle Bereiche"}</h2><span class="muted small">${rest.length}</span></div>
      <div class="area-grid">${rest.map((area) => areaCard(area, person)).join("")}</div>
      ${locked.length ? `<div class="section-head"><h2>Geschützte Bereiche</h2><span class="muted small">Beitritt fragt einen Admin</span></div><div class="area-grid">${locked.map((area) => {
        const pending = store.db.memberships.some((membership) => membership.areaId === area.id && membership.personId === person.id && membership.status === "requested");
        return `<div class="area-card locked" style="--area-color:${attr(area.color)}"><div class="area-top"><span class="area-short">${esc(area.short)}</span><h3>${esc(area.name)}</h3><span class="chip outline">${icon("lock")}sensibel</span></div><div class="area-people">Nur Mitglieder sehen Aufgaben und Daten.</div><div class="area-stats">${pending ? `<span class="chip warn">Beitritt angefragt · ein Admin bestätigt noch</span>` : `<button type="button" class="btn btn-sm" data-action="join-area" data-id="${attr(area.id)}">${icon("user-plus")}Beitritt anfragen</button>`}</div></div>`;
      }).join("")}</div>` : ""}
      ${!areas.length && !locked.length ? emptyState("grid", "Keine Bereiche sichtbar", "Frag eine zuständige Person, ob du einem Bereich beitreten kannst.") : ""}
    </div>`,
    title: "Bereiche",
    crumbs: [{ label: "Bereiche" }],
  };
}

export function renderArea({ params = {}, query = {} } = {}) {
  const person = user();
  if (!can("areas.view", { person })) return forbiddenPage("Bereiche nicht sichtbar");
  const area = store.db.areas.find((entry) => entry.id === params.id);
  if (!area) return notFoundPage("Bereich");
  if (!canSeeArea(area.id, person)) {
    if (person.access === "team" && area.sensitive) {
      const pending = store.db.memberships.find((membership) => membership.areaId === area.id && membership.personId === person.id && membership.status === "requested");
      return {
        html: `<div class="page"><div class="forbidden"><span class="empty-icon">${icon("lock")}</span><h1>${esc(area.name)}</h1><p>Dieser Bereich ist sensibel. Aufgaben, Belege und Personendaten sehen nur Mitglieder und Admins.</p>${pending ? `<span class="chip warn">Beitritt angefragt · ein Admin bestätigt noch</span>` : `<button type="button" class="btn btn-primary" data-action="join-area" data-id="${attr(area.id)}">${icon("user-plus")}Beitritt anfragen</button>`}<div class="row" style="justify-content:center;margin-top:12px"><a class="btn" href="#/areas">Zurück zu den Bereichen</a></div></div></div>`,
        title: area.name,
        crumbs: [{ label: "Bereiche", to: "/areas" }, { label: area.name }],
      };
    }
    return forbiddenPage("Bereich geschützt", "Dieser Bereich ist sensibel. Nur Mitglieder und Admins sehen die Daten.");
  }
  const stats = areaStats(area);
  const memberships = store.db.memberships.filter((membership) => membership.areaId === area.id);
  const active = memberships.filter((membership) => membership.status === "active");
  const requested = memberships.filter((membership) => membership.status === "requested");
  const myMembership = activeMembership(area.id, person.id);
  const manageTeam = isAdmin(person) || isLead(area.id, person.id);
  const manageSensitive = !area.sensitive || isAdmin(person);
  const canEditArea = can("areas.manage", { person });

  const tabItems = [
    { id: "overview", label: "Übersicht", href: `#/areas/${area.id}?tab=overview` },
    { id: "tasks", label: "Aufgaben", badge: stats.tasks.length, href: `#/areas/${area.id}?tab=tasks` },
    { id: "team", label: "Team", badge: active.length, href: `#/areas/${area.id}?tab=team` },
    ...(manageTeam ? [{ id: "settings", label: "Einstellungen", href: `#/areas/${area.id}?tab=settings` }] : []),
  ];
  const tab = tabItems.some((item) => item.id === query.tab) ? query.tab : "overview";

  const joinBlock = myMembership
    ? `<div class="row"><span class="chip ok">${icon("check")}Du bist ${esc(ROLE_LABELS[myMembership.role])}</span><button type="button" class="btn btn-sm" data-action="leave-area" data-id="${attr(area.id)}">Bereich verlassen</button></div>`
    : requested.some((membership) => membership.personId === person.id)
      ? `<span class="chip warn">Beitritt angefragt · ein Admin bestätigt noch</span>`
      : can("areas.view", { person }) && person.access === "team"
        ? `<button type="button" class="btn btn-sm btn-primary" data-action="join-area" data-id="${attr(area.id)}">${icon("user-plus")}Mitmachen</button>`
        : "";

  const overview = `<div class="stack">
    <div class="split">
      <div class="stack">
        <section class="card card-pad"><h2 style="margin-bottom:8px">Worum geht es?</h2><p>${esc(area.description || "Noch keine Beschreibung.")}</p><div class="row" style="margin-top:12px">${joinBlock}</div></section>
        <section class="card card-pad"><div class="card-head"><h2>Was gerade liegt</h2><a class="link small" href="#/areas/${attr(area.id)}?tab=tasks">Alle Aufgaben</a></div>
          ${stats.tasks.length ? stats.tasks.sort((a, b) => `${a.dueDate || "9999"}`.localeCompare(`${b.dueDate || "9999"}`)).slice(0, 5).map((task) => taskRow(task)).join("") : emptyState("check-circle", "Nichts offen", "Der Bereich ist auf Stand.")}
        </section>
        <section class="card card-pad"><div class="card-head"><h2>Team</h2><a class="link small" href="#/areas/${attr(area.id)}?tab=team">Alle</a></div>
          <div class="stack-sm">${active.map((membership) => `<div class="row" style="gap:8px">${avatar(membership.personId, "avatar-sm")}<div style="flex:1;min-width:0"><strong class="small">${esc(personName(membership.personId))}</strong>${roleBadge(membership.role)}</div></div>`).join("") || `<p class="muted small">Noch niemand dabei.</p>`}</div>
        </section>
      </div>
      <div class="stack">
        <section class="card card-pad"><h2 style="margin-bottom:10px">Zahlen</h2><div class="stat-grid" style="grid-template-columns:1fr 1fr">${statCard("Offen", stats.tasks.length, "", stats.tasks.length ? "warn" : "ok")}${statCard("Überfällig", stats.overdue.length, "", stats.overdue.length ? "crit" : "ok")}${statCard("Noch frei", stats.free.length, "", stats.free.length ? "warn" : "ok")}${statCard("Mitwirkende", active.length, "", "")}</div></section>
        <section class="card card-pad"><h2 style="margin-bottom:8px">Rollen</h2><p class="small muted"><strong>Zuständig</strong> trägt die Verantwortung. <strong>Vertretung</strong> springt ein. <strong>Teil</strong> macht mit, ohne Verantwortung.</p>${area.sensitive ? `<p class="small muted">Rollen in sensiblen Bereichen ändert ein Admin.</p>` : ""}</section>
        ${area.sensitive ? notice("Dieser Bereich ist sensibel. Nur Mitglieder und Admins sehen Aufgaben, Belege und Personendaten.", "warn", "lock") : ""}
      </div>
    </div>
  </div>`;

  const tasksView = `<div class="stack">
    <div class="row">${can("tasks.create", { person }) ? `<button type="button" class="btn btn-primary" data-action="quick-add" data-type="task" data-area="${attr(area.id)}">${icon("plus")}Aufgabe anlegen</button>` : ""}<span class="muted small">Aufgaben ohne Person erscheinen bei allen unter „Mitmachen“.</span></div>
    <section class="card card-pad">
      ${stats.tasks.length ? stats.tasks.sort((a, b) => `${a.dueDate || "9999"}`.localeCompare(`${b.dueDate || "9999"}`)).map((task) => taskRow(task, { actions: !task.assigneeId && can("tasks.claim", { person }) ? `<button type="button" class="btn btn-sm" data-action="claim-task" data-id="${attr(task.id)}">Ich mach das</button>` : "" })).join("") : emptyState("check", "Nichts offen", "Alles erledigt in diesem Bereich.")}
    </section>
  </div>`;

  const teamView = `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Team</h2><span class="chip">${active.length}</span></div>
      <div class="stack-sm">${active.length ? active.map((membership) => `<div class="role-row">
        ${avatar(membership.personId, "avatar-sm")}
        <div class="main"><strong>${esc(personName(membership.personId))}</strong><div class="tiny muted">seit ${esc(formatDate(membership.since))}${personById(membership.personId)?.role ? ` · ${esc(personById(membership.personId).role)}` : ""}</div></div>
        ${manageTeam && manageSensitive ? `<select data-change="area-role" data-area="${attr(area.id)}" data-member="${attr(membership.id)}" aria-label="Rolle von ${attr(personName(membership.personId))}">${roleOptions(membership.role).map((option) => `<option value="${attr(option.value)}" ${option.value === membership.role ? "selected" : ""}>${esc(option.label)}</option>`).join("")}</select>` : roleBadge(membership.role)}
      </div>`).join("") : `<p class="muted small">Noch niemand dabei.</p>`}</div>
    </section>
    ${requested.length ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Anfragen</h2>${requested.map((membership) => `<div class="role-row">${avatar(membership.personId, "avatar-sm")}<div class="main"><strong>${esc(personName(membership.personId))}</strong><div class="tiny muted">möchte ${esc(ROLE_LABELS[membership.role])} werden</div></div>${manageTeam && manageSensitive ? `<div class="row"><button type="button" class="btn btn-sm btn-primary" data-action="approve-membership" data-id="${attr(membership.id)}">Bestätigen</button><button type="button" class="btn btn-sm" data-action="decline-membership" data-id="${attr(membership.id)}">Ablehnen</button></div>` : `<span class="chip warn">wartet</span>`}</div>`).join("")}</section>` : ""}
    ${manageTeam && manageSensitive ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Person dazuholen</h2><form data-form="area-add-member" data-area="${attr(area.id)}"><div class="inline-form"><label class="field grow"><span>Person</span><select name="personId">${personOptions("", { exclude: active.map((membership) => membership.personId) }).map((option) => `<option value="${attr(option.value)}">${esc(option.label)}</option>`).join("")}</select></label><label class="field"><span>Rolle</span><select name="role">${roleOptions("member").map((option) => `<option value="${attr(option.value)}">${esc(option.label)}</option>`).join("")}</select></label><button class="btn btn-primary" type="submit">Dazuholen</button></div></form></section>` : ""}
  </div>`;

  const settingsView = canEditArea ? `<div class="stack">
    <section class="card card-pad"><h2 style="margin-bottom:12px">Bereich bearbeiten</h2>
      <form data-form="area-save" data-area="${attr(area.id)}">
        <div class="form-grid">
          ${field({ label: "Name", name: "name", value: area.name, required: true })}
          ${field({ label: "Kürzel", name: "short", value: area.short, required: true, attrs: 'maxlength="4"' })}
          ${field({ label: "Farbe", name: "color", type: "color", value: area.color, attrs: 'style="min-height:42px;padding:4px"' })}
          <div class="span-2">${textareaField({ label: "Beschreibung", name: "description", value: area.description, rows: 3 })}</div>
          <div class="span-2">${checkboxField({ label: "Sensibler Bereich (nur Mitglieder und Admins sehen die Daten)", name: "sensitive", checked: area.sensitive })}</div>
        </div>
        <div class="form-actions"><button type="submit" class="btn btn-primary">Speichern</button>${area.archived ? "" : `<button type="button" class="btn btn-danger" data-action="archive-area" data-id="${attr(area.id)}">Archivieren</button>`}</div>
      </form>
    </section>
  </div>` : notice("Nur Admins können die Grundeinstellungen eines Bereichs ändern. Das Team verwaltet die Rollen.", "info", "lock");

  const content = tab === "tasks" ? tasksView : tab === "team" ? teamView : tab === "settings" ? settingsView : overview;

  return {
    html: `<div class="page">
      <div class="row" style="margin-bottom:14px"><a class="link small" href="#/areas">← Alle Bereiche</a></div>
      <header class="page-header"><div><div class="page-kicker" style="color:${attr(area.color)}">${esc(area.short)}</div><h1>${esc(area.name)}</h1><p>${esc(area.description || "")}</p></div><div class="page-actions">${joinBlock}${can("tasks.create", { person }) ? `<button type="button" class="btn btn-primary" data-action="quick-add" data-type="task" data-area="${attr(area.id)}">${icon("plus")}Aufgabe</button>` : ""}</div></header>
      ${tabs(tabItems, tab, "area")}
      ${content}
    </div>`,
    title: area.name,
    crumbs: [{ label: "Bereiche", to: "/areas" }, { label: area.name }],
  };
}
