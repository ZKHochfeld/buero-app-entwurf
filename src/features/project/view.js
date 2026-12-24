/* Mein Projekt: eigener Arbeitsbereich für Honorarkräfte. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { can } from "../../core/permissions.js";
import { todayISO, monthKey, formatDuration, formatDate, formatEuro } from "../../core/format.js";
import {
  taskRow, statCard, emptyState, notice, progressBar, areaName, personName,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";

function isOpen(task) {
  return task.status === "open" || task.status === "doing";
}

export function renderProject() {
  const person = user();
  if (!person || (person.access !== "project" && !person.isAdmin)) return forbiddenPage("Kein Projektzugang");
  const projects = store.db.funding.filter((project) => (person.projects || []).includes(project.name));
  const myTasks = store.db.tasks.filter((task) => task.assigneeId === person.id);
  const open = myTasks.filter(isOpen);
  const hours = store.db.timeEntries.filter((entry) => entry.personId === person.id && entry.date.startsWith(monthKey(todayISO()))).reduce((sum, entry) => {
    const start = Number(entry.start.slice(0, 2)) * 60 + Number(entry.start.slice(3));
    const end = Number(entry.end.slice(0, 2)) * 60 + Number(entry.end.slice(3));
    return sum + Math.max(0, end - start - (entry.breakMinutes || 0));
  }, 0);

  const projectCards = projects.map((project) => `<section class="card card-pad" style="margin-top:12px">
    <div class="card-head"><div><h2>${esc(project.name)}</h2><div class="small muted">${esc(project.funder || "")}${project.program ? ` · ${esc(project.program)}` : ""}</div></div>${project.deadline ? `<span class="chip">Frist ${esc(formatDate(project.deadline))}</span>` : ""}</div>
    <div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${statCard("Budget", formatEuro(project.budget), "für das Projekt", "")}${statCard("Verausgabt", formatEuro(project.spent), "geprüfte Belege", "")}${statCard("Rest", formatEuro(Number(project.budget) - Number(project.spent)), "verfügbar", Number(project.budget) - Number(project.spent) < 0 ? "crit" : "ok")}</div>
    ${progressBar(project.spent, project.budget, project.spent > project.budget ? "crit" : "ok")}
    <p class="small muted" style="margin-top:8px">${esc(project.notes || "")}</p>
  </section>`).join("");

  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Mein Projekt</div><h1>${esc(person.name)}</h1><p>${projects.length ? esc(projects.map((project) => project.name).join(", ")) : "Noch kein Projekt zugeordnet"} · selbstständig, im eigenen Tempo.</p></div><div class="page-actions"><button type="button" class="btn btn-primary" data-action="quick-add" data-type="task" data-area="fm">${icon("plus")}Aufgabe</button></div></header>
      <div class="stat-grid">${statCard("Meine offenen Aufgaben", open.length, "in deinem Projekt", open.some((task) => task.dueDate && task.dueDate < todayISO()) ? "crit" : "")}${statCard("Im Monat", formatDuration(hours), "erfasste Zeit", "")}${statCard("Projekt", projects.length, "laufend", "")}</div>
      ${projectCards}
      <section class="card card-pad" style="margin-top:16px"><div class="card-head"><h2>Meine Aufgaben</h2><span class="chip">${open.length}</span></div>${open.length ? open.map((task) => taskRow(task, { actions: `<button type="button" class="btn btn-sm btn-primary" data-action="complete-task" data-id="${attr(task.id)}">Erledigt</button>` })).join("") : emptyState("check-circle", "Nichts offen", "Du kannst selbst Aufgaben anlegen.")}</section>
      <section class="card card-pad" style="margin-top:16px"><h2 style="margin-bottom:8px">Gut zu wissen</h2><p class="small muted">Du arbeitest selbstständig. Das Team teilt dir keine Aufgaben zu und gibt dir keine Arbeitszeiten vor. Deine Rechnungen gehen an Finanzen. Wenn du etwas vom Team brauchst, sprich die Ansprechperson an.</p><div class="row" style="margin-top:10px"><a class="btn btn-sm" href="#/shopping">Einkauf</a><a class="btn btn-sm" href="#/inventory">Inventar</a><a class="btn btn-sm" href="#/time">Zeiten</a></div></section>
    </div>`,
    title: "Mein Projekt",
    crumbs: [{ label: "Mein Projekt" }],
  };
}
