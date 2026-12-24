/* Berechtigungen an einer Stelle.
   Die Oberfläche fragt nur can(...) und canSee...(...) – nie einzelne Knöpfe.
   Für die spätere echte App gilt: dieselben Regeln müssen zusätzlich serverseitig
   geprüft werden (Apps Script), weil Browser-Prüfungen umgehbar sind. */

import { store, user } from "./store.js";

export const ROLE_LABELS = { lead: "Zuständig", deputy: "Vertretung", member: "Teil" };
export const ACCESS_LABELS = { team: "Team", shift: "Einsatz", project: "Projekt" };

export function currentPerson() {
  return user();
}

export function personById(id) {
  return store.db?.people.find((person) => person.id === id) || null;
}

export function areaById(id) {
  return store.db?.areas.find((area) => area.id === id) || null;
}

export function activeMembership(areaId, personId = currentPerson()?.id) {
  return store.db?.memberships.find((membership) => (
    membership.areaId === areaId
    && membership.personId === personId
    && membership.status === "active"
  )) || null;
}

export function areaRole(areaId, personId = currentPerson()?.id) {
  return activeMembership(areaId, personId)?.role || null;
}

export function isMember(areaId, personId = currentPerson()?.id) {
  return Boolean(activeMembership(areaId, personId));
}

export function isLead(areaId, personId = currentPerson()?.id) {
  return ["lead", "deputy"].includes(areaRole(areaId, personId));
}

export function isAdmin(person = currentPerson()) {
  return Boolean(person?.isAdmin);
}

export function canSeeArea(areaId, person = currentPerson()) {
  if (!person) return false;
  const area = areaById(areaId);
  if (!area) return false;
  if (person.isAdmin) return true;
  if (area.archived) return false;
  if (area.sensitive) return isMember(areaId, person.id);
  if (person.access === "team") return true;
  if (person.access === "shift") {
    return areaId === "bg" && (person.skills || []).includes("Theke");
  }
  if (person.access === "project") {
    return areaId === "fm" && (person.projects || []).length > 0;
  }
  return false;
}

export function visibleAreas(person = currentPerson()) {
  if (!person) return [];
  return store.db.areas
    .filter((area) => !area.archived && canSeeArea(area.id, person))
    .sort((a, b) => {
      const aMine = isMember(a.id, person.id) ? 0 : 1;
      const bMine = isMember(b.id, person.id) ? 0 : 1;
      return aMine - bMine || a.name.localeCompare(b.name, "de");
    });
}

export function canSeePerson(person, viewer = currentPerson()) {
  if (!viewer || !person) return false;
  if (viewer.isAdmin || viewer.id === person.id) return true;
  if (viewer.access === "team") return true;
  return false;
}

export function canSeePersonSensitive(person, viewer = currentPerson()) {
  if (!viewer || !person) return false;
  if (viewer.isAdmin || viewer.id === person.id) return true;
  if (viewer.access !== "team") return false;
  return can("finance.view", { person: viewer }) || isMember("pe", viewer.id) || isMember("fi", viewer.id);
}

export function canSeeTask(task, person = currentPerson()) {
  if (!task || !person) return false;
  if (person.isAdmin) return true;
  if (person.access === "team") return canSeeArea(task.areaId, person);
  if (person.access === "shift") {
    if (task.assigneeId === person.id) return true;
    return Boolean(
      task.kind === "shift"
      && !task.assigneeId
      && (task.tags || []).some((tag) => (person.skills || []).includes(tag))
    );
  }
  if (person.access === "project") {
    if (task.assigneeId === person.id) return true;
    const plan = store.db.plans.find((entry) => entry.id === task.planId);
    return Boolean(plan && plan.areaId === "fm" && (person.projects || []).length);
  }
  return false;
}

export function canSeeEvent(event, person = currentPerson()) {
  if (!event || !person) return false;
  if (person.isAdmin) return true;
  if (person.access === "team") return true;
  return store.db.tasks.some((task) => task.eventId === event.id && canSeeTask(task, person));
}

export function canSeeMessage(message, person = currentPerson()) {
  if (!message || !person) return false;
  if (person.isAdmin || message.fromId === person.id) return true;
  if (message.audience?.all) return true;
  if ((message.audience?.personIds || []).includes(person.id)) return true;
  const myAreas = store.db.memberships
    .filter((membership) => membership.personId === person.id && membership.status === "active")
    .map((membership) => membership.areaId);
  const audienceAreas = message.audience?.areaIds || [];
  if (audienceAreas.some((areaId) => myAreas.includes(areaId))) return true;
  if (person.access === "shift") {
    const skills = person.skills || [];
    if (skills.includes("Theke") && audienceAreas.includes("bg")) return true;
    if (skills.includes("Sicherheit") && audienceAreas.includes("ht")) return true;
  }
  return false;
}

