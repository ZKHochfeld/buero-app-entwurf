/* Grundgerüst der Oberfläche: Seitenleiste, Kopfzeile, Benachrichtigungen, mobile Leiste. */

import { icon } from "./icons.js";
import { esc, attr } from "../core/util.js";
import { store, user } from "../core/store.js";
import {
  navGroups, can, canSeeTask, canSeeMessage, isAdmin, isLead, activeMembership,
  personById,
} from "../core/permissions.js";
import { avatar, personName, areaName } from "./components.js";
import {
  todayISO, addDays, relativeDue, formatDate, formatTimeRange, isOvernight,
  eventEndDate, formatTime,
} from "../core/format.js";

function visibleTasks(person) {
  return store.db.tasks.filter((task) => canSeeTask(task, person));
}

function myOpenTasks(person) {
  return store.db.tasks.filter((task) => (
    task.assigneeId === person.id
    && (task.status === "open" || task.status === "doing")
    && task.request !== "declined"
  ));
}

function unreadMessages(person) {
  return store.db.messages.filter((message) => canSeeMessage(message, person) && (
    !(message.readBy || []).includes(person.id)
    || (message.requiresAck && !(message.ackedBy || []).includes(person.id))
  ));
}

export function badgeCounts(person = user()) {
  if (!person) return {};
  const tasks = myOpenTasks(person);
  const messages = unreadMessages(person);
  const shopping = person.access === "team"
    ? store.db.shopping.filter((item) => item.status === "open")
    : person.access === "project"
      ? store.db.shopping.filter((item) => item.status === "open" && (item.areaId === "fm" || item.createdBy === person.id))
      : [];
  const finance = can("finance.view", { person })
    ? store.db.receipts.filter((receipt) => receipt.status === "submitted")
    : [];
  return {
    tasks: tasks.length,
    messages: messages.length,
    shopping: shopping.length,
    finance: finance.length,
  };
}

