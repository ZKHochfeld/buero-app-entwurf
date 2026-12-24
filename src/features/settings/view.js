/* Einstellungen: Profil, Darstellung, Organisation, Bereiche, Rechte und Daten. */

import { icon } from "../../ui/icons.js";
import { esc, attr, downloadFile, fileSize } from "../../core/util.js";
import { store, user, setTheme, resetDemo } from "../../core/store.js";
import { can, isAdmin, ACCESS_LABELS, ROLE_LABELS, PERMISSION_MATRIX, areaRole } from "../../core/permissions.js";
import { exportData, storageInfo, parseImport, SCHEMA_VERSION } from "../../data/repository.js";
import { formatDate, formatEuro } from "../../core/format.js";
import {
  field, textareaField, selectField, checkboxField, emptyState, notice, tabs,
  areaChip, areaName, personName, avatar, roleBadge, sectionHead, statCard,
} from "../../ui/components.js";
import { forbiddenPage } from "../shared.js";
import { toast } from "../../core/toast.js";
import { showModal } from "../../core/modal.js";

function profileTab(person) {
  const areas = store.db.memberships
    .filter((membership) => membership.personId === person.id && membership.status === "active")
    .map((membership) => `${areaName(membership.areaId)} (${ROLE_LABELS[membership.role]})`);
  return `<div class="stack">
    <section class="card card-pad">
      <div class="card-head"><h2>Mein Profil</h2>${person.isAdmin ? `<span class="chip brand">Admin</span>` : `<span class="chip">${esc(ACCESS_LABELS[person.access])}</span>`}</div>
      <div class="row" style="gap:14px;margin-bottom:14px">${avatar(person, "avatar-lg")}<div><strong>${esc(person.name)}</strong><div class="small muted">${esc(person.role || "")}</div><div class="small muted">${areas.join(" · ") || "noch kein Bereich"}</div></div></div>
      <form data-form="profile-save">
        <div class="form-grid">
          ${field({ label: "Name", name: "name", value: person.name, required: true })}
          ${field({ label: "Rolle / Aufgabe", name: "role", value: person.role || "" })}
          ${field({ label: "E-Mail", name: "email", type: "email", value: person.email || "" })}
          ${field({ label: "Telefon", name: "phone", value: person.phone || "" })}
          <div class="span-2">${field({ label: "Fähigkeiten (mit Komma)", name: "skills", value: (person.skills || []).join(", "), placeholder: "Theke, Ton, Presse" })}</div>
          <div class="span-2">${textareaField({ label: "Kurze Notiz", name: "note", value: person.note || "", rows: 2 })}</div>
        </div>
        <div class="form-actions"><button type="submit" class="btn btn-primary">Speichern</button></div>
      </form>
    </section>
    <section class="card card-pad"><h2 style="margin-bottom:8px">Zugang</h2><p class="small muted">${person.access === "team" ? "Du siehst das Team und alle nicht-sensiblen Bereiche." : person.access === "shift" ? "Du siehst eigene Einsätze, Zeiten und Nachrichten." : "Du siehst eigene Projektaufgaben, Einkauf und Inventar."}</p><p class="small muted">Zugang und Rollen ändert Personal oder ein Admin.</p></section>
  </div>`;
}

function appearanceTab() {
  const theme = store.db.settings.theme || "system";
  return `<section class="card card-pad">
    <h2 style="margin-bottom:6px">Darstellung</h2>
    <p class="small muted">Die App folgt standardmäßig der Einstellung deines Geräts. Du kannst sie hier festlegen.</p>
    <div class="stack-sm" style="margin-top:14px">
      ${[["system", "Systemeinstellung", "Hell oder dunkel – wie dein Gerät."], ["light", "Hell", "Warme, helle Oberfläche."], ["dark", "Dunkel", "Ruhige, dunkle Oberfläche."]].map(([value, label, hint]) => `<label class="checkbox" style="align-items:flex-start"><input type="radio" name="theme" value="${value}" ${theme === value ? "checked" : ""} data-change="theme-change"><span><strong>${esc(label)}</strong><span class="hint" style="display:block">${esc(hint)}</span></span></label>`).join("")}
    </div>
  </section>`;
}

