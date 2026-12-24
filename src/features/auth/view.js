/* Anmeldung: Demo-Auswahl einer Person. In der echten App übernimmt das Google-Konto. */

import { icon } from "../../ui/icons.js";
import { esc, attr } from "../../core/util.js";
import { store } from "../../core/store.js";
import { ACCESS_LABELS, isMember, areaRole, ROLE_LABELS, activeMembership } from "../../core/permissions.js";
import { avatar } from "../../ui/components.js";

function personAreas(person) {
  const areas = store.db.memberships
    .filter((membership) => membership.personId === person.id && membership.status === "active")
    .map((membership) => {
      const area = store.db.areas.find((entry) => entry.id === membership.areaId);
      return area ? `${area.name} (${ROLE_LABELS[membership.role] || membership.role})` : "";
    })
    .filter(Boolean);
  if (person.access === "shift") {
    return `Einsatzbereich: ${(person.skills || []).join(", ") || "noch offen"}`;
  }
  if (person.access === "project") {
    return `Projekt: ${(person.projects || []).join(", ") || "noch keins"}`;
  }
  return areas.slice(0, 3).join(" · ") || "noch kein Bereich";
}

export function renderLogin() {
  const team = store.db.people.filter((person) => person.active !== false && person.access === "team");
  const others = store.db.people.filter((person) => person.active !== false && person.access !== "team");
  const pick = (person) => `<button type="button" data-action="login" data-person="${attr(person.id)}">
    ${avatar(person)}
    <span class="pp-main"><strong>${esc(person.name)}</strong><small>${esc(person.role || "")} · ${esc(personAreas(person))}</small></span>
    <span class="chip ${person.access === "team" ? "" : person.access === "shift" ? "warn" : "violet"}">${esc(ACCESS_LABELS[person.access])}</span>
  </button>`;

  return `<div class="login-shell">
    <section class="login-visual" aria-label="Über die Büro-App">
      <div class="login-brand">
        <span class="brand-mark">ZK</span>
        <span class="brand-text"><strong>Büro-App</strong><small>Kulturzentrum</small></span>
      </div>
      <div class="login-copy">
        <h1>Alles für den Abend.<br>An einem Ort.</h1>
        <p>Veranstaltungen planen, Aufgaben verteilen, Belege prüfen und das Team im Blick behalten – ohne Zettelwirtschaft und ohne doppelte Listen.</p>
        <div class="login-points">
          <div class="login-point">${icon("calendar-check")}<span>Termine, Räume und Einsätze in einem Kalender.</span></div>
          <div class="login-point">${icon("users")}<span>Alle sehen, was zu tun ist. Niemand muss fragen.</span></div>
          <div class="login-point">${icon("shield")}<span>Finanzen, Personal und Mitglieder bleiben geschützt.</span></div>
        </div>
      </div>
      <div class="login-foot">Demo-Version · alle Personen und Zahlen sind erfunden · Daten bleiben in diesem Browser</div>
    </section>
    <section class="login-side">
      <div class="login-card">
        <div class="row-between" style="margin-bottom:18px">
          <span class="chip brand">${icon("sparkles")}V2 · neu aufgebaut</span>
          <button type="button" class="icon-btn" data-action="cycle-theme" aria-label="Darstellung wechseln">${icon("sun")}</button>
        </div>
        <h2>Wer bist du?</h2>
        <p>Wähle eine Beispielperson. In der echten App meldest du dich mit dem Google-Konto des Vereins an.</p>
        <div class="person-pick">
          ${team.map(pick).join("")}
          ${others.map(pick).join("")}
        </div>
        <div class="login-demo-note">
          <strong>Hinweis:</strong> Diese App ist ein eigenständiger Neuaufbau. Es werden keine echten Daten gesendet, keine Mails verschickt und keine Termine in Google eingetragen. Änderungen werden nur lokal in deinem Browser gespeichert.
        </div>
        <p class="tiny muted" style="margin-top:14px">Tipp: Mit <kbd>Strg</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> öffnest du später die Befehlspalette.</p>
      </div>
    </section>
  </div>`;
}