export function notifications(person = user()) {
  if (!person) return [];
  const items = [];
  const today = todayISO();
  const soon = addDays(today, 3);
  const myTasks = myOpenTasks(person);
  const visible = visibleTasks(person);

  myTasks.forEach((task) => {
    if (task.request === "asked") {
      items.push({
        id: `req-${task.id}`, tone: "warn", icon: "mail",
        title: `Anfrage: ${task.title}`,
        sub: `${areaName(task.areaId)}${task.date ? ` · ${formatDate(task.date)}` : ""}`,
        href: `/tasks/${task.id}`,
      });
    } else if (task.blocked) {
      items.push({
        id: `blk-${task.id}`, tone: "crit", icon: "alert",
        title: `Blockiert: ${task.title}`,
        sub: task.blocked.reason,
        href: `/tasks/${task.id}`,
      });
    } else if (task.dueDate && task.dueDate <= soon) {
      const relative = relativeDue(task.dueDate);
      items.push({
        id: `due-${task.id}`, tone: relative.tone === "crit" ? "crit" : "warn", icon: "clock",
        title: task.title,
        sub: `${relative.text} · ${areaName(task.areaId)}`,
        href: `/tasks/${task.id}`,
      });
    } else if (task.kind === "shift" && task.date === today) {
      items.push({
        id: `shift-${task.id}`, tone: "info", icon: "calendar-check",
        title: `Heute Einsatz: ${task.title}`,
        sub: `${formatTimeRange(task.start, task.end, isOvernight(task.start, task.end))} · ${areaName(task.areaId)}`,
        href: `/tasks/${task.id}`,
      });
    }
  });

  // Freie Aufgaben in Bereichen, in denen ich zuständig bin
  visible.filter((task) => (
    !task.assigneeId
    && (task.status === "open" || task.status === "doing")
    && task.dueDate
    && task.dueDate <= soon
    && isLead(task.areaId, person.id)
  )).slice(0, 4).forEach((task) => {
    items.push({
      id: `free-${task.id}`, tone: "warn", icon: "flag",
      title: `Noch frei: ${task.title}`,
      sub: `${areaName(task.areaId)} · ${relativeDue(task.dueDate).text}`,
      href: `/tasks/${task.id}`,
    });
  });

  unreadMessages(person).slice(0, 4).forEach((message) => {
    items.push({
      id: `msg-${message.id}`, tone: message.requiresAck ? "warn" : "info", icon: "mail",
      title: message.subject,
      sub: message.requiresAck ? "Bitte lesen und bestätigen" : "Neue Nachricht",
      href: `/messages/${message.id}`,
    });
  });

  if (can("finance.view", { person })) {
    const submitted = store.db.receipts.filter((receipt) => receipt.status === "submitted");
    if (submitted.length) {
      items.push({
        id: "receipts", tone: "warn", icon: "receipt",
        title: `${submitted.length} Beleg${submitted.length === 1 ? "" : "e"} zu prüfen`,
        sub: "Finanzen · Belege prüfen und freigeben",
        href: "/finance?tab=receipts",
      });
    }
    const clarify = store.db.receipts.filter((receipt) => receipt.status === "clarify");
    if (clarify.length) {
      items.push({
        id: "clarify", tone: "crit", icon: "alert",
        title: `${clarify.length} Rückfrage${clarify.length === 1 ? "" : "n"} zu Belegen`,
        sub: "Finanzen · offene Klärungen",
        href: "/finance?tab=receipts",
      });
    }
  }

  if (isAdmin(person) || isLead("pe", person.id)) {
    const requests = store.db.memberships.filter((membership) => {
      if (membership.status !== "requested") return false;
      const area = store.db.areas.find((entry) => entry.id === membership.areaId);
      return Boolean(area && (isAdmin(person) || (!area.sensitive && isLead(area.id, person.id))));
    });
    requests.slice(0, 3).forEach((membership) => {
      items.push({
        id: `member-${membership.id}`, tone: "info", icon: "user-plus",
        title: `Beitrittsanfrage: ${personName(membership.personId)}`,
        sub: `möchte zu ${areaName(membership.areaId)}`,
        href: `/areas/${membership.areaId}?tab=team`,
      });
    });
  }

  // Doppelbelegungen von Räumen
  const rooms = store.db.events.filter((event) => event.calendar === "room" && event.room && eventEndDate(event) >= today && canSeeEvent(event, person));
  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      const a = rooms[i];
      const b = rooms[j];
      if (a.room !== b.room) continue;
      const aStart = `${a.date}T${a.start || "00:00"}`;
      const bStart = `${b.date}T${b.start || "00:00"}`;
      if (aStart < `${eventEndDate(b)}T${b.end || "23:59"}` && bStart < `${eventEndDate(a)}T${a.end || "23:59"}`) {
        items.push({
          id: `conflict-${a.id}-${b.id}`, tone: "crit", icon: "alert",
          title: `Mögliche Doppelbelegung: ${a.room}`,
          sub: `${formatDate(a.date)} · ${a.title} / ${b.title}`,
          href: `/events/${a.id}`,
        });
      }
    }
  }

  return items.slice(0, 14);
}

function isActive(route, to) {
  const base = String(route.path || "").split("?")[0];
  if (base === `#${to}`) return true;
  if (base.startsWith(`#${to}/`)) return true;
  if (to === "/tasks" && route.name === "tasks") return true;
  if (to === "/areas" && route.name === "areas") return true;
  if (to === "/people" && route.name === "people") return true;
  if (to === "/messages" && route.name === "messages") return true;
  return false;
}

function navItem(item, route, counts) {
  const active = isActive(route, item.to);
  const count = item.badge ? counts[item.badge] : 0;
  const badgeTone = item.badge === "finance" || item.badge === "tasks" ? "crit" : "";
  return `<a class="nav-link" href="#${attr(item.to)}" ${active ? 'aria-current="page"' : ""}>
    ${icon(item.icon)}
    <span>${esc(item.label)}</span>
    ${count > 0 ? `<em class="${badgeTone}">${count > 99 ? "99+" : count}</em>` : ""}
  </a>`;
}

