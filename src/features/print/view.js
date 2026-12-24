/* Druckansichten: Abendzettel, Vertrag, Einkaufsliste, Stundenzettel. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { canSeeEvent, canSeeTask, canSeePersonSensitive, can } from "../../core/permissions.js";
import {
  todayISO, formatDate, formatDateLong, formatEuro, formatTimeRange, isOvernight,
  eventEndDate, monthKey, monthLabel, formatDuration, minutesOf,
} from "../../core/format.js";
import { areaName, personName } from "../../ui/components.js";
import { TIMESHEET_STATUS } from "../../core/labels.js";
import { forbiddenPage, notFoundPage } from "../shared.js";

function printHeader(title, subtitle = "") {
  const settings = store.db.settings;
  return `<div class="print-head"><div><div class="print-brand">${esc(settings.orgName)} · ${esc(settings.venue)}</div><div class="print-sub">${esc(settings.address)}</div></div><div class="print-sub" style="text-align:right">${esc(title)}<br>Stand ${esc(formatDate(todayISO(), { year: true }))}</div></div>${subtitle ? `<p class="print-sub">${esc(subtitle)}</p>` : ""}`;
}

function printActions(backTo = "/calendar") {
  return `<div class="print-actions no-print"><button type="button" class="btn btn-primary" data-action="print">${icon("print")}Drucken / als PDF</button><a class="btn" href="#${attr(backTo)}">Zurück</a></div>`;
}

export function renderPrintEvent({ params = {} } = {}) {
  const person = user();
  const event = store.db.events.find((entry) => entry.id === params.id);
  if (!event) return notFoundPage("Termin");
  if (!canSeeEvent(event, person)) return forbiddenPage("Termin nicht sichtbar");
  const tasks = store.db.tasks.filter((task) => (task.eventId === event.id || (event.planId && task.planId === event.planId)) && canSeeTask(task, person));
  const shifts = tasks.filter((task) => task.kind === "shift").sort((a, b) => `${a.start}`.localeCompare(`${b.start}`));
  const open = tasks.filter((task) => task.status === "open" || task.status === "doing");
  const deal = store.db.deals.find((entry) => entry.eventId === event.id);
  const gema = store.db.gema.find((entry) => entry.eventId === event.id);
  const money = [50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
  return {
    html: `<div class="page"><div class="print-page">
      ${printActions(`/events/${event.id}`)}
      ${printHeader("Abendzettel", `${event.title} · ${formatDateLong(event.date)}`)}
      <h1>${esc(event.title)}</h1>
      <p><strong>${esc(formatDateLong(event.date))}</strong> · ${esc(event.room || "ohne Raum")}${event.start ? ` · ${esc(event.start)}–${esc(event.end)} Uhr` : ""} ${eventEndDate(event) !== event.date ? `(bis ${esc(formatDate(eventEndDate(event)))})` : ""}</p>
      <p>Eintritt: ${esc(event.entrance || "–")} · GEMA: ${gema ? (gema.registered ? "angemeldet" : "nicht angemeldet") : "keine Angabe"}${deal ? ` · Gage: ${esc(formatEuro(deal.fee))} (${esc(deal.artist || "")})` : ""}</p>
      <h2>Zeitleiste</h2>
      <table><tr><th>Aufbau</th><th>Einlass</th><th>Beginn</th><th>Ende</th><th>Abbau</th></tr><tr><td class="blank"></td><td>${esc(deal?.notes?.match(/\d\d:\d\d/)?.[0] || "")}</td><td>${esc(event.start || "")}</td><td>${esc(event.end || "")}</td><td class="blank"></td></tr></table>
      <h2>Einsätze</h2>
      ${shifts.length ? `<table><tr><th>Zeit</th><th>Aufgabe</th><th>Person</th><th>Unterschrift</th></tr>${shifts.map((shift) => `<tr><td>${esc(formatTimeRange(shift.start, shift.end, isOvernight(shift.start, shift.end)))}</td><td>${esc(shift.title)}</td><td>${esc(shift.assigneeId ? personName(shift.assigneeId) : "noch offen")}</td><td class="blank"></td></tr>`).join("")}</table>` : `<p>Keine Einsätze geplant.</p>`}
      <h2>Aufgaben am Abend</h2>
      ${open.length ? `<table><tr><th style="width:8mm"></th><th>Aufgabe</th><th>Person</th><th>Frist</th></tr>${open.map((task) => `<tr><td><span class="box-line"></span></td><td>${esc(task.title)}</td><td>${esc(task.assigneeId ? personName(task.assigneeId) : "noch frei")}</td><td>${task.dueDate ? esc(formatDate(task.dueDate)) : "–"}</td></tr>`).join("")}</table>` : `<p>Keine offenen Aufgaben.</p>`}
      <h2>Zählprotokoll</h2>
      <table><tr><th>Schein / Münze</th><th>Abendkasse vorher</th><th>Abendkasse nachher</th><th>Theke vorher</th><th>Theke nachher</th></tr>${money.map((value) => `<tr><td>${value >= 1 ? `${value} €` : `${Math.round(value * 100)} ct`}</td><td class="blank"></td><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr>`).join("")}</table>
      <p>Karte laut PayPal POS: Abendkasse ________ € · Theke ________ €</p>
      <h2>Gezählt</h2>
      <table><tr><th>Name</th><th>Uhrzeit</th><th>Unterschrift</th></tr><tr><td class="blank"></td><td class="blank"></td><td class="blank"></td></tr></table>
      <h2>Besondere Vorkommnisse</h2>
      <div class="blank" style="height:22mm"></div>
      <p class="small">Papierzettel und Belege bitte ins Büro zurückbringen. Die Zahlen danach in der App unter Finanzen erfassen.</p>
    </div></div>`,
    title: `Abendzettel: ${event.title}`,
    crumbs: [{ label: "Kalender", to: "/calendar" }, { label: event.title, to: `/events/${event.id}` }, { label: "Abendzettel" }],
  };
}

export function renderPrintContract({ params = {} } = {}) {
  const person = user();
  const event = store.db.events.find((entry) => entry.id === params.id);
  if (!event) return notFoundPage("Termin");
  if (!can("events.manage", { person, event }) && !can("finance.view", { person })) return forbiddenPage("Vertrag nicht sichtbar");
  const deal = store.db.deals.find((entry) => entry.eventId === event.id);
  const settings = store.db.settings;
  const d = deal || {};
  const isRental = event.rental || event.calendar === "room";
  const title = isRental ? "Mietvertrag / Nutzungsvereinbarung" : "Auftrittsvertrag";
  const partner = d.artist || "–";
  const fee = Number(d.fee || 0);
  const text = `${title} (Entwurf – rechtlich prüfen lassen)

Zwischen
  ${settings.orgName}, ${settings.address}
  vertreten durch den Vorstand
und
  ${partner}${d.contact ? `, ${d.contact}` : ""}

§ 1 Anlass und Ort
  ${isRental ? "Nutzung" : "Auftritt"} „${event.title}“ am ${formatDateLong(event.date)} im ${event.room || settings.venue}.
  ${event.start ? `Beginn ${event.start} Uhr, Ende ${event.end} Uhr.` : ""}

§ 2 ${isRental ? "Miete / Nutzung" : "Gage"}
  ${isRental ? `Die Nutzung erfolgt zu den vereinbarten Konditionen.` : fee ? `Die Gage beträgt ${formatEuro(fee)}${d.feeType === "split" ? ` zzgl. ${d.splitPercent || 0} % Beteiligung am Eintritt` : ""}.` : "Es wird keine Gage vereinbart."}
  ${d.notes ? `Zusätzliche Absprachen: ${d.notes}` : ""}

§ 3 Technik und Ablauf
  ${d.techRider || "Die Technik wird vor Ort abgestimmt."}

§ 4 GEMA und Rechte
  Der Veranstalter meldet die Veranstaltung bei der GEMA an. Die Künstler*in liefert die Setlist spätestens sieben Tage nach dem Auftritt.

§ 5 Fotos und Aufnahmen
  Fotos und kurze Clips für die Dokumentation und Werbung des Vereins sind erlaubt. Mitschnitte und Livestreams nur nach gesonderter Absprache.

§ 6 Absage
  Bei Absage gelten die gesetzlichen Regelungen und die vorher abgestimmten Absprachen. Bereits entstandene, nachgewiesene Auslagen werden bis zur Höhe der Gage erstattet.

§ 7 Sonstiges
  Änderungen bedürfen der Textform. Ist eine Regelung unwirksam, bleibt der Vertrag im Übrigen gültig.

Duisburg, ${formatDate(todayISO(), { year: true })}


_______________________________          _______________________________
für den Verein                           ${partner}`;
  return {
    html: `<div class="page"><div class="print-page">
      ${printActions(`/events/${event.id}?tab=deal`)}
      ${printHeader(title, `${event.title} · ${formatDateLong(event.date)}`)}
      <h1>${esc(title)}</h1>
      <div class="contract-text">${esc(text)}</div>
      <p class="small" style="margin-top:12mm">Entwurf aus der Büro-App. Vor der Verwendung rechtlich prüfen lassen. Keine Rechtsberatung.</p>
    </div></div>`,
    title: `Vertrag: ${event.title}`,
    crumbs: [{ label: "Termin", to: `/events/${event.id}?tab=deal` }, { label: "Vertrag" }],
  };
}

export function renderPrintShopping() {
  const person = user();
  if (!can("shopping.view", { person })) return forbiddenPage("Einkauf nicht sichtbar");
  let items = store.db.shopping.filter((item) => item.status === "open");
  if (person.access === "project") items = items.filter((item) => item.areaId === "fm" || item.createdBy === person.id);
  items = items.sort((a, b) => `${a.dueDate || "9999"}`.localeCompare(`${b.dueDate || "9999"}`));
  return {
    html: `<div class="page"><div class="print-page">
      ${printActions("/shopping")}
      ${printHeader("Einkaufsliste", `${items.length} offene Artikel`)}
      <h1>Einkaufsliste</h1>
      ${items.length ? `<table><tr><th style="width:8mm"></th><th>Was</th><th>Menge</th><th>Für</th><th>Bis</th></tr>${items.map((item) => `<tr><td><span class="box-line"></span></td><td>${esc(item.title)}</td><td>${esc(item.quantity)} ${esc(item.unit)}</td><td>${esc(item.purpose || areaName(item.areaId))}</td><td>${item.dueDate ? esc(formatDate(item.dueDate)) : ""}</td></tr>`).join("")}</table>` : `<p>Die Liste ist leer.</p>`}
      <h2>Zusätzlich gekauft</h2>
      <div class="blank"></div><div class="blank"></div><div class="blank"></div><div class="blank"></div>
    </div></div>`,
    title: "Einkaufsliste drucken",
    crumbs: [{ label: "Einkauf", to: "/shopping" }, { label: "Drucken" }],
  };
}

export function renderPrintTimesheet() {
  const person = user();
  const month = store.ui.filters.time?.month || monthKey(todayISO());
  const entries = store.db.timeEntries.filter((entry) => entry.personId === person.id && entry.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date));
  const minutes = entries.reduce((sum, entry) => {
    let value = minutesOf(entry.end) - minutesOf(entry.start);
    if (value < 0) value += 1440;
    return sum + Math.max(0, value - (entry.breakMinutes || 0));
  }, 0);
  const sheet = store.db.timesheets.find((entry) => entry.personId === person.id && entry.month === month);
  return {
    html: `<div class="page"><div class="print-page">
      ${printActions("/time")}
      ${printHeader("Stundenzettel", `${person.name} · ${monthLabel(month)}`)}
      <h1>Stundenzettel ${esc(monthLabel(month))}</h1>
      <p>${esc(person.name)} · ${esc(person.role || "")}</p>
      ${entries.length ? `<table><tr><th>Tag</th><th>Einsatz</th><th>Beginn</th><th>Ende</th><th>Pause</th><th>Stunden</th></tr>${entries.map((entry) => `<tr><td>${esc(formatDate(entry.date))}</td><td>${esc(entry.note || "Arbeitszeit")}</td><td>${esc(entry.start)}</td><td>${esc(entry.end)}</td><td>${entry.breakMinutes || 0} min</td><td>${esc(formatDuration(minutesOf(entry.end) - minutesOf(entry.start) + (minutesOf(entry.end) < minutesOf(entry.start) ? 1440 : 0) - (entry.breakMinutes || 0)))}</td></tr>`).join("")}<tr><th colspan="5">Summe</th><th>${esc(formatDuration(minutes))}</th></tr></table>` : `<p>Keine Einträge.</p>`}
      ${person.hourlyRate && canSeePersonSensitive(person, person) ? `<p>Stundenlohn: ${esc(formatEuro(person.hourlyRate))} · Betrag: ${esc(formatEuro((minutes / 60) * Number(person.hourlyRate)))}</p>` : ""}
      <p>Status: ${sheet ? esc(TIMESHEET_STATUS[sheet.status] || sheet.status) : "noch nicht eingereicht"}</p>
      <div class="sig-row"><div class="sig">Datum, Unterschrift ${esc(person.name)}</div><div class="sig">Datum, Unterschrift Personal</div></div>
    </div></div>`,
    title: "Stundenzettel drucken",
    crumbs: [{ label: "Zeiten", to: "/time" }, { label: "Drucken" }],
  };
}
