/* Gemeinsame Seitenzustände. */

import { icon } from "../ui/icons.js";
import { esc } from "../core/util.js";

export function forbiddenPage(title = "Kein Zugriff", text = "Diese Seite gehört zu einem geschützten Bereich. Wenn du glaubst, dass das ein Fehler ist, frag die zuständige Person.") {
  return {
    html: `<div class="page"><div class="forbidden">
      <span class="empty-icon">${icon("lock")}</span>
      <h1>${esc(title)}</h1>
      <p>${esc(text)}</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/dashboard">Zur Startseite</a><a class="btn" href="#/help">Hilfe</a></div>
    </div></div>`,
    title,
    crumbs: [{ label: title }],
  };
}

export function notFoundPage(what = "Seite") {
  return {
    html: `<div class="page"><div class="forbidden">
      <span class="empty-icon">${icon("search")}</span>
      <h1>Nicht gefunden</h1>
      <p>Die ${esc(what)} gibt es nicht mehr oder sie wurde gelöscht.</p>
      <div class="row" style="justify-content:center"><a class="btn btn-primary" href="#/dashboard">Zur Startseite</a></div>
    </div></div>`,
    title: "Nicht gefunden",
    crumbs: [{ label: "Nicht gefunden" }],
  };
}
