/* Einheitliche Begriffe und Beschriftungen. */

export const TASK_STATUS = { open: "Offen", doing: "In Arbeit", done: "Erledigt", cancelled: "Abgesagt" };
export const TASK_KIND = { task: "Aufgabe", shift: "Einsatz", purchase: "Einkauf" };
export const PRIORITY = { low: "Niedrig", normal: "Normal", high: "Hoch" };
export const REQUEST = { asked: "Angefragt", accepted: "Zugesagt", declined: "Abgesagt" };
export const EVENT_STATUS = { planned: "Geplant", requested: "Angefragt", confirmed: "Bestätigt", blocked: "Gesperrt", cancelled: "Abgesagt" };
export const EVENT_CALENDARS = {
  events: { label: "Veranstaltungen", short: "VA", color: "#bf3a1f" },
  room: { label: "Raumbelegung", short: "RAUM", color: "#c98a1e" },
  general: { label: "Allgemein", short: "ALLG", color: "#3b6b98" },
  vacation: { label: "Urlaub", short: "URLAUB", color: "#7a6759" },
};
export const PAYMENT = { cash: "Bar", card: "Karte", transfer: "Überweisung", advance: "Auslage" };
export const RECEIPT_STATUS = { submitted: "Zu prüfen", approved: "Freigegeben", clarify: "Rückfrage", reimbursed: "Erstattet" };
export const BOOKING_CATEGORIES = {
  income: ["Eintritt Abendkasse", "Eintritt Vorverkauf", "Getränke", "Essen und Foodtruck", "Raummiete", "Spenden", "Zuschüsse", "Sonstige Einnahmen"],
  expense: ["Gagen", "Reisekosten", "Catering", "Wareneinsatz Getränke und Essen", "Diesel", "GEMA", "Künstlersozialabgabe", "Werbung: Druck", "Werbung: Gestaltung", "Deko", "Veranstaltungstechnik", "Sicherheit", "Genehmigungen und Gebühren", "Büromaterial", "Verbrauchsmaterial", "Miete", "Fahrtkosten", "Sonstige Kosten"],
};
export const SETLIST_STATUS = { "not-needed": "Nicht nötig", open: "Offen", requested: "Angefordert", received: "Liegt vor", submitted: "Eingereicht" };
export const CONTRACT_STATUS = { none: "Kein Vertrag", draft: "Entwurf", sent: "Verschickt", signed: "Unterschrieben" };
export const FEE_TYPES = { fixed: "Feste Gage", split: "Anteil am Eintritt", door: "Türdeal", none: "Ohne Gage" };
export const TIMESHEET_STATUS = { draft: "Entwurf", submitted: "Eingereicht", approved: "Bestätigt", rejected: "Zurückgegeben" };
export const INVENTORY_CONDITION = { ok: "In Ordnung", repair: "In Reparatur", broken: "Defekt" };
export const UNIT_OPTIONS = ["Stück", "Packung", "Flasche", "Kiste", "kg", "g", "Liter", "ml", "Rolle", "Strauß", "Beutel"];
export const TASK_SORT = {
  due: "Bald fällig",
  newest: "Neueste zuerst",
  priority: "Priorität",
  area: "Nach Bereich",
  assignee: "Nach Person",
};
