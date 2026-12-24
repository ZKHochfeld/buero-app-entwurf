/* Abläufe: wiederverwendbare Aufgabenpakete für wiederkehrende Veranstaltungen. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can, visibleAreas, isAdmin, isLead, areaRole } from "../../core/permissions.js";
import { todayISO, addDays, formatDate } from "../../core/format.js";
import {
  emptyState, notice, areaChip, areaName, field, selectField, textareaField,
  areaOptions, eventOptions, tabs,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { showModal } from "../../core/modal.js";

function templatesFor(person) {
  return store.db.templates.filter((template) => visibleAreas(person).some((area) => area.id === template.areaId) || isAdmin(person));
}

function canManage(template, person) {
  return isAdmin(person) || isLead(template.areaId, person.id) || can("tasks.create", { person });
}

export function renderTemplates() {
  const person = user();
  if (person.access !== "team" || !can("tasks.create", { person })) return forbiddenPage("Abläufe nicht sichtbar");
  const templates = templatesFor(person);
  const canEdit = person.access === "team";
  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Abläufe</div><h1>Wiederkehrende Abende</h1><p>Ein Ablauf ist eine fertige Auswahl von Aufgaben für eine Art von Veranstaltung. Ein Klick legt alle Aufgaben mit passenden Fristen an.</p></div><div class="page-actions">${canEdit ? `<button type="button" class="btn btn-primary" data-action="template-new">${icon("plus")}Ablauf</button>` : ""}</div></header>
      ${notice("Aufgaben aus einem Ablauf gehören zu einem Termin. Fristen werden relativ zum Termin berechnet (z. B. 14 Tage vorher). Aufgaben ohne Person erscheinen bei allen unter „Mitmachen“.", "info", "repeat")}
      <div class="grid grid-wide" style="margin-top:16px">
        ${templates.map((template) => `<article class="card card-pad" style="display:flex;flex-direction:column;gap:8px">
          <div class="row-between"><div><h2 style="margin:0;font-size:1.02rem">${esc(template.name)}</h2><div class="small muted">${areaChip(template.areaId)} ${template.tasks.length} Aufgaben</div></div><span class="chip">${template.tasks.filter((task) => task.kind === "shift").length} Einsätze</span></div>
          <p class="small muted" style="margin:0">${esc(template.description || "")}</p>
          <div class="stack-sm" style="margin-top:auto">
            <div class="row"><button type="button" class="btn btn-sm btn-primary" data-action="start-template" data-template="${attr(template.id)}">${icon("play")}Aufgaben anlegen</button>${canEdit && (isAdmin(person) || isLead(template.areaId, person.id)) ? `<button type="button" class="btn btn-sm" data-action="template-edit" data-id="${attr(template.id)}">${icon("edit")}Bearbeiten</button><button type="button" class="btn btn-sm btn-danger" data-action="template-delete" data-id="${attr(template.id)}">${icon("trash")}Löschen</button>` : ""}</div>
            <details><summary class="small muted" style="cursor:pointer">Aufgaben ansehen</summary><ul class="list" style="margin-top:6px">${template.tasks.map((task) => `<li class="list-item compact"><div class="main"><span class="small">${esc(task.title)}</span><div class="sub">${task.kind === "shift" ? `Einsatz · ${esc(task.start || "")}–${esc(task.end || "")}` : task.dueOffset < 0 ? `${Math.abs(task.dueOffset)} Tage vorher` : task.dueOffset === 0 ? "am Termin" : `${task.dueOffset} Tage danach`}</div></div>${task.kind === "shift" ? `<span class="chip violet">Einsatz</span>` : `<span class="chip outline">Aufgabe</span>`}</li>`).join("")}</ul></details>
          </div>
        </article>`).join("")}
      </div>
      ${!templates.length ? emptyState("repeat", "Noch kein Ablauf", "Lege den ersten Ablauf für eine wiederkehrende Veranstaltung an.") : ""}
    </div>`,
    title: "Abläufe",
    crumbs: [{ label: "Abläufe" }],
  };
}

export function openTemplateForm(id = null) {
  const person = user();
  if (!can("tasks.create", { person })) return;
  const template = id ? store.db.templates.find((entry) => entry.id === id) : null;
  const areas = visibleAreas(person);
  const lines = (template?.tasks || []).map((task) => `${task.title} | ${task.dueOffset} | ${task.kind}`).join("\n");
  const body = `<form data-form="template-save" data-id="${attr(template?.id || "")}">
    <div class="form-grid">
      ${field({ label: "Name des Ablaufs", name: "name", value: template?.name || "", required: true, placeholder: "z. B. Konzert mit Band" })}
      ${selectField({ label: "Bereich", name: "areaId", value: template?.areaId || areas[0]?.id || "", options: areas.map((area) => ({ value: area.id, label: area.name })), required: true })}
      <div class="span-2">${textareaField({ label: "Kurzbeschreibung", name: "description", value: template?.description || "", rows: 2 })}</div>
      <div class="span-2">${textareaField({ label: "Aufgaben (eine pro Zeile: Titel | Tage zum Termin | task oder shift)", name: "tasks", value: lines, rows: 8, hint: "Beispiel: Theke besetzen | 0 | shift" })}</div>
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">${template ? "Speichern" : "Anlegen"}</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: template ? "Ablauf bearbeiten" : "Neuer Ablauf", body, size: "wide" });
}

export function openStartTemplate(templateId, eventId = "") {
  const person = user();
  const template = store.db.templates.find((entry) => entry.id === templateId);
  if (!template) return;
  const body = `<form data-form="template-start" data-template="${attr(template.id)}">
    <div class="notice info">${icon("repeat")}<div><strong>${esc(template.name)}</strong><br>${template.tasks.length} Aufgaben, ${template.tasks.filter((task) => task.kind === "shift").length} Einsätze.</div></div>
    <div class="form-grid" style="margin-top:12px">
      ${selectField({ label: "Termin", name: "eventId", value: eventId, options: eventOptions(eventId, { upcomingOnly: false, placeholder: "– ohne Termin –" }) })}
      ${field({ label: "Oder Datum", name: "date", type: "date", value: todayISO(), hint: "Nur nötig, wenn kein Termin gewählt ist." })}
    </div>
    <div class="form-actions"><button type="submit" class="btn btn-primary">Aufgaben anlegen</button><button type="button" class="btn" data-action="modal-close">Abbrechen</button></div>
  </form>`;
  showModal({ title: "Ablauf anwenden", subtitle: template.name, body });
}
