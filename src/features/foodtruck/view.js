/* Foodtruck: Einsätze, Speisekarte und Kalkulation. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, canSeeArea, isMember, isAdmin } from "../../core/permissions.js";
import { formatDate, formatEuro, todayISO, eventEndDate } from "../../core/format.js";
import {
  emptyState, notice, field, statCard, statusChip, eventStatusChip, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function events() {
  return store.db.events
    .filter((event) => event.areaId === "ft" || store.db.foodtruck.some((menu) => menu.eventId === event.id))
    .sort((a, b) => `${a.date}${a.start || ""}`.localeCompare(`${b.date}${b.start || ""}`));
}

function menuFor(eventId) {
  return store.db.foodtruck.find((menu) => menu.eventId === eventId);
}

function totals(menu) {
  const items = menu?.items || [];
  const portions = items.reduce((sum, item) => sum + Number(item.portions || 0), 0);
  const revenue = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.portions || 0), 0);
  const cost = items.reduce((sum, item) => sum + Number(item.cost || 0) * Number(item.portions || 0), 0);
  return { portions, revenue, cost, margin: revenue - cost };
}

export function renderFoodtruck({ query = {} } = {}) {
  const person = user();
  if (!canSeeArea("ft", person)) return forbiddenPage("Foodtruck nicht sichtbar");
  const list = events();
  const selected = list.find((event) => event.id === query.event) || list.find((event) => event.date >= todayISO()) || list[0];
  const menu = selected ? menuFor(selected.id) : null;
  const sum = totals(menu);
  const manage = isMember("ft", person.id) || can("inventory.manage", { person }) || isAdmin(person);

  const eventList = list.map((event) => `<a class="list-item clickable" href="#/foodtruck?event=${attr(event.id)}" style="text-decoration:none;color:inherit;${selected?.id === event.id ? "background:var(--surface-2);" : ""}"><div class="main"><strong>${esc(event.title)}</strong><div class="sub">${esc(formatDate(event.date, { weekday: true, year: true }))} · ${esc(event.room || "ohne Ort")}</div></div>${eventStatusChip(event.status)}</a>`).join("");

  const detail = selected ? `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><div><h2>${esc(selected.title)}</h2><div class="small muted">${esc(formatDate(selected.date, { weekday: true, year: true }))}${selected.start ? ` · ${esc(selected.start)}–${esc(selected.end)}` : ""} ${eventStatusChip(selected.status)}</div></div><div class="row">${manage ? `<button type="button" class="btn btn-sm" data-action="foodtruck-item" data-event="${attr(selected.id)}">${icon("plus")}Gericht</button>` : ""}<button type="button" class="btn btn-sm" data-action="foodtruck-shopping" data-event="${attr(selected.id)}">${icon("cart")}Einkauf</button></div></div>
      <div class="stat-grid" style="margin-top:12px">${statCard("Portionen", sum.portions, "geplant", "")}${statCard("Umsatz", formatEuro(sum.revenue), "geplant", "ok")}${statCard("Wareneinsatz", formatEuro(sum.cost), "geschätzt", "crit")}${statCard("Marge", formatEuro(sum.margin), sum.revenue ? `${Math.round((sum.margin / sum.revenue) * 100)} %` : "–", sum.margin > 0 ? "ok" : "crit")}</div>
      ${menu?.notes ? `<p class="small" style="margin-top:10px">${esc(menu.notes)}</p>` : ""}
      <div class="table-wrap" style="margin-top:12px"><table class="data money-table"><thead><tr><th>Gericht</th><th class="num">Preis</th><th class="num">Portionen</th><th class="num">Kosten/Portion</th><th class="num">Umsatz</th><th class="num">Marge</th></tr></thead><tbody>
        ${(menu?.items || []).length ? menu.items.map((item) => `<tr><td>${esc(item.name)}</td><td class="num">${esc(formatEuro(item.price))}</td><td class="num">${esc(item.portions)}</td><td class="num">${esc(formatEuro(item.cost))}</td><td class="num in">${esc(formatEuro(Number(item.price) * Number(item.portions)))}</td><td class="num ${Number(item.price) - Number(item.cost) >= 0 ? "in" : "out"}">${esc(formatEuro((Number(item.price) - Number(item.cost)) * Number(item.portions)))}</td></tr>`).join("") : `<tr><td colspan="6" class="muted">Noch keine Gerichte geplant.</td></tr>`}
      </tbody></table></div>
      ${manage ? `<div class="row" style="margin-top:10px"><button type="button" class="btn btn-sm" data-action="foodtruck-item" data-event="${attr(selected.id)}">${icon("plus")}Gericht hinzufügen</button></div>` : ""}
    </section>
    <section class="card card-pad"><h2 style="margin-bottom:8px">Ablauf</h2><p class="small muted">Der Foodtruck ist ein eigener Bereich. Aufgaben und Einsätze stehen im Termin. Die Kalkulation ist eine Planungshilfe, keine Buchhaltung.</p><div class="row"><a class="btn btn-sm" href="#/events/${attr(selected.id)}?tab=tasks">Aufgaben öffnen</a><a class="btn btn-sm" href="#/events/${attr(selected.id)}?tab=finance">Finanzen</a></div></section>
  </div>` : emptyState("truck", "Kein Foodtruck-Einsatz", "Sobald ein Einsatz geplant ist, erscheint er hier.");

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Foodtruck</div><h1>Einsätze und Karte</h1><p>Portionen, Preise und Wareneinsatz je Einsatz. Daraus entsteht die Einkaufsliste.</p></div></header>
      <div class="split split-side-left">
        <section class="card card-pad"><div class="card-head"><h2>Einsätze</h2><span class="chip">${list.length}</span></div>${list.length ? eventList : emptyState("calendar", "Keine Einsätze", "Lege im Kalender einen Termin im Bereich Foodtruck an.")}</section>
        ${detail}
      </div>
      <div class="notice info" style="margin-top:16px">${icon("info")}<div>„Einkauf“ legt aus den Gerichten eine einfache Einkaufsliste an. Rezepte und Zutaten können später ergänzt werden.</div></div>
    </div>`,
    title: "Foodtruck",
    crumbs: [{ label: "Foodtruck" }],
  };
}

export function openFoodtruckItemModal(eventId) {
  const person = user();
  if (!(isMember("ft", person.id) || can("inventory.manage", { person }) || isAdmin(person))) return;
  const event = store.db.events.find((entry) => entry.id === eventId);
  if (!event) return;
  const body = `<form data-form="foodtruck-item" data-event="${attr(eventId)}">
    <div class="notice info">${icon("truck")}<div><strong>${esc(event.title)}</strong><br>${esc(formatDate(event.date, { weekday: true, year: true }))}</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${field({ label: "Gericht", name: "name", required: true, placeholder: "z. B. Pommes" })}
      ${field({ label: "Preis (€)", name: "price", type: "number", required: true, attrs: 'step="0.10" min="0"' })}
      ${field({ label: "Portionen", name: "portions", type: "number", required: true, attrs: 'min="0"' })}
      ${field({ label: "Kosten je Portion (€)", name: "cost", type: "number", value: 0, attrs: 'step="0.01" min="0"' })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Hinzufügen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Gericht planen", subtitle: event.title, body });
}
