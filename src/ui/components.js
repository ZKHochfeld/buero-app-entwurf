/* Wiederverwendbare HTML-Bausteine. Alle Ausgaben werden escaped. */

import { icon } from "./icons.js";
import { esc, attr, initials, colorFor } from "../core/util.js";
import {
  formatDate, formatEuro, formatTimeRange, relativeDue, todayISO, eventEndDate,
  formatTime, isOvernight,
} from "../core/format.js";
import {
  TASK_STATUS, TASK_KIND, PRIORITY, REQUEST, EVENT_STATUS, EVENT_CALENDARS,
  PAYMENT, RECEIPT_STATUS, SETLIST_STATUS, CONTRACT_STATUS, TIMESHEET_STATUS,
  INVENTORY_CONDITION, BOOKING_CATEGORIES,
} from "../core/labels.js";
import { areaById, personById, areaRole, ROLE_LABELS, ACCESS_LABELS, canSeePersonSensitive } from "../core/permissions.js";
import { store } from "../core/store.js";

export { icon };

export function personName(id) {
  return personById(id)?.name || "Niemand";
}

export function areaName(id) {
  return areaById(id)?.name || "Ohne Bereich";
}

export function areaColor(id) {
  return areaById(id)?.color || "var(--brand)";
}

export function avatar(personOrId, size = "") {
  const person = typeof personOrId === "string" ? personById(personOrId) : personOrId;
  if (!person) {
    return `<span class="avatar ${size}" aria-hidden="true">?</span>`;
  }
  const color = person.color || colorFor(person.id);
  return `<span class="avatar ${size}" style="background:${attr(color)};color:#fff;border-color:var(--surface)" title="${attr(person.name)}" aria-label="${attr(person.name)}">${esc(initials(person.name))}</span>`;
}

export function avatarStack(ids, max = 4) {
  const people = (ids || []).map(personById).filter(Boolean);
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return `<span class="avatar-stack">${shown.map((person) => avatar(person, "avatar-sm")).join("")}${rest > 0 ? `<span class="avatar avatar-sm" style="background:var(--surface-2);color:var(--muted)">+${rest}</span>` : ""}</span>`;
}

export function chip(text, tone = "", extra = "") {
  return `<span class="chip ${tone}" ${extra}>${text}</span>`;
}

export function roleBadge(role) {
  if (!role) return `<span class="chip outline">nicht dabei</span>`;
  const cls = role === "lead" ? "role-lead" : role === "deputy" ? "role-deputy" : "role-member";
  return `<span class="role-badge ${cls}">${esc(ROLE_LABELS[role] || role)}</span>`;
}

export function accessChip(access) {
  const tone = access === "team" ? "" : access === "shift" ? "warn" : "violet";
  return chip(esc(ACCESS_LABELS[access] || access), tone);
}

export function areaChip(areaId) {
  const area = areaById(areaId);
  if (!area) return "";
  return `<span class="chip" style="background:color-mix(in srgb, ${attr(area.color)} 14%, transparent);color:${attr(area.color)}">${esc(area.name)}</span>`;
}

export function calendarChip(calendar) {
  const meta = EVENT_CALENDARS[calendar] || EVENT_CALENDARS.events;
  return `<span class="chip outline"><span class="dot" style="color:${meta.color}"></span>${esc(meta.label)}</span>`;
}

export function dueChip(date, { empty = true } = {}) {
  if (!date) return empty ? `<span class="chip outline">ohne Frist</span>` : "";
  const relative = relativeDue(date);
  const tone = relative.tone === "crit" ? "crit" : relative.tone === "warn" ? "warn" : "";
  return `<span class="chip ${tone}">${icon("clock")}${esc(relative.text)}</span>`;
}

export function priorityChip(priority) {
  if (priority === "high") return `<span class="chip crit">${icon("flag")}Hoch</span>`;
  if (priority === "low") return `<span class="chip outline">Niedrig</span>`;
  return "";
}

