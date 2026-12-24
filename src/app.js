/* App-Einstieg: Routing, Rendern, globale Ereignisse und Fokus. */

import { initStore, store, subscribe, user, setUI } from "./core/store.js";
import { parseHash, navigate } from "./core/router.js";
import { handleAction } from "./core/actions.js";
import { handleForm } from "./core/forms.js";
import { renderShell, setDocumentTitle, badgeCounts } from "./ui/layout.js";
import { renderLogin } from "./features/auth/view.js";
import { renderDashboard } from "./features/dashboard/view.js";
import { renderCalendar } from "./features/calendar/view.js";
import { renderTasks, renderTask } from "./features/tasks/view.js";
import { renderEvent } from "./features/events/view.js";
import { renderAreas, renderArea } from "./features/areas/view.js";
import { renderFinance } from "./features/finance/view.js";
import { renderShopping } from "./features/shopping/view.js";
import { renderInventory } from "./features/inventory/view.js";
import { renderPeople, renderPerson } from "./features/people/view.js";
import { renderMessages, renderMessage } from "./features/messages/view.js";
import { renderTime } from "./features/time/view.js";
import { renderSettings } from "./features/settings/view.js";
import { renderHelp } from "./features/help/view.js";
import { renderSearch } from "./features/search/view.js";
import { renderFunding } from "./features/funding/view.js";
import { renderGema } from "./features/gema/view.js";
import { renderFoodtruck } from "./features/foodtruck/view.js";
import { renderProject } from "./features/project/view.js";
import { renderShifts } from "./features/shifts/view.js";
import { renderTemplates } from "./features/templates/view.js";
import { renderMembers } from "./features/members/view.js";
import { renderPrintEvent, renderPrintContract, renderPrintShopping, renderPrintTimesheet } from "./features/print/view.js";
import { notFoundPage } from "./features/shared.js";
import { bindCommandShortcut, closeCommand, isCommandOpen } from "./core/command.js";
import { closeModal, isModalOpen } from "./core/modal.js";

const routes = [
  { name: "dashboard", pattern: ["dashboard"], render: renderDashboard, title: "Start" },
  { name: "calendar", pattern: ["calendar"], render: renderCalendar, title: "Kalender" },
  { name: "tasks", pattern: ["tasks"], render: renderTasks, title: "Aufgaben" },
  { name: "task", pattern: ["tasks", ":id"], render: renderTask, title: "Aufgabe" },
  { name: "event", pattern: ["events", ":id"], render: renderEvent, title: "Termin" },
  { name: "areas", pattern: ["areas"], render: renderAreas, title: "Bereiche" },
  { name: "templates", pattern: ["templates"], render: renderTemplates, title: "Abläufe" },
  { name: "members", pattern: ["members"], render: renderMembers, title: "Mitglieder" },
  { name: "area", pattern: ["areas", ":id"], render: renderArea, title: "Bereich" },
  { name: "finance", pattern: ["finance"], render: renderFinance, title: "Finanzen" },
  { name: "funding", pattern: ["funding"], render: renderFunding, title: "Förderprojekte" },
  { name: "gema", pattern: ["gema"], render: renderGema, title: "GEMA & KSK" },
  { name: "shopping", pattern: ["shopping"], render: renderShopping, title: "Einkauf" },
  { name: "inventory", pattern: ["inventory"], render: renderInventory, title: "Inventar" },
  { name: "people", pattern: ["people"], render: renderPeople, title: "Personen" },
  { name: "person", pattern: ["people", ":id"], render: renderPerson, title: "Person" },
  { name: "messages", pattern: ["messages"], render: renderMessages, title: "Nachrichten" },
  { name: "message", pattern: ["messages", ":id"], render: renderMessage, title: "Nachricht" },
  { name: "time", pattern: ["time"], render: renderTime, title: "Zeiten" },
  { name: "settings", pattern: ["settings"], render: renderSettings, title: "Einstellungen" },
  { name: "help", pattern: ["help"], render: renderHelp, title: "Hilfe" },
  { name: "search", pattern: ["search"], render: renderSearch, title: "Suche" },
  { name: "foodtruck", pattern: ["foodtruck"], render: renderFoodtruck, title: "Foodtruck" },
  { name: "project", pattern: ["project"], render: renderProject, title: "Mein Projekt" },
  { name: "shifts", pattern: ["shifts"], render: renderShifts, title: "Meine Einsätze" },
  { name: "print.event", pattern: ["print", "event", ":id"], render: renderPrintEvent, title: "Abendzettel" },
  { name: "print.contract", pattern: ["print", "contract", ":id"], render: renderPrintContract, title: "Vertrag" },
  { name: "print.shopping", pattern: ["print", "shopping"], render: renderPrintShopping, title: "Einkaufsliste" },
  { name: "print.timesheet", pattern: ["print", "timesheet"], render: renderPrintTimesheet, title: "Stundenzettel" },
];

