/* Globale Suche: nur Treffer, die die Person auch sehen darf. */

import { store } from "./store.js";
import {
  currentPerson, canSeeTask, canSeeEvent, canSeePerson, canSeeMessage,
  canSeeReceipt, can,
} from "./permissions.js";
import { formatDate, formatEuro } from "./format.js";
import { areaName } from "../ui/components.js";

function matches(query, ...values) {
  return values.some((value) => String(value || "").toLowerCase().includes(query));
}

export function searchAll(rawQuery, person = currentPerson()) {
  const query = String(rawQuery || "").trim();
  const needle = query.toLowerCase();
  if (needle.length < 2 || !person) return { query, groups: [], count: 0 };

  const groups = [];
  const push = (id, label, icon, items) => {
    if (items.length) groups.push({ id, label, icon, items });
  };

  const tasks = store.db.tasks
    .filter((task) => canSeeTask(task, person) && matches(needle, task.title, task.description, ...(task.tags || [])))
    .slice(0, 8)
    .map((task) => ({
      id: task.id,
      title: task.title,
      sub: `${areaName(task.areaId)}${task.dueDate ? ` · ${formatDate(task.dueDate)}` : ""}`,
      href: `/tasks/${task.id}`,
      icon: "check",
    }));
  push("tasks", "Aufgaben", "check", tasks);

  const events = store.db.events
    .filter((event) => event.calendar !== "vacation" && canSeeEvent(event, person) && matches(needle, event.title, event.room, event.description, event.category))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8)
    .map((event) => ({
      id: event.id,
      title: event.title,
      sub: `${formatDate(event.date, { weekday: true })}${event.room ? ` · ${event.room}` : ""}`,
      href: `/events/${event.id}`,
      icon: "calendar",
    }));
  push("events", "Termine", "calendar", events);

  const people = store.db.people
    .filter((entry) => entry.active !== false && canSeePerson(entry, person) && matches(needle, entry.name, entry.role, entry.email, ...(entry.skills || [])))
    .slice(0, 8)
    .map((entry) => ({
      id: entry.id,
      title: entry.name,
      sub: `${entry.role || ""}${entry.email ? ` · ${entry.email}` : ""}`,
      href: `/people/${entry.id}`,
      icon: "user",
    }));
  push("people", "Personen", "users", people);

  if (person.access === "team" || person.access === "project") {
    const inventory = store.db.inventory
      .filter((item) => matches(needle, item.name, item.category, item.location, item.notes))
      .slice(0, 8)
      .map((item) => ({
        id: item.id,
        title: item.name,
        sub: `${item.category} · ${item.location} · ${item.quantity} da`,
        href: `/inventory?search=${encodeURIComponent(item.name)}`,
        icon: "box",
      }));
    push("inventory", "Inventar", "box", inventory);

    const shopping = store.db.shopping
      .filter((item) => matches(needle, item.title, item.purpose)
        && (person.access === "team" || (person.access === "project" && (item.areaId === "fm" || item.createdBy === person.id))))
      .slice(0, 8)
      .map((item) => ({
        id: item.id,
        title: item.title,
        sub: `${item.quantity} ${item.unit}${item.purpose ? ` · ${item.purpose}` : ""}`,
        href: `/shopping?search=${encodeURIComponent(item.title)}`,
        icon: "cart",
      }));
    push("shopping", "Einkauf", "cart", shopping);
  }

  if (can("finance.view", { person })) {
    const receipts = store.db.receipts
      .filter((receipt) => canSeeReceipt(receipt, person) && matches(needle, receipt.vendor, receipt.note, receipt.category))
      .slice(0, 8)
      .map((receipt) => ({
        id: receipt.id,
        title: receipt.vendor,
        sub: `${formatEuro(receipt.amount)} · ${formatDate(receipt.date)}`,
        href: `/finance?tab=receipts&receipt=${receipt.id}`,
        icon: "receipt",
      }));
    push("receipts", "Belege", "receipt", receipts);
  }

  const messages = store.db.messages
    .filter((message) => canSeeMessage(message, person) && matches(needle, message.subject, message.body))
    .slice(0, 8)
    .map((message) => ({
      id: message.id,
      title: message.subject,
      sub: `Von ${store.db.people.find((entry) => entry.id === message.fromId)?.name || "–"} · ${formatDate(message.createdAt.slice(0, 10))}`,
      href: `/messages/${message.id}`,
      icon: "mail",
    }));
  push("messages", "Nachrichten", "mail", messages);

  if (can("funding.view", { person })) {
    const funding = store.db.funding
      .filter((project) => matches(needle, project.name, project.funder, project.program))
      .slice(0, 8)
      .map((project) => ({
        id: project.id,
        title: project.name,
        sub: `${project.funder} · ${formatEuro(project.budget)}`,
        href: `/funding?project=${project.id}`,
        icon: "target",
      }));
    push("funding", "Förderprojekte", "target", funding);
  }

  const count = groups.reduce((total, group) => total + group.items.length, 0);
  return { query, groups, count };
}