export function statusChip(status) {
  const tone = status === "done" ? "ok" : status === "doing" ? "info" : status === "cancelled" ? "outline" : "";
  return `<span class="chip ${tone}">${esc(TASK_STATUS[status] || status)}</span>`;
}

export function kindChip(kind) {
  if (kind === "task") return "";
  return `<span class="chip ${kind === "shift" ? "violet" : "warn"}">${esc(TASK_KIND[kind] || kind)}</span>`;
}

export function requestChip(request) {
  if (!request) return "";
  const tone = request === "accepted" ? "ok" : request === "declined" ? "crit" : "warn";
  return `<span class="chip ${tone}">${esc(REQUEST[request] || request)}</span>`;
}

export function eventStatusChip(status) {
  const tone = status === "confirmed" ? "ok" : status === "requested" ? "warn" : status === "blocked" ? "crit" : status === "cancelled" ? "outline" : "info";
  return `<span class="chip ${tone}">${esc(EVENT_STATUS[status] || status)}</span>`;
}

export function receiptStatusChip(status) {
  const tone = status === "approved" ? "ok" : status === "clarify" ? "crit" : status === "reimbursed" ? "info" : "warn";
  return `<span class="chip ${tone}">${esc(RECEIPT_STATUS[status] || status)}</span>`;
}

export function timesheetStatusChip(status) {
  const tone = status === "approved" ? "ok" : status === "rejected" ? "crit" : status === "submitted" ? "warn" : "";
  return `<span class="chip ${tone}">${esc(TIMESHEET_STATUS[status] || status)}</span>`;
}

export function conditionChip(condition) {
  const tone = condition === "repair" ? "crit" : condition === "broken" ? "crit" : "ok";
  return `<span class="chip ${tone}">${esc(INVENTORY_CONDITION[condition] || condition)}</span>`;
}

export function contractChip(status) {
  const tone = status === "signed" ? "ok" : status === "draft" || status === "sent" ? "warn" : "outline";
  return `<span class="chip ${tone}">${esc(CONTRACT_STATUS[status] || status)}</span>`;
}

export function setlistChip(status) {
  const tone = status === "submitted" ? "ok" : status === "not-needed" ? "outline" : "warn";
  return `<span class="chip ${tone}">Setlist: ${esc(SETLIST_STATUS[status] || status)}</span>`;
}

export function eventColor(event) {
  if (event?.areaId) return areaColor(event.areaId);
  return (EVENT_CALENDARS[event?.calendar] || EVENT_CALENDARS.events).color;
}

export function eventDateBadge(event) {
  const date = new Date(`${event.date}T12:00`);
  const dow = ["SO", "MO", "DI", "MI", "DO", "FR", "SA"][date.getDay()];
  const month = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."][date.getMonth()];
  return `<span class="event-date" aria-hidden="true"><span class="dow">${dow}</span><span class="day">${date.getDate()}</span><span class="month">${month}</span></span>`;
}

export function eventMeta(event) {
  const items = [];
  if (event.start) items.push(`${icon("clock")}${esc(formatTimeRange(event.start, event.end, isOvernight(event.start, event.end)))}`);
  if (event.room) items.push(`${icon("pin")}${esc(event.room)}`);
  if (event.areaId) items.push(`${icon("grid")}${esc(areaName(event.areaId))}`);
  if (event.category) items.push(`${icon("ticket")}${esc(event.category)}`);
  return `<div class="meta">${items.map((item) => `<span class="meta-item">${item}</span>`).join("")}</div>`;
}

export function taskMeta(task, { showArea = true } = {}) {
  const items = [];
  if (showArea && task.areaId) items.push(`${icon("grid")}${esc(areaName(task.areaId))}`);
  if (task.assigneeId) items.push(`${icon("user")}${esc(personName(task.assigneeId))}`);
  else items.push(`${icon("user")}<em>noch frei</em>`);
  if (task.dueDate) items.push(`${icon("clock")}${esc(relativeDue(task.dueDate).text)}`);
  if (task.kind === "shift" && task.date) items.push(`${icon("calendar")}${esc(formatDate(task.date, { weekday: true }))}, ${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))}`);
  return `<div class="task-meta">${items.join("")}</div>`;
}

