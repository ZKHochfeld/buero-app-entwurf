/* Startseite: persönlicher Überblick für Team, Einsatz und Projekt. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import {
  can, canSeeTask, canSeeEvent, canSeeMessage, visibleAreas, isLead, isAdmin,
  currentPerson, areaRole, isMember,
} from "../../core/permissions.js";
import {
  todayISO, addDays, formatDateLong, formatDate, greeting, monthKey, formatDuration,
  formatTimeRange, isOvernight, eventEndDate, relativeDue, formatTime,
} from "../../core/format.js";
import {
  avatar, avatarStack, areaChip, areaName, taskRow, statCard, emptyState, notice,
  progressBar, eventDateBadge, eventStatusChip, eventMeta, personName, dueChip,
} from "../../ui/components.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

function taskActions(task, person) {
  const actions = [];
  if (task.assigneeId === person.id) {
    return `<button type="button" class="btn btn-sm btn-primary" data-action="complete-task" data-id="${attr(task.id)}">Erledigt</button>`;
  }
  if (!task.assigneeId && can("tasks.claim", { person })) {
    actions.push(`<button type="button" class="btn btn-sm" data-action="claim-task" data-id="${attr(task.id)}">Ich mach das</button>`);
  }
  return actions.join("");
}

function todayEvents(person) {
  const today = todayISO();
  return store.db.events
    .filter((event) => event.calendar !== "vacation" && canSeeEvent(event, person) && (event.date === today || eventEndDate(event) === today))
    .sort((a, b) => `${a.date}${a.start || "00:00"}`.localeCompare(`${b.date}${b.start || "00:00"}`));
}

function upcomingEvents(person, days = 7) {
  const today = todayISO();
  const end = addDays(today, days);
  return store.db.events
    .filter((event) => event.calendar !== "vacation" && canSeeEvent(event, person) && event.date > today && event.date <= end)
    .sort((a, b) => `${a.date}${a.start || "00:00"}`.localeCompare(`${b.date}${b.start || "00:00"}`));
}

function myTasks(person) {
  return store.db.tasks.filter((task) => task.assigneeId === person.id && isOpen(task));
}

function requestTasks(person) {
  return store.db.tasks.filter((task) => task.assigneeId === person.id && task.request === "asked" && isOpen(task));
}

function poolTasks(person) {
  return store.db.tasks.filter((task) => !task.assigneeId && isOpen(task) && canSeeTask(task, person));
}

function myAreas(person) {
  return visibleAreas(person).filter((area) => isMember(area.id, person.id));
}

function teamHero(person) {
  return `<section class="dash-hero">
    <div>
      <div class="page-kicker" style="margin-bottom:2px">${esc(formatDateLong(todayISO()))}</div>
      <h1>${esc(greeting())}, ${esc(person.name)}.</h1>
      <p class="date-line">Hier ist, was heute wichtig ist – und wo du gebraucht wirst.</p>
    </div>
    <div class="hero-actions">
      <button type="button" class="btn btn-primary" data-action="quick-add" data-type="task">${icon("plus")}Aufgabe</button>
      <button type="button" class="btn" data-action="quick-add" data-type="event">${icon("calendar-plus")}Termin</button>
      <button type="button" class="btn btn-ghost" data-action="open-command">${icon("search")}Suchen</button>
    </div>
  </section>`;
}

function alertStrip(person, myOpen, pool, todayList) {
  const alerts = [];
  const overdue = myOpen.filter((task) => task.dueDate && task.dueDate < todayISO());
  const blocked = store.db.tasks.filter((task) => task.blocked && isOpen(task) && canSeeTask(task, person));
  const ack = store.db.messages.filter((message) => canSeeMessage(message, person) && message.requiresAck && !(message.ackedBy || []).includes(person.id));
  const requests = requestTasks(person);

  if (overdue.length) {
    alerts.push(`<div class="alert-strip crit">${icon("alert")}<span><strong>${overdue.length} überfällig:</strong> ${esc(overdue[0].title)}${overdue.length > 1 ? ` und ${overdue.length - 1} weitere` : ""}</span><span class="spacer"></span><a class="link" href="#/tasks?status=open">Ansehen</a></div>`);
  }
  if (requests.length) {
    alerts.push(`<div class="alert-strip warn">${icon("mail")}<span><strong>${requests.length} Anfrage${requests.length === 1 ? "" : "n"}:</strong> ${esc(requests[0].title)}</span><span class="spacer"></span><a class="link" href="#/tasks?tab=requests">Ansehen</a></div>`);
  }
  if (ack.length) {
    alerts.push(`<div class="alert-strip warn">${icon("mail")}<span><strong>${ack.length} Nachricht${ack.length === 1 ? "" : "en"} zu bestätigen</strong></span><span class="spacer"></span><a class="link" href="#/messages">Ansehen</a></div>`);
  }
  if (blocked.length) {
    alerts.push(`<div class="alert-strip crit">${icon("alert")}<span><strong>${blocked.length} blockiert:</strong> ${esc(blocked[0].title)}</span><span class="spacer"></span><a class="link" href="#/tasks?status=open">Ansehen</a></div>`);
  }
  if (can("finance.view", { person })) {
    const receipts = store.db.receipts.filter((receipt) => receipt.status === "submitted");
    if (receipts.length) {
      alerts.push(`<div class="alert-strip info">${icon("receipt")}<span><strong>${receipts.length} Beleg${receipts.length === 1 ? "" : "e"} zu prüfen</strong></span><span class="spacer"></span><a class="link" href="#/finance?tab=receipts">Prüfen</a></div>`);
    }
  }
  if (!alerts.length) return "";
  return `<div class="dash-alerts">${alerts.slice(0, 4).join("")}</div>`;
}

function eventLine(event) {
  return `<div class="today-item">
    <span class="today-time">${event.start ? esc(event.start) : "ganztägig"}</span>
    <span class="dot" style="color:${event.areaId ? "var(--brand)" : "var(--muted)"}"></span>
    <div class="today-main">
      <strong><a href="#/events/${attr(event.id)}" style="color:inherit;text-decoration:none">${esc(event.title)}</a></strong>
      <div class="sub">${event.room ? `${esc(event.room)} · ` : ""}${esc(eventStatusChip(event.status).replace(/<[^>]+>/g, ""))}</div>
    </div>
  </div>`;
}

function teamDashboard(person) {
  const myOpen = myTasks(person);
  const requests = requestTasks(person);
  const pool = poolTasks(person);
  const todayList = todayEvents(person);
  const upcoming = upcomingEvents(person, 7);
  const areas = myAreas(person);
  const stats = [
    statCard("Meine offenen Aufgaben", myOpen.length, requests.length ? `${requests.length} Anfrage${requests.length === 1 ? "" : "n"}` : "alles im Blick", myOpen.some((task) => task.dueDate && task.dueDate < todayISO()) ? "crit" : ""),
    statCard("Heute", todayList.length, todayList.length ? "Termine und Einsätze" : "keine Termine", todayList.length ? "ok" : ""),
    statCard("Mitmachen", pool.length, pool.length ? "Aufgaben warten auf jemanden" : "gerade alles verteilt", pool.length ? "warn" : "ok"),
    statCard("Nächste 7 Tage", upcoming.length, "Termine im Kalender", ""),
  ].join("");

  const myList = myOpen.slice(0, 6).map((task) => taskRow(task, { actions: taskActions(task, person) })).join("");
  const poolList = pool.slice(0, 5).map((task) => `<div class="pool-item">
    <div class="main">
      <div class="title"><a href="#/tasks/${attr(task.id)}" style="color:inherit;text-decoration:none;font-weight:600">${esc(task.title)}</a></div>
      <div class="sub">${areaChip(task.areaId)} ${task.dueDate ? ` · ${esc(relativeDue(task.dueDate).text)}` : ""}</div>
    </div>
    <button type="button" class="btn btn-sm" data-action="claim-task" data-id="${attr(task.id)}">Ich mach das</button>
  </div>`).join("");

  const areaTiles = areas.slice(0, 8).map((area) => {
    const myRole = areaRole(area.id, person.id);
    const open = store.db.tasks.filter((task) => task.areaId === area.id && isOpen(task)).length;
    return `<a class="area-card" href="#/areas/${attr(area.id)}" style="--area-color:${attr(area.color)};min-height:0">
      <div class="area-top"><span class="area-short">${esc(area.short)}</span><h3>${esc(area.name)}</h3></div>
      <div class="area-stats"><span class="stat-mini ${open ? "warn" : "ok"}">${open} offen</span>${myRole ? `<span class="stat-mini ok">${esc(myRole === "lead" ? "Zuständig" : myRole === "deputy" ? "Vertretung" : "Teil")}</span>` : ""}</div>
    </a>`;
  }).join("");

  const activity = store.db.activity.slice(0, 5).map((entry) => `<div class="activity-item">
    ${icon("activity")}
    <div><strong>${esc(personName(entry.personId))}</strong> ${esc(entry.text)}<time>${esc(formatTime(entry.at.slice(11, 16)))} · ${esc(formatDate(entry.at.slice(0, 10)))}</time></div>
  </div>`).join("");

  return `<div class="page">
    ${teamHero(person)}
    ${alertStrip(person, myOpen, pool, todayList)}
    <div class="stat-grid" style="margin-top:16px">${stats}</div>
    <div class="dash-grid">
      <div class="stack">
        <section class="card card-pad">
          <div class="card-head"><h2>Heute</h2><a class="link" href="#/calendar">Kalender</a></div>
          ${todayList.length ? `<div class="today-list">${todayList.map(eventLine).join("")}</div>` : emptyState("calendar", "Heute ist nichts geplant", "Vielleicht ist das ein guter Tag für die Aufgaben, die schon lange warten.")}
          ${upcoming.length ? `<div class="divider"></div><div class="row-between"><span class="small muted">Demnächst</span><a class="link small" href="#/calendar">Alle Termine</a></div><div class="today-list">${upcoming.slice(0, 3).map(eventLine).join("")}</div>` : ""}
        </section>
        <section class="card card-pad">
          <div class="card-head"><h2>Meine Aufgaben</h2><div class="row"><span class="task-count">${myOpen.length}</span><a class="link small" href="#/tasks">Alle</a></div></div>
          ${myList || emptyState("check-circle", "Nichts offen", "Du bist auf dem Stand. Schau gern bei „Mitmachen“ vorbei.")}
        </section>
      </div>
      <div class="stack">
        <section class="card card-pad">
          <div class="card-head"><h2>Mitmachen</h2><span class="chip">${pool.length} frei</span></div>
          ${poolList || emptyState("users", "Alles verteilt", "Gerade sucht niemand Unterstützung.")}
          <div class="row" style="margin-top:10px"><a class="btn btn-sm" href="#/tasks?tab=pool">Alle freien Aufgaben</a></div>
        </section>
        <section class="card card-pad">
          <div class="card-head"><h2>Meine Bereiche</h2><a class="link small" href="#/areas">Alle</a></div>
          ${areaTiles ? `<div class="grid grid-2" style="gap:8px">${areaTiles}</div>` : emptyState("grid", "Noch kein Bereich", "Tritt einem Bereich bei, um Aufgaben zu sehen.")}
        </section>
        <section class="card card-pad">
          <div class="card-head"><h2>Zuletzt passiert</h2></div>
          ${activity || `<p class="muted small">Noch keine Aktivität.</p>`}
        </section>
      </div>
    </div>
  </div>`;
}

function shiftDashboard(person) {
  const today = todayISO();
  const myShifts = store.db.tasks.filter((task) => task.assigneeId === person.id && task.kind === "shift" && task.date >= today && task.status !== "cancelled").sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const requests = requestTasks(person);
  const openShifts = store.db.tasks.filter((task) => task.kind === "shift" && !task.assigneeId && task.date >= today && isOpen(task) && (task.tags || []).some((tag) => (person.skills || []).includes(tag))).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  const monthEntries = store.db.timeEntries.filter((entry) => entry.personId === person.id && entry.date.startsWith(monthKey(today)));
  const minutes = monthEntries.reduce((total, entry) => total + Math.max(0, (Number(entry.end.slice(0, 2)) * 60 + Number(entry.end.slice(3))) - (Number(entry.start.slice(0, 2)) * 60 + Number(entry.start.slice(3))) - (entry.breakMinutes || 0)), 0);
  const stats = [
    statCard("Heute", myShifts.filter((task) => task.date === today).length, "Einsätze", ""),
    statCard("Anfragen", requests.length, "warten auf Antwort", requests.length ? "warn" : ""),
    statCard("Offene Schichten", openShifts.length, "in deinem Bereich", openShifts.length ? "warn" : "ok"),
    statCard("Diesen Monat", formatDuration(minutes), "erfasste Zeit", ""),
  ].join("");
  return `<div class="page">
    <section class="dash-hero">
      <div><div class="page-kicker">${esc(formatDateLong(today))}</div><h1>${esc(greeting())}, ${esc(person.name)}.</h1><p class="date-line">Deine Einsätze und Zeiten auf einen Blick.</p></div>
      <div class="hero-actions"><a class="btn btn-primary" href="#/shifts">${icon("calendar-check")}Meine Einsätze</a><a class="btn" href="#/time">${icon("clock")}Zeiten</a></div>
    </section>
    ${alertStrip(person, myShifts, openShifts, [])}
    <div class="stat-grid" style="margin-top:16px">${stats}</div>
    <div class="dash-grid">
      <div class="stack">
        <section class="card card-pad"><div class="card-head"><h2>Deine nächsten Einsätze</h2><a class="link small" href="#/shifts">Alle</a></div>
          ${myShifts.length ? myShifts.slice(0, 5).map((task) => `<div class="today-item"><span class="today-time">${esc(formatDate(task.date, { short: true }))}</span><div class="today-main"><strong>${esc(task.title)}</strong><div class="sub">${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))} · ${esc(areaName(task.areaId))}</div></div>${task.request === "asked" ? `<span class="chip warn">Anfrage</span>` : `<span class="chip ok">Zugesagt</span>`}</div>`).join("") : emptyState("calendar", "Keine Einsätze geplant", "Offene Schichten findest du unten.")}
        </section>
        <section class="card card-pad"><div class="card-head"><h2>Offene Schichten</h2><span class="chip">${openShifts.length}</span></div>
          ${openShifts.length ? openShifts.slice(0, 5).map((task) => `<div class="pool-item"><div class="main"><strong>${esc(task.title)}</strong><div class="sub">${esc(formatDate(task.date, { weekday: true }))} · ${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))} · ${esc(areaName(task.areaId))}</div></div><button type="button" class="btn btn-sm btn-primary" data-action="claim-task" data-id="${attr(task.id)}">Übernehmen</button></div>`).join("") : emptyState("check-circle", "Nichts offen", "Gerade fehlt niemand.")}
        </section>
      </div>
      <div class="stack">
        <section class="card card-pad"><div class="card-head"><h2>Anfragen an dich</h2><span class="chip">${requests.length}</span></div>
          ${requests.length ? requests.map((task) => `<div class="stack-sm" style="padding:9px 0;border-top:1px solid var(--line)"><strong>${esc(task.title)}</strong><div class="small muted">${esc(formatDate(task.date || task.dueDate || today, { weekday: true }))}${task.start ? ` · ${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))}` : ""}</div><div class="row"><button type="button" class="btn btn-sm btn-primary" data-action="respond-task" data-id="${attr(task.id)}" data-response="accepted">Zusagen</button><button type="button" class="btn btn-sm" data-action="respond-task" data-id="${attr(task.id)}" data-response="declined">Absagen</button></div></div>`).join("") : emptyState("mail", "Keine Anfragen", "Niemand wartet gerade auf eine Antwort.")}
        </section>
        <section class="card card-pad"><div class="card-head"><h2>Meine Zeiten</h2><a class="link small" href="#/time">Öffnen</a></div><p class="muted small">Erfasste Zeit diesen Monat: <strong>${esc(formatDuration(minutes))}</strong></p>${progressBar(minutes, 40 * 60)}<p class="tiny muted" style="margin-top:6px">Stundenzettel am Monatsende an Personal schicken.</p></section>
      </div>
    </div>
  </div>`;
}

function projectDashboard(person) {
  const myOpen = myTasks(person);
  const projects = store.db.funding.filter((project) => (person.projects || []).includes(project.name));
  const stats = [
    statCard("Meine Aufgaben", myOpen.length, "offen", myOpen.some((task) => task.dueDate && task.dueDate < todayISO()) ? "crit" : ""),
    statCard("Projekt", projects.length, projects.map((project) => project.name).join(", ") || "noch keins", ""),
    statCard("Nächste Frist", myOpen.filter((task) => task.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]?.dueDate ? formatDate(myOpen.filter((task) => task.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0].dueDate) : "–", "eigene Aufgabe", ""),
  ].join("");
  return `<div class="page">
    <section class="dash-hero"><div><div class="page-kicker">${esc(formatDateLong(todayISO()))}</div><h1>${esc(greeting())}, ${esc(person.name)}.</h1><p class="date-line">Dein Projekt, deine Aufgaben, dein Tempo.</p></div><div class="hero-actions"><button type="button" class="btn btn-primary" data-action="quick-add" data-type="task">${icon("plus")}Aufgabe</button><a class="btn" href="#/project">${icon("folder")}Mein Projekt</a></div></section>
    <div class="stat-grid" style="margin-top:16px">${stats}</div>
    <section class="card card-pad" style="margin-top:16px"><div class="card-head"><h2>Meine Aufgaben</h2><a class="link small" href="#/tasks">Alle</a></div>${myOpen.length ? myOpen.slice(0, 8).map((task) => taskRow(task, { actions: taskActions(task, person) })).join("") : emptyState("check-circle", "Nichts offen", "Du kannst selbst Aufgaben anlegen.")}</section>
  </div>`;
}

export function renderDashboard() {
  const person = user();
  if (!person) return { html: "", title: "Start" };
  if (person.access === "shift") {
    return { html: shiftDashboard(person), title: "Start", crumbs: [{ label: "Start" }] };
  }
  if (person.access === "project") {
    return { html: projectDashboard(person), title: "Start", crumbs: [{ label: "Start" }] };
  }
  return { html: teamDashboard(person), title: "Start", crumbs: [{ label: "Start" }] };
}
