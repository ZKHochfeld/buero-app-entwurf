/* Finanzen: Übersicht, Belege, Buchungen, Kasse. Nur für Finanzen sichtbar. */

import { icon } from "../../ui/icons.js";
import { esc, attr, toCsv, downloadFile } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeReceipt } from "../../core/permissions.js";
import {
  todayISO, formatDate, formatDateLong, formatEuro, parseEuro, monthKey, monthLabel,
  formatTimeRange, isOvernight, formatTimestamp,
} from "../../core/format.js";
import {
  BOOKING_CATEGORIES, PAYMENT, RECEIPT_STATUS, EVENT_STATUS,
} from "../../core/labels.js";
import {
  statCard, emptyState, notice, tabs, areaChip, areaName, personName, avatar,
  receiptStatusChip, statusChip, eventStatusChip, field, selectField, textareaField, categoryOptions,
  eventOptions, areaOptions, money, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal, closeModal, confirmDialog } from "../../core/modal.js";
import { toast } from "../../core/toast.js";
import { commit, logActivity } from "../../core/store.js";

function receiptsVisible(person) {
  return store.db.receipts.filter((receipt) => canSeeReceipt(receipt, person));
}

function financeSummary() {
  const month = monthKey(todayISO());
  const bookings = store.db.bookings.filter((booking) => booking.date.startsWith(month));
  const income = bookings.filter((booking) => booking.type === "income").reduce((total, booking) => total + Number(booking.amount), 0);
  const expense = bookings.filter((booking) => booking.type === "expense").reduce((total, booking) => total + Number(booking.amount), 0);
  return { month, bookings, income, expense, balance: income - expense };
}

function eventSummary(eventId) {
  const bookings = store.db.bookings.filter((booking) => booking.eventId === eventId);
  const income = bookings.filter((booking) => booking.type === "income").reduce((total, booking) => total + Number(booking.amount), 0);
  const expense = bookings.filter((booking) => booking.type === "expense").reduce((total, booking) => total + Number(booking.amount), 0);
  const receipts = store.db.receipts.filter((receipt) => receipt.eventId === eventId);
  return { bookings, income, expense, balance: income - expense, receipts, open: receipts.filter((receipt) => receipt.status === "submitted" || receipt.status === "clarify").length };
}

function receiptRow(receipt, person) {
  const event = store.db.events.find((entry) => entry.id === receipt.eventId);
  return `<div class="receipt-row">
    <span class="receipt-thumb">${icon("receipt")}</span>
    <div class="main">
      <div class="vendor">${esc(receipt.vendor)}</div>
      <div class="sub">${esc(formatDate(receipt.date))} · ${esc(receipt.category)}${event ? ` · ${esc(event.title)}` : ""} · ${esc(personName(receipt.submittedBy))}</div>
      ${receipt.note ? `<div class="tiny muted">${esc(receipt.note)}</div>` : ""}
    </div>
    <div class="right"><div class="amount out">${esc(formatEuro(receipt.amount))}</div>${receiptStatusChip(receipt.status)}</div>
    <button type="button" class="btn btn-sm" data-action="open-receipt" data-id="${attr(receipt.id)}">Öffnen</button>
  </div>`;
}

