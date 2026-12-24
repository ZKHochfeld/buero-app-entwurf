/* Aufgaben: Liste (Meine / Mitmachen / Anfragen / Alle) und Detailseite. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeTask, canSeeEvent, visibleAreas, areaRole } from "../../core/permissions.js";
import { todayISO, addDays, formatDate, relativeDue, formatDateLong, formatTimestamp, formatDuration } from "../../core/format.js";
import { TASK_SORT, TASK_STATUS, PRIORITY } from "../../core/labels.js";
import {
  taskRow, taskCheck, taskMeta, areaChip, areaName, personName, avatar, dueChip,
  priorityChip, statusChip, kindChip, requestChip, emptyState, notice, segmented,
  tabs, field, textareaField, selectField, checkboxField, personOptions, areaOptions,
  eventOptions, taskChecklistProgress, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage, notFoundPage } from "../shared.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

function skillMatch(task, person) {
  const skills = person.skills || [];
  return (task.tags || []).some((tag) => skills.includes(tag));
}

function poolFor(person) {
  const all = store.db.tasks.filter((task) => !task.assigneeId && isOpen(task));
  if (person.access === "shift") {
    return all.filter((task) => task.kind === "shift" && skillMatch(task, person));
  }
  if (person.access === "project") {
    return all.filter((task) => task.planId && store.db.plans.find((plan) => plan.id === task.planId)?.areaId === "fm");
  }
  return all.filter((task) => canSeeTask(task, person));
}

function myTasks(person) {
  return store.db.tasks.filter((task) => task.assigneeId === person.id && isOpen(task) && task.request !== "asked");
}

function requests(person) {
  return store.db.tasks.filter((task) => task.assigneeId === person.id && task.request === "asked" && isOpen(task));
}

function matchesDue(task, due) {
  if (!due) return true;
  const date = task.dueDate || task.date;
  if (due === "none") return !date;
  if (!date) return false;
  if (due === "over") return date < todayISO();
  return date >= todayISO() && date <= addDays(todayISO(), Number(due));
}

function taskActions(task, person) {
  if (task.assigneeId === person.id && task.request === "asked") {
    return `<button type="button" class="btn btn-sm btn-primary" data-action="respond-task" data-id="${attr(task.id)}" data-response="accepted">Zusagen</button>
      <button type="button" class="btn btn-sm" data-action="respond-task" data-id="${attr(task.id)}" data-response="declined">Absagen</button>`;
  }
  if (task.assigneeId === person.id && isOpen(task)) {
    return `<button type="button" class="btn btn-sm btn-primary" data-action="complete-task" data-id="${attr(task.id)}">Erledigt</button>`;
  }
  if (!task.assigneeId && can("tasks.claim", { person })) {
    return `<button type="button" class="btn btn-sm" data-action="claim-task" data-id="${attr(task.id)}">Ich mach das</button>`;
  }
  return "";
}

export function renderTasks({ query = {} } = {}) {
  const person = user();
  if (!person) return { html: "", title: "Aufgaben" };
  const defaults = store.ui.filters.tasks;
  const f = {
    ...defaults,
    ...(query.tab ? { tab: query.tab } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.area ? { area: query.area } : {}),
  };
  const allowedTabs = person.access === "team"
    ? ["mine", "pool", "requests", "all"]
    : person.access === "shift"
      ? ["mine", "pool", "requests"]
      : ["mine", "requests"];
  if (!allowedTabs.includes(f.tab)) f.tab = "mine";
  if (!["open", "done", "all"].includes(f.status)) f.status = "open";

  let list;
  if (f.tab === "mine") list = myTasks(person);
  else if (f.tab === "pool") list = poolFor(person);
  else if (f.tab === "requests") list = requests(person);
  else list = store.db.tasks.filter((task) => canSeeTask(task, person));

  if (f.status === "open") list = list.filter(isOpen);
  else if (f.status === "done") list = list.filter((task) => task.status === "done" || task.status === "cancelled");
  if (f.area) list = list.filter((task) => task.areaId === f.area);
  list = list.filter((task) => matchesDue(task, f.due));

  const sort = f.sort || "due";
  const dateOf = (task) => task.dueDate || task.date || "9999-99-99";
  list = list.slice().sort((a, b) => {
    if (sort === "newest") return String(b.createdAt).localeCompare(String(a.createdAt));
    if (sort === "priority") {
      const rank = { high: 0, normal: 1, low: 2 };
      return (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1) || dateOf(a).localeCompare(dateOf(b));
    }
    if (sort === "area") return areaName(a.areaId).localeCompare(areaName(b.areaId), "de") || dateOf(a).localeCompare(dateOf(b));
    if (sort === "assignee") return (a.assigneeId ? personName(a.assigneeId) : "zzz").localeCompare(b.assigneeId ? personName(b.assigneeId) : "zzz", "de") || dateOf(a).localeCompare(dateOf(b));
    return dateOf(a).localeCompare(dateOf(b));
  });

  const tabItems = [
    { id: "mine", label: "Meine Aufgaben", badge: myTasks(person).length },
    { id: "pool", label: person.access === "shift" ? "Offene Schichten" : "Mitmachen", badge: poolFor(person).length },
    ...(person.access !== "project" ? [{ id: "requests", label: "Anfragen", badge: requests(person).length }] : []),
    ...(person.access === "team" ? [{ id: "all", label: "Alle" }] : []),
  ];
  const areas = visibleAreas(person);
  const filterBar = `<div class="task-filters">
    <label class="filter-pill">${icon("filter")}<select data-change="task-filter" data-key="status" aria-label="Status filtern" style="border:0;background:transparent;min-height:24px;padding:0;width:auto">
      <option value="open" ${f.status === "open" ? "selected" : ""}>Offen</option>
      <option value="done" ${f.status === "done" ? "selected" : ""}>Erledigt</option>
      <option value="all" ${f.status === "all" ? "selected" : ""}>Alle</option>
    </select></label>
    ${areas.length > 1 ? `<label class="filter-pill">${icon("grid")}<select data-change="task-filter" data-key="area" aria-label="Bereich filtern" style="border:0;background:transparent;min-height:24px;padding:0;width:auto"><option value="">Alle Bereiche</option>${areas.map((area) => `<option value="${attr(area.id)}" ${f.area === area.id ? "selected" : ""}>${esc(area.name)}</option>`).join("")}</select></label>` : ""}
    <label class="filter-pill">${icon("clock")}<select data-change="task-filter" data-key="due" aria-label="Frist filtern" style="border:0;background:transparent;min-height:24px;padding:0;width:auto">
      <option value="">Alle Fristen</option>
      <option value="over" ${f.due === "over" ? "selected" : ""}>Überfällig</option>
      <option value="7" ${f.due === "7" ? "selected" : ""}>Nächste 7 Tage</option>
      <option value="14" ${f.due === "14" ? "selected" : ""}>Nächste 14 Tage</option>
      <option value="none" ${f.due === "none" ? "selected" : ""}>Ohne Frist</option>
    </select></label>
    <label class="filter-pill">${icon("list")}<select data-change="task-filter" data-key="sort" aria-label="Sortieren" style="border:0;background:transparent;min-height:24px;padding:0;width:auto">${Object.entries(TASK_SORT).map(([value, label]) => `<option value="${value}" ${sort === value ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></label>
    <div class="spacer"></div>
    ${can("tasks.create", { person }) ? `<button type="button" class="btn btn-primary" data-action="quick-add" data-type="task" ${f.area ? `data-area="${attr(f.area)}"` : ""}>${icon("plus")}Aufgabe</button>` : ""}
  </div>`;

  const listHtml = list.length ? `<section class="card task-list-card">${list.map((task) => taskRow(task, { actions: taskActions(task, person) })).join("")}</section>` : emptyState(
    f.tab === "pool" ? "users" : "check-circle",
    f.tab === "pool" ? "Gerade ist alles verteilt" : f.status === "done" ? "Noch nichts erledigt" : "Nichts offen",
    f.tab === "pool" ? "Wenn dir etwas auffällt, lege eine Aufgabe für alle an." : "Du bist auf dem Stand.",
    can("tasks.create", { person }) ? `<button type="button" class="btn btn-sm" data-action="quick-add" data-type="task">Aufgabe anlegen</button>` : "",
  );

  return {
    html: `<div class="page">
      <header class="page-header">
        <div><div class="page-kicker">Aufgaben</div><h1>${f.tab === "pool" ? "Mitmachen" : f.tab === "requests" ? "Anfragen an dich" : f.tab === "all" ? "Alle Aufgaben" : "Meine Aufgaben"}</h1><p>${f.tab === "pool" ? "Was noch niemand übernommen hat. Nimm dir, was passt – niemand muss fragen." : f.tab === "requests" ? "Anfragen, die auf deine Antwort warten." : f.tab === "all" ? "Alle Aufgaben, die du sehen darfst." : "Was bei dir liegt, nach Frist sortiert."}</p></div>
      </header>
      ${tabs(tabItems, f.tab, "tasks")}
      ${filterBar}
      ${listHtml}
    </div>`,
    title: "Aufgaben",
    crumbs: [{ label: "Aufgaben" }],
  };
}

export function renderTask({ params = {} } = {}) {
  const person = user();
  const task = store.db.tasks.find((entry) => entry.id === params.id);
  if (!task) return notFoundPage("Aufgabe");
  if (!canSeeTask(task, person)) return forbiddenPage("Aufgabe nicht sichtbar", "Diese Aufgabe liegt in einem Bereich, den du nicht sehen darfst.");
  const area = store.db.areas.find((entry) => entry.id === task.areaId);
  const plan = store.db.plans.find((entry) => entry.id === task.planId);
  const event = store.db.events.find((entry) => entry.id === task.eventId);
  const assignee = store.db.people.find((entry) => entry.id === task.assigneeId);
  const related = store.db.tasks.filter((entry) => entry.id !== task.id && ((task.planId && entry.planId === task.planId) || (task.eventId && entry.eventId === task.eventId))).slice(0, 6);
  const isMine = task.assigneeId === person.id;
  const open = isOpen(task);
  const isShift = task.kind === "shift";
  const canEdit = isMine || can("tasks.assign", { person, areaId: task.areaId });
  const canDelete = can("tasks.delete", { person, task });

  const actions = [];
  if (task.request === "asked" && isMine) {
    actions.push(`<button type="button" class="btn btn-primary" data-action="respond-task" data-id="${attr(task.id)}" data-response="accepted">${icon("check")}Zusagen</button>`);
    actions.push(`<button type="button" class="btn" data-action="respond-task" data-id="${attr(task.id)}" data-response="declined">Absagen</button>`);
  } else if (!task.assigneeId && open && can("tasks.claim", { person })) {
    actions.push(`<button type="button" class="btn btn-primary" data-action="claim-task" data-id="${attr(task.id)}">${icon("user-plus")}Ich mach das</button>`);
  } else if (isMine && open) {
    actions.push(`<button type="button" class="btn btn-primary" data-action="complete-task" data-id="${attr(task.id)}">${icon("check")}Erledigt</button>`);
  }
  if (isMine && open) {
    actions.push(`<button type="button" class="btn" data-action="toggle-block" data-id="${attr(task.id)}">${task.blocked ? `${icon("unlock")}Geht weiter` : `${icon("lock")}Blockiert`}</button>`);
  }
  if (canEdit) actions.push(`<button type="button" class="btn" data-action="open-task-edit" data-id="${attr(task.id)}">${icon("edit")}Bearbeiten</button>`);
  if (task.status === "done" || task.status === "cancelled") actions.push(`<button type="button" class="btn" data-action="reopen-task" data-id="${attr(task.id)}">${icon("undo")}Wieder öffnen</button>`);
  if (canDelete) actions.push(`<button type="button" class="btn btn-danger" data-action="delete-task" data-id="${attr(task.id)}">${icon("trash")}Löschen</button>`);

  const checklist = (task.checklist || []).length ? `<section class="card card-pad" style="margin-top:14px"><div class="card-head"><h2>Checkliste</h2><span class="chip">${taskChecklistProgress(task)}</span></div><ul class="checklist">${task.checklist.map((item, index) => `<li><label><input type="checkbox" data-change="toggle-checklist" data-task="${attr(task.id)}" data-index="${index}" ${item.done ? "checked" : ""}> <span class="${item.done ? "done" : ""}">${esc(item.text)}</span></label></li>`).join("")}</ul></section>` : "";

  const comments = (task.comments || []).length
    ? `<div class="stack-sm">${task.comments.map((comment) => `<div class="comment-item">${avatar(comment.personId, "avatar-sm")}<div class="main"><strong>${esc(personName(comment.personId))}</strong> <span class="sub">${esc(formatTimestamp(comment.at))}</span><div>${esc(comment.text)}</div></div></div>`).join("")}</div>`
    : `<p class="muted small">Noch keine Kommentare.</p>`;

  const history = (task.history || []).length
    ? `<ul class="timeline">${task.history.slice().reverse().map((entry) => `<li class="timeline-item"><span class="timeline-dot"></span><span class="tl-time">${esc(formatTimestamp(entry.at).split(", ").pop())}</span><div class="tl-main"><strong>${esc(personName(entry.personId))}</strong> <span class="sub">${esc(entry.text)}</span></div></li>`).join("")}</ul>`
    : `<p class="muted small">Noch kein Verlauf.</p>`;

  const side = `<div class="stack">
    <section class="card card-pad">
      <h2 style="margin-bottom:10px">Details</h2>
      <dl class="meta-block">
        <div class="meta-row"><dt>Bereich</dt><dd>${area ? areaChip(area.id) : "–"}</dd></div>
        <div class="meta-row"><dt>Person</dt><dd>${assignee ? `<span class="row" style="gap:6px">${avatar(assignee, "avatar-sm")}${esc(assignee.name)}</span>` : `<span class="chip warn">noch frei</span>`}</dd></div>
        <div class="meta-row"><dt>Art</dt><dd>${esc(TASK_STATUS[task.status])}${task.kind !== "task" ? ` · ${esc(task.kind === "shift" ? "Einsatz" : "Einkauf")}` : ""}</dd></div>
        <div class="meta-row"><dt>Frist</dt><dd>${task.dueDate ? `${esc(formatDate(task.dueDate, { weekday: true, year: true }))} ${dueChip(task.dueDate)}` : "ohne Frist"}</dd></div>
        ${isShift ? `<div class="meta-row"><dt>Einsatz</dt><dd>${esc(formatDate(task.date, { weekday: true, year: true }))}<br>${esc(task.start || "")}–${esc(task.end || "")} Uhr</dd></div>` : ""}
        <div class="meta-row"><dt>Priorität</dt><dd>${esc(PRIORITY[task.priority] || "Normal")}</dd></div>
        ${plan ? `<div class="meta-row"><dt>Planung</dt><dd><a href="#/areas/${attr(plan.areaId)}?tab=tasks">${esc(plan.title)}</a></dd></div>` : ""}
        ${event ? `<div class="meta-row"><dt>Termin</dt><dd><a href="#/events/${attr(event.id)}">${esc(event.title)}</a><br><span class="muted">${esc(formatDate(event.date, { weekday: true, year: true }))}</span></dd></div>` : ""}
        ${task.fundingId ? `<div class="meta-row"><dt>Förderprojekt</dt><dd><a href="#/funding?project=${attr(task.fundingId)}">Projekt öffnen</a></dd></div>` : ""}
        <div class="meta-row"><dt>Angelegt</dt><dd>${esc(formatTimestamp(task.createdAt))}${task.createdBy ? ` von ${esc(personName(task.createdBy))}` : ""}</dd></div>
      </dl>
      ${task.blocked ? notice(`<strong>Blockiert:</strong> ${esc(task.blocked.reason)}<br><span class="small">von ${esc(personName(task.blocked.by))}, ${esc(formatTimestamp(task.blocked.at))}</span>`, "crit", "lock") : ""}
    </section>
    ${related.length ? `<section class="card card-pad"><div class="card-head"><h2>Gehört dazu</h2></div>${related.map((entry) => `<div class="list-item compact"><div class="main"><a class="title" href="#/tasks/${attr(entry.id)}" style="text-decoration:none">${esc(entry.title)}</a><div class="sub">${esc(areaName(entry.areaId))}${entry.dueDate ? ` · ${esc(formatDate(entry.dueDate))}` : ""}</div></div>${statusChip(entry.status)}</div>`).join("")}</section>` : ""}
    ${isShift ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Zeit und Lohn</h2><p class="small muted">Einsatz am ${esc(formatDate(task.date, { weekday: true, year: true }))}, ${esc(task.start || "")}–${esc(task.end || "")} Uhr.</p><div class="row"><a class="btn btn-sm" href="#/time">Zeit erfassen</a><a class="btn btn-sm" href="#/time">Stundenzettel</a></div></section>` : ""}
    ${task.kind === "purchase" ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Einkauf</h2><p class="small muted">Diese Aufgabe gehört zum Einkauf. Dort kannst du Artikel eintragen und den Beleg erfassen.</p><a class="btn btn-sm" href="#/shopping?task=${attr(task.id)}">Zum Einkauf</a></section>` : ""}
  </div>`;

  return {
    html: `<div class="page">
      <div class="row" style="margin-bottom:14px"><a class="link small" href="#/tasks">← Alle Aufgaben</a></div>
      <div class="task-hero">
        ${taskCheck(task)}
        <div style="flex:1;min-width:220px">
          <h1>${esc(task.title)}</h1>
          <div class="task-sub">${area ? areaChip(area.id) : ""} ${taskMeta(task)}</div>
          <div class="chips" style="margin-top:8px">${statusChip(task.status)}${priorityChip(task.priority)}${kindChip(task.kind)}${requestChip(task.request)}${task.blocked ? `<span class="chip crit">${icon("alert")}blockiert</span>` : ""}</div>
        </div>
      </div>
      <div class="row" style="margin:14px 0 18px">${actions.join("")}</div>
      <div class="task-detail-grid">
        <div class="stack">
          <section class="card card-pad"><h2 style="margin-bottom:8px">Worum geht es?</h2>${task.description ? `<p style="white-space:pre-wrap">${esc(task.description)}</p>` : `<p class="muted">Keine Beschreibung eingetragen.</p>`}</section>
          ${checklist}
          <section class="card card-pad"><div class="card-head"><h2>Kommentare</h2><span class="chip">${(task.comments || []).length}</span></div>${comments}
            <form data-form="task-comment" data-task="${attr(task.id)}" style="margin-top:12px"><div class="field"><span>Kommentar</span><textarea name="text" rows="3" required placeholder="Rückfrage, Hinweis oder Übergabe …"></textarea></div><div class="form-actions"><button class="btn btn-primary" type="submit">Senden</button></div></form>
          </section>
          <section class="card card-pad"><div class="card-head"><h2>Verlauf</h2></div>${history}</section>
        </div>
        ${side}
      </div>
    </div>`,
    title: task.title,
    crumbs: [{ label: "Aufgaben", to: "/tasks" }, { label: task.title }],
  };
}