export function taskCheck(task, { action = "toggle-task" } = {}) {
  const done = task.status === "done";
  return `<button type="button" class="task-check ${done ? "done" : ""}" data-action="${action}" data-id="${attr(task.id)}" aria-label="${done ? "Als offen markieren" : "Als erledigt markieren"}: ${attr(task.title)}" aria-pressed="${done}">${icon("check")}</button>`;
}

export function taskRow(task, { showArea = true, showCheck = true, actions = "", compact = false } = {}) {
  const overdue = task.status !== "done" && task.dueDate && task.dueDate < todayISO();
  const done = task.status === "done" || task.status === "cancelled";
  const chips = [
    priorityChip(task.priority),
    kindChip(task.kind),
    requestChip(task.request),
    task.blocked ? `<span class="chip crit">${icon("alert")}blockiert</span>` : "",
    task.status === "cancelled" ? `<span class="chip outline">Abgesagt</span>` : "",
    taskChecklistProgress(task),
  ].filter(Boolean).join("");
  return `<div class="task-row ${done ? "done" : ""} ${overdue ? "is-overdue" : ""}" ${compact ? 'style="padding:7px 4px"' : ""}>
    ${showCheck ? taskCheck(task) : ""}
    <div class="task-main">
      <div class="task-title"><a href="#/tasks/${attr(task.id)}">${esc(task.title)}</a></div>
      ${taskMeta(task, { showArea })}
    </div>
    <div class="task-actions">${chips}${actions}</div>
  </div>`;
}

export function progressBar(value, max, tone = "") {
  const total = Number(max) || 0;
  const percent = total > 0 ? Math.min(100, Math.round((Number(value) / total) * 100)) : 0;
  return `<div class="progress ${tone}" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${percent}%"></span></div>`;
}

export function pageHeader({ kicker = "", title = "", subtitle = "", actions = "" }) {
  return `<header class="page-header">
    <div>
      ${kicker ? `<div class="page-kicker">${esc(kicker)}</div>` : ""}
      <h1>${esc(title)}</h1>
      ${subtitle ? `<p>${subtitle}</p>` : ""}
    </div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ""}
  </header>`;
}

export function statCard(label, value, sub = "", tone = "") {
  return `<div class="stat ${tone}">
    <span class="stat-label">${esc(label)}</span>
    <span class="stat-value">${value}</span>
    ${sub ? `<span class="stat-sub">${sub}</span>` : ""}
  </div>`;
}

export function emptyState(iconName, title, text = "", action = "") {
  return `<div class="empty">
    <span class="empty-icon">${icon(iconName)}</span>
    <strong>${esc(title)}</strong>
    ${text ? `<p>${esc(text)}</p>` : ""}
    ${action || ""}
  </div>`;
}

export function notice(text, tone = "info", iconName = "info") {
  return `<div class="notice ${tone}">${icon(iconName)}<div>${text}</div></div>`;
}

export function tabs(items, activeId, group = "") {
  return `<nav class="tabs" role="tablist" aria-label="Ansicht">${items.map((item) => {
    const active = item.id === activeId;
    const badge = item.badge != null ? ` <span class="badge ${item.badgeTone || ""}">${esc(item.badge)}</span>` : "";
    if (item.href) {
      return `<a class="tab ${active ? "active" : ""}" role="tab" aria-selected="${active}" href="${attr(item.href)}">${esc(item.label)}${badge}</a>`;
    }
    return `<button type="button" class="tab ${active ? "active" : ""}" role="tab" aria-selected="${active}" data-action="tab" data-group="${attr(group)}" data-value="${attr(item.id)}">${esc(item.label)}${badge}</button>`;
  }).join("")}</nav>`;
}