function matchRoute(parsed) {
  const segments = parsed.segments.length ? parsed.segments : ["dashboard"];
  for (const route of routes) {
    if (route.pattern.length !== segments.length) continue;
    const params = {};
    const matches = route.pattern.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = decodeURIComponent(segments[index]);
        return true;
      }
      return part === segments[index];
    });
    if (matches) return { ...route, params, query: parsed.query, path: parsed.path };
  }
  return { name: "notFound", params: {}, query: parsed.query, path: parsed.path, render: () => notFoundPage(), title: "Nicht gefunden" };
}

function captureFocus() {
  const element = document.activeElement;
  const app = document.getElementById("app");
  if (!element || element === document.body || !app?.contains(element)) return null;
  const selection = typeof element.selectionStart === "number" ? { start: element.selectionStart, end: element.selectionEnd } : null;
  return {
    id: element.id || "",
    name: element.getAttribute?.("name") || "",
    focusKey: element.dataset?.focusKey || "",
    change: element.dataset?.change || "",
    key: element.dataset?.key || "",
    calendar: element.dataset?.calendar || "",
    type: element.type || "",
    value: element.value || "",
    tag: element.tagName,
    text: element.tagName === "BUTTON" ? element.textContent.trim() : "",
    selection,
    scrollY: window.scrollY,
  };
}

