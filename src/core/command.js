/* Befehlspalette (Strg/Cmd + K): Navigation, Schnellaktionen und globale Suche. */

import { icon } from "../ui/icons.js";
import { esc, attr, highlight } from "./util.js";
import { navigate } from "./router.js";
import { currentPerson } from "./permissions.js";
import { setUI } from "./store.js";
import { closeModal } from "./modal.js";
import { commandNavigation, QUICK_COMMANDS, searchAll } from "./search.js";

let open = false;
let state = { items: [], index: 0, query: "" };

export function isCommandOpen() {
  return open;
}

export function openCommand(initialQuery = "") {
  if (open) return;
  closeModal();
  setUI({ notificationsOpen: false, profileMenuOpen: false, sidebarOpen: false });
  open = true;
  const root = document.getElementById("modal-root");
  if (!root) return;
  const backdrop = document.createElement("div");
  backdrop.className = "command-backdrop";
  backdrop.dataset.command = "1";
  backdrop.innerHTML = `<div class="command" role="dialog" aria-modal="true" aria-label="Befehlspalette">
    <div class="command-input-wrap">
      ${icon("search")}
      <input class="command-input" id="command-input" type="search" autocomplete="off" spellcheck="false" placeholder="Suchen oder Befehl eingeben …" aria-label="Suchen oder Befehl eingeben" aria-controls="command-list" aria-expanded="true">
      <kbd>Esc</kbd>
    </div>
    <div class="command-list" id="command-list" role="listbox" aria-label="Ergebnisse"></div>
    <div class="command-foot">
      <span><kbd>↑</kbd><kbd>↓</kbd> auswählen</span>
      <span><kbd>Enter</kbd> öffnen</span>
      <span><kbd>Esc</kbd> schließen</span>
    </div>
  </div>`;
  root.appendChild(backdrop);
  document.body.classList.add("modal-open");

  const input = backdrop.querySelector("#command-input");
  const list = backdrop.querySelector("#command-list");

  const close = () => closeCommand();
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener("keydown", onKeydown);
  input.addEventListener("input", () => {
    state.query = input.value;
    state.index = 0;
    renderList(list);
  });
  input.value = initialQuery;
  state.query = initialQuery;
  renderList(list);
  input.focus();
}

export function closeCommand() {
  if (!open) return;
  open = false;
  document.removeEventListener("keydown", onKeydown);
  document.querySelector("[data-command]")?.remove();
  document.body.classList.remove("modal-open");
}

function onKeydown(event) {
  if (!open) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeCommand();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (!state.items.length) return;
    const delta = event.key === "ArrowDown" ? 1 : -1;
    state.index = (state.index + delta + state.items.length) % state.items.length;
    updateSelection();
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    const item = state.items[state.index];
    if (item) executeItem(item);
  }
}

function buildItems(query) {
  const person = currentPerson();
  if (!person) return [];
  const needle = query.trim().toLowerCase();
  const items = [];
  const matches = (...values) => values.some((value) => String(value || "").toLowerCase().includes(needle));

  QUICK_COMMANDS.filter((item) => !needle || matches(item.title, item.sub)).forEach((item) => {
    items.push({ ...item, group: "Schnellaktion", type: "quick" });
  });
  commandNavigation(person).filter((item) => !needle || matches(item.title, item.sub)).forEach((item) => {
    items.push({ ...item, group: "Navigation", type: "nav" });
  });

  if (needle.length >= 2) {
    const result = searchAll(query, person);
    result.groups.forEach((group) => {
      group.items.forEach((item) => {
        items.push({ ...item, group: group.label, type: "search" });
      });
    });
  }
  return items;
}

function renderList(list) {
  const items = buildItems(state.query);
  state.items = items;
  if (!items.length) {
    list.innerHTML = `<div class="command-empty">Nichts gefunden. Versuche einen anderen Begriff.</div>`;
    return;
  }
  let lastGroup = "";
  list.innerHTML = items.map((item, index) => {
    const groupLabel = item.group !== lastGroup ? `<div class="command-group-label">${esc(item.group)}</div>` : "";
    lastGroup = item.group;
    const active = index === state.index;
    const title = state.query ? highlight(item.title, state.query) : esc(item.title);
    const sub = state.query ? highlight(item.sub || "", state.query) : esc(item.sub || "");
    return `${groupLabel}<button type="button" class="command-item ${active ? "active" : ""}" role="option" aria-selected="${active}" data-command-index="${index}">
      ${icon(item.icon || "arrow-right")}
      <span class="cmd-main"><strong>${title}</strong>${sub ? `<small>${sub}</small>` : ""}</span>
      <span class="cmd-hint">${item.type === "quick" ? "Aktion" : item.type === "nav" ? "Seite" : ""}</span>
    </button>`;
  }).join("");
  list.querySelectorAll("[data-command-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = state.items[Number(button.dataset.commandIndex)];
      if (item) executeItem(item);
    });
  });
  requestAnimationFrame(() => list.querySelector(".command-item.active")?.scrollIntoView({ block: "nearest" }));
}

function updateSelection() {
  const list = document.querySelector("#command-list");
  if (!list) return;
  list.querySelectorAll(".command-item").forEach((button, index) => {
    const active = index === state.index;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  list.querySelector(".command-item.active")?.scrollIntoView({ block: "nearest" });
}

async function executeItem(item) {
  closeCommand();
  if (item.type === "quick") {
    const { openQuickAdd } = await import("../features/quickadd/index.js");
    openQuickAdd(item.quick);
    return;
  }
  if (item.href) {
    navigate(item.href);
  }
}

export function bindCommandShortcut() {
  document.addEventListener("keydown", (event) => {
    const tag = event.target?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target?.isContentEditable;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (open) closeCommand();
      else openCommand();
      return;
    }
    if (!typing && event.key === "/" && !event.metaKey && !event.ctrlKey) {
      const main = document.getElementById("main");
      if (main && main.contains(document.activeElement)) {
        event.preventDefault();
        openCommand();
      }
    }
  });
}