export function segmented(items, activeId, action = "set-segment", group = "") {
  return `<div class="segmented" role="group" aria-label="Ansicht">${items.map((item) => `<button type="button" class="${item.id === activeId ? "active" : ""}" data-action="${action}" data-group="${attr(group)}" data-value="${attr(item.id)}" aria-pressed="${item.id === activeId}">${esc(item.label)}</button>`).join("")}</div>`;
}

export function field({ label, name, type = "text", value = "", required = false, placeholder = "", hint = "", attrs = "", className = "" }) {
  return `<label class="field ${className}">
    <span>${esc(label)}${required ? ' <span aria-hidden="true">*</span>' : ""}</span>
    <input type="${attr(type)}" name="${attr(name)}" value="${attr(value)}" ${required ? "required" : ""} placeholder="${attr(placeholder)}" ${attrs}>
    ${hint ? `<span class="hint">${esc(hint)}</span>` : ""}
  </label>`;
}

export function textareaField({ label, name, value = "", required = false, placeholder = "", hint = "", rows = 4, className = "" }) {
  return `<label class="field ${className}">
    <span>${esc(label)}${required ? ' <span aria-hidden="true">*</span>' : ""}</span>
    <textarea name="${attr(name)}" rows="${rows}" ${required ? "required" : ""} placeholder="${attr(placeholder)}">${esc(value)}</textarea>
    ${hint ? `<span class="hint">${esc(hint)}</span>` : ""}
  </label>`;
}

export function selectField({ label, name, value = "", options = [], required = false, placeholder = "", hint = "", className = "" }) {
  return `<label class="field ${className}">
    <span>${esc(label)}${required ? ' <span aria-hidden="true">*</span>' : ""}</span>
    <select name="${attr(name)}" ${required ? "required" : ""}>
      ${placeholder ? `<option value="">${esc(placeholder)}</option>` : ""}
      ${options.map((option) => {
        const val = typeof option === "string" ? option : option.value;
        const text = typeof option === "string" ? option : option.label;
        return `<option value="${attr(val)}" ${String(val) === String(value) ? "selected" : ""}>${esc(text)}</option>`;
      }).join("")}
    </select>
    ${hint ? `<span class="hint">${esc(hint)}</span>` : ""}
  </label>`;
}

export function checkboxField({ label, name, checked = false, value = "1", hint = "", className = "" }) {
  return `<label class="checkbox ${className}">
    <input type="checkbox" name="${attr(name)}" value="${attr(value)}" ${checked ? "checked" : ""}>
    <span>${esc(label)}${hint ? ` <span class="hint">${esc(hint)}</span>` : ""}</span>
  </label>`;
}

export function personOptions(selected = "", { exclude = [], includeInactive = false, placeholder = "" } = {}) {
  return store.db.people
    .filter((person) => (includeInactive || person.active !== false) && !exclude.includes(person.id))
    .sort((a, b) => a.name.localeCompare(b.name, "de"))
    .map((person) => ({ value: person.id, label: `${person.name}${person.access !== "team" ? ` (${ACCESS_LABELS[person.access]})` : ""}` }))
    .concat(placeholder ? [{ value: "", label: placeholder }] : []);
}

export function areaOptions(selected = "", { placeholder = "" } = {}) {
  return store.db.areas
    .filter((area) => !area.archived)
    .sort((a, b) => a.name.localeCompare(b.name, "de"))
    .map((area) => ({ value: area.id, label: area.name }))
    .concat(placeholder ? [{ value: "", label: placeholder }] : []);
}

export function eventOptions(selected = "", { upcomingOnly = true, placeholder = "– kein Termin –" } = {}) {
  const today = todayISO();
  return store.db.events
    .filter((event) => event.calendar !== "vacation" && (!upcomingOnly || eventEndDate(event) >= today))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => ({ value: event.id, label: `${formatDate(event.date)} · ${event.title}` }))
    .concat([{ value: "", label: placeholder }]);
}