export function canSeeReceipt(receipt, person = currentPerson()) {
  if (!receipt || !person) return false;
  if (person.isAdmin) return true;
  if (can("finance.view", { person })) return true;
  return receipt.submittedBy === person.id;
}

export function canSeeBooking(booking, person = currentPerson()) {
  if (!booking || !person) return false;
  return person.isAdmin || can("finance.view", { person });
}

export function can(capability, context = {}) {
  const person = context.person || currentPerson();
  if (!person || person.active === false) return false;
  if (person.isAdmin) return true;

  const areaId = context.areaId || context.task?.areaId || context.event?.areaId || null;
  const access = person.access;

  // Zugangsarten begrenzen den grundsätzlichen Funktionsumfang.
  if (access === "shift") {
    const allowed = new Set([
      "dashboard.view", "tasks.view", "tasks.claim", "events.view", "time.view",
      "messages.view", "messages.send", "inventory.reserve", "settings.view",
      "help.view", "search.view", "profile.edit", "reports.print",
    ]);
    if (!allowed.has(capability)) return false;
  }
  if (access === "project") {
    const allowed = new Set([
      "dashboard.view", "tasks.view", "tasks.create", "tasks.claim", "events.view",
      "shopping.view", "shopping.manage", "inventory.view", "inventory.reserve",
      "messages.view", "messages.send", "time.view", "settings.view", "help.view",
      "search.view", "profile.edit", "funding.view", "reports.print",
    ]);
    if (!allowed.has(capability)) return false;
  }

  switch (capability) {
    case "dashboard.view":
    case "tasks.view":
    case "tasks.claim":
    case "events.view":
    case "areas.view":
    case "shopping.view":
    case "inventory.view":
    case "inventory.reserve":
    case "messages.view":
    case "messages.send":
    case "time.view":
    case "people.view":
    case "settings.view":
    case "profile.edit":
    case "help.view":
    case "search.view":
    case "reports.print":
      return access === "team" || access === "shift" || access === "project";

    case "tasks.create":
      return access === "team" || access === "project";

    case "tasks.assign":
      return access === "team" && (!areaId || isMember(areaId, person.id));

    case "tasks.delete":
      if (access !== "team") return false;
      if (context.task?.createdBy === person.id) return true;
      return Boolean(areaId && isMember(areaId, person.id));

    case "events.create":
      return access === "team";

    case "events.manage":
      if (access !== "team") return false;
      if (context.event?.createdBy === person.id) return true;
      return Boolean(areaId && (isMember(areaId, person.id) || isMember("va", person.id) || isLead("fi", person.id)));

    case "events.publish":
      return access === "team" && (isLead("va", person.id) || isLead("fi", person.id));

    case "areas.manage":
      return false; // nur Admin

    case "shopping.manage":
      return access === "team" || access === "project";

    case "inventory.manage":
      return access === "team" && (isMember("ht", person.id) || isMember("bg", person.id));

    case "finance.view":
      return access === "team" && Boolean(areaRole("fi", person.id));

    case "finance.manage":
    case "finance.approve":
      return access === "team" && isLead("fi", person.id);

    case "funding.view":
      if (access === "project") return (person.projects || []).length > 0;
      return access === "team" && (isMember("fm", person.id) || isMember("fi", person.id));

    case "funding.manage":
      return access === "team" && (isLead("fm", person.id) || isLead("fi", person.id));

    case "gema.view":
      return access === "team" && (isMember("va", person.id) || isMember("fi", person.id));

    case "gema.manage":
      return access === "team" && (isLead("va", person.id) || isLead("fi", person.id));

    case "people.manage":
      return access === "team" && isLead("pe", person.id);

    case "people.sensitive":
      return access === "team" && (isMember("pe", person.id) || isMember("fi", person.id));

    case "time.manage":
      return access === "team" && (isLead("pe", person.id) || isLead("fi", person.id));

    case "settings.manage":
    case "data.export":
      return false; // nur Admin

    default:
      return false;
  }
}

export function homeRoute(person = currentPerson()) {
  if (!person) return "/login";
  if (person.access === "shift") return "/shifts";
  if (person.access === "project") return "/project";
  return "/dashboard";
}