function sidebar(route, counts) {
  const person = user();
  if (!person) return "";
  const groups = navGroups(person);
  return `<aside id="sidebar" class="sidebar" aria-label="Hauptnavigation">
    <div class="sidebar-brand">
      <a class="brand-link" href="#/dashboard" aria-label="Büro-App Kulturzentrum – zur Startseite">
        <span class="brand-mark">ZK</span>
        <span class="brand-text"><strong>Büro-App</strong><small>Kulturzentrum</small></span>
      </a>
      <button type="button" class="icon-btn nav-toggle" data-action="close-sidebar" aria-label="Menü schließen">${icon("close")}</button>
    </div>
    <nav class="nav-main">
      ${groups.map((group) => `<p class="nav-label">${esc(group.label)}</p>${group.items.map((item) => navItem(item, route, counts)).join("")}`).join("")}
    </nav>
    <div class="sidebar-foot">
      <button type="button" class="user-card" data-action="toggle-profile-menu" aria-expanded="${store.ui.profileMenuOpen}" aria-haspopup="true">
        ${avatar(person)}
        <span class="user-meta"><strong>${esc(person.name)}</strong><small>${esc(person.role || "")}</small></span>
        ${icon("chevron-up")}
      </button>
      <div class="demo-note">
        <span>Demo-Daten · lokal gespeichert</span>
        <button type="button" data-action="open-reset">Zurücksetzen</button>
      </div>
    </div>
  </aside>
  <div class="sidebar-backdrop ${store.ui.sidebarOpen ? "open" : ""}" data-action="close-sidebar" aria-hidden="true"></div>`;
}

function breadcrumbs(route) {
  const crumbs = (route.crumbs || []).filter((crumb, index) => !(index === 0 && crumb.label === "Start" && !crumb.to));
  if (!crumbs.length) {
    return `<nav class="breadcrumbs" aria-label="Pfad"><span class="current" aria-current="page">Start</span></nav>`;
  }
  const parts = [`<a href="#/dashboard" class="crumb-home">Start</a>`];
  crumbs.forEach((crumb, index) => {
    parts.push(`<span class="sep" aria-hidden="true">›</span>`);
    if (crumb.to && index < crumbs.length - 1) parts.push(`<a href="#${attr(crumb.to)}">${esc(crumb.label)}</a>`);
    else parts.push(`<span class="current" aria-current="page">${esc(crumb.label)}</span>`);
  });
  return `<nav class="breadcrumbs" aria-label="Pfad">${parts.join("")}</nav>`;
}

function notificationsPanel() {
  const items = notifications();
  return `<div class="popover" role="dialog" aria-label="Benachrichtigungen">
    <div class="popover-head">
      <strong>Benachrichtigungen</strong>
      <button type="button" class="icon-btn" data-action="close-notifications" aria-label="Schließen">${icon("close")}</button>
    </div>
    <div class="popover-body">
      ${items.length ? `<ul class="list">${items.map((item) => `<li class="list-item clickable">
        ${icon(item.icon)}
        <a class="main" href="#${attr(item.href)}" data-action="notification-go" style="text-decoration:none;color:inherit">
          <div class="title">${esc(item.title)}</div>
          <div class="sub">${esc(item.sub)}</div>
        </a>
        <span class="chip ${item.tone}">${item.tone === "crit" ? "Wichtig" : item.tone === "warn" ? "Bald" : "Info"}</span>
      </li>`).join("")}</ul>` : `<div class="empty" style="padding:26px 14px"><span class="empty-icon">${icon("check-circle")}</span><strong>Nichts Neues</strong><p>Du bist auf dem Laufenden.</p></div>`}
    </div>
    <div class="popover-foot"><a class="link" href="#/tasks">Alle Aufgaben öffnen</a></div>
  </div>`;
}

export function profileMenu() {
  const person = user();
  if (!person) return "";
  return `<div class="popover" role="dialog" aria-label="Profilmenü" style="left:0;right:auto;width:240px">
    <div class="popover-head"><strong>${esc(person.name)}</strong><span class="chip">${esc(person.isAdmin ? "Admin" : person.access === "team" ? "Team" : person.access === "shift" ? "Einsatz" : "Projekt")}</span></div>
    <div style="padding:6px">
      <a class="menu-item" href="#/people/${attr(person.id)}" style="display:flex;gap:8px;padding:8px 10px;border-radius:8px;text-decoration:none;color:inherit">${icon("user")}<span>Mein Profil</span></a>
      <a class="menu-item" href="#/settings" style="display:flex;gap:8px;padding:8px 10px;border-radius:8px;text-decoration:none;color:inherit">${icon("settings")}<span>Einstellungen</span></a>
      <div class="sep" style="height:1px;background:var(--line);margin:5px 2px"></div>
      <button type="button" data-action="open-command" style="display:flex;gap:8px;padding:8px 10px;border:0;background:none;width:100%;text-align:left;border-radius:8px;color:inherit">${icon("search")}<span>Suchen</span><kbd style="margin-left:auto">⌘K</kbd></button>
      <button type="button" data-action="logout" style="display:flex;gap:8px;padding:8px 10px;border:0;background:none;width:100%;text-align:left;border-radius:8px;color:var(--red)">${icon("log-out")}<span>Abmelden</span></button>
    </div>
  </div>`;
}

