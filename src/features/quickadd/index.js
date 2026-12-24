/* Schnell anlegen: Aufgabe, Termin, Einkauf, Beleg, Nachricht, Zeit. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, visibleAreas } from "../../core/permissions.js";
import { todayISO, addDays } from "../../core/format.js";
import {
  field, selectField, textareaField, checkboxField, personOptions, areaOptions,
  eventOptions, categoryOptions
} from "../../ui/components.js";
import { showModal } from "../../core/modal.js";
import { openComposeModal } from "../messages/view.js";
import { openTimeEntryModal } from "../time/view.js";

export function openTaskForm(taskId = null, defaults = {}) {
  const person = user();
  if (!can("tasks.create", { person })) return;
  const task = taskId ? store.db.tasks.find((entry) => entry.id === taskId) : null;
  const areas = visibleAreas(person);
  const eventDefault = defaults.eventId ? store.db.events.find((entry) => entry.id === defaults.eventId) : null;
  const preferred = task?.areaId || defaults.areaId || defaults.area || eventDefault?.areaId || store.ui.filters.tasks.area;
  const areaId = preferred
    || (person.access === "team" && areas.some((area) => area.id === "va") ? "va" : areas[0]?.id)
    || "";
  const eventId = task?.eventId || defaults.eventId || "";
  const body = `<form data-form="quick-task" data-id="${attr(task?.id || "")}">
    <div class="form-grid">
      <div class="span-2">${field({ label: "Was ist zu tun?", name: "title", value: task?.title || "", required: true, placeholder: "z. B. Abendzettel drucken" })}</div>
      ${selectField({ label: "Bereich", name: "areaId", value: areaId, options: areas.map((area) => ({ value: area.id, label: area.name })), required: true })}
      ${selectField({ label: "Art", name: "kind", value: task?.kind || defaults.kind || "task", options: [{ value: "task", label: "Aufgabe" }, { value: "shift", label: "Einsatz" }, { value: "purchase", label: "Einkauf" }] })}
      ${selectField({ label: "Person", name: "assigneeId", value: task?.assigneeId || defaults.assigneeId || (person.access === "project" ? person.id : ""), options: personOptions(task?.assigneeId || defaults.assigneeId || "").filter((option) => person.access !== "project" || !option.value || option.value === person.id), placeholder: "– noch frei –" })}
      ${field({ label: "Frist", name: "dueDate", type: "date", value: task?.dueDate || defaults.dueDate || "" })}
      ${field({ label: "Datum (Einsatz)", name: "date", type: "date", value: task?.date || defaults.date || "" })}
      ${field({ label: "Von", name: "start", type: "time", value: task?.start || defaults.start || "" })}
      ${field({ label: "Bis", name: "end", type: "time", value: task?.end || defaults.end || "" })}
      ${selectField({ label: "Priorität", name: "priority", value: task?.priority || "normal", options: [{ value: "normal", label: "Normal" }, { value: "high", label: "Hoch" }, { value: "low", label: "Niedrig" }] })}
      ${selectField({ label: "Termin", name: "eventId", value: eventId, options: eventOptions(eventId, { upcomingOnly: false, placeholder: "– kein Termin –" }) })}
      <div class="span-2">${textareaField({ label: "Beschreibung", name: "description", value: task?.description || "", rows: 3, placeholder: "Was ist wichtig? Wer muss etwas wissen?" })}</div>
      <div class="span-2">${field({ label: "Fähigkeiten / Tags (mit Komma)", name: "tags", value: (task?.tags || []).join(", "), placeholder: "Theke, Ton, Aufbau" })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${task ? "Speichern" : "Anlegen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: task ? "Aufgabe bearbeiten" : "Neue Aufgabe", body, size: "wide" });
}

export function openEventForm(eventId = null, defaults = {}) {
  const person = user();
  if (!can("events.create", { person }) && !can("events.manage", { person })) return;
  const event = eventId ? store.db.events.find((entry) => entry.id === eventId) : null;
  const areas = visibleAreas(person);
  const rooms = store.db.settings.rooms;
  const body = `<form data-form="quick-event" data-id="${attr(event?.id || "")}">
    <div class="form-grid">
      <div class="span-2">${field({ label: "Titel", name: "title", value: event?.title || "", required: true, placeholder: "z. B. Konzert: Latin Night" })}</div>
      ${selectField({ label: "Kalender", name: "calendar", value: event?.calendar || defaults.calendar || "events", options: [{ value: "events", label: "Veranstaltungen (öffentlich)" }, { value: "room", label: "Raumbelegung (intern / Vermietung)" }, { value: "general", label: "Allgemein" }] })}
      ${selectField({ label: "Bereich", name: "areaId", value: event?.areaId || defaults.areaId || "va", options: areas.map((area) => ({ value: area.id, label: area.name })) })}
      ${field({ label: "Datum", name: "date", type: "date", value: event?.date || defaults.date || todayISO(), required: true })}
      ${field({ label: "Von", name: "start", type: "time", value: event?.start || defaults.start || "18:00" })}
      ${field({ label: "Bis", name: "end", type: "time", value: event?.end || defaults.end || "22:00", hint: "Ende vor Beginn = nächster Tag (z. B. 20:00–02:00)" })}
      ${selectField({ label: "Raum", name: "room", value: event?.room || "", options: rooms.map((room) => ({ value: room, label: room })), placeholder: "– kein Raum –" })}
      ${selectField({ label: "Status", name: "status", value: event?.status || "planned", options: [{ value: "planned", label: "Geplant" }, { value: "requested", label: "Angefragt" }, { value: "confirmed", label: "Bestätigt" }, { value: "blocked", label: "Gesperrt" }] })}
      <div class="span-2">${textareaField({ label: "Beschreibung", name: "description", value: event?.description || "", rows: 3 })}</div>
      ${field({ label: "Eintritt", name: "entrance", value: event?.entrance || "", placeholder: "z. B. Eintritt frei, Spende" })}
      ${field({ label: "Barrierefreiheit", name: "accessibility", value: event?.accessibility || "", placeholder: "z. B. stufenloser Zugang" })}
      <div class="span-2">${checkboxField({ label: "Vermietung (Mietvertrag und Miete)", name: "rental", checked: event?.rental || false })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${event ? "Speichern" : "Termin anlegen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: event ? "Termin bearbeiten" : "Neuer Termin", body, size: "wide" });
}

export function openShoppingForm(defaults = {}) {
  const person = user();
  if (!can("shopping.manage", { person })) return;
  const body = `<form data-form="quick-shopping">
    <div class="form-grid">
      <div class="span-2">${field({ label: "Was wird gebraucht?", name: "title", required: true, placeholder: "z. B. Saft für die Theke" })}</div>
      ${field({ label: "Menge", name: "quantity", type: "number", value: 1, attrs: 'min="1"' })}
      ${selectField({ label: "Einheit", name: "unit", value: "Stück", options: ["Stück", "Packung", "Flasche", "Kiste", "kg", "Liter", "Rolle", "Beutel"] })}
      ${selectField({ label: "Bereich", name: "areaId", value: defaults.areaId || (person.access === "project" ? "fm" : ""), options: areaOptions(defaults.areaId || "", { placeholder: "– allgemein –" }).filter((option) => person.access !== "project" || !option.value || option.value === "fm") })}
      ${selectField({ label: "Termin", name: "eventId", value: defaults.eventId || "", options: eventOptions(defaults.eventId || "", { upcomingOnly: true, placeholder: "– kein Termin –" }) })}
      ${field({ label: "Wofür", name: "purpose", value: defaults.purpose || "", placeholder: "z. B. Kiezabend" })}
      ${field({ label: "Bis wann", name: "dueDate", type: "date", value: defaults.dueDate || "" })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Auf die Liste</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Artikel hinzufügen", body });
}

export function openReceiptForm(defaults = {}) {
  const person = user();
  if (person.access === "shift") return;
  const body = `<form data-form="quick-receipt">
    <div class="form-grid">
      ${field({ label: "Gekauft bei", name: "vendor", required: true, placeholder: "z. B. Druckerei, Großmarkt" })}
      ${field({ label: "Betrag (€)", name: "amount", type: "number", required: true, attrs: 'step="0.01" min="0.01"' })}
      ${field({ label: "Datum", name: "date", type: "date", value: todayISO(), required: true })}
      ${selectField({ label: "Kategorie", name: "category", value: "Sonstige Kosten", options: categoryOptions("expense", "Sonstige Kosten") })}
      ${selectField({ label: "Bezahlt mit", name: "payment", value: "card", options: [{ value: "card", label: "Karte des Vereins" }, { value: "cash", label: "Barkasse" }, { value: "advance", label: "Auslage (eigenes Geld)" }, { value: "transfer", label: "Überweisung (Rechnung)" }] })}
      ${selectField({ label: "Termin", name: "eventId", value: defaults.eventId || "", options: eventOptions(defaults.eventId || "", { upcomingOnly: false, placeholder: "– ohne Termin –" }) })}
      ${selectField({ label: "Bereich", name: "areaId", value: defaults.areaId || (person.access === "project" ? "fm" : ""), options: areaOptions(defaults.areaId || "", { placeholder: "– Bereich –" }).filter((option) => person.access !== "project" || !option.value || option.value === "fm") })}
      ${field({ label: "Quittung (Dateiname, optional)", name: "file", placeholder: "z. B. bon.jpg" })}
      <div class="span-2">${textareaField({ label: "Notiz", name: "note", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Beleg einreichen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Beleg einreichen", body, size: "wide" });
}

export function openQuickAdd(type = "", options = {}) {
  const person = user();
  if (!person) return;
  if (type === "task") return openTaskForm(options.taskId || null, options);
  if (type === "event") return openEventForm(options.eventId || null, options);
  if (type === "shopping") return openShoppingForm(options);
  if (type === "receipt") return openReceiptForm(options);
  if (type === "message") return openComposeModal(options);
  if (type === "time") return openTimeEntryModal(null, options);

  const choices = [
    { id: "task", label: "Aufgabe", hint: "Etwas, das eine Person übernimmt", icon: "check", allowed: can("tasks.create", { person }) },
    { id: "event", label: "Termin", hint: "Veranstaltung oder Raumbelegung", icon: "calendar-plus", allowed: can("events.create", { person }) },
    { id: "shopping", label: "Einkauf", hint: "Etwas auf die Einkaufsliste", icon: "cart", allowed: can("shopping.manage", { person }) },
    { id: "receipt", label: "Beleg", hint: "Ausgabe erfassen", icon: "receipt", allowed: person.access !== "shift" },
    { id: "message", label: "Nachricht", hint: "An Team, Bereich oder Person", icon: "send", allowed: can("messages.send", { person }) },
    { id: "time", label: "Zeit", hint: "Arbeitszeit erfassen", icon: "clock", allowed: can("time.view", { person }) },
  ].filter((choice) => choice.allowed);
  showModal({
    title: "Was möchtest du anlegen?",
    size: "narrow",
    body: `<div class="stack-sm">${choices.map((choice) => `<button type="button" class="btn btn-block" style="justify-content:flex-start;padding:12px 14px" data-action="quick-add" data-type="${choice.id}">${icon(choice.icon)}<span style="text-align:left"><strong style="display:block">${esc(choice.label)}</strong><span class="small muted">${esc(choice.hint)}</span></span></button>`).join("")}</div>`,
    footer: `<button type="button" class="btn btn-ghost" data-action="modal-close">Abbrechen</button>`,
  });
}
