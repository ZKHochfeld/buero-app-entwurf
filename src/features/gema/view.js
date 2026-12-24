/* GEMA & KSK: Musiknutzung, Setlists und Gagen. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can } from "../../core/permissions.js";
import { formatDate, formatEuro, todayISO } from "../../core/format.js";
import { SETLIST_STATUS, FEE_TYPES, CONTRACT_STATUS } from "../../core/labels.js";
import {
  emptyState, notice, setlistChip, contractChip, statCard, statusChip, field,
  selectField, textareaField, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function gemaEvents() {
  return store.db.events
    .filter((event) => event.calendar === "events")
    .sort((a, b) => b.date.localeCompare(a.date));
}

function entryFor(eventId) {
  return store.db.gema.find((entry) => entry.eventId === eventId);
}

export function renderGema() {
  const person = user();
  if (!can("gema.view", { person })) return forbiddenPage("GEMA & KSK nicht sichtbar");
  const events = gemaEvents();
  const entries = store.db.gema;
  const openSetlists = entries.filter((entry) => entry.registered && entry.setlistStatus !== "submitted" && entry.setlistStatus !== "not-needed");
  const deals = store.db.deals.filter((deal) => Number(deal.fee) > 0 || deal.feeType !== "none");
  const feeTotal = deals.reduce((total, deal) => total + Number(deal.fee || 0), 0);
  const manage = can("gema.manage", { person });

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">GEMA & KSK</div><h1>Musik und Gagen</h1><p>GEMA-Anmeldung, Setlist und Künstlersozialkasse je Veranstaltung. Beträge sehen nur Veranstaltungen und Finanzen.</p></div></header>
      <div class="stat-grid">${statCard("GEMA-Veranstaltungen", entries.filter((entry) => entry.registered).length, "angemeldet", "")}${statCard("Setlists offen", openSetlists.length, "einreichen oder anfordern", openSetlists.length ? "warn" : "ok")}${statCard("KSK-Gagen", formatEuro(feeTotal), `${deals.length} Deals`, "")}${statCard("Nächste Veranstaltung", events.find((event) => event.date >= todayISO())?.date ? formatDate(events.find((event) => event.date >= todayISO()).date) : "–", "mit Musik", "")}</div>
      <section class="card card-pad" style="margin-top:16px">
        <div class="card-head"><h2>Veranstaltungen mit Musik</h2><span class="chip">${events.length}</span></div>
        ${events.length ? events.map((event) => {
          const entry = entryFor(event.id);
          return `<div class="gema-row">
            <div class="main"><strong>${esc(event.title)}</strong><div class="sub">${esc(formatDate(event.date, { weekday: true, year: true }))} · ${esc(event.room || "ohne Raum")}</div><div class="row" style="margin-top:5px">${entry ? `${entry.registered ? `<span class="chip ok">GEMA angemeldet</span>` : `<span class="chip warn">nicht angemeldet</span>`}${setlistChip(entry.setlistStatus)}${entry.audience ? `<span class="chip">${entry.audience} Gäste</span>` : ""}${entry.fee ? `<span class="chip">${esc(formatEuro(entry.fee))}</span>` : ""}` : `<span class="chip outline">keine Angabe</span>`}</div></div>
            ${manage ? `<button type="button" class="btn btn-sm" data-action="gema-edit" data-id="${attr(event.id)}">${entry ? "Bearbeiten" : "Eintragen"}</button>` : ""}
          </div>`;
        }).join("") : emptyState("music", "Keine Veranstaltungen", "Sobald eine Veranstaltung mit Musik geplant ist, erscheint sie hier.")}
      </section>
      <section class="card card-pad" style="margin-top:16px">
        <div class="card-head"><h2>Künstlersozialkasse</h2><span class="chip">${deals.length}</span></div>
        <p class="small muted">Grundlage für die Jahresmeldung. Ob der Verein abgabepflichtig ist und welcher Satz gilt, klärt die Steuerberatung.</p>
        ${deals.length ? `<div class="table-wrap" style="margin-top:10px"><table class="data money-table"><thead><tr><th>Veranstaltung</th><th>Künstler*in</th><th>Gage-Art</th><th class="num">Gage</th><th>Vertrag</th></tr></thead><tbody>${deals.map((deal) => { const event = store.db.events.find((entry) => entry.id === deal.eventId); return `<tr><td>${esc(event?.title || "–")}<br><span class="tiny muted">${esc(event ? formatDate(event.date) : "")}</span></td><td>${esc(deal.artist || "–")}</td><td>${esc(FEE_TYPES[deal.feeType] || deal.feeType)}</td><td class="num">${esc(formatEuro(deal.fee))}</td><td>${contractChip(deal.contractStatus)}</td></tr>`; }).join("")}</tbody></table></div>` : `<p class="muted small">Noch keine Gagen erfasst.</p>`}
      </section>
      ${openSetlists.length ? notice(`<strong>${openSetlists.length} Setlist${openSetlists.length === 1 ? "" : "en"} offen.</strong> Die Setlist muss spätestens sechs Wochen nach der Veranstaltung bei der GEMA eingereicht werden.`, "warn", "alert") : ""}
    </div>`,
    title: "GEMA & KSK",
    crumbs: [{ label: "GEMA & KSK" }],
  };
}

export function openGemaModal(eventId) {
  const person = user();
  if (!can("gema.manage", { person })) return;
  const event = store.db.events.find((entry) => entry.id === eventId);
  if (!event) return;
  const entry = entryFor(eventId) || { registered: false, setlistStatus: "open", audience: "", fee: "", notes: "" };
  const body = `<form data-form="gema-save" data-event="${attr(eventId)}">
    <div class="notice info">${icon("music")}<div><strong>${esc(event.title)}</strong><br>${esc(formatDate(event.date, { weekday: true, year: true }))}</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${selectField({ label: "GEMA", name: "registered", value: entry.registered ? "1" : "0", options: [{ value: "1", label: "angemeldet" }, { value: "0", label: "nicht angemeldet" }] })}
      ${selectField({ label: "Setlist", name: "setlistStatus", value: entry.setlistStatus, options: Object.entries(SETLIST_STATUS).map(([value, label]) => ({ value, label })) })}
      ${field({ label: "Zahlende Gäste", name: "audience", type: "number", value: entry.audience ?? "", attrs: 'min="0"' })}
      ${field({ label: "GEMA-Gebühr (€)", name: "fee", type: "number", value: entry.fee ?? "", attrs: 'step="0.01" min="0"' })}
      <div class="span-2">${textareaField({ label: "Notiz", name: "notes", value: entry.notes || "", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Speichern</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "GEMA & KSK", subtitle: event.title, body });
}
