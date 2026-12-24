/* Globale Suche als eigene Seite. */

import { icon } from "../../ui/icons.js";
import { esc, attr, highlight } from "../../core/util.js";
import { store, user } from "../../core/store.js";
import { searchAll } from "../../core/search.js";
import { emptyState } from "../../ui/components.js";

export function renderSearch({ query = {} } = {}) {
  const person = user();
  const q = String(query.q ?? store.ui.filters.search?.q ?? "");
  const result = searchAll(q, person);
  return {
    html: `<div class="page">
      <header class="page-header"><div><div class="page-kicker">Suche</div><h1>Etwas finden</h1><p>Durchsucht Aufgaben, Termine, Personen, Inventar, Belege und Nachrichten – nur was du sehen darfst.</p></div></header>
      <label class="field" style="max-width:620px"><span>Suchbegriff</span><input type="search" value="${attr(q)}" data-input="search-query" data-focus-key="search-query" placeholder="z. B. Kiezabend, Beamer, Mira" autocomplete="off"></label>
      <div style="margin-top:22px">
        ${q.trim().length < 2 ? `<div class="empty"><span class="empty-icon">${icon("search")}</span><strong>Mindestens zwei Buchstaben</strong><p>Tippe einen Begriff ein. Die Suche läuft sofort.</p></div>` : result.count ? `<p class="muted small">${result.count} Treffer</p>${result.groups.map((group) => `<section class="card card-pad" style="margin-top:12px"><div class="card-head"><h2>${esc(group.label)}</h2><span class="chip">${group.items.length}</span></div><div class="stack-sm">${group.items.map((item) => `<a class="list-item clickable" href="#${attr(item.href)}" style="text-decoration:none;color:inherit;padding:9px 8px;border-radius:8px"><span class="chip outline">${icon(item.icon)}</span><div class="main"><div class="title">${highlight(item.title, q)}</div><div class="sub">${highlight(item.sub, q)}</div></div><span class="muted">›</span></a>`).join("")}</div></section>`).join("")}` : emptyState("search", "Keine Treffer", `Für „${q}“ wurde nichts gefunden. Versuche einen anderen Begriff.`)}
      </div>
    </div>`,
    title: "Suche",
    crumbs: [{ label: "Suche" }],
  };
}
