/* Kalender: Monat, Woche und Liste. Termine über Mitternacht und Doppelbelegungen
   werden korrekt behandelt. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { canSeeEvent, can } from "../../core/permissions.js";
import {
  todayISO, addDays, addMonths, formatDate, formatDateLong, formatMonthYear, monthMatrix,
  weekDays, monthKey, MONTHS, WEEKDAYS_SHORT, eventEndDate, eventsOverlap, isOvernight,
  formatTimeRange, eventIsPast, formatTime,
} from "../../core/format.js";
import { EVENT_CALENDARS } from "../../core/labels.js";
import {
  emptyState, eventColor, eventStatusChip, areaName, segmented, notice, eventDateBadge,
  eventMeta,
} from "../../ui/components.js";
import { showModal } from "../../core/modal.js";

function filters() {
  return store.ui.filters.calendar;
}

function ensureMonth() {
  const f = filters();
  if (f.year == null || f.month == null) {
    const date = new Date();
    f.year = date.getFullYear();
    f.month = date.getMonth();
  }
  if (!f.date) f.date = todayISO();
  return f;
}

function eventVisible(event, person, f) {
  if (!canSeeEvent(event, person)) return false;
  if (!f.calendars[event.calendar]) return false;
  if (f.room && event.room !== f.room) return false;
  if (f.area && event.areaId !== f.area) return false;
  return true;
}

function eventsForDay(events, iso) {
  return events.filter((event) => event.date === iso || (event.calendar === "vacation" && event.date <= iso && eventEndDate(event) >= iso));
}

function roomConflicts(events) {
  const rooms = events.filter((event) => event.calendar === "room" && event.room && event.status !== "cancelled");
  const conflicts = [];
  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      if (rooms[i].room === rooms[j].room && eventsOverlap(rooms[i], rooms[j])) conflicts.push([rooms[i], rooms[j]]);
    }
  }
  return conflicts;
}

function eventPill(event, { showTime = true } = {}) {
  const color = eventColor(event);
  const past = eventIsPast(event);
  const classes = ["cal-event", event.published ? "is-public" : "is-draft", past ? "is-past" : ""].join(" ");
  return `<a class="${classes}" href="#/events/${attr(event.id)}" style="--ev-color:${attr(color)}" title="${attr(`${event.title}${event.room ? ` · ${event.room}` : ""}`)}">
    ${showTime && event.start ? `<span class="t">${esc(event.start)}</span> ` : ""}${esc(event.title)}
  </a>`;
}

function monthView(events, f) {
  const cells = monthMatrix(f.year, f.month);
  return `<div class="cal-month" role="grid" aria-label="${esc(formatMonthYear(f.year, f.month))}">
    ${WEEKDAYS_SHORT.map((day) => `<div class="cal-weekday" role="columnheader">${day}</div>`).join("")}
    ${cells.map((cell) => {
      const dayEvents = eventsForDay(events, cell.iso).sort((a, b) => `${a.start || "00:00"}`.localeCompare(`${b.start || "00:00"}`));
      const weekend = [5, 6].includes((new Date(`${cell.iso}T12:00`).getDay() + 6) % 7);
      return `<div class="cal-cell ${cell.outside ? "outside" : ""} ${cell.iso === todayISO() ? "today" : ""} ${weekend ? "weekend" : ""}" role="gridcell">
        <div class="cal-date"><button type="button" data-action="calendar-day" data-date="${attr(cell.iso)}" aria-label="${attr(formatDateLong(cell.iso))}">${cell.day}</button>${dayEvents.length > 3 ? `<span class="cal-more">+${dayEvents.length - 3}</span>` : ""}</div>
        ${dayEvents.slice(0, 3).map((event) => eventPill(event)).join("")}
      </div>`;
    }).join("")}
  </div>
  <p class="tiny muted" style="margin-top:8px">Tag antippen, um alle Termine zu sehen. Farben zeigen den Bereich.</p>`;
}

function weekView(events, f) {
  const days = weekDays(f.date || todayISO());
  return `<div class="cal-week">${days.map((iso) => {
    const dayEvents = eventsForDay(events, iso).sort((a, b) => `${a.start || "00:00"}`.localeCompare(`${b.start || "00:00"}`));
    return `<div class="cal-day-col">
      <div class="cal-day-head ${iso === todayISO() ? "today" : ""}">${esc(formatDate(iso, { weekday: true, short: true }))}<small>${dayEvents.length ? `${dayEvents.length} Termin${dayEvents.length === 1 ? "" : "e"}` : "frei"}</small></div>
      <div class="cal-day-body">${dayEvents.length ? dayEvents.map((event) => eventPill(event)).join("") : `<div class="tiny muted" style="padding:6px 2px">–</div>`}</div>
    </div>`;
  }).join("")}</div>`;
}

function listView(events, f) {
  const start = `${f.year}-${String(f.month + 1).padStart(2, "0")}-01`;
  const end = `${f.year}-${String(f.month + 1).padStart(2, "0")}-31`;
  const list = events
    .filter((event) => event.date >= start && event.date <= end)
    .sort((a, b) => `${a.date}${a.start || "00:00"}`.localeCompare(`${b.date}${b.start || "00:00"}`));
  const groups = [];
  list.forEach((event) => {
    const last = groups[groups.length - 1];
    if (last && last.date === event.date) last.events.push(event);
    else groups.push({ date: event.date, events: [event] });
  });
  if (!groups.length) return emptyState("calendar", "Kein Termin in diesem Monat", "Wechsle den Monat oder lege einen neuen Termin an.");
  return groups.map((group) => `<div class="cal-list-day">
    <h3>${esc(formatDateLong(group.date))}${group.date === todayISO() ? " · heute" : ""}</h3>
    ${group.events.map((event) => `<div class="cal-list-event" style="--ev-color:${attr(eventColor(event))}">
      <time>${esc(event.start ? formatTimeRange(event.start, event.end, isOvernight(event.start, event.end)) : "ganztägig")}</time>
      <div class="main"><a href="#/events/${attr(event.id)}">${esc(event.title)}</a><div class="tiny muted">${esc(areaName(event.areaId))}${event.room ? ` · ${esc(event.room)}` : ""} ${eventStatusChip(event.status)}</div></div>
      <div class="row">${event.published ? `<span class="chip ok">Webseite</span>` : ""}</div>
    </div>`).join("")}
  </div>`).join("");
}

export function openDayModal(iso) {
  const person = user();
  if (!person) return;
  const f = ensureMonth();
  const events = store.db.events
    .filter((event) => eventVisible(event, person, { ...f, calendars: { events: true, room: true, general: true, vacation: true }, room: "", area: "" }))
    .filter((event) => event.date === iso || (event.calendar === "vacation" && event.date <= iso && eventEndDate(event) >= iso))
    .sort((a, b) => `${a.start || "00:00"}`.localeCompare(`${b.start || "00:00"}`));
  showModal({
    title: formatDateLong(iso),
    subtitle: events.length ? `${events.length} Termin${events.length === 1 ? "" : "e"}` : "Keine Termine",
    body: events.length ? `<div class="stack-sm">${events.map((event) => `<div class="card card-pad" style="box-shadow:none">
      <div class="row-between"><strong>${esc(event.title)}</strong>${eventStatusChip(event.status)}</div>
      ${eventMeta(event)}
      ${event.description ? `<p class="small muted" style="margin-top:8px">${esc(event.description)}</p>` : ""}
      <div class="row" style="margin-top:8px"><a class="btn btn-sm" href="#/events/${attr(event.id)}" data-action="modal-close">Öffnen</a>${event.calendar === "events" && can("events.publish", { person }) ? `<span class="chip ${event.published ? "ok" : "warn"}">${event.published ? "Für Webseite freigegeben" : "Nicht auf der Webseite"}</span>` : ""}</div>
    </div>`).join("")}</div>` : emptyState("calendar", "Nichts geplant", "Vielleicht ist Platz für eine neue Idee."),
    footer: `<button type="button" class="btn btn-ghost" data-action="modal-close">Schließen</button>${can("events.create", { person }) ? `<button type="button" class="btn btn-primary" data-action="quick-add" data-type="event" data-date="${attr(iso)}">Termin anlegen</button>` : ""}`,
  });
}

export function renderCalendar() {
  const person = user();
  if (!person) return { html: "", title: "Kalender" };
  const f = ensureMonth();
  const events = store.db.events.filter((event) => eventVisible(event, person, f));
  const conflicts = roomConflicts(store.db.events.filter((event) => canSeeEvent(event, person)));
  const visibleEvents = store.db.events.filter((event) => canSeeEvent(event, person));
  const rooms = [...new Set(visibleEvents.map((event) => event.room).filter(Boolean))].sort();
  const areas = [...new Set(visibleEvents.map((event) => event.areaId).filter(Boolean))];

  const toolbar = `<div class="cal-toolbar">
    <div class="cal-title">
      <button type="button" class="icon-btn" data-action="calendar-shift" data-delta="-1" aria-label="Zurück">${icon("chevron-left")}</button>
      <h2>${esc(f.view === "week" ? `Woche ab ${formatDate(weekDays(f.date || todayISO())[0], { short: true })}` : formatMonthYear(f.year, f.month))}</h2>
      <button type="button" class="icon-btn" data-action="calendar-shift" data-delta="1" aria-label="Weiter">${icon("chevron-right")}</button>
    </div>
    <div class="row"><button type="button" class="btn btn-sm" data-action="calendar-today">Heute</button>${segmented([
      { id: "month", label: "Monat" }, { id: "week", label: "Woche" }, { id: "list", label: "Liste" },
    ], f.view, "calendar-view", "calendar")}</div>
    <div class="spacer"></div>
    ${can("events.create", { person }) ? `<button type="button" class="btn btn-primary" data-action="quick-add" data-type="event" data-date="${attr(f.date || todayISO())}">${icon("plus")}Neuer Termin</button>` : ""}
  </div>`;

  const filterBar = `<div class="cal-filters" role="group" aria-label="Kalender und Filter">
    ${Object.entries(EVENT_CALENDARS).map(([id, meta]) => `<label class="cal-filter" style="--cal-color:${meta.color}"><input type="checkbox" data-change="calendar-toggle" data-calendar="${id}" ${f.calendars[id] ? "checked" : ""}> <span class="dot"></span>${esc(meta.label)}</label>`).join("")}
    <label class="cal-filter" style="gap:6px">${icon("pin")}<select data-change="calendar-filter" data-key="room" aria-label="Raum filtern" style="min-height:30px;padding:2px 6px;width:auto"><option value="">Alle Räume</option>${rooms.map((room) => `<option value="${attr(room)}" ${f.room === room ? "selected" : ""}>${esc(room)}</option>`).join("")}</select></label>
    <label class="cal-filter" style="gap:6px">${icon("grid")}<select data-change="calendar-filter" data-key="area" aria-label="Bereich filtern" style="min-height:30px;padding:2px 6px;width:auto"><option value="">Alle Bereiche</option>${areas.map((areaId) => `<option value="${attr(areaId)}" ${f.area === areaId ? "selected" : ""}>${esc(areaName(areaId))}</option>`).join("")}</select></label>
    ${f.room || f.area ? `<button type="button" class="link small" data-action="calendar-clear-filters">Filter aus</button>` : ""}
  </div>`;

  const conflictNotice = conflicts.length ? notice(`<strong>Mögliche Doppelbelegung:</strong> ${conflicts.slice(0, 2).map(([a, b]) => `${esc(formatDate(a.date))}, ${esc(a.room)}: „${esc(a.title)}“ und „${esc(b.title)}“`).join(" · ")}`, "crit", "alert") : "";
  const body = f.view === "month" ? monthView(events, f) : f.view === "week" ? weekView(events, f) : listView(events, f);
  const legend = `<div class="cal-legend">${Object.entries(EVENT_CALENDARS).map(([, meta]) => `<span><span class="dot" style="color:${meta.color}"></span>${esc(meta.label)}</span>`).join("")}<span><span class="dot" style="color:var(--brand)"></span>Veranstaltung mit Bereich</span></div>`;

  return {
    html: `<div class="page">${toolbar}${filterBar}${conflictNotice}${body}${legend}</div>`,
    title: "Kalender",
    crumbs: [{ label: "Kalender" }],
  };
}