function organizationTab() {
  const settings = store.db.settings;
  return `<div class="stack">
    <section class="card card-pad"><h2 style="margin-bottom:12px">Verein und Haus</h2>
      <form data-form="settings-org">
        <div class="form-grid">
          ${field({ label: "Verein", name: "orgName", value: settings.orgName })}
          ${field({ label: "Haus / Ort", name: "venue", value: settings.venue })}
          ${field({ label: "Anschrift", name: "address", value: settings.address })}
          ${field({ label: "E-Mail", name: "email", value: settings.email })}
          ${field({ label: "Telefon", name: "phone", value: settings.phone })}
          ${field({ label: "Webseite", name: "website", value: settings.website })}
          <div class="span-2">${field({ label: "Räume (mit Komma)", name: "rooms", value: settings.rooms.join(", ") })}</div>
          <div class="span-2">${field({ label: "Kategorien für die Webseite (mit Komma)", name: "categories", value: settings.categories.join(", ") })}</div>
        </div>
        <div class="form-actions"><button type="submit" class="btn btn-primary">Speichern</button></div>
      </form>
    </section>
    <section class="card card-pad"><h2 style="margin-bottom:8px">Bereiche</h2><p class="small muted">Bereiche und Rollen werden im Bereich selbst gepflegt. Neue Bereiche legst du hier an.</p><div class="area-grid" style="margin-top:10px">${store.db.areas.filter((area) => !area.archived).map((area) => `<a class="area-card" href="#/areas/${attr(area.id)}?tab=settings" style="--area-color:${attr(area.color)};min-height:0"><div class="area-top"><span class="area-short">${esc(area.short)}</span><h3>${esc(area.name)}</h3></div><div class="area-stats"><span class="stat-mini">${store.db.memberships.filter((m) => m.areaId === area.id && m.status === "active").length} Personen</span></div></a>`).join("")}</div>
      <form data-form="area-create" style="margin-top:14px"><div class="inline-form"><label class="field grow"><span>Neuer Bereich</span><input name="name" required placeholder="z. B. Jugendbeirat"></label><label class="field"><span>Kürzel</span><input name="short" required maxlength="4" placeholder="JB"></label><button class="btn btn-primary" type="submit">Anlegen</button></div></form>
    </section>
  </div>`;
}