function topbar(route, counts) {
  const person = user();
  const unread = counts.messages || 0;
  return `<header class="topbar">
    <button type="button" class="icon-btn nav-toggle" data-action="open-sidebar" aria-label="Menü öffnen" aria-controls="sidebar" aria-expanded="${store.ui.sidebarOpen}">${icon("menu")}</button>
    ${breadcrumbs(route)}
    <div class="topbar-actions">
      <button type="button" class="search-trigger" data-action="open-command" aria-label="Suchen (Strg oder Cmd + K)">
        ${icon("search")}<span>Suchen</span><kbd>⌘K</kbd>
      </button>
      <button type="button" class="icon-btn" data-action="quick-add" aria-label="Neu anlegen" title="Neu anlegen">${icon("plus")}</button>
      <span class="popover-wrap">
        <button type="button" class="icon-btn" data-action="toggle-notifications" aria-expanded="${store.ui.notificationsOpen}" aria-label="Benachrichtigungen${unread ? `, ${unread} neu` : ""}">
          ${icon("bell")}
          ${unread ? `<span class="badge-count">${unread > 99 ? "99+" : unread}</span>` : ""}
        </button>
        ${store.ui.notificationsOpen ? notificationsPanel() : ""}
      </span>
      <button type="button" class="avatar-btn icon-btn" data-action="toggle-profile-menu" aria-label="Profilmenü von ${attr(person?.name || "")}" aria-expanded="${store.ui.profileMenuOpen}" style="width:auto;padding:0 4px">
        ${avatar(person)}
      </button>
    </div>
    ${store.ui.profileMenuOpen ? `<div style="position:absolute;right:16px;top:calc(100% + 6px);z-index:60">${profileMenu()}</div>` : ""}
  </header>`;
}

function mobileNav(route, counts) {
  const person = user();
  if (!person) return "";
  let items;
  if (person.access === "shift") {
    items = [
      { label: "Einsätze", to: "/shifts", icon: "calendar-check" },
      { label: "Zeiten", to: "/time", icon: "clock" },
      { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
    ];
  } else if (person.access === "project") {
    items = [
      { label: "Projekt", to: "/project", icon: "folder" },
      { label: "Aufgaben", to: "/tasks", icon: "check" },
      { label: "Einkauf", to: "/shopping", icon: "cart" },
      { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
    ];
  } else {
    items = [
      { label: "Start", to: "/dashboard", icon: "home" },
      { label: "Kalender", to: "/calendar", icon: "calendar" },
      { label: "Aufgaben", to: "/tasks", icon: "check", badge: "tasks" },
      { label: "Nachrichten", to: "/messages", icon: "mail", badge: "messages" },
    ];
  }
  return `<nav class="mobile-nav" aria-label="Hauptnavigation unten">
    ${items.map((item) => {
      const active = isActive(route, item.to);
      const count = item.badge ? counts[item.badge] : 0;
      return `<a href="#${attr(item.to)}" ${active ? 'aria-current="page"' : ""}>${icon(item.icon)}<span>${esc(item.label)}</span>${count ? `<span class="dot-count">${count > 9 ? "9+" : count}</span>` : ""}</a>`;
    }).join("")}
    <button type="button" data-action="open-sidebar" aria-label="Weitere Bereiche">${icon("menu")}<span>Mehr</span></button>
  </nav>`;
}

export function renderShell({ route, content }) {
  const person = user();
  const counts = badgeCounts(person);
  const main = `<main id="main" tabindex="-1">${content}</main>`;
  return `<div class="app-shell">
    ${sidebar(route, counts)}
    <div class="app-main">
      ${topbar(route, counts)}
      ${main}
      ${mobileNav(route, counts)}
    </div>
  </div>`;
}

export function setDocumentTitle(route) {
  const title = route.title ? `${route.title} – Büro-App Kulturzentrum` : "Büro-App Kulturzentrum";
  document.title = title;
}