export function navGroups(person = currentPerson()) {
  if (!person) return [];
  const groups = [];
  if (person.access === "shift") {
    groups.push({
      label: "Arbeit",
      items: [
        { label: "Meine Einsätze", to: "/shifts", icon: "calendar-check" },
        { label: "Meine Zeiten", to: "/time", icon: "clock" },
        { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
      ],
    });
    groups.push({ label: "Mehr", items: [{ label: "Hilfe", to: "/help", icon: "help" }, { label: "Einstellungen", to: "/settings", icon: "settings" }] });
    return groups;
  }
  if (person.access === "project") {
    groups.push({
      label: "Mein Projekt",
      items: [
        { label: "Übersicht", to: "/project", icon: "folder" },
        { label: "Aufgaben", to: "/tasks", icon: "check" },
        { label: "Einkauf", to: "/shopping", icon: "cart" },
        { label: "Inventar", to: "/inventory", icon: "box" },
      ],
    });
    groups.push({
      label: "Mehr",
      items: [
        { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
        { label: "Meine Zeiten", to: "/time", icon: "clock" },
        { label: "Hilfe", to: "/help", icon: "help" },
        { label: "Einstellungen", to: "/settings", icon: "settings" },
      ],
    });
    return groups;
  }

  const arbeit = [
    { label: "Start", to: "/dashboard", icon: "home" },
    { label: "Kalender", to: "/calendar", icon: "calendar" },
    { label: "Aufgaben", to: "/tasks", icon: "check", badge: "tasks" },
    { label: "Bereiche", to: "/areas", icon: "grid" },
    { label: "Abläufe", to: "/templates", icon: "repeat" },
    { label: "Einkauf", to: "/shopping", icon: "cart", badge: "shopping" },
  ];
  if (can("finance.view", { person })) arbeit.push({ label: "Finanzen", to: "/finance", icon: "euro", badge: "finance" });

  const organisation = [
    { label: "Inventar", to: "/inventory", icon: "box" },
    { label: "Personen", to: "/people", icon: "users" },
    ...(isMember("mi", person.id) || person.isAdmin ? [{ label: "Mitglieder", to: "/members", icon: "id-card" }] : []),
    { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
  ];
  if (can("funding.view", { person })) organisation.push({ label: "Förderprojekte", to: "/funding", icon: "target" });
  if (can("gema.view", { person })) organisation.push({ label: "GEMA & KSK", to: "/gema", icon: "music" });
  if (can("inventory.manage", { person }) || isMember("ft", person.id)) organisation.push({ label: "Foodtruck", to: "/foodtruck", icon: "truck" });

  const system = [
    { label: "Meine Zeiten", to: "/time", icon: "clock" },
    { label: "Einstellungen", to: "/settings", icon: "settings" },
    { label: "Hilfe", to: "/help", icon: "help" },
  ];

  groups.push({ label: "Arbeit", items: arbeit });
  groups.push({ label: "Organisation", items: organisation });
  groups.push({ label: "System", items: system });
  return groups;
}

export const PERMISSION_MATRIX = [
  { capability: "Startseite & eigene Aufgaben", team: true, shift: true, project: true, lead: true, finance: true, admin: true },
  { capability: "Alle Aufgaben im Bereich sehen", team: true, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Aufgaben anlegen und übernehmen", team: true, shift: false, project: true, lead: true, finance: true, admin: true },
  { capability: "Aufgaben anderen zuweisen", team: true, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Aufgaben löschen", team: true, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Veranstaltungen bearbeiten", team: true, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Veranstaltung für die Webseite freigeben", team: false, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Bereiche verwalten", team: false, shift: false, project: false, lead: false, finance: false, admin: true },
  { capability: "Belege prüfen und freigeben", team: false, shift: false, project: false, lead: false, finance: true, admin: true },
  { capability: "Finanzdaten sehen", team: false, shift: false, project: false, lead: false, finance: true, admin: true },
  { capability: "Förderprojekte sehen", team: true, shift: false, project: true, lead: true, finance: true, admin: true },
  { capability: "GEMA & KSK bearbeiten", team: false, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Personen und Zugänge verwalten", team: false, shift: false, project: false, lead: false, finance: false, admin: true },
  { capability: "Stundenzettel prüfen", team: false, shift: false, project: false, lead: false, finance: true, admin: true },
  { capability: "Inventar bearbeiten", team: true, shift: false, project: false, lead: true, finance: true, admin: true },
  { capability: "Daten exportieren / zurücksetzen", team: false, shift: false, project: false, lead: false, finance: false, admin: true },
];