function overview(person) {
  const summary = financeSummary();
  const receipts = receiptsVisible(person);
  const open = receipts.filter((receipt) => receipt.status === "submitted");
  const clarify = receipts.filter((receipt) => receipt.status === "clarify");
  const events = store.db.events
    .filter((event) => event.calendar === "events" || event.rental)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const cash = store.db.cashCounts.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return `<div class="stack">
    <div class="fin-kpis">
      <div class="fin-kpi"><div class="label">Einnahmen ${esc(monthLabel(summary.month))}</div><div class="value in">${esc(formatEuro(summary.income))}</div><div class="sub">${summary.bookings.filter((booking) => booking.type === "income").length} Buchungen</div></div>
      <div class="fin-kpi"><div class="label">Ausgaben ${esc(monthLabel(summary.month))}</div><div class="value out">${esc(formatEuro(summary.expense))}</div><div class="sub">${summary.bookings.filter((booking) => booking.type === "expense").length} Buchungen</div></div>
      <div class="fin-kpi"><div class="label">Saldo</div><div class="value ${summary.balance >= 0 ? "in" : "out"}">${esc(formatEuro(summary.balance))}</div><div class="sub">Einnahmen minus Ausgaben</div></div>
      <div class="fin-kpi"><div class="label">Offene Belege</div><div class="value ${open.length ? "out" : "in"}">${open.length}</div><div class="sub">${clarify.length ? `${clarify.length} Rückfrage${clarify.length === 1 ? "" : "n"}` : "nichts in Klärung"}</div></div>
    </div>
    <div class="split">
      <div class="stack">
        <section class="card card-pad">
          <div class="card-head"><h2>Belege zu prüfen</h2><a class="link small" href="#/finance?tab=receipts">Alle Belege</a></div>
          ${open.length ? open.slice(0, 5).map((receipt) => receiptRow(receipt, person)).join("") : `<div class="empty" style="padding:18px"><strong>Nichts zu prüfen</strong><p>Alle Belege sind bearbeitet.</p></div>`}
        </section>
        <section class="card card-pad">
          <div class="card-head"><h2>Veranstaltungen</h2><a class="link small" href="#/finance?tab=events">Alle</a></div>
          <div class="table-wrap"><table class="data money-table"><thead><tr><th>Termin</th><th>Datum</th><th class="num">Einnahmen</th><th class="num">Ausgaben</th><th class="num">Saldo</th><th>Belege</th></tr></thead><tbody>
            ${events.map((event) => { const s = eventSummary(event.id); return `<tr><td><a href="#/events/${attr(event.id)}?tab=finance">${esc(event.title)}</a></td><td>${esc(formatDate(event.date))}</td><td class="num in">${esc(formatEuro(s.income))}</td><td class="num out">${esc(formatEuro(s.expense))}</td><td class="num ${s.balance >= 0 ? "in" : "out"}">${esc(formatEuro(s.balance))}</td><td>${s.open ? `<span class="chip warn">${s.open} offen</span>` : `<span class="chip ok">ok</span>`}</td></tr>`; }).join("")}
          </tbody></table></div>
        </section>
      </div>
      <div class="stack">
        <section class="card card-pad">
          <div class="card-head"><h2>Aktionen</h2></div>
          <div class="stack-sm">
            ${can("finance.manage", { person }) ? `<button type="button" class="btn btn-primary" data-action="open-booking">${icon("plus")}Buchung erfassen</button>` : ""}
            <button type="button" class="btn" data-action="export-finance">${icon("download")}Alle Buchungen als CSV</button>
            <a class="btn" href="#/funding">${icon("target")}Förderprojekte</a>
            <a class="btn" href="#/gema">${icon("music")}GEMA & KSK</a>
          </div>
        </section>
        <section class="card card-pad">
          <div class="card-head"><h2>Kasse</h2></div>
          ${cash.length ? cash.map((entry) => `<div class="list-item compact"><div class="main"><strong class="small">${esc(formatDate(entry.date))}</strong><div class="sub">${esc(store.db.events.find((event) => event.id === entry.eventId)?.title || "ohne Termin")} · ${esc(personName(entry.countedBy))}</div></div><span class="chip">${esc(formatEuro(entry.card))} Karte</span></div>`).join("") : `<p class="muted small">Noch keine Kasse gezählt.</p>`}
        </section>
        <section class="card card-pad"><h2 style="margin-bottom:8px">Letzte Buchungen</h2>${summary.bookings.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((booking) => `<div class="list-item compact"><div class="main"><strong class="small">${esc(booking.description)}</strong><div class="sub">${esc(formatDate(booking.date))} · ${esc(booking.category)}</div></div><span class="small ${booking.type === "income" ? "in" : "out"}" style="font-variant-numeric:tabular-nums">${booking.type === "expense" ? "− " : ""}${esc(formatEuro(booking.amount))}</span></div>`).join("") || `<p class="muted small">Noch keine Buchungen.</p>`}</section>
      </div>
    </div>
  </div>`;
}

function receiptsTab(person) {
  const status = store.ui.filters.finance.status || "all";
  let receipts = receiptsVisible(person);
  if (status !== "all") receipts = receipts.filter((receipt) => receipt.status === status);
  receipts = receipts.sort((a, b) => b.date.localeCompare(a.date));
  const filter = `<div class="task-filters"><label class="filter-pill">${icon("filter")}<select data-change="finance-filter" data-key="status" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Belegstatus filtern"><option value="all">Alle</option>${Object.entries(RECEIPT_STATUS).map(([value, label]) => `<option value="${value}" ${status === value ? "selected" : ""}>${label}</option>`).join("")}</select></label><span class="muted small">${receipts.length} Beleg${receipts.length === 1 ? "" : "e"}</span></div>`;
  return `<div class="stack">${filter}<section class="card card-pad">${receipts.length ? receipts.map((receipt) => receiptRow(receipt, person)).join("") : emptyState("receipt", "Keine Belege", "In diesem Filter gibt es nichts.")}</section></div>`;
}