function restoreFocus(snap, routeChanged) {
  if (!snap) {
    if (routeChanged) {
      const heading = document.querySelector("#main h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
    return;
  }
  let element = null;
  if (snap.focusKey) element = document.querySelector(`[data-focus-key="${CSS.escape(snap.focusKey)}"]`);
  if (!element && snap.change) {
    const valuePart = snap.type === "radio" && snap.value ? `[value="${CSS.escape(snap.value)}"]` : "";
    const keyPart = snap.key ? `[data-key="${CSS.escape(snap.key)}"]` : "";
    const calendarPart = snap.calendar ? `[data-calendar="${CSS.escape(snap.calendar)}"]` : "";
    element = document.querySelector(`[data-change="${CSS.escape(snap.change)}"]${keyPart}${calendarPart}${valuePart}`);
  }
  if (!element && snap.id) element = document.getElementById(snap.id);
  if (!element && snap.name) element = document.querySelector(`[name="${CSS.escape(snap.name)}"]`);
  if (!element && snap.text) {
    element = [...document.querySelectorAll("button")].find((button) => button.textContent.trim() === snap.text);
  }
  if (element) {
    element.focus({ preventScroll: true });
    if (snap.selection && typeof element.setSelectionRange === "function") {
      try {
        element.setSelectionRange(snap.selection.start, snap.selection.end);
      } catch {
        /* manche Eingabetypen erlauben keine Auswahl */
      }
    }
    if (!routeChanged) window.scrollTo({ top: snap.scrollY });
  } else if (routeChanged) {
    const heading = document.querySelector("#main h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }
}

function render() {
  const app = document.getElementById("app");
  if (!app) return;
  const person = user();
  if (!person) {
    app.innerHTML = renderLogin();
    document.title = "Anmelden – Büro-App Kulturzentrum";
    store.ui.lastRoutePath = "#/login";
    return;
  }

  const parsed = parseHash();
  if (!parsed.segments.length || parsed.segments[0] === "login") {
    navigate(person.access === "shift" ? "/shifts" : person.access === "project" ? "/project" : "/dashboard", { replace: true });
    return;
  }
  const route = matchRoute(parsed);
  const routeChanged = route.path !== store.ui.lastRoutePath;
  const snap = captureFocus();

  if (routeChanged) {
    store.ui.notificationsOpen = false;
    store.ui.profileMenuOpen = false;
    store.ui.sidebarOpen = false;
    store.ui.lastRoutePath = route.path;
    window.scrollTo(0, 0);
  }

  let result;
  try {
    result = route.render({ params: route.params, query: route.query });
  } catch (error) {
    console.error("Ansicht konnte nicht gezeichnet werden", error);
    result = {
      html: `<div class="page"><div class="forbidden"><span class="empty-icon">${"!"}</span><h1>Etwas ist schiefgelaufen</h1><p>Die Ansicht konnte nicht geladen werden. Bitte neu laden.</p><a class="btn btn-primary" href="#/dashboard">Zur Startseite</a></div></div>`,
      title: "Fehler",
      crumbs: [{ label: "Fehler" }],
    };
  }
  const html = typeof result === "string" ? result : result.html;
  const title = result?.title || route.title;
  const crumbs = result?.crumbs || [{ label: route.title }];
  const routeInfo = { ...route, title, crumbs };

  if (route.name.startsWith("print.")) {
    app.innerHTML = `<div class="app-main print-mode">${html}</div>`;
  } else {
    app.innerHTML = renderShell({ route: routeInfo, content: html });
  }
  setDocumentTitle(routeInfo);
  restoreFocus(snap, routeChanged);
  requestAnimationFrame(() => {
    document.querySelectorAll(".sidebar-backdrop.open").forEach((element) => element.setAttribute("aria-hidden", "false"));
  });
}

function bindGlobalEvents() {
  document.addEventListener("click", async (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) {
      if (store.ui.notificationsOpen || store.ui.profileMenuOpen) {
        const inside = event.target.closest(".popover-wrap, .popover, [data-action='toggle-profile-menu'], [data-action='toggle-notifications']");
        if (!inside) setUI({ notificationsOpen: false, profileMenuOpen: false });
      }
      return;
    }
    if (target.tagName === "SELECT" || target.type === "checkbox" || target.type === "radio") return;
    const data = { ...target.dataset };
    await handleAction(target.dataset.action, data, target);
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    await handleForm(form, event.submitter);
  });

  document.addEventListener("change", async (event) => {
    const target = event.target.closest("[data-change]");
    if (!target) return;
    const action = target.dataset.change;
    const data = { ...target.dataset, value: target.type === "checkbox" ? target.checked : target.value };
    await handleAction(action, data, target);
  });

  let inputTimer = null;
  document.addEventListener("input", (event) => {
    const target = event.target.closest("[data-input]");
    if (!target) return;
    clearTimeout(inputTimer);
    const action = target.dataset.input;
    const value = target.value;
    inputTimer = setTimeout(async () => {
      await handleAction(action, { ...target.dataset, value }, target);
    }, 160);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (isCommandOpen()) return;
      if (isModalOpen()) return;
      if (store.ui.notificationsOpen || store.ui.profileMenuOpen || store.ui.sidebarOpen) {
        setUI({ notificationsOpen: false, profileMenuOpen: false, sidebarOpen: false });
      }
    }
  });

  window.addEventListener("hashchange", () => {
    closeCommand();
    if (isModalOpen()) closeModal();
    render();
  });

  bindCommandShortcut();
}

export function startApp() {
  initStore();
  bindGlobalEvents();
  subscribe(render);
  render();
}