export function commandNavigation(person) {
  const items = [
    { id: "nav-dashboard", title: "Start", sub: "Übersicht und eigene Aufgaben", href: "/dashboard", icon: "home" },
    { id: "nav-calendar", title: "Kalender", sub: "Termine, Räume und Urlaub", href: "/calendar", icon: "calendar" },
    { id: "nav-tasks", title: "Aufgaben", sub: "Meine Aufgaben und Mitmachen", href: "/tasks", icon: "check" },
    { id: "nav-areas", title: "Bereiche", sub: "Arbeitsgebiete und Teams", href: "/areas", icon: "grid" },
    { id: "nav-shopping", title: "Einkauf", sub: "Einkaufsliste und Belege", href: "/shopping", icon: "cart" },
    { id: "nav-inventory", title: "Inventar", sub: "Gegenstände und Reservierungen", href: "/inventory", icon: "box" },
    { id: "nav-people", title: "Personen", sub: "Team, Rollen und Zugänge", href: "/people", icon: "users" },
    { id: "nav-messages", title: "Nachrichten", sub: "Nachrichten und Bestätigungen", href: "/messages", icon: "mail" },
    { id: "nav-time", title: "Meine Zeiten", sub: "Stundenzettel", href: "/time", icon: "clock" },
    { id: "nav-settings", title: "Einstellungen", sub: "Profil, Darstellung und Daten", href: "/settings", icon: "settings" },
    { id: "nav-help", title: "Hilfe", sub: "So funktioniert die App", href: "/help", icon: "help" },
  ];
  if (can("finance.view", { person })) items.push({ id: "nav-finance", title: "Finanzen", sub: "Belege, Kasse und Übersicht", href: "/finance", icon: "euro" });
  if (can("funding.view", { person })) items.push({ id: "nav-funding", title: "Förderprojekte", sub: "Budget und Verwendungsnachweis", href: "/funding", icon: "target" });
  if (can("gema.view", { person })) items.push({ id: "nav-gema", title: "GEMA & KSK", sub: "Musiknutzung und Gagen", href: "/gema", icon: "music" });
  return items;
}

export const QUICK_COMMANDS = [
  { id: "quick-task", title: "Neue Aufgabe", sub: "Aufgabe anlegen und zuweisen", icon: "plus-circle", quick: "task" },
  { id: "quick-event", title: "Neuer Termin", sub: "Veranstaltung oder Raumbelegung", icon: "calendar-plus", quick: "event" },
  { id: "quick-shopping", title: "Einkauf hinzufügen", sub: "Etwas auf die Einkaufsliste", icon: "cart", quick: "shopping" },
  { id: "quick-receipt", title: "Beleg einreichen", sub: "Ausgabe erfassen", icon: "receipt", quick: "receipt" },
  { id: "quick-message", title: "Nachricht schreiben", sub: "An Team, Bereich oder Person", icon: "send", quick: "message" },
];