function permissionsTab() {
  return `<div class="stack">
    <section class="card card-pad">
      <h2 style="margin-bottom:6px">Wer darf was?</h2>
      <p class="small muted">Die Rechte ergeben sich aus Zugangsart, Bereichsrolle und Adminstatus. Die Oberfläche prüft dieselben Regeln wie die spätere Server-Schnittstelle.</p>
      <div class="table-wrap" style="margin-top:12px"><table class="perm-matrix"><thead><tr><th>Funktion</th><th>Team</th><th>Einsatz</th><th>Projekt</th><th>Bereichsleitung</th><th>Finanzen</th><th>Admin</th></tr></thead><tbody>
        ${PERMISSION_MATRIX.map((row) => `<tr><td>${esc(row.capability)}</td>${["team", "shift", "project", "lead", "finance", "admin"].map((key) => `<td>${row[key] ? `<span class="yes">✓</span>` : `<span class="no">–</span>`}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>
    </section>
    <section class="card card-pad"><h2 style="margin-bottom:8px">Was heißt das?</h2><dl class="glossary">
      <div class="glossary-item"><dt>Team</dt><dd>Sieht alle nicht-sensiblen Bereiche, Aufgaben, Termine und das Inventar.</dd></div>
      <div class="glossary-item"><dt>Einsatz</dt><dd>Sieht eigene Einsätze, eigene Zeiten, Nachrichten und – bei Thekenkräften – die Bar.</dd></div>
      <div class="glossary-item"><dt>Projekt</dt><dd>Sieht eigene Projektaufgaben, den eigenen Einkauf, Inventar und Nachrichten.</dd></div>
      <div class="glossary-item"><dt>Bereichsleitung</dt><dd>Zuständig oder Vertretung in einem Bereich. Darf dort Aufgaben und Rollen verwalten.</dd></div>
      <div class="glossary-item"><dt>Finanzen</dt><dd>Sieht Belege und Buchungen. Freigeben dürfen nur Zuständige und Vertretungen von Finanzen.</dd></div>
      <div class="glossary-item"><dt>Admin</dt><dd>Darf alles, auch sensible Bereiche, Personen und Datenexport.</dd></div>
    </dl></section>
  </div>`;
}

function dataTab() {
  const info = storageInfo();
  return `<div class="stack">
    <section class="card card-pad">
      <h2 style="margin-bottom:6px">Daten</h2>
      <p class="small muted">Diese Demo speichert alles lokal in deinem Browser. Nichts wird an einen Server geschickt. Für die echte App wird dieselbe Datenstruktur über Google Apps Script und Google Sheets angebunden.</p>
      <div class="stat-grid" style="margin-top:12px">${statCard("Speicher", fileSize(info.bytes), "localStorage", "")}${statCard("Personen", store.db.people.length, "angelegt", "")}${statCard("Aufgaben", store.db.tasks.length, "gespeichert", "")}${statCard("Termine", store.db.events.length, "gespeichert", "")}</div>
      <div class="row" style="margin-top:14px"><button type="button" class="btn btn-primary" data-action="data-export">${icon("download")}Daten exportieren</button><button type="button" class="btn" data-action="data-import">${icon("upload")}Daten importieren</button><button type="button" class="btn btn-danger" data-action="data-reset">${icon("refresh")}Demo zurücksetzen</button></div>
    </section>
    <section class="card card-pad"><h2 style="margin-bottom:8px">Für die echte App</h2><ul class="small" style="padding-left:1.2em"><li>Die Datenhaltung liegt in <code>src/data/repository.js</code> und kann gegen Google Sheets getauscht werden.</li><li>Die Rechteprüfung liegt in <code>src/core/permissions.js</code> und muss serverseitig wiederholt werden.</li><li>Der Export enthält alle Daten als JSON – gut für Sicherung und Umzug.</li></ul></section>
  </div>`;
}

function aboutTab() {
  return `<section class="card card-pad">
    <h2 style="margin-bottom:6px">Büro-App Kulturzentrum · V2</h2>
    <p class="small muted">Eigenständiger Neuaufbau des Klick-Entwurfs. Vanilla JavaScript mit ES-Modulen, kein Build, keine externen Bibliotheken. Schriften liegen lokal.</p>
    <dl class="meta-block" style="margin-top:12px">
      <div class="meta-row"><dt>Version</dt><dd>2.0 · Schema ${SCHEMA_VERSION}</dd></div>
      <div class="meta-row"><dt>Daten</dt><dd>Demo-Daten, lokal gespeichert</dd></div>
      <div class="meta-row"><dt>Grundlage</dt><dd>Analyse des Klick-Entwurfs (Stand 23.12.2026)</dd></div>
      <div class="meta-row"><dt>Ziel</dt><dd>Team entlasten, nichts vergessen, sensible Daten schützen</dd></div>
    </dl>
    <div class="notice info" style="margin-top:12px">${icon("info")}<div>Diese App ersetzt keine Buchhaltung, keine Rechtsberatung und keine Steuerberatung. Fachliche Hinweise sind Entwürfe.</div></div>
  </section>`;
}

export function renderSettings({ query = {} } = {}) {
  const person = user();
  if (!person) return forbiddenPage("Nicht angemeldet");
  const admin = isAdmin(person);
  const tabItems = [
    { id: "profile", label: "Profil", href: "#/settings?tab=profile" },
    { id: "appearance", label: "Darstellung", href: "#/settings?tab=appearance" },
    ...(admin ? [{ id: "organization", label: "Organisation", href: "#/settings?tab=organization" }] : []),
    { id: "permissions", label: "Rechte", href: "#/settings?tab=permissions" },
    ...(admin ? [{ id: "data", label: "Daten", href: "#/settings?tab=data" }] : []),
    { id: "about", label: "Über", href: "#/settings?tab=about" },
  ];
  const tab = tabItems.some((item) => item.id === query.tab) ? query.tab : "profile";
  const content = tab === "profile" ? profileTab(person)
    : tab === "appearance" ? appearanceTab()
      : tab === "organization" ? organizationTab()
        : tab === "permissions" ? permissionsTab()
          : tab === "data" ? dataTab()
            : aboutTab();
  return {
    html: `<div class="page"><header class="page-header"><div><div class="page-kicker">Einstellungen</div><h1>Deine App</h1><p>Profil, Darstellung, Organisation und Daten.</p></div></header>${tabs(tabItems, tab, "settings")}${content}</div>`,
    title: "Einstellungen",
    crumbs: [{ label: "Einstellungen" }],
  };
}
