/* Einkauf: Liste, „Gekauft“ mit Beleg, Druckansicht. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeArea } from "../../core/permissions.js";
import { todayISO, addDays, formatDate, relativeDue, formatEuro } from "../../core/format.js";
import {
  emptyState, notice, areaChip, areaName, personName, field, selectField,
  paymentLabel, areaOptions, eventOptions, receiptStatusChip,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function itemsFor(person) {
  let items = store.db.shopping;
  if (person.access === "project") {
    items = items.filter((item) => item.areaId === "fm" || item.createdBy === person.id);
  }
  return items;
}

function dueChip(item) {
  if (!item.dueDate) return `<span class="chip outline">ohne Frist</span>`;
  const relative = relativeDue(item.dueDate);
  return `<span class="chip ${relative.tone === "crit" ? "crit" : relative.tone === "warn" ? "warn" : "outline"}">${esc(relative.text)}</span>`;
}

export function renderShopping({ query = {} } = {}) {
  const person = user();
  if (!can("shopping.view", { person })) return forbiddenPage("Einkauf nicht sichtbar");
  const f = store.ui.filters.shopping;
  const search = String(query.search || "").toLowerCase();
  const open = itemsFor(person).filter((item) => item.status === "open");
  let list = open.filter((item) => (!f.area || item.areaId === f.area) && (!f.event || item.eventId === f.event));
  if (search) list = list.filter((item) => `${item.title} ${item.purpose}`.toLowerCase().includes(search));
  const done = itemsFor(person).filter((item) => item.status !== "open").sort((a, b) => String(b.boughtAt || "").localeCompare(String(a.boughtAt || ""))).slice(0, 12);
  const areas = [...new Set(open.map((item) => item.areaId).filter(Boolean))];
  const events = [...new Set(open.map((item) => item.eventId).filter(Boolean))];
  const dueSoon = open.filter((item) => item.dueDate && item.dueDate <= addDays(todayISO(), 3)).length;

  const filterBar = `<div class="task-filters">
    <label class="filter-pill">${icon("grid")}<select data-change="shopping-filter" data-key="area" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Bereich filtern"><option value="">Alle Bereiche</option>${areas.map((areaId) => `<option value="${attr(areaId)}" ${f.area === areaId ? "selected" : ""}>${esc(areaName(areaId))}</option>`).join("")}</select></label>
    ${events.length ? `<label class="filter-pill">${icon("calendar")}<select data-change="shopping-filter" data-key="event" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Termin filtern"><option value="">Alle Termine</option>${events.map((eventId) => `<option value="${attr(eventId)}" ${f.event === eventId ? "selected" : ""}>${esc(store.db.events.find((event) => event.id === eventId)?.title || "")}</option>`).join("")}</select></label>` : ""}
    <span class="muted small">${open.length} offen${dueSoon ? ` · ${dueSoon} bald fällig` : ""}</span>
    <div class="spacer"></div>
    <a class="btn btn-sm" href="#/print/shopping">${icon("print")}Liste drucken</a>
    <button type="button" class="btn btn-sm" data-action="toggle-done-shopping">${f.showDone ? "Erledigte ausblenden" : "Erledigte zeigen"}</button>
    <button type="button" class="btn btn-primary btn-sm" data-action="quick-add" data-type="shopping">${icon("plus")}Artikel</button>
  </div>`;

  const listHtml = list.length ? `<section class="card card-pad">${list.map((item) => `<div class="shopping-row">
    <button type="button" class="task-check" data-action="buy-shopping" data-id="${attr(item.id)}" aria-label="Gekauft: ${attr(item.title)}">${icon("check")}</button>
    <div class="main">
      <div class="title">${esc(item.title)}</div>
      <div class="sub">${esc(item.quantity)} ${esc(item.unit)} · ${areaChip(item.areaId)} ${item.purpose ? ` · ${esc(item.purpose)}` : ""} ${item.eventId ? ` · ${esc(store.db.events.find((event) => event.id === item.eventId)?.title || "")}` : ""}</div>
      <div class="tiny muted">eingetragen von ${esc(personName(item.createdBy))}${item.createdAt ? `, ${esc(formatDate(item.createdAt.slice(0, 10)))}` : ""}</div>
    </div>
    <div class="row">${dueChip(item)}<button type="button" class="btn btn-sm" data-action="buy-shopping" data-id="${attr(item.id)}">Gekauft</button><button type="button" class="btn btn-sm btn-danger" data-action="drop-shopping" data-id="${attr(item.id)}">Nicht nötig</button></div>
  </div>`).join("")}</section>` : emptyState("cart", "Die Liste ist leer", "Alles besorgt oder noch nichts eingetragen.", `<button type="button" class="btn btn-sm" data-action="quick-add" data-type="shopping">Artikel hinzufügen</button>`);

  const doneHtml = f.showDone && done.length ? `<section class="card card-pad" style="margin-top:14px"><div class="card-head"><h2>Erledigt</h2><span class="chip">${done.length}</span></div>${done.map((item) => `<div class="shopping-row done"><span class="chip ${item.status === "bought" ? "ok" : "outline"}">${item.status === "bought" ? "gekauft" : "gestrichen"}</span><div class="main"><div class="title">${esc(item.title)}</div><div class="sub">${esc(item.quantity)} ${esc(item.unit)} · ${esc(item.purpose || "")}${item.boughtBy ? ` · von ${esc(personName(item.boughtBy))}` : ""}</div></div>${item.price ? `<span class="small">${esc(formatEuro(item.price))}</span>` : ""}</div>`).join("")}</section>` : "";

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Einkauf</div><h1>Einkaufsliste</h1><p>Eine Liste für alle Bereiche. Was gekauft ist, wird zum Beleg – und der Beleg geht an Finanzen.</p></div><div class="page-actions"><button type="button" class="btn btn-primary" data-action="quick-add" data-type="shopping">${icon("plus")}Artikel</button></div></header>
      ${filterBar}
      ${listHtml}
      ${doneHtml}
      <section class="card card-pad" style="margin-top:14px">
        <div class="card-head"><h2>Meine Belege</h2><span class="chip">${store.db.receipts.filter((receipt) => receipt.submittedBy === person.id).length}</span></div>
        ${store.db.receipts.filter((receipt) => receipt.submittedBy === person.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((receipt) => `<div class="receipt-row"><span class="receipt-thumb">${icon("receipt")}</span><div class="main"><div class="vendor">${esc(receipt.vendor)}</div><div class="sub">${esc(formatDate(receipt.date))} · ${esc(receipt.category)} · ${esc(paymentLabel(receipt.payment))}${receipt.clarifyNote ? ` · Rückfrage: ${esc(receipt.clarifyNote)}` : ""}</div></div><div class="right"><div class="amount out">${esc(formatEuro(receipt.amount))}</div>${receiptStatusChip(receipt.status)}</div></div>`).join("") || `<p class="muted small">Du hast noch keinen Beleg eingereicht.</p>`}
        <div class="row" style="margin-top:10px"><button type="button" class="btn btn-sm" data-action="quick-add" data-type="receipt">${icon("plus")}Beleg einreichen</button></div>
      </section>
      <div class="notice info" style="margin-top:16px">${icon("info")}<div><strong>So funktioniert es:</strong> Artikel eintragen, im Laden abhaken, bei „Gekauft“ Betrag und Bezahlung erfassen. Wer mit eigenem Geld einkauft, wählt „Auslage“ und bekommt das Geld zurück.</div></div>
    </div>`,
    title: "Einkauf",
    crumbs: [{ label: "Einkauf" }],
  };
}

export function openBuyModal(itemId) {
  const item = store.db.shopping.find((entry) => entry.id === itemId);
  if (!item) return;
  const body = `<form data-form="shopping-buy" data-id="${attr(item.id)}">
    <div class="notice info">${icon("cart")}<div><strong>${esc(item.title)}</strong><br>${esc(item.quantity)} ${esc(item.unit)}${item.purpose ? ` · ${esc(item.purpose)}` : ""}</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${field({ label: "Betrag (€)", name: "amount", type: "number", required: true, attrs: 'step="0.01" min="0.01"' })}
      ${selectField({ label: "Bezahlt mit", name: "payment", value: "card", options: [{ value: "card", label: "Karte des Vereins" }, { value: "cash", label: "Barkasse" }, { value: "advance", label: "Auslage (eigenes Geld)" }, { value: "transfer", label: "Überweisung (Rechnung)" }] })}
      ${field({ label: "Gekauft bei", name: "vendor", value: "", placeholder: "z. B. Großmarkt" })}
      ${field({ label: "Datum", name: "date", type: "date", value: todayISO(), required: true })}
      ${selectField({ label: "Kategorie", name: "category", value: item.areaId === "bg" ? "Wareneinsatz Getränke und Essen" : "Verbrauchsmaterial", options: [{ value: "Wareneinsatz Getränke und Essen", label: "Wareneinsatz" }, { value: "Verbrauchsmaterial", label: "Verbrauchsmaterial" }, { value: "Deko", label: "Deko" }, { value: "Büromaterial", label: "Büromaterial" }, { value: "Sonstige Kosten", label: "Sonstige Kosten" }] })}
      ${field({ label: "Quittung (Dateiname, optional)", name: "file", value: "", placeholder: "z. B. bon.jpg" })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Gekauft und Beleg an Finanzen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Gekauft", subtitle: item.title, body });
}
