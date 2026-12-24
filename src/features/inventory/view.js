/* Inventar: Gegenstände, Zustand, Reservierungen und Prüftermine. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can } from "../../core/permissions.js";
import { todayISO, addDays, formatDate, relativeDue, formatDateLong } from "../../core/format.js";
import { INVENTORY_CONDITION } from "../../core/labels.js";
import {
  emptyState, notice, conditionChip, field, selectField, textareaField, eventOptions,
  areaName, statCard, statusChip,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function items() {
  return store.db.inventory;
}

function stockState(item) {
  if (item.condition === "repair") return "repair";
  if (item.condition === "broken") return "broken";
  if (item.minQuantity && item.quantity < item.minQuantity) return "low";
  return "ok";
}

function nextCheck(item) {
  if (!item.nextCheck) return "";
  const relative = relativeDue(item.nextCheck);
  return `<span class="chip ${relative.tone === "crit" ? "crit" : relative.tone === "warn" ? "warn" : "outline"}">${icon("wrench")}${esc(relative.text)}</span>`;
}

export function renderInventory({ query = {} } = {}) {
  const person = user();
  if (!can("inventory.view", { person })) return forbiddenPage("Inventar nicht sichtbar");
  const f = store.ui.filters.inventory;
  const search = String(f.search || query.search || "").toLowerCase();
  const categories = [...new Set(items().map((item) => item.category))].sort((a, b) => a.localeCompare(b, "de"));
  let list = items().filter((item) => {
    if (search && !`${item.name} ${item.category} ${item.location} ${item.notes}`.toLowerCase().includes(search)) return false;
    if (f.category && item.category !== f.category) return false;
    if (f.condition && item.condition !== f.condition) return false;
    return true;
  }).sort((a, b) => a.category.localeCompare(b.category, "de") || a.name.localeCompare(b.name, "de"));
  const manage = can("inventory.manage", { person });
  const repair = items().filter((item) => item.condition === "repair" || item.condition === "broken").length;
  const low = items().filter((item) => item.minQuantity && item.quantity < item.minQuantity).length;
  const checks = items().filter((item) => item.nextCheck && item.nextCheck <= addDays(todayISO(), 30)).length;

  const filterBar = `<div class="task-filters">
    <label class="filter-pill">${icon("search")}<input type="search" value="${attr(search)}" placeholder="Suchen" data-input="inventory-search" data-focus-key="inventory-search" style="border:0;background:transparent;min-height:24px;padding:0;width:160px" aria-label="Inventar durchsuchen"></label>
    <label class="filter-pill">${icon("grid")}<select data-change="inventory-filter" data-key="category" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Kategorie filtern"><option value="">Alle Kategorien</option>${categories.map((category) => `<option value="${attr(category)}" ${f.category === category ? "selected" : ""}>${esc(category)}</option>`).join("")}</select></label>
    <label class="filter-pill">${icon("wrench")}<select data-change="inventory-filter" data-key="condition" style="border:0;background:transparent;min-height:24px;padding:0;width:auto" aria-label="Zustand filtern"><option value="">Alle Zustände</option>${Object.entries(INVENTORY_CONDITION).map(([value, label]) => `<option value="${value}" ${f.condition === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
    <div class="spacer"></div>
    ${manage ? `<button type="button" class="btn btn-primary btn-sm" data-action="inventory-new">${icon("plus")}Gegenstand</button>` : ""}
  </div>`;

  const cards = list.length ? `<div class="inv-grid">${list.map((item) => {
    const state = stockState(item);
    const reservations = item.reservations || [];
    return `<article class="inv-card ${state === "repair" || state === "broken" ? "repair" : state === "low" ? "low" : ""}">
      <div class="inv-top"><h3>${esc(item.name)}</h3>${conditionChip(item.condition)}</div>
      <div class="inv-loc">${esc(item.category)} · ${esc(item.location)}</div>
      <div class="inv-meta">
        <span class="chip ${state === "low" ? "warn" : "outline"}">${item.quantity} da${item.minQuantity ? ` · min. ${item.minQuantity}` : ""}</span>
        ${item.nextCheck ? nextCheck(item) : ""}
        ${reservations.length ? `<span class="chip info">${reservations.length} reserviert</span>` : `<span class="chip ok">frei</span>`}
      </div>
      ${reservations.length ? `<div class="tiny muted">${reservations.slice(0, 2).map((reservation) => `${esc(formatDate(reservation.date))}: ${esc(store.db.events.find((event) => event.id === reservation.eventId)?.title || reservation.note || "reserviert")}`).join(" · ")}</div>` : ""}
      <div class="inv-actions">
        <button type="button" class="btn btn-sm" data-action="inventory-reserve" data-id="${attr(item.id)}">Reservieren</button>
        <button type="button" class="btn btn-sm" data-action="inventory-report" data-id="${attr(item.id)}">Melden</button>
        ${manage ? `<button type="button" class="btn btn-sm btn-ghost" data-action="inventory-edit" data-id="${attr(item.id)}">${icon("edit")}Bearbeiten</button>` : ""}
      </div>
    </article>`;
  }).join("")}</div>` : emptyState("box", "Nichts gefunden", "Passe Suche oder Filter an.");

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Inventar</div><h1>Was wir haben</h1><p>Technik, Möbel und Verbrauchsmaterial. Reservieren, ausleihen, Kaputtes melden.</p></div><div class="page-actions">${manage ? `<button type="button" class="btn btn-primary" data-action="inventory-new">${icon("plus")}Gegenstand</button>` : ""}</div></header>
      <div class="stat-grid">${statCard("Gegenstände", items().length, "im Inventar", "")}${statCard("In Reparatur", repair, "oder defekt", repair ? "crit" : "ok")}${statCard("Unter Mindestbestand", low, "bitte nachbestellen", low ? "warn" : "ok")}${statCard("Prüfungen", checks, "in den nächsten 30 Tagen", checks ? "warn" : "ok")}</div>
      ${filterBar}
      ${cards}
      <div class="notice info" style="margin-top:16px">${icon("info")}<div>Reservierungen sind für alle sichtbar. Wer etwas ausleiht, trägt es hier ein – so weiß beim nächsten Abend jede Person, wo die Technik ist.</div></div>
    </div>`,
    title: "Inventar",
    crumbs: [{ label: "Inventar" }],
  };
}

export function openInventoryForm(id = null) {
  const person = user();
  if (!can("inventory.manage", { person })) return;
  const item = id ? store.db.inventory.find((entry) => entry.id === id) : null;
  const categories = [...new Set(store.db.inventory.map((entry) => entry.category))].sort((a, b) => a.localeCompare(b, "de"));
  const body = `<form data-form="inventory-save" data-id="${attr(item?.id || "")}">
    <div class="form-grid">
      ${field({ label: "Name", name: "name", value: item?.name || "", required: true })}
      ${selectField({ label: "Kategorie", name: "category", value: item?.category || categories[0] || "Sonstiges", options: categories.map((category) => ({ value: category, label: category })) })}
      ${field({ label: "Anzahl", name: "quantity", type: "number", value: item?.quantity ?? 1, required: true, attrs: 'min="0"' })}
      ${field({ label: "Mindestbestand", name: "minQuantity", type: "number", value: item?.minQuantity ?? 0, attrs: 'min="0"' })}
      ${field({ label: "Standort", name: "location", value: item?.location || "" })}
      ${selectField({ label: "Zustand", name: "condition", value: item?.condition || "ok", options: Object.entries(INVENTORY_CONDITION).map(([value, label]) => ({ value, label })) })}
      ${field({ label: "Nächste Prüfung", name: "nextCheck", type: "date", value: item?.nextCheck || "" })}
      <div class="span-2">${textareaField({ label: "Notiz", name: "notes", value: item?.notes || "", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${item ? "Speichern" : "Aufnehmen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: item ? `Bearbeiten: ${item.name}` : "Neuer Gegenstand", body });
}

export function openReserveModal(id) {
  const person = user();
  if (!can("inventory.reserve", { person })) return;
  const item = store.db.inventory.find((entry) => entry.id === id);
  if (!item) return;
  const body = `<form data-form="inventory-reserve" data-id="${attr(item.id)}">
    <div class="notice info">${icon("box")}<div><strong>${esc(item.name)}</strong><br>${esc(item.quantity)} verfügbar · ${esc(item.location)}</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${field({ label: "Datum", name: "date", type: "date", value: todayISO(), required: true })}
      ${field({ label: "Anzahl", name: "quantity", type: "number", value: 1, attrs: `min="1" max="${item.quantity}"` })}
      ${selectField({ label: "Termin", name: "eventId", value: "", options: eventOptions("", { upcomingOnly: true, placeholder: "– kein Termin –" }) })}
      <div class="span-2">${field({ label: "Wofür / an wen", name: "note", required: true, placeholder: "z. B. Verleih an Kulturverein" })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Reservieren</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Reservieren", subtitle: item.name, body });
}

export function openReportModal(id) {
  const person = user();
  const item = store.db.inventory.find((entry) => entry.id === id);
  if (!item) return;
  const body = `<form data-form="inventory-report" data-id="${attr(item.id)}">
    <div class="notice warn">${icon("wrench")}<div><strong>${esc(item.name)}</strong><br>Melden setzt den Zustand und legt bei Bedarf eine Aufgabe für Haus & Technik an.</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${selectField({ label: "Was ist los?", name: "condition", value: "repair", options: [{ value: "repair", label: "In Reparatur" }, { value: "broken", label: "Defekt / nicht nutzbar" }] })}
      ${field({ label: "Anzahl betroffen", name: "quantity", type: "number", value: 1, attrs: 'min="1"' })}
      <div class="span-2">${textareaField({ label: "Beschreibung", name: "note", rows: 3, required: true, placeholder: "z. B. Kabeltrommel hat einen Wackelkontakt." })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Melden</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Schaden melden", subtitle: item.name, body });
}