export function fundingOptions(selected = "") {
  return store.db.funding
    .filter((project) => project.status === "active")
    .map((project) => ({ value: project.id, label: project.name }))
    .concat([{ value: "", label: "– kein Förderprojekt –" }]);
}

export function categoryOptions(type, selected = "") {
  const list = (BOOKING_CATEGORIES[type] || []).map((category) => ({ value: category, label: category }));
  const options = [{ value: "", label: "– bitte wählen –" }, ...list];
  if (selected && !list.some((option) => option.value === selected)) options.push({ value: selected, label: selected });
  return options;
}

export function accessOptions(selected = "") {
  return Object.entries(ACCESS_LABELS).map(([value, label]) => ({ value, label }));
}

export function roleOptions(selected = "") {
  return Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));
}

export function money(value, { plus = false, tone = false } = {}) {
  const amount = Number(value) || 0;
  const text = `${plus && amount > 0 ? "+" : ""}${formatEuro(amount)}`;
  if (!tone) return text;
  const cls = amount < 0 ? "out" : amount > 0 ? "in" : "";
  return `<span class="${cls}">${esc(text)}</span>`;
}

export function paymentLabel(payment) {
  return PAYMENT[payment] || payment || "–";
}

export function receiptFileChip(receipt) {
  if (!receipt?.file) return `<span class="chip crit">Quittung fehlt</span>`;
  return `<span class="chip ok">${icon("paperclip")}${esc(receipt.file)}</span>`;
}

export function truncate(text, length = 120) {
  const value = String(text || "");
  return value.length > length ? `${value.slice(0, length - 1)}…` : value;
}

export function sortTasks(list, sort = "due") {
  const copy = list.slice();
  const dateOf = (task) => task.dueDate || task.date || "9999-99-99";
  if (sort === "newest") return copy.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (sort === "priority") {
    const rank = { high: 0, normal: 1, low: 2 };
    return copy.sort((a, b) => (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1) || dateOf(a).localeCompare(dateOf(b)));
  }
  if (sort === "area") return copy.sort((a, b) => areaName(a.areaId).localeCompare(areaName(b.areaId), "de") || dateOf(a).localeCompare(dateOf(b)));
  if (sort === "assignee") return copy.sort((a, b) => (a.assigneeId ? personName(a.assigneeId) : "zzz").localeCompare(b.assigneeId ? personName(b.assigneeId) : "zzz", "de") || dateOf(a).localeCompare(dateOf(b)));
  return copy.sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
}

export function personContact(person) {
  if (!person) return "";
  const contact = [];
  if (person.email) contact.push(`<a href="mailto:${attr(person.email)}">${esc(person.email)}</a>`);
  if (person.phone) contact.push(`<a href="tel:${attr(person.phone.replace(/\s/g, ""))}">${esc(person.phone)}</a>`);
  return contact.join(" · ");
}

export function sensitiveDataNotice() {
  return notice("Diese Angaben sehen nur Finanzen, Personal und die Person selbst.", "info", "lock");
}

export function canShowRate(person) {
  return canSeePersonSensitive(person);
}

export function sectionHead(title, action = "", subtitle = "") {
  return `<div class="section-head"><div>${subtitle ? `<div class="sub">${esc(subtitle)}</div>` : ""}<h2>${esc(title)}</h2></div>${action}</div>`;
}

export function pillRow(items) {
  return `<div class="pill-row">${items.filter(Boolean).join("")}</div>`;
}

export function taskChecklistProgress(task) {
  const total = task.checklist?.length || 0;
  const done = (task.checklist || []).filter((item) => item.done).length;
  if (!total) return "";
  return `<span class="chip outline">${icon("check-square")}${done}/${total}</span>`;
}

export function eventTaskStats(tasks) {
  const open = tasks.filter((task) => task.status === "open" || task.status === "doing").length;
  const done = tasks.filter((task) => task.status === "done").length;
  return { open, done, total: tasks.length };
}
