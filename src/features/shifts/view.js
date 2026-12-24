/* Meine Einsätze: Anfragen, Zusagen, offene Schichten und Stempeluhr-Hinweise. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { todayISO, addDays, formatDate, formatDateLong, formatTimeRange, isOvernight, formatDuration, monthKey } from "../../core/format.js";
import { areaName, personName, emptyState, notice, statCard, avatar, requestChip, statusChip } from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

function skillMatch(task, person) {
  return (task.tags || []).some((tag) => (person.skills || []).includes(tag));
}

export function renderShifts() {
  const person = user();
  if (!person || !["shift", "team"].includes(person.access)) return forbiddenPage("Einsätze nicht sichtbar");
  const today = todayISO();
  const all = store.db.tasks.filter((task) => task.kind === "shift" && task.status !== "cancelled");
  const requests = all.filter((task) => task.assigneeId === person.id && task.request === "asked" && isOpen(task));
  const mine = all.filter((task) => task.assigneeId === person.id && task.request !== "asked" && task.date >= today).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const open = all.filter((task) => !task.assigneeId && isOpen(task) && task.date >= today && (person.access === "team" || skillMatch(task, person))).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const todayShifts = all.filter((task) => task.date === today && (task.assigneeId === person.id || !task.assigneeId));
  const entries = store.db.timeEntries.filter((entry) => entry.personId === person.id && entry.date.startsWith(monthKey(today)));
  const minutes = entries.reduce((sum, entry) => {
    const start = Number(entry.start.slice(0, 2)) * 60 + Number(entry.start.slice(3));
    const end = Number(entry.end.slice(0, 2)) * 60 + Number(entry.end.slice(3));
    return sum + Math.max(0, end - start - (entry.breakMinutes || 0));
  }, 0);

  const shiftCard = (task, actions = "") => `<div class="card" style="padding:13px;box-shadow:none;margin-bottom:8px">
    <div class="row-between"><div><strong>${esc(task.title)}</strong><div class="small muted">${esc(formatDate(task.date, { weekday: true, year: true }))} · ${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))} · ${esc(areaName(task.areaId))}</div></div><div class="row">${requestChip(task.request)}${statusChip(task.status)}</div></div>
    <div class="row" style="margin-top:8px">${task.assigneeId ? `<span class="row" style="gap:6px">${avatar(task.assigneeId, "avatar-sm")}<span class="small">${esc(personName(task.assigneeId))}</span></span>` : `<span class="chip warn">noch frei</span>`}${actions}</div>
  </div>`;

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Einsätze</div><h1>Meine Einsätze</h1><p>Anfragen, Zusagen und offene Schichten. Du wirst nur mit deiner Zusage eingeplant.</p></div><div class="page-actions"><a class="btn" href="#/time">${icon("clock")}Meine Zeiten</a></div></header>
      ${todayShifts.length ? notice(`<strong>Heute:</strong> ${todayShifts.map((task) => `${esc(task.title)} ${esc(task.start || "")}–${esc(task.end || "")}`).join(" · ")}`, "info", "calendar-check") : ""}
      <div class="stat-grid">${statCard("Anfragen", requests.length, "warten auf Antwort", requests.length ? "warn" : "ok")}${statCard("Zugesagt", mine.filter((task) => task.request === "accepted").length, "kommende Einsätze", "")}${statCard("Offene Schichten", open.length, "in deinem Bereich", open.length ? "warn" : "ok")}${statCard("Im Monat", formatDuration(minutes), "erfasste Zeit", "")}</div>
      <div class="split" style="margin-top:16px">
        <div class="stack">
          <section class="card card-pad"><div class="card-head"><h2>Anfragen an dich</h2><span class="chip">${requests.length}</span></div>${requests.length ? requests.map((task) => shiftCard(task, `<button type="button" class="btn btn-sm btn-primary" data-action="respond-task" data-id="${attr(task.id)}" data-response="accepted">Zusagen</button><button type="button" class="btn btn-sm" data-action="respond-task" data-id="${attr(task.id)}" data-response="declined">Absagen</button>`)).join("") : emptyState("mail", "Keine Anfragen", "Niemand wartet gerade auf eine Antwort.")}</section>
          <section class="card card-pad"><div class="card-head"><h2>Deine nächsten Einsätze</h2><span class="chip">${mine.length}</span></div>${mine.length ? mine.map((task) => shiftCard(task, `<a class="btn btn-sm" href="#/tasks/${attr(task.id)}">Details</a>`)).join("") : emptyState("calendar", "Noch keine Zusage", "Nimm eine offene Schicht an, wenn du Zeit hast.")}</section>
        </div>
        <div class="stack">
          <section class="card card-pad"><div class="card-head"><h2>Offene Schichten</h2><span class="chip">${open.length}</span></div>${open.length ? open.slice(0, 6).map((task) => shiftCard(task, `<button type="button" class="btn btn-sm btn-primary" data-action="claim-task" data-id="${attr(task.id)}">Übernehmen</button>`)).join("") : emptyState("check-circle", "Nichts offen", "Gerade fehlt niemand.")}</section>
          <section class="card card-pad"><h2 style="margin-bottom:8px">Dein Bereich</h2><div class="pill-row">${(person.skills || []).map((skill) => `<span class="chip">${esc(skill)}</span>`).join("") || `<span class="chip warn">noch kein Bereich</span>`}</div><p class="small muted" style="margin-top:8px">Offene Schichten werden nach deinen Fähigkeiten gefiltert. Das ist eine Hilfe, keine Pflicht.</p></section>
        </div>
      </div>
    </div>`,
    title: "Meine Einsätze",
    crumbs: [{ label: "Meine Einsätze" }],
  };
}
