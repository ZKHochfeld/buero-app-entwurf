/* Mitglieder: Vereins- und Fördermitglieder, Beiträge und Austritte. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { isMember, isAdmin } from "../../core/permissions.js";
import { formatDate, formatEuro, todayISO } from "../../core/format.js";
import {
  emptyState, notice, field, selectField, textareaField, statCard, statusChip,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

const TYPE_LABELS = { verein: "Vereinsmitglied", foerder: "Fördermitglied" };
const INTERVALS = { monthly: 12, quarterly: 4, halfyearly: 2, yearly: 1 };
const INTERVAL_LABELS = { monthly: "monatlich", quarterly: "vierteljährlich", halfyearly: "halbjährlich", yearly: "jährlich" };
const STATUS_LABELS = { active: "aktiv", ended: "ausgetreten" };

function visible(person) {
  return isMember("mi", person.id) || isAdmin(person);
}

function yearly(member) {
  return Number(member.fee || 0) * (INTERVALS[member.interval] || 0);
}

export function renderMembers({ query = {} } = {}) {
  const person = user();
  if (!visible(person)) return forbiddenPage("Mitglieder nicht sichtbar");
  const queryText = String(store.ui.filters.members?.search || "").toLowerCase();
  const type = store.ui.filters.members?.type || "";
  const list = store.db.members
    .filter((member) => (!type || member.type === type) && (!queryText || `${member.name} ${member.email} ${member.address}`.toLowerCase().includes(queryText)))
    .sort((a, b) => `${a.status === "active" ? "0" : "1"}${a.name}`.localeCompare(`${b.status === "active" ? "0" : "1"}${b.name}`, "de"));
  const active = store.db.members.filter((member) => member.status === "active");
  const verein = active.filter((member) => member.type === "verein").length;
  const foerder = active.filter((member) => member.type === "foerder").length;
  const annual = active.reduce((sum, member) => sum + yearly(member), 0);
  const canEdit = isMember("mi", person.id) || isAdmin(person);

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Mitglieder</div><h1>Mitglieder und Beiträge</h1><p>Vereinsmitglieder haben Stimmrecht, Fördermitglieder unterstützen mit einem Beitrag. Die Liste ist geschützt.</p></div><div class="page-actions">${canEdit ? `<button type="button" class="btn btn-primary" data-action="member-new">${icon("user-plus")}Mitglied</button>` : ""}</div></header>
      <div class="stat-grid">${statCard("Aktive Mitglieder", active.length, `${verein} Verein · ${foerder} Förderung`, "")}${statCard("Beiträge im Jahr", formatEuro(annual), "hochgerechnet", "ok")}${statCard("Ausgetreten", store.db.members.filter((member) => member.status === "ended").length, "bleiben nachvollziehbar", "")}</div>
      <div class="task-filters" style="margin-top:16px">
        <label class="filter-pill">${icon("search")}<input type="search" value="${attr(store.ui.filters.members?.search || "")}" placeholder="Suchen" data-input="members-search" data-focus-key="members-search" style="border:0;background:transparent;min-height:24px;padding:0;width:160px" aria-label="Mitglieder durchsuchen"></label>
        <label class="filter-pill">${icon("users")}<select data-change="members-filter" data-key="type" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Mitgliedsart"><option value="">Alle</option><option value="verein" ${type === "verein" ? "selected" : ""}>Vereinsmitglieder</option><option value="foerder" ${type === "foerder" ? "selected" : ""}>Fördermitglieder</option></select></label>
        <span class="muted small">${list.length} Einträge</span>
      </div>
      <section class="card card-pad" style="margin-top:12px">
        ${list.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Name</th><th>Art</th><th>Seit</th><th>Beitrag</th><th>Status</th><th></th></tr></thead><tbody>${list.map((member) => `<tr><td><strong>${esc(member.name)}</strong><br><span class="tiny muted">${esc(member.email || "")}</span></td><td>${esc(TYPE_LABELS[member.type] || member.type)}</td><td>${esc(formatDate(member.since))}</td><td>${esc(formatEuro(member.fee))} ${esc(INTERVAL_LABELS[member.interval] || "")}</td><td>${member.status === "active" ? `<span class="chip ok">aktiv</span>` : `<span class="chip outline">ausgetreten${member.ended ? ` am ${esc(formatDate(member.ended))}` : ""}</span>`}</td><td class="table-actions">${canEdit ? `<button type="button" class="btn btn-sm" data-action="member-edit" data-id="${attr(member.id)}" aria-label="Mitglied bearbeiten: ${attr(member.name)}">${icon("edit")}</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : emptyState("id-card", "Keine Mitglieder", "Passe Suche oder Filter an.")}
      </section>
      ${notice("Diese Daten sind geschützt. In der echten App liegt die Liste in einer geschützten Tabelle und wird nur an Mitglieder des Bereichs Mitglieder ausgeliefert.", "info", "lock")}
    </div>`,
    title: "Mitglieder",
    crumbs: [{ label: "Mitglieder" }],
  };
}

export function openMemberForm(id = null) {
  const person = user();
  if (!visible(person)) return;
  const member = id ? store.db.members.find((entry) => entry.id === id) : null;
  const body = `<form data-form="member-save" data-id="${attr(member?.id || "")}">
    <div class="form-grid">
      ${field({ label: "Name", name: "name", value: member?.name || "", required: true })}
      ${selectField({ label: "Art", name: "type", value: member?.type || "verein", options: Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })) })}
      ${field({ label: "Mitglied seit", name: "since", type: "date", value: member?.since || todayISO(), required: true })}
      ${field({ label: "E-Mail", name: "email", type: "email", value: member?.email || "" })}
      ${field({ label: "Anschrift", name: "address", value: member?.address || "" })}
      ${field({ label: "Beitrag (€)", name: "fee", type: "number", value: member?.fee ?? 60, attrs: 'step="0.01" min="0"' })}
      ${selectField({ label: "Zahlweise", name: "interval", value: member?.interval || "yearly", options: Object.entries(INTERVAL_LABELS).map(([value, label]) => ({ value, label })) })}
      ${selectField({ label: "Status", name: "status", value: member?.status || "active", options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })) })}
      ${member?.status === "ended" || member?.ended ? field({ label: "Ausgetreten am", name: "ended", type: "date", value: member?.ended || "" }) : ""}
      <div class="span-2">${textareaField({ label: "Notiz", name: "note", value: member?.note || "", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${member ? "Speichern" : "Anlegen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: member ? `Mitglied: ${member.name}` : "Neues Mitglied", body, size: "wide" });
}
