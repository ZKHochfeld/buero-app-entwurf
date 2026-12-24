/* Zeiten: eigener Stundenzettel und Prüfung durch Personal/Finanzen. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, personById, isLead } from "../../core/permissions.js";
import {
  todayISO, monthKey, monthLabel, addMonths, formatDate, formatDateLong, formatEuro,
  formatDuration, minutesOf,
} from "../../core/format.js";
import { TIMESHEET_STATUS } from "../../core/labels.js";
import {
  emptyState, notice, avatar, personName, statCard, statusChip, timesheetStatusChip,
  field, selectField, textareaField, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function entriesFor(personId, month) {
  return store.db.timeEntries
    .filter((entry) => entry.personId === personId && entry.date.startsWith(month))
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
}

function minutesOfEntry(entry) {
  let minutes = minutesOf(entry.end) - minutesOf(entry.start);
  if (minutes < 0) minutes += 1440;
  return Math.max(0, minutes - (Number(entry.breakMinutes) || 0));
}

function timesheetFor(personId, month) {
  return store.db.timesheets.find((sheet) => sheet.personId === personId && sheet.month === month);
}

function moneyFor(person, minutes) {
  if (!person?.hourlyRate) return null;
  return Math.round((minutes / 60) * Number(person.hourlyRate) * 100) / 100;
}

function monthNav(month) {
  return `<div class="month-nav"><button type="button" class="icon-btn" data-action="time-month" data-delta="-1" aria-label="Vormonat">${icon("chevron-left")}</button><strong>${esc(monthLabel(month))}</strong><button type="button" class="icon-btn" data-action="time-month" data-delta="1" aria-label="Nächsten Monat">${icon("chevron-right")}</button></div>`;
}

function entriesTable(entries, canEdit = true) {
  const total = entries.reduce((sum, entry) => sum + minutesOfEntry(entry), 0);
  return `<div class="table-wrap"><table class="data timesheet-table"><thead><tr><th>Tag</th><th>Einsatz / Notiz</th><th>Beginn</th><th>Ende</th><th>Pause</th><th class="num">Stunden</th><th></th></tr></thead><tbody>
    ${entries.length ? entries.map((entry) => `<tr><td>${esc(formatDate(entry.date, { weekday: true }))}</td><td>${esc(entry.note || store.db.tasks.find((task) => task.id === entry.taskId)?.title || "Arbeitszeit")}</td><td>${esc(entry.start)}</td><td>${esc(entry.end)}</td><td>${entry.breakMinutes || 0} min</td><td class="num timesheet-sum">${esc(formatDuration(minutesOfEntry(entry)))}</td><td class="table-actions">${canEdit ? `<button type="button" class="btn btn-sm" data-action="time-edit" data-id="${attr(entry.id)}" aria-label="Zeit bearbeiten: ${attr(entry.note || entry.date)}">${icon("edit")}</button><button type="button" class="btn btn-sm btn-danger" data-action="time-delete" data-id="${attr(entry.id)}" aria-label="Zeit löschen: ${attr(entry.note || entry.date)}">${icon("trash")}</button>` : ""}</td></tr>`).join("") : `<tr><td colspan="7" class="muted">Keine Einträge in diesem Monat.</td></tr>`}
  </tbody><tfoot><tr><td colspan="5"><strong>Summe</strong></td><td class="num"><strong>${esc(formatDuration(total))}</strong></td><td></td></tr></tfoot></table></div>`;
}

export function renderTime() {
  const person = user();
  if (!can("time.view", { person })) return forbiddenPage("Zeiten nicht sichtbar");
  const month = store.ui.filters.time?.month || monthKey(todayISO());
  const entries = entriesFor(person.id, month);
  const minutes = entries.reduce((sum, entry) => sum + minutesOfEntry(entry), 0);
  const sheet = timesheetFor(person.id, month);
  const status = sheet?.status || "draft";
  const editable = !sheet || status === "draft" || status === "rejected";
  const pay = moneyFor(person, minutes);
  const manageable = can("time.manage", { person });

  const statusBlock = sheet ? `<div class="row" style="margin-top:8px">${timesheetStatusChip(sheet.status)}${sheet.approvedBy ? `<span class="small muted">bestätigt von ${esc(personName(sheet.approvedBy))} am ${esc(formatDate(sheet.approvedAt?.slice(0, 10) || todayISO()))}</span>` : ""}${sheet.note ? `<span class="small muted">Hinweis: ${esc(sheet.note)}</span>` : ""}</div>` : `<p class="small muted">Noch nicht eingereicht.</p>`;

  const myCard = `<section class="card card-pad">
    <div class="card-head">${monthNav(month)}<div class="row">${editable ? `<button type="button" class="btn btn-sm btn-primary" data-action="time-add">${icon("plus")}Zeit</button>` : ""}<button type="button" class="btn btn-sm" data-action="time-print">${icon("print")}Drucken</button>${editable && entries.length ? `<button type="button" class="btn btn-sm" data-action="timesheet-submit" data-month="${attr(month)}">An Personal schicken</button>` : ""}</div></div>
    <div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${statCard("Im Monat", formatDuration(minutes), `${entries.length} Einträge`, "")}${statCard("Status", TIMESHEET_STATUS[status] || status, sheet?.submittedAt ? `eingereicht ${formatDate(sheet.submittedAt.slice(0, 10))}` : "noch offen", status === "approved" ? "ok" : status === "rejected" ? "crit" : "")}${statCard("Lohn", pay != null ? formatEuro(pay) : "–", person.hourlyRate ? `${formatEuro(person.hourlyRate)} pro Stunde` : "Stundenlohn bei Personal", "")}</div>
    ${statusBlock}
    <div class="divider"></div>
    ${entries.length ? entriesTable(entries, editable) : emptyState("clock", "Keine Zeit erfasst", "Trage deine Einsätze ein. Am Monatsende schickst du den Zettel an Personal.")}
    ${sheet?.status === "rejected" ? notice(`<strong>Zurückgegeben:</strong> ${esc(sheet.note || "Bitte prüfen und neu schicken.")}`, "crit", "alert") : ""}
    ${sheet?.status === "submitted" ? notice("Der Stundenzettel liegt bei Personal. Du kannst ihn nicht mehr ändern, bis Personal ihn bestätigt oder zurückgibt.", "info", "mail") : ""}
  </section>`;

  const pending = manageable ? store.db.timesheets.filter((sheet) => sheet.status === "submitted") : [];
  const manageCard = manageable ? `<section class="card card-pad">
    <div class="card-head"><h2>Zu prüfen</h2><span class="chip">${pending.length}</span></div>
    ${pending.length ? pending.map((sheet) => {
      const p = personById(sheet.personId);
      const list = entriesFor(sheet.personId, sheet.month);
      const mins = list.reduce((sum, entry) => sum + minutesOfEntry(entry), 0);
      return `<div class="card" style="padding:12px;box-shadow:none;margin-bottom:10px">
        <div class="row-between"><div class="row" style="gap:8px">${avatar(p, "avatar-sm")}<div><strong>${esc(p?.name || "–")}</strong><div class="tiny muted">${esc(monthLabel(sheet.month))} · ${esc(formatDuration(mins))} · eingereicht ${esc(formatDate(sheet.submittedAt?.slice(0, 10) || todayISO()))}</div></div></div><div class="row"><button type="button" class="btn btn-sm btn-primary" data-action="timesheet-approve" data-id="${attr(sheet.id)}">Bestätigen</button><button type="button" class="btn btn-sm" data-action="timesheet-reject" data-id="${attr(sheet.id)}">Zurückgeben</button></div></div>
        ${entriesTable(list, false)}
      </div>`;
    }).join("") : `<p class="muted small">Nichts zu prüfen.</p>`}
  </section>` : "";

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Zeiten</div><h1>Meine Zeiten</h1><p>Einsätze und Arbeitszeiten. Der Stundenzettel geht am Monatsende an Personal.</p></div></header>
      <div class="stack">${myCard}${manageCard}</div>
    </div>`,
    title: "Zeiten",
    crumbs: [{ label: "Zeiten" }],
  };
}

export function openTimeEntryModal(entryId = null, defaults = {}) {
  const person = user();
  if (!can("time.view", { person })) return;
  const entry = entryId ? store.db.timeEntries.find((item) => item.id === entryId) : null;
  const body = `<form data-form="time-save" data-id="${attr(entry?.id || "")}">
    <div class="form-grid">
      ${field({ label: "Datum", name: "date", type: "date", value: entry?.date || defaults.date || todayISO(), required: true })}
      ${field({ label: "Beginn", name: "start", type: "time", value: entry?.start || defaults.start || "18:00", required: true })}
      ${field({ label: "Ende", name: "end", type: "time", value: entry?.end || defaults.end || "22:00", required: true })}
      ${field({ label: "Pause (Minuten)", name: "breakMinutes", type: "number", value: entry?.breakMinutes ?? 0, attrs: 'min="0" step="5"' })}
      <div class="span-2">${field({ label: "Einsatz / Notiz", name: "note", value: entry?.note || defaults.note || "", placeholder: "z. B. Theke Kiezabend" })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Speichern</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: entry ? "Zeit bearbeiten" : "Zeit erfassen", body });
}
