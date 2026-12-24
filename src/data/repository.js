/* Datenhaltung: localStorage, Export/Import und Migration.
   Die App liest und schreibt ausschließlich über diese Schicht. Später kann hier
   ein Google-Sheets-/Apps-Script-Adapter eingesetzt werden, ohne die Ansichten zu ändern. */

import { createDemoData } from "./demo.js";

export const STORAGE_KEY = "buero-app-v2-db";
export const SCHEMA_VERSION = 2;

const ARRAY_KEYS = [
  "people", "areas", "memberships", "events", "plans", "tasks", "shopping",
  "receipts", "bookings", "inventory", "messages", "timesheets", "timeEntries",
  "deals", "funding", "gema", "foodtruck", "members", "templates", "cashCounts", "activity",
];

export function normalizeData(raw) {
  if (!raw || typeof raw !== "object") return createDemoData();
  const fallback = createDemoData();
  const data = { ...fallback, ...raw };
  data.meta = { ...fallback.meta, ...(raw.meta || {}), version: SCHEMA_VERSION };
  data.settings = { ...fallback.settings, ...(raw.settings || {}) };
  for (const key of ARRAY_KEYS) {
    if (!Array.isArray(data[key])) data[key] = [];
  }
  // Pflichtfelder, die durch ältere Importe fehlen könnten
  data.people = data.people.map((person) => ({
    active: true, isAdmin: false, skills: [], projects: [], color: "#8b5e3c",
    access: "team", payout: "transfer", ...person,
  }));
  data.areas = data.areas.map((area) => ({
    sensitive: false, archived: false, color: "#8b5e3c", ...area,
  }));
  data.events = data.events.map((event) => ({
    calendar: "events", status: "planned", published: false, rental: false,
    ...event,
  }));
  data.tasks = data.tasks.map((task) => ({
    status: "open", priority: "normal", kind: "task", checklist: [], tags: [],
    comments: [], history: [], request: null, blocked: null,
    ...task,
  }));
  data.inventory = data.inventory.map((item) => ({
    reservations: [], condition: "ok", quantity: 1, minQuantity: 0, ...item,
  }));
  data.messages = data.messages.map((message) => ({
    audience: { all: false, areaIds: [], personIds: [] },
    readBy: [], ackedBy: [], requiresAck: false, ...message,
  }));
  data.templates = data.templates.map((template) => ({ tasks: [], ...template }));
  data.members = data.members.map((member) => ({ type: "verein", status: "active", ...member }));
  data.funding = data.funding.map((project) => ({ positions: [], ...project }));
  data.foodtruck = data.foodtruck.map((menu) => ({ items: [], ...menu }));
  data.plans = data.plans.map((plan) => ({ status: "active", ...plan }));
  return data;
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoData();
      saveData(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (parsed?.meta?.version !== SCHEMA_VERSION) {
      const migrated = normalizeData(parsed);
      saveData(migrated);
      return migrated;
    }
    return normalizeData(parsed);
  } catch (error) {
    console.warn("Gespeicherte Daten konnten nicht gelesen werden. Demo-Daten werden geladen.", error);
    const demo = createDemoData();
    saveData(demo);
    return demo;
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.warn("Speichern fehlgeschlagen (Speicher voll oder blockiert).", error);
    return false;
  }
}

export function resetData() {
  const demo = createDemoData();
  saveData(demo);
  return demo;
}

export function exportData(data) {
  return JSON.stringify({
    app: "buero-app-kulturzentrum",
    exportedAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
    data,
  }, null, 2);
}

export function parseImport(text) {
  const parsed = JSON.parse(text);
  const data = parsed?.data || parsed;
  if (!data || typeof data !== "object" || !Array.isArray(data.people)) {
    throw new Error("Die Datei enthält keine gültigen App-Daten.");
  }
  return normalizeData(data);
}

export function storageInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || "";
    return { bytes: new Blob([raw]).size, items: raw ? JSON.parse(raw) : null };
  } catch {
    return { bytes: 0, items: null };
  }
}
