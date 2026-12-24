/* Veranstaltung / Planung: Übersicht, Aufgaben, Einsätze, Finanzen, Deal, Webseite. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeEvent, canSeeTask, canSeeReceipt } from "../../core/permissions.js";
import {
  todayISO, formatDate, formatDateLong, formatEuro, formatTimeRange, isOvernight,
  eventEndDate, eventIsPast, relativeDue, formatTimestamp, formatDuration,
} from "../../core/format.js";
import {
  EVENT_STATUS, EVENT_CALENDARS, FEE_TYPES, CONTRACT_STATUS, SETLIST_STATUS,
  BOOKING_CATEGORIES, PAYMENT, RECEIPT_STATUS,
} from "../../core/labels.js";
import {
  eventDateBadge, eventStatusChip, eventMeta, areaChip, areaName, taskRow, taskCheck,
  taskMeta, personName, avatar, avatarStack, emptyState, notice, progressBar, tabs,
  statCard, dueChip, kindChip, requestChip, priorityChip, statusChip, contractChip,
  setlistChip, receiptStatusChip, field, selectField, textareaField, checkboxField,
  personOptions, categoryOptions,
} from "../../ui/components.js";
import { forbiddenPage, notFoundPage } from "../shared.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

function phaseOf(task, event) {
  const date = task.date || task.dueDate;
  if (!date) return "before";
  if (date < event.date) return "before";
  if (date === event.date) return "during";
  return "after";
}

function taskActions(task, person) {
  if (task.assigneeId === person.id && task.request === "asked") {
    return `<button type="button" class="btn btn-sm btn-primary" data-action="respond-task" data-id="${attr(task.id)}" data-response="accepted">Zusagen</button>
      <button type="button" class="btn btn-sm" data-action="respond-task" data-id="${attr(task.id)}" data-response="declined">Absagen</button>`;
  }
  if (task.assigneeId === person.id && isOpen(task)) return `<button type="button" class="btn btn-sm btn-primary" data-action="complete-task" data-id="${attr(task.id)}">Erledigt</button>`;
  if (!task.assigneeId && can("tasks.claim", { person })) return `<button type="button" class="btn btn-sm" data-action="claim-task" data-id="${attr(task.id)}">Ich mach das</button>`;
  return "";
}

function hero(event, tasks, person) {
  const done = tasks.filter((task) => task.status === "done").length;
  const total = tasks.length;
  const actions = [];
  if (can("events.manage", { person, event })) actions.push(`<button type="button" class="btn btn-sm" data-action="open-event-edit" data-id="${attr(event.id)}">${icon("edit")}Bearbeiten</button>`);
  actions.push(`<a class="btn btn-sm" href="#/print/event/${attr(event.id)}">${icon("print")}Abendzettel</a>`);
  if (event.calendar === "events" && can("events.publish", { person })) actions.push(`<button type="button" class="btn btn-sm ${event.published ? "" : "btn-primary"}" data-action="toggle-publish" data-id="${attr(event.id)}">${icon(event.published ? "eye" : "upload")}${event.published ? "Von Webseite nehmen" : "Für Webseite freigeben"}</button>`);
  return `<section class="event-hero" style="--area-color:${attr(store.db.areas.find((area) => area.id === event.areaId)?.color || "var(--brand)")}">
    ${eventDateBadge(event)}
    <div class="event-main">
      <div class="row" style="gap:6px;margin-bottom:4px">${eventStatusChip(event.status)}${event.calendar === "events" ? `<span class="chip ${event.published ? "ok" : "warn"}">${event.published ? "Webseite: freigegeben" : "Webseite: nicht freigegeben"}</span>` : `<span class="chip outline">${esc(EVENT_CALENDARS[event.calendar]?.label || event.calendar)}</span>`}${event.rental ? `<span class="chip warn">Vermietung</span>` : ""}</div>
      <h1>${esc(event.title)}</h1>
      ${eventMeta(event)}
      ${total ? `<div class="event-progress"><div class="label"><span>${done} von ${total} Aufgaben erledigt</span><span>${Math.round((done / total) * 100)} %</span></div>${progressBar(done, total, done === total ? "ok" : "")}</div>` : ""}
    </div>
    <div class="event-actions">${actions.join("")}</div>
  </section>`;
}

function overview(event, tasks, shifts, person) {
  const openTasks = tasks.filter(isOpen);
  const nextTasks = tasks.filter(isOpen).sort((a, b) => `${a.date || a.dueDate || "9999"}`.localeCompare(`${b.date || b.dueDate || "9999"}`)).slice(0, 6);
  const financeVisible = can("finance.view", { person });
  const bookings = store.db.bookings.filter((booking) => booking.eventId === event.id);
  const income = bookings.filter((booking) => booking.type === "income").reduce((total, booking) => total + Number(booking.amount), 0);
  const expense = bookings.filter((booking) => booking.type === "expense").reduce((total, booking) => total + Number(booking.amount), 0);
  const receipts = store.db.receipts.filter((receipt) => receipt.eventId === event.id && canSeeReceipt(receipt, person));
  const deal = store.db.deals.find((entry) => entry.eventId === event.id);
  const gema = store.db.gema.find((entry) => entry.eventId === event.id);

  const main = `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Worum geht es?</h2></div>
      ${event.description ? `<p style="white-space:pre-wrap">${esc(event.description)}</p>` : `<p class="muted">Noch keine Beschreibung eingetragen.</p>`}
      ${event.notes ? `<div class="divider"></div><p class="small muted">${esc(event.notes)}</p>` : ""}
    </section>
    <section class="card card-pad">
      <div class="card-head"><h2>Nächste Aufgaben</h2><span class="chip">${openTasks.length} offen</span></div>
      ${nextTasks.length ? nextTasks.map((task) => taskRow(task, { actions: taskActions(task, person) })).join("") : emptyState("check-circle", "Alles erledigt", "Für diesen Termin ist nichts mehr offen.")}
      ${can("tasks.create", { person }) ? `<div class="row" style="margin-top:10px"><button type="button" class="btn btn-sm" data-action="quick-add" data-type="task" data-event="${attr(event.id)}">${icon("plus")}Aufgabe hinzufügen</button><button type="button" class="btn btn-sm" data-action="start-template" data-event="${attr(event.id)}">${icon("repeat")}Aus Ablauf</button></div>` : ""}
    </section>
    <section class="card card-pad">
      <div class="card-head"><h2>Einsätze</h2><span class="chip">${shifts.length}</span></div>
      ${shifts.length ? shifts.map((task) => `<div class="list-item"><div class="main"><a class="title" href="#/tasks/${attr(task.id)}" style="text-decoration:none">${esc(task.title)}</a><div class="sub">${esc(formatTimeRange(task.start, task.end, isOvernight(task.start, task.end)))} · ${task.assigneeId ? esc(personName(task.assigneeId)) : "noch frei"} ${requestChip(task.request)}</div></div><div class="actions">${taskActions(task, person)}</div></div>`).join("") : `<p class="muted small">Noch keine Einsätze geplant.</p>`}
    </section>
    ${financeVisible ? `<section class="card card-pad">
      <div class="card-head"><h2>Finanzen</h2><a class="link small" href="#/events/${attr(event.id)}?tab=finance">Details</a></div>
      <div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
        ${statCard("Einnahmen", formatEuro(income), "", "ok")}
        ${statCard("Ausgaben", formatEuro(expense), "", "crit")}
        ${statCard("Saldo", formatEuro(income - expense), "", income - expense >= 0 ? "ok" : "crit")}
      </div>
      <div class="row" style="margin-top:10px"><span class="chip ${receipts.some((receipt) => receipt.status === "submitted") ? "warn" : "ok"}">${receipts.length} Beleg${receipts.length === 1 ? "" : "e"}</span>${deal ? contractChip(deal.contractStatus) : `<span class="chip outline">kein Deal</span>`}${gema ? setlistChip(gema.setlistStatus) : ""}</div>
    </section>` : ""}
  </div>`;

  const facts = `<div class="stack">
    <section class="card card-pad">
      <h2 style="margin-bottom:10px">Auf einen Blick</h2>
      <dl class="meta-block">
        <div class="meta-row"><dt>Datum</dt><dd>${esc(formatDateLong(event.date))}${eventEndDate(event) !== event.date ? `<br><span class="muted">bis ${esc(formatDate(eventEndDate(event), { weekday: true, year: true }))}</span>` : ""}</dd></div>
        <div class="meta-row"><dt>Zeit</dt><dd>${esc(event.start ? formatTimeRange(event.start, event.end, isOvernight(event.start, event.end)) : "ganztägig")}</dd></div>
        <div class="meta-row"><dt>Raum</dt><dd>${event.room ? esc(event.room) : "noch offen"}</dd></div>
        <div class="meta-row"><dt>Bereich</dt><dd>${event.areaId ? areaChip(event.areaId) : "–"}</dd></div>
        ${event.category ? `<div class="meta-row"><dt>Kategorie</dt><dd>${esc(event.category)}</dd></div>` : ""}
        ${event.entrance ? `<div class="meta-row"><dt>Eintritt</dt><dd>${esc(event.entrance)}</dd></div>` : ""}
        ${event.accessibility ? `<div class="meta-row"><dt>Barrierefreiheit</dt><dd>${esc(event.accessibility)}</dd></div>` : ""}
        <div class="meta-row"><dt>Status</dt><dd>${eventStatusChip(event.status)}</dd></div>
      </dl>
      ${event.room ? `<div class="divider"></div><a class="link small" href="#/calendar">Im Kalender ansehen</a>` : ""}
    </section>
    <section class="card card-pad">
      <div class="card-head"><h2>Team</h2><span class="chip">${shifts.filter((shift) => shift.assigneeId).length}</span></div>
      ${shifts.filter((shift) => shift.assigneeId).length ? `<div class="stack-sm">${shifts.filter((shift) => shift.assigneeId).map((shift) => `<div class="row" style="gap:8px">${avatar(shift.assigneeId, "avatar-sm")}<div style="flex:1;min-width:0"><strong class="small">${esc(personName(shift.assigneeId))}</strong><div class="tiny muted">${esc(shift.title)}</div></div>${requestChip(shift.request)}</div>`).join("")}</div>` : `<p class="muted small">Noch niemand fest eingeteilt.</p>`}
    </section>
    <section class="card card-pad">
      <h2 style="margin-bottom:8px">Unterlagen</h2>
      <div class="stack-sm">
        ${deal ? `<a class="link small" href="#/events/${attr(event.id)}?tab=deal">Deal und Vertrag</a>` : `<span class="muted small">Kein Deal angelegt</span>`}
        ${gema ? `<a class="link small" href="#/events/${attr(event.id)}?tab=deal">GEMA & KSK</a>` : ""}
        <a class="link small" href="#/print/event/${attr(event.id)}">Abendzettel drucken</a>
      </div>
    </section>
  </div>`;

  return `<div class="stack" style="margin-top:18px"><div class="split">${main}${facts}</div></div>`;
}

function tasksTab(event, tasks, person) {
  const phases = [
    ["before", "Vorher", "bis zum Tag davor"],
    ["during", "Am Veranstaltungstag", formatDate(event.date, { weekday: true, year: true })],
    ["after", "Danach", "Nachbereitung, Abrechnung und Berichte"],
  ];
  return `<div class="stack">
    ${can("tasks.create", { person }) ? `<div class="row"><button type="button" class="btn btn-primary" data-action="quick-add" data-type="task" data-event="${attr(event.id)}">${icon("plus")}Aufgabe hinzufügen</button><button type="button" class="btn" data-action="start-template" data-event="${attr(event.id)}">${icon("repeat")}Aus Ablauf</button><span class="muted small">Die Aufgabe erscheint bei allen unter „Mitmachen“, solange sie niemand übernimmt.</span></div>` : ""}
    ${phases.map(([id, label, hint]) => {
      const list = tasks.filter((task) => phaseOf(task, event) === id);
      if (!list.length) return "";
      const open = list.filter(isOpen).length;
      return `<section class="card card-pad">
        <div class="phase-head"><h3>${esc(label)}</h3><span class="chip ${open ? "warn" : "ok"}">${open ? `${open} offen` : "alles erledigt"}</span><span class="tiny muted">${esc(hint)}</span></div>
        ${list.map((task) => taskRow(task, { actions: taskActions(task, person) })).join("")}
      </section>`;
    }).join("")}
    ${!tasks.length ? emptyState("check", "Noch keine Aufgaben", "Lege die erste Aufgabe an. Aus einem Ablauf können auch viele Aufgaben auf einmal entstehen.") : ""}
  </div>`;
}

function teamTab(event, shifts, person) {
  const canManage = can("events.manage", { person, event });
  return `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Einsätze am Abend</h2><span class="chip">${shifts.length}</span></div>
      <p class="small muted">Niemand wird ohne Zusage fest eingeplant. Offene Einsätze erscheinen bei allen, die den Bereich sehen.</p>
      ${shifts.length ? `<div class="stack-sm" style="margin-top:10px">${shifts.map((shift) => `<div class="card" style="padding:12px;box-shadow:none">
        <div class="row-between"><div><strong>${esc(shift.title)}</strong><div class="small muted">${esc(formatTimeRange(shift.start, shift.end, isOvernight(shift.start, shift.end)))} · ${esc(areaName(shift.areaId))}</div></div><div class="row">${requestChip(shift.request)}${statusChip(shift.status)}</div></div>
        <div class="row" style="margin-top:8px">${shift.assigneeId ? `<span class="row" style="gap:6px">${avatar(shift.assigneeId, "avatar-sm")}<span class="small">${esc(personName(shift.assigneeId))}</span></span>` : `<span class="chip warn">noch frei</span>`}${taskActions(shift, person)}${canManage ? `<button type="button" class="btn btn-sm" data-action="open-task-edit" data-id="${attr(shift.id)}">${icon("user-plus")}Person ändern</button>` : ""}</div>
      </div>`).join("")}</div>` : `<p class="muted small">Noch keine Einsätze.</p>`}
      ${canManage ? `<div class="row" style="margin-top:10px"><button type="button" class="btn btn-sm" data-action="quick-add" data-type="task" data-event="${attr(event.id)}" data-kind="shift">${icon("plus")}Einsatz anlegen</button></div>` : ""}
    </section>
    <section class="card card-pad">
      <h2 style="margin-bottom:8px">Wer kann?</h2>
      <p class="small muted">Personen mit passenden Fähigkeiten. Die Zusage bleibt immer bei der Person.</p>
      <div class="row" style="margin-top:8px">${store.db.people.filter((entry) => entry.active !== false && (entry.skills || []).length).map((entry) => `<span class="chip" title="${attr(entry.skills.join(', '))}">${avatar(entry, "avatar-sm")}${esc(entry.name)} · ${esc(entry.skills.join(", "))}</span>`).join("")}</div>
    </section>
  </div>`;
}

function financeTab(event, person) {
  if (!can("finance.view", { person })) return forbiddenPage("Finanzen nicht sichtbar");
  const bookings = store.db.bookings.filter((booking) => booking.eventId === event.id);
  const income = bookings.filter((booking) => booking.type === "income").reduce((total, booking) => total + Number(booking.amount), 0);
  const expense = bookings.filter((booking) => booking.type === "expense").reduce((total, booking) => total + Number(booking.amount), 0);
  const receipts = store.db.receipts.filter((receipt) => receipt.eventId === event.id);
  const cash = store.db.cashCounts.find((entry) => entry.eventId === event.id);
  return `<div class="stack">
    <div class="stat-grid">${statCard("Einnahmen", formatEuro(income), `${bookings.filter((b) => b.type === "income").length} Buchungen`, "ok")}${statCard("Ausgaben", formatEuro(expense), `${bookings.filter((b) => b.type === "expense").length} Buchungen`, "crit")}${statCard("Saldo", formatEuro(income - expense), "", income - expense >= 0 ? "ok" : "crit")}${statCard("Belege", receipts.length, `${receipts.filter((r) => r.status === "submitted").length} zu prüfen`, "")}</div>
    <section class="card card-pad">
      <div class="card-head"><h2>Buchungen</h2><div class="row">${can("finance.manage", { person }) ? `<button type="button" class="btn btn-sm" data-action="open-booking" data-event="${attr(event.id)}">${icon("plus")}Buchung</button>` : ""}${can("finance.manage", { person }) ? `<button type="button" class="btn btn-sm" data-action="open-cash-count" data-event="${attr(event.id)}">${icon("banknote")}Kasse zählen</button>` : ""}<button type="button" class="btn btn-sm" data-action="export-event-finance" data-event="${attr(event.id)}">${icon("download")}CSV</button></div></div>
      ${bookings.length ? `<div class="table-wrap"><table class="data money-table"><thead><tr><th>Art</th><th>Posten</th><th>Kategorie</th><th>Datum</th><th class="num">Betrag</th><th></th></tr></thead><tbody>${bookings.map((booking) => `<tr><td><span class="chip ${booking.type === "income" ? "ok" : "crit"}">${booking.type === "income" ? "Einnahme" : "Ausgabe"}</span></td><td>${esc(booking.description)}</td><td>${esc(booking.category)}</td><td>${esc(formatDate(booking.date))}</td><td class="num ${booking.type}">${booking.type === "expense" ? "− " : ""}${esc(formatEuro(booking.amount))}</td><td class="table-actions">${can("finance.manage", { person }) ? `<button type="button" class="btn btn-sm" data-action="delete-booking" data-id="${attr(booking.id)}" aria-label="Buchung löschen: ${attr(booking.description)}">${icon("trash")}</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted small">Noch keine Buchungen.</p>`}
    </section>
    <section class="card card-pad">
      <h2 style="margin-bottom:8px">Belege</h2>
      ${receipts.length ? receipts.map((receipt) => `<div class="receipt-row"><span class="receipt-thumb">${icon("receipt")}</span><div class="main"><div class="vendor">${esc(receipt.vendor)}</div><div class="sub">${esc(formatDate(receipt.date))} · ${esc(receipt.category)} · ${esc(receipt.submittedBy)}</div></div><div class="right"><div class="amount out">${esc(formatEuro(receipt.amount))}</div>${receiptStatusChip(receipt.status)}</div><button type="button" class="btn btn-sm" data-action="open-receipt" data-id="${attr(receipt.id)}">Öffnen</button></div>`).join("") : `<p class="muted small">Noch keine Belege zu diesem Termin.</p>`}
    </section>
    ${cash ? `<section class="card card-pad"><h2 style="margin-bottom:8px">Kasse</h2><p class="small">Gezählt von ${esc(personName(cash.countedBy))} am ${esc(formatDate(cash.date))}.</p><p class="small muted">Karte: ${esc(formatEuro(cash.card))} · Barausgaben: ${esc(formatEuro(cash.expenses))} · Notiz: ${esc(cash.note || "–")}</p><button type="button" class="btn btn-sm" data-action="open-cash-count" data-event="${attr(event.id)}">Neu zählen</button></section>` : ""}
  </div>`;
}

function dealTab(event, person) {
  if (!can("events.manage", { person, event }) && !can("finance.view", { person })) return forbiddenPage("Deal nicht sichtbar");
  const deal = store.db.deals.find((entry) => entry.eventId === event.id);
  const gema = store.db.gema.find((entry) => entry.eventId === event.id);
  const d = deal || {};
  const canEdit = can("events.manage", { person, event });
  return `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Deal und Vertrag</h2><div class="row">${deal ? contractChip(deal.contractStatus) : `<span class="chip outline">kein Deal</span>`}${deal ? `<a class="btn btn-sm" href="#/print/contract/${attr(event.id)}">${icon("print")}Vertrag drucken</a>` : ""}</div></div>
      <form data-form="event-deal" data-event="${attr(event.id)}">
        ${canEdit ? "" : notice("Nur Veranstaltungen, Finanzen (zuständig oder Vertretung) oder Admins können den Deal bearbeiten. Du siehst den Stand.", "info", "lock")}
        <fieldset ${canEdit ? "" : "disabled"} style="border:0;padding:0;margin:0">
        <div class="form-grid">
          ${field({ label: event.rental ? "Mieter*in / Ansprechperson" : "Band / Künstler*in", name: "artist", value: d.artist || "", required: true })}
          ${field({ label: "Kontakt", name: "contact", value: d.contact || "", placeholder: "Name · E-Mail oder Telefon" })}
          ${selectField({ label: "Gage-Art", name: "feeType", value: d.feeType || "none", options: Object.entries(FEE_TYPES).map(([value, label]) => ({ value, label })) })}
          ${field({ label: "Gage (€)", name: "fee", type: "number", value: d.fee ?? "", attrs: 'step="0.01" min="0"' })}
          ${selectField({ label: "Anteil vom Eintritt (%)", name: "splitPercent", value: d.splitPercent ?? 0, options: Array.from({ length: 11 }, (_, i) => ({ value: i * 10, label: `${i * 10} %` })) })}
          ${selectField({ label: "Vertragsstand", name: "contractStatus", value: d.contractStatus || "none", options: Object.entries(CONTRACT_STATUS).map(([value, label]) => ({ value, label })) })}
          ${field({ label: "Vertragsnummer", name: "contractNumber", value: d.contractNumber || "" })}
          <div class="span-2">${textareaField({ label: "Notizen und Absprachen", name: "notes", value: d.notes || "", rows: 3 })}</div>
          <div class="span-2">${textareaField({ label: "Technik / Tech-Rider", name: "techRider", value: d.techRider || "", rows: 3 })}</div>
        </div>
        </fieldset>
        <div class="form-actions">${canEdit ? `<button type="submit" class="btn btn-primary">Speichern</button>` : ""}${deal ? `<button type="button" class="btn" data-action="copy-contract" data-event="${attr(event.id)}">${icon("copy")}Vertragstext kopieren</button>` : ""}</div>
      </form>
    </section>
    <section class="card card-pad">
      <h2 style="margin-bottom:8px">GEMA & KSK</h2>
      ${gema ? `<div class="row">${gema.registered ? `<span class="chip ok">GEMA angemeldet</span>` : `<span class="chip warn">GEMA nicht angemeldet</span>`}${setlistChip(gema.setlistStatus)}${gema.audience ? `<span class="chip">${gema.audience} Gäste</span>` : ""}</div><p class="small muted" style="margin-top:8px">${esc(gema.notes || "")}</p><a class="link small" href="#/gema">GEMA & KSK öffnen</a>` : `<p class="muted small">Für diesen Termin ist keine GEMA-Angabe hinterlegt.</p>`}
    </section>
  </div>`;
}

function websiteTab(event, person) {
  const publishable = can("events.publish", { person });
  return `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Webseite</h2><span class="chip ${event.published ? "ok" : "warn"}">${event.published ? "freigegeben" : "nicht freigegeben"}</span></div>
      <p class="small muted">Auf die Webseite kommen nur öffentliche Veranstaltungen. Raumbelegungen und private Termine nie. Die Freigabe ist eine bewusste Entscheidung.</p>
      <form data-form="event-website" data-event="${attr(event.id)}">
        <div class="form-grid">
          <div class="span-2">${textareaField({ label: "Infotext", name: "description", value: event.description || "", rows: 4, placeholder: "Was erwartet die Leute? Wer spielt, worum geht es?" })}</div>
          ${selectField({ label: "Kategorie", name: "category", value: event.category || "", options: store.db.settings.categories.map((category) => ({ value: category, label: category })), placeholder: "– keine Kategorie –" })}
          ${field({ label: "Eintritt / Anmeldung", name: "entrance", value: event.entrance || "", placeholder: "z. B. Eintritt frei, Spende" })}
          ${field({ label: "Barrierefreiheit", name: "accessibility", value: event.accessibility || "", placeholder: "z. B. stufenloser Zugang, barrierefreies WC" })}
          ${field({ label: "Bildnachweis / Bildnotiz", name: "imageNote", value: event.imageNote || "", placeholder: "Foto: Name der Fotografin" })}
        </div>
        <div class="form-actions"><button type="submit" class="btn btn-primary" ${publishable ? "" : "disabled"}>Speichern</button>${publishable ? `<button type="button" class="btn ${event.published ? "" : "btn-primary"}" data-action="toggle-publish" data-id="${attr(event.id)}">${icon(event.published ? "eye" : "upload")}${event.published ? "Von der Webseite nehmen" : "Für die Webseite freigeben"}</button>` : `<span class="muted small">Freigeben kann Veranstaltungen oder Finanzen.</span>`}</div>
      </form>
    </section>
    <section class="card card-pad">
      <h2 style="margin-bottom:8px">Checkliste für die Freigabe</h2>
      <ul class="checklist">
        ${[
          ["Titel, Datum, Uhrzeit", true],
          ["Ort / Raum", Boolean(event.room || event.calendar !== "events")],
          ["Infotext", Boolean(event.description)],
          ["Eintritt / Anmeldung", Boolean(event.entrance)],
          ["Barrierefreiheit", Boolean(event.accessibility)],
          ["Foto und Bildrechte", Boolean(event.imageNote)],
        ].map(([label, ok]) => `<li><span class="chip ${ok ? "ok" : "warn"}">${ok ? "✓" : "!"}</span> ${esc(label)}</li>`).join("")}
      </ul>
    </section>
  </div>`;
}

function historyTab(event, tasks) {
  const activity = store.db.activity.filter((entry) => (entry.entityType === "event" && entry.entityId === event.id) || (entry.entityType === "task" && tasks.some((task) => task.id === entry.entityId)));
  const taskHistory = tasks.flatMap((task) => (task.history || []).map((entry) => ({ ...entry, task }))).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 40);
  return `<section class="card card-pad">
    <h2 style="margin-bottom:10px">Verlauf</h2>
    ${activity.length || taskHistory.length ? `<ul class="timeline">${activity.map((entry) => `<li class="timeline-item"><span class="timeline-dot"></span><span class="tl-time">${esc(formatTimestamp(entry.at).split(", ").pop())}</span><div class="tl-main"><strong>${esc(personName(entry.personId))}</strong> <span class="sub">${esc(entry.text)}</span></div></li>`).join("")}${taskHistory.map((entry) => `<li class="timeline-item"><span class="timeline-dot"></span><span class="tl-time">${esc(formatTimestamp(entry.at).split(", ").pop())}</span><div class="tl-main"><strong>${esc(personName(entry.personId))}</strong> <span class="sub">${esc(entry.text)} · ${esc(entry.task.title)}</span></div></li>`).join("")}</ul>` : `<p class="muted small">Noch keine Einträge.</p>`}
  </section>`;
}

export function renderEvent({ params = {}, query = {} } = {}) {
  const person = user();
  const event = store.db.events.find((entry) => entry.id === params.id);
  if (!event) return notFoundPage("Veranstaltung");
  if (!canSeeEvent(event, person)) return forbiddenPage("Termin nicht sichtbar", "Dieser Termin gehört zu einem Bereich, den du nicht sehen darfst.");
  const tasks = store.db.tasks.filter((task) => (task.eventId === event.id || (event.planId && task.planId === event.planId)) && canSeeTask(task, person));
  const shifts = tasks.filter((task) => task.kind === "shift");

  const tabItems = [
    { id: "overview", label: "Übersicht", href: `#/events/${event.id}?tab=overview` },
    { id: "tasks", label: "Aufgaben", badge: tasks.filter(isOpen).length, href: `#/events/${event.id}?tab=tasks` },
    { id: "team", label: "Einsätze", badge: shifts.length, href: `#/events/${event.id}?tab=team` },
    ...(can("finance.view", { person }) ? [{ id: "finance", label: "Finanzen", href: `#/events/${event.id}?tab=finance` }] : []),
    ...(can("events.manage", { person, event }) || can("finance.view", { person }) ? [{ id: "deal", label: "Deal & Vertrag", href: `#/events/${event.id}?tab=deal` }] : []),
    ...(event.calendar === "events" ? [{ id: "website", label: "Webseite", href: `#/events/${event.id}?tab=website` }] : []),
    { id: "history", label: "Verlauf", href: `#/events/${event.id}?tab=history` },
  ];
  const tab = tabItems.some((item) => item.id === query.tab) ? query.tab : "overview";
  const content = tab === "tasks" ? tasksTab(event, tasks, person)
    : tab === "team" ? teamTab(event, shifts, person)
      : tab === "finance" ? financeTab(event, person)
        : tab === "deal" ? dealTab(event, person)
          : tab === "website" ? websiteTab(event, person)
            : tab === "history" ? historyTab(event, tasks)
              : overview(event, tasks, shifts, person);

  return {
    html: `<div class="page">
      <div class="row" style="margin-bottom:14px"><a class="link small" href="#/calendar">← Kalender</a><span class="muted small">·</span><span class="small muted">${esc(EVENT_CALENDARS[event.calendar]?.label || "")}</span></div>
      ${hero(event, tasks, person)}
      ${tabs(tabItems, tab, "event")}
      ${content}
    </div>`,
    title: event.title,
    crumbs: [{ label: "Kalender", to: "/calendar" }, { label: event.title }],
  };
}
