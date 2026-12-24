/* Zentraler Zustand. Daten (db) und Oberflächenzustand (ui) getrennt.
   Jede Änderung läuft über commit() oder setUI(), damit Speicherung und Neuzeichnen
   an genau einer Stelle passieren. */

import { loadData, saveData, resetData as resetRepository } from "../data/repository.js";
import { todayISO } from "./format.js";

const USER_KEY = "buero-app-v2-user";

export const store = {
  db: null,
  ui: {
    userId: localStorage.getItem(USER_KEY) || null,
    route: { name: "dashboard", params: {}, query: {}, path: "#/dashboard" },
    sidebarOpen: false,
    commandOpen: false,
    notificationsOpen: false,
    profileMenuOpen: false,
    modal: null,
    filters: {
      calendar: { view: "month", year: null, month: null, date: todayISO(), calendars: { events: true, room: true, general: true, vacation: true }, room: "", area: "" },
      tasks: { tab: "mine", status: "open", area: "", due: "", sort: "due" },
      finance: { tab: "overview", status: "submitted" },
      inventory: { search: "", category: "", condition: "" },
      people: { search: "", access: "" },
      shopping: { area: "", event: "", showDone: false },
      time: { month: null },
      search: { q: "" },
      members: { search: "", type: "" },
    },
    focusAfterRender: null,
    scrollY: 0,
    lastRoutePath: "",
  },
  history: [],
  listeners: new Set(),
};

export function initStore() {
  store.db = loadData();
  applyTheme(store.db.settings?.theme || "system");
  if (store.ui.userId && !store.db.people.some((person) => person.id === store.ui.userId)) {
    store.ui.userId = null;
    localStorage.removeItem(USER_KEY);
  }
  watchSystemTheme();
  return store;
}

export function subscribe(listener) {
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

export function emit() {
  store.listeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      console.error(error);
    }
  });
}

export function persist() {
  saveData(store.db);
}

export function commit(mutator) {
  const result = mutator(store.db);
  store.db.meta.updatedAt = new Date().toISOString();
  persist();
  emit();
  return result;
}

export function setUI(patch) {
  Object.assign(store.ui, patch);
  emit();
}

export function setFilter(group, patch) {
  store.ui.filters[group] = { ...(store.ui.filters[group] || {}), ...patch };
  emit();
}

export function user() {
  return store.db?.people.find((person) => person.id === store.ui.userId) || null;
}

export function login(personId) {
  if (!store.db.people.some((person) => person.id === personId)) return false;
  store.ui.userId = personId;
  localStorage.setItem(USER_KEY, personId);
  store.ui.notificationsOpen = false;
  store.ui.profileMenuOpen = false;
  store.ui.commandOpen = false;
  emit();
  return true;
}

export function logout() {
  store.ui.userId = null;
  localStorage.removeItem(USER_KEY);
  store.ui.sidebarOpen = false;
  store.ui.notificationsOpen = false;
  store.ui.profileMenuOpen = false;
  store.ui.commandOpen = false;
  store.ui.modal = null;
  emit();
}

export function replaceDatabase(data) {
  store.db = data;
  store.history = [];
  applyTheme(store.db.settings?.theme || "system");
  persist();
  emit();
}

export function resetDemo() {
  store.db = resetRepository();
  store.history = [];
  applyTheme(store.db.settings.theme || "system");
  emit();
}

export function resolveTheme(theme) {
  if (theme === "light" || theme === "dark") return theme;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = resolved === "dark" ? "#17100b" : "#C0391F";
}

export function setTheme(theme) {
  store.db.settings.theme = theme;
  applyTheme(theme);
  persist();
  emit();
}

let systemWatcher = null;

function watchSystemTheme() {
  if (systemWatcher || !window.matchMedia) return;
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  systemWatcher = () => {
    if ((store.db.settings.theme || "system") === "system") {
      applyTheme("system");
      emit();
    }
  };
  media.addEventListener?.("change", systemWatcher);
}

/* Rückgängig: letzte Aktionen dieser Sitzung. */
let undoCounter = 0;

export function pushUndo(label, undoFn) {
  const entry = { id: `u${++undoCounter}`, label, undo: undoFn, at: new Date().toISOString() };
  store.history.unshift(entry);
  store.history = store.history.slice(0, 12);
  return entry.id;
}

export function undoById(id) {
  const index = store.history.findIndex((entry) => entry.id === id);
  if (index < 0) return false;
  const [entry] = store.history.splice(index, 1);
  try {
    entry.undo();
    store.db.meta.updatedAt = new Date().toISOString();
    persist();
    emit();
    return entry.label;
  } catch (error) {
    console.error("Rückgängig fehlgeschlagen", error);
    return false;
  }
}

export function readUndoHistory() {
  return store.history.slice();
}

/* Aktivität protokollieren (wird in Verläufen angezeigt). */
export function logActivity(personId, text, entityType = "", entityId = "") {
  if (!store.db) return;
  store.db.activity.unshift({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    personId,
    text,
    entityType,
    entityId,
  });
  store.db.activity = store.db.activity.slice(0, 120);
}