function eventsTab(person) {
  const events = store.db.events
    .filter((event) => event.calendar === "events" || event.rental)
    .sort((a, b) => b.date.localeCompare(a.date));
  return `<section class="card card-pad">
    <div class="card-head"><h2>Veranstaltungen und Vermietungen</h2><button type="button" class="btn btn-sm" data-action="export-finance">${icon("download")}CSV</button></div>
    <div class="table-wrap"><table class="data money-table"><thead><tr><th>Termin</th><th>Datum</th><th>Status</th><th class="num">Einnahmen</th><th class="num">Ausgaben</th><th class="num">Saldo</th><th>Belege</th><th></th></tr></thead><tbody>
      ${events.map((event) => { const s = eventSummary(event.id); return `<tr><td><strong>${esc(event.title)}</strong></td><td>${esc(formatDate(event.date))}</td><td>${eventStatusChip(event.status)}</td><td class="num in">${esc(formatEuro(s.income))}</td><td class="num out">${esc(formatEuro(s.expense))}</td><td class="num ${s.balance >= 0 ? "in" : "out"}">${esc(formatEuro(s.balance))}</td><td>${s.open ? `<span class="chip warn">${s.open} offen</span>` : `<span class="chip ok">ok</span>`}</td><td class="table-actions"><a class="btn btn-sm" href="#/events/${attr(event.id)}?tab=finance">Öffnen</a></td></tr>`; }).join("")}
    </tbody></table></div>
  </section>`;
}

