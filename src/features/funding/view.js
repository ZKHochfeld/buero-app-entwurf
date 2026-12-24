/* Förderprojekte: Budget, Ausgaben, Fristen und Verwendungsnachweis. */

import { icon } from "../../ui/icons.js";
import { esc, attr, toCsv, downloadFile } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can } from "../../core/permissions.js";
import { todayISO, addDays, formatDate, formatEuro, relativeDue, diffDays } from "../../core/format.js";
import {
  emptyState, notice, field, selectField, textareaField, progressBar, statCard,
  personName, avatar, sectionHead,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";
import { toast } from "../../core/toast.js";

function projectsFor(person) {
  if (person.access === "project") {
    return store.db.funding.filter((project) => (person.projects || []).includes(project.name));
  }
  return store.db.funding;
}

function spent(project) {
  return project.positions?.reduce((total, position) => total + Number(position.spent || 0), 0) ?? Number(project.spent || 0);
}

function budget(project) {
  return project.positions?.reduce((total, position) => total + Number(position.budget || 0), 0) ?? Number(project.budget || 0);
}

function deadlineChip(project) {
  if (!project.deadline) return `<span class="chip outline">keine Frist</span>`;
  const relative = relativeDue(project.deadline);
  return `<span class="chip ${relative.tone === "crit" ? "crit" : relative.tone === "warn" ? "warn" : "outline"}">${icon("clock")}${esc(relative.text)}</span>`;
}

export function renderFunding({ query = {} } = {}) {
  const person = user();
  if (!can("funding.view", { person })) return forbiddenPage("Förderprojekte nicht sichtbar");
  const projects = projectsFor(person);
  const selected = projects.find((project) => project.id === query.project) || projects[0];
  const manage = can("funding.manage", { person });

  const list = `<div class="grid grid-wide">${projects.map((project) => {
    const b = budget(project);
    const s = spent(project);
    const percent = b ? Math.round((s / b) * 100) : 0;
    return `<a class="funding-card" href="#/funding?project=${attr(project.id)}" style="text-decoration:none;color:inherit;${selected?.id === project.id ? "border-color:var(--brand);box-shadow:var(--shadow)" : ""}">
      <div class="row-between"><strong>${esc(project.name)}</strong><span class="chip ${project.status === "active" ? "ok" : "outline"}">${project.status === "active" ? "laufend" : "abgeschlossen"}</span></div>
      <div class="funder">${esc(project.funder || "")}${project.program ? ` · ${esc(project.program)}` : ""}</div>
      <div class="money-row"><span>Budget</span><strong>${esc(formatEuro(b))}</strong></div>
      <div class="money-row"><span>verausgabt</span><strong>${esc(formatEuro(s))} · ${percent} %</strong></div>
      ${progressBar(s, b, percent > 100 ? "crit" : percent > 85 ? "warn" : "ok")}
      <div class="row" style="margin-top:4px">${deadlineChip(project)}${project.deadline && project.status === "active" && project.deadline < todayISO() ? `<span class="chip crit">überfällig</span>` : ""}</div>
    </a>`;
  }).join("")}</div>`;

  let detail = "";
  if (selected) {
    const b = budget(selected);
    const s = spent(selected);
    const remaining = b - s;
    const percent = b ? Math.round((s / b) * 100) : 0;
    const days = selected.deadline ? diffDays(todayISO(), selected.deadline) : null;
    detail = `<section class="card card-pad" style="margin-top:16px">
      <div class="card-head"><div><h2>${esc(selected.name)}</h2><div class="small muted">${esc(selected.funder || "")}${selected.program ? ` · ${esc(selected.program)}` : ""}</div></div><div class="row">${deadlineChip(selected)}${manage ? `<button type="button" class="btn btn-sm" data-action="funding-position" data-id="${attr(selected.id)}">${icon("plus")}Position</button>` : ""}<button type="button" class="btn btn-sm" data-action="funding-export" data-id="${attr(selected.id)}">${icon("download")}CSV</button></div></div>
      <div class="stat-grid" style="margin-top:12px">${statCard("Budget", formatEuro(b), "laut Finanzplan", "")}${statCard("Verausgabt", formatEuro(s), `${percent} %`, percent > 100 ? "crit" : percent > 85 ? "warn" : "ok")}${statCard("Rest", formatEuro(remaining), "verfügbar", remaining < 0 ? "crit" : "ok")}${statCard("Frist", selected.deadline ? formatDate(selected.deadline) : "–", days == null ? "keine Frist" : days < 0 ? `${Math.abs(days)} Tage überfällig` : `noch ${days} Tage`, days != null && days <= 14 ? "crit" : "")}</div>
      ${progressBar(s, b, percent > 100 ? "crit" : percent > 85 ? "warn" : "ok")}
      ${selected.notes ? `<p class="small" style="margin-top:12px">${esc(selected.notes)}</p>` : ""}
      <div class="table-wrap" style="margin-top:14px"><table class="data money-table"><thead><tr><th>Position</th><th class="num">Budget</th><th class="num">verausgabt</th><th class="num">Rest</th></tr></thead><tbody>
        ${(selected.positions || []).map((position) => `<tr><td>${esc(position.name)}</td><td class="num">${esc(formatEuro(position.budget))}</td><td class="num">${esc(formatEuro(position.spent))}</td><td class="num ${position.budget - position.spent < 0 ? "out" : "in"}">${esc(formatEuro(position.budget - position.spent))}</td></tr>`).join("")}
      </tbody><tfoot><tr><td><strong>Summe</strong></td><td class="num"><strong>${esc(formatEuro(b))}</strong></td><td class="num"><strong>${esc(formatEuro(s))}</strong></td><td class="num"><strong>${esc(formatEuro(remaining))}</strong></td></tr></tfoot></table></div>
      ${selected.deadline && days != null && days <= 30 ? notice(`Der Verwendungsnachweis ist am ${esc(formatDate(selected.deadline))} fällig. Belege prüfen und rechtzeitig einreichen.`, days < 0 ? "crit" : "warn", "alert") : ""}
    </section>`;
  }

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Förderprojekte</div><h1>Budget und Nachweis</h1><p>Was der Geldgeber gibt, was ausgegeben ist und wann der Verwendungsnachweis fällig ist.</p></div><div class="page-actions">${manage ? `<button type="button" class="btn btn-primary" data-action="funding-new">${icon("plus")}Projekt</button>` : ""}</div></header>
      ${projects.length ? list : emptyState("target", "Noch kein Förderprojekt", "Lege das erste Projekt an, wenn ein Bescheid vorliegt.")}
      ${detail}
      <div class="notice info" style="margin-top:16px">${icon("info")}<div>„Verausgabt“ zählt nur geprüfte Belege. Eine Position darf überzogen werden, die App warnt aber sichtbar. Die fachliche Prüfung bleibt bei Finanzen.</div></div>
    </div>`,
    title: "Förderprojekte",
    crumbs: [{ label: "Förderprojekte" }],
  };
}

export function openFundingForm() {
  const person = user();
  if (!can("funding.manage", { person })) return;
  const body = `<form data-form="funding-save">
    <div class="form-grid">
      ${field({ label: "Projektname", name: "name", required: true })}
      ${field({ label: "Geldgeber", name: "funder" })}
      ${field({ label: "Programm", name: "program" })}
      ${field({ label: "Förderbetrag (€)", name: "budget", type: "number", required: true, attrs: 'step="0.01" min="0"' })}
      ${field({ label: "Frist Verwendungsnachweis", name: "deadline", type: "date" })}
      <div class="span-2">${textareaField({ label: "Notiz", name: "notes", rows: 2 })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Anlegen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Neues Förderprojekt", body });
}

export function openPositionForm(projectId) {
  const person = user();
  if (!can("funding.manage", { person })) return;
  const project = store.db.funding.find((entry) => entry.id === projectId);
  if (!project) return;
  const body = `<form data-form="funding-position" data-id="${attr(project.id)}">
    <div class="form-grid">
      ${field({ label: "Position", name: "name", required: true, placeholder: "z. B. Honorare" })}
      ${field({ label: "Budget (€)", name: "budget", type: "number", required: true, attrs: 'step="0.01" min="0"' })}
      ${field({ label: "bereits verausgabt (€)", name: "spent", type: "number", value: 0, attrs: 'step="0.01" min="0"' })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Hinzufügen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: `Position: ${project.name}`, body });
}

export function exportFundingCsv(projectId) {
  const project = store.db.funding.find((entry) => entry.id === projectId);
  if (!project) return;
  const rows = [["Position", "Budget", "verausgabt", "Rest"]];
  (project.positions || []).forEach((position) => rows.push([position.name, position.budget, position.spent, Number(position.budget) - Number(position.spent)]));
  downloadFile(`Foerderprojekt_${project.name.replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, "_")}.csv`, toCsv(rows), "text/csv;charset=utf-8");
  toast("CSV-Datei wird gespeichert.");
}