export function renderFinance({ query = {} } = {}) {
  const person = user();
  if (!can("finance.view", { person })) return forbiddenPage("Finanzen nicht sichtbar", "Finanzdaten sehen nur Mitglieder des Bereichs Finanzen und Admins.");
  const tab = ["overview", "receipts", "events"].includes(query.tab) ? query.tab : "overview";
  const tabsItems = [
    { id: "overview", label: "Übersicht", href: "#/finance?tab=overview" },
    { id: "receipts", label: "Belege", badge: store.db.receipts.filter((receipt) => receipt.status === "submitted").length, href: "#/finance?tab=receipts" },
    { id: "events", label: "Veranstaltungen", href: "#/finance?tab=events" },
    { id: "funding", label: "Förderprojekte", href: "#/funding" },
    { id: "gema", label: "GEMA & KSK", href: "#/gema" },
  ];
  const content = tab === "receipts" ? receiptsTab(person) : tab === "events" ? eventsTab(person) : overview(person);
  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Finanzen</div><h1>Geld im Blick</h1><p>Belege, Buchungen und Kassen. Nur für den Bereich Finanzen sichtbar. Jede Freigabe ist eine bewusste Entscheidung.</p></div><div class="page-actions">${can("finance.manage", { person }) ? `<button type="button" class="btn btn-primary" data-action="open-booking">${icon("plus")}Buchung</button>` : ""}</div></header>
      ${tabs(tabsItems, tab, "finance")}
      ${content}
    </div>`,
    title: "Finanzen",
    crumbs: [{ label: "Finanzen" }],
  };
}

export function openReceiptModal(id) {
  const person = user();
  const receipt = store.db.receipts.find((entry) => entry.id === id);
  if (!receipt || !canSeeReceipt(receipt, person)) return;
  const event = store.db.events.find((entry) => entry.id === receipt.eventId);
  const area = store.db.areas.find((entry) => entry.id === receipt.areaId);
  const canApprove = can("finance.approve", { person }) && receipt.status === "submitted";
  const canResolve = can("finance.approve", { person }) && receipt.status === "clarify";
  const canReimburse = can("finance.manage", { person }) && receipt.status === "approved";
  const history = (receipt.history || []).map((entry) => `<li class="timeline-item"><span class="timeline-dot"></span><span class="tl-time">${esc(formatTimestamp(entry.at).split(", ").pop())}</span><div class="tl-main"><strong>${esc(personName(entry.personId))}</strong> <span class="sub">${esc(entry.text)}</span></div></li>`).join("");

  const body = `<div class="stack">
    <div class="row-between"><div><div class="fin-kpi" style="border:0;padding:0"><div class="label">Betrag</div><div class="value out">${esc(formatEuro(receipt.amount))}</div></div></div>${receiptStatusChip(receipt.status)}</div>
    <dl class="meta-block">
      <div class="meta-row"><dt>Händler</dt><dd>${esc(receipt.vendor)}</dd></div>
      <div class="meta-row"><dt>Datum</dt><dd>${esc(formatDate(receipt.date, { year: true }))}</dd></div>
      <div class="meta-row"><dt>Kategorie</dt><dd>${esc(receipt.category)}</dd></div>
      <div class="meta-row"><dt>Termin</dt><dd>${event ? `<a href="#/events/${attr(event.id)}?tab=finance">${esc(event.title)}</a>` : "ohne Termin"}</dd></div>
      <div class="meta-row"><dt>Bereich</dt><dd>${area ? areaChip(area.id) : "–"}</dd></div>
      <div class="meta-row"><dt>Bezahlt mit</dt><dd>${esc(PAYMENT[receipt.payment] || receipt.payment)}</dd></div>
      <div class="meta-row"><dt>Eingereicht von</dt><dd>${esc(personName(receipt.submittedBy))} · ${esc(formatTimestamp(receipt.submittedAt))}</dd></div>
      <div class="meta-row"><dt>Quittung</dt><dd>${receipt.file ? `<span class="chip ok">${icon("paperclip")}${esc(receipt.file)}</span>` : `<span class="chip crit">fehlt</span>`}</dd></div>
    </dl>
    ${receipt.note ? `<p class="small">${esc(receipt.note)}</p>` : ""}
    ${receipt.clarifyNote ? notice(`<strong>Rückfrage:</strong> ${esc(receipt.clarifyNote)}`, "warn", "alert") : ""}
    <div class="receipt-thumb" style="width:100%;height:150px">${icon("receipt")}<span class="small muted">Quittung: ${esc(receipt.file || "nicht vorhanden")}</span></div>
    ${canApprove ? `<form data-form="receipt-approve" data-id="${attr(receipt.id)}"><div class="form-grid">${selectField({ label: "Kategorie", name: "category", value: receipt.category, options: categoryOptions("expense", receipt.category), required: true })}${selectField({ label: "Termin", name: "eventId", value: receipt.eventId || "", options: eventOptions(receipt.eventId || "", { upcomingOnly: false, placeholder: "– ohne Termin –" }) })}${selectField({ label: "Bereich", name: "areaId", value: receipt.areaId || "", options: areaOptions(receipt.areaId, { placeholder: "– Bereich –" }) })}</div><div class="form-actions"><button type="submit" class="btn btn-primary">Prüfen und freigeben</button><button type="button" class="btn" data-action="receipt-clarify" data-id="${attr(receipt.id)}">Rückfrage stellen</button></div></form>` : ""}
    ${canResolve ? `<form data-form="receipt-resolve" data-id="${attr(receipt.id)}"><div class="field"><span>Was wurde geklärt?</span><textarea name="note" rows="2" required></textarea></div><div class="form-actions"><button type="submit" class="btn btn-primary">Geklärt, wieder prüfen</button></div></form>` : ""}
    ${canReimburse ? `<div class="form-actions"><button type="button" class="btn btn-primary" data-action="receipt-reimburse" data-id="${attr(receipt.id)}">${receipt.payment === "transfer" ? "Als überwiesen markieren" : "Als erstattet markieren"}</button></div>` : ""}
    <div><h3 style="margin-bottom:6px">Verlauf</h3>${history || `<p class="muted small">Noch kein Verlauf.</p>`}</div>
  </div>`;
  showModal({ title: "Beleg prüfen", subtitle: `${receipt.vendor} · ${formatEuro(receipt.amount)}`, body, size: "wide", footer: `<button type="button" class="btn btn-ghost" data-action="modal-close">Schließen</button>` });
}

export function openBookingModal(eventId = "") {
  const person = user();
  if (!can("finance.manage", { person })) return;
  const body = `<form data-form="booking-create">
    <div class="form-grid">
      ${selectField({ label: "Art", name: "type", value: "expense", options: [{ value: "expense", label: "Ausgabe" }, { value: "income", label: "Einnahme" }] })}
      ${selectField({ label: "Kategorie", name: "category", value: "", options: categoryOptions("expense") })}
      <div class="span-2">${field({ label: "Beschreibung", name: "description", required: true, placeholder: "z. B. Plakate Kiezabend" })}</div>
      ${field({ label: "Betrag (€)", name: "amount", type: "number", required: true, attrs: 'step="0.01" min="0.01"' })}
      ${field({ label: "Datum", name: "date", type: "date", value: todayISO(), required: true })}
      ${selectField({ label: "Termin", name: "eventId", value: eventId, options: eventOptions(eventId, { upcomingOnly: false, placeholder: "– ohne Termin –" }) })}
      ${selectField({ label: "Bereich", name: "areaId", value: "", options: areaOptions("", { placeholder: "– Bereich –" }) })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Buchen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({
    title: "Buchung erfassen",
    body,
    onMount: (backdrop) => {
      const form = backdrop.querySelector("form");
      const type = form?.elements.namedItem("type");
      const category = form?.elements.namedItem("category");
      if (!type || !category) return;
      type.addEventListener("change", () => {
        const list = BOOKING_CATEGORIES[type.value] || [];
        category.innerHTML = `<option value="">– bitte wählen –</option>` + list.map((entry) => `<option value="${attr(entry)}">${esc(entry)}</option>`).join("");
      });
    },
  });
}

export function openCashCountModal(eventId = "") {
  const person = user();
  if (!can("finance.manage", { person })) return;
  const denominations = [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
  const existing = store.db.cashCounts.find((entry) => entry.eventId === eventId);
  const body = `<form data-form="cash-count" data-event="${attr(eventId)}">
    <p class="small muted">Zählprotokoll: Stückzahl je Schein oder Münze. Die App rechnet die Barsumme aus. Karte und Barausgaben werden getrennt erfasst.</p>
    <div class="cash-grid">${denominations.map((value) => `<label class="cash-field"><span>${value >= 1 ? `${value} €` : `${Math.round(value * 100)} ct`}</span><input type="number" min="0" step="1" name="d_${String(value).replace(".", "_")}" value="${existing?.denominations?.[value] ?? ""}" inputmode="numeric"></label>`).join("")}</div>
    <div class="form-grid" style="margin-top:12px">
      ${field({ label: "Kartenzahlungen (€)", name: "card", type: "number", value: existing?.card ?? "", attrs: 'step="0.01" min="0"' })}
      ${field({ label: "Barausgaben (€)", name: "expenses", type: "number", value: existing?.expenses ?? "", attrs: 'step="0.01" min="0"' })}
      ${field({ label: "Gezählt von", name: "countedBy", value: existing?.countedBy || person.id, attrs: "readonly" })}
      ${field({ label: "Datum", name: "date", type: "date", value: existing?.date || todayISO(), required: true })}
      <div class="span-2">${textareaField({ label: "Notiz / Erklärung bei Differenz", name: "note", value: existing?.note || "", rows: 2 })}</div>
    </div>
    <div class="notice info" id="cash-preview" style="margin-top:12px">${icon("banknote")}<div>Bar gezählt: <strong>0,00 €</strong> · Karte: <strong>0,00 €</strong></div></div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Kasse speichern</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({
    title: "Kasse zählen",
    subtitle: eventId ? store.db.events.find((event) => event.id === eventId)?.title : "Ohne Termin",
    body,
    size: "wide",
    onMount: (backdrop) => {
      const form = backdrop.querySelector("form");
      const preview = backdrop.querySelector("#cash-preview");
      const update = () => {
        let cash = 0;
        denominations.forEach((value) => {
          const input = form.elements.namedItem(`d_${String(value).replace(".", "_")}`);
          cash += (Number(input?.value) || 0) * value;
        });
        const card = Number(form.elements.namedItem("card")?.value) || 0;
        preview.innerHTML = `${icon("banknote")}<div>Bar gezählt: <strong>${esc(formatEuro(cash))}</strong> · Karte: <strong>${esc(formatEuro(card))}</strong> · Gesamt: <strong>${esc(formatEuro(cash + card))}</strong></div>`;
      };
      form.addEventListener("input", update);
      update();
    },
  });
}

export function exportFinanceCsv() {
  const rows = [["Datum", "Art", "Kategorie", "Beschreibung", "Betrag", "Termin", "Bereich"]];
  store.db.bookings.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((booking) => {
    const event = store.db.events.find((entry) => entry.id === booking.eventId);
    rows.push([formatDate(booking.date), booking.type === "income" ? "Einnahme" : "Ausgabe", booking.category, booking.description, booking.type === "expense" ? -booking.amount : booking.amount, event?.title || "", areaName(booking.areaId)]);
  });
  downloadFile(`Finanzen_${todayISO()}.csv`, toCsv(rows), "text/csv;charset=utf-8");
  toast("CSV-Datei wird gespeichert.");
}

export function exportEventFinanceCsv(eventId) {
  const event = store.db.events.find((entry) => entry.id === eventId);
  if (!event) return;
  const rows = [["Datum", "Art", "Kategorie", "Beschreibung", "Betrag"]];
  store.db.bookings.filter((booking) => booking.eventId === eventId).forEach((booking) => rows.push([formatDate(booking.date), booking.type, booking.category, booking.description, booking.amount]));
  downloadFile(`${event.title.replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, "_")}_Finanzen.csv`, toCsv(rows), "text/csv;charset=utf-8");
  toast("CSV-Datei wird gespeichert.");
}
