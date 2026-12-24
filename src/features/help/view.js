/* Hilfe: Einstieg, Abläufe, Rollen, Glossar und Tastatur. */

import { icon } from "../../ui/icons.js";
import { esc } from "../../core/util.js";
import { user } from "../../core/store.js";
import { ACCESS_LABELS } from "../../core/permissions.js";
import { emptyState } from "../../ui/components.js";

export function renderHelp() {
  const person = user();
  const role = person?.access || "team";
  return `<div class="page">
    <header class="page-header"><div><div class="page-kicker">So geht’s</div><h1>Hilfe und Einstieg</h1><p>Die wichtigsten Wege in fünf Minuten. Du kannst nichts kaputt machen – fast alles lässt sich rückgängig machen.</p></div></header>
    <div class="help-grid">
      <section class="card card-pad help-card">
        <h3>${icon("sparkles")}Neu hier? So fängst du an</h3>
        <ol>
          <li>Unter <strong>Aufgaben</strong> steht, was bei dir liegt. Mit <strong>„Ich mach das“</strong> nimmst du dir etwas aus „Mitmachen“.</li>
          <li>Unter <strong>Kalender</strong> siehst du Termine, Räume und Urlaub. Ein Klick öffnet den Termin.</li>
          <li>Unter <strong>Bereiche</strong> findest du dein Arbeitsgebiet. Dort siehst du alle Aufgaben, das Team und deine Rolle.</li>
          <li>Fertig? <strong>Erledigt</strong> drücken. Vertippt? In der Meldung steht <strong>Rückgängig</strong>.</li>
          <li>Fragen? An jeder Aufgabe gibt es <strong>Kommentare</strong>. Hilfe bekommst du außerdem über die Nachrichten.</li>
        </ol>
      </section>
      <section class="card card-pad help-card">
        <h3>${icon("check-circle")}Eine Veranstaltung von Anfang bis Ende</h3>
        <ol>
          <li><strong>Termin anlegen</strong> im Kalender: öffentlich oder privat, mit Raum und Zeit.</li>
          <li>Die App prüft den Raum und zeigt Doppelbelegungen – auch über Mitternacht.</li>
          <li>Im Termin <strong>Aufgaben</strong> anlegen oder aus einem Ablauf übernehmen. Aufgaben ohne Person stehen bei allen unter „Mitmachen“.</li>
          <li><strong>Einsätze</strong> planen. Niemand wird ohne Zusage fest eingeplant.</li>
          <li>Am Abend: <strong>Abendzettel</strong> drucken, Kasse zählen, Belege einreichen.</li>
          <li>Danach: <strong>Kasse abrechnen</strong>, Belege prüfen, Nachbericht schreiben.</li>
        </ol>
      </section>
      <section class="card card-pad help-card">
        <h3>${icon("cart")}Einkauf und Belege</h3>
        <ul>
          <li>Artikel auf die <strong>Einkaufsliste</strong> setzen. Die Liste lässt sich drucken.</li>
          <li>Gekauft? <strong>Gekauft</strong> drücken, Betrag und Bezahlung eintragen. Der Beleg geht an Finanzen.</li>
          <li>Mit eigenem Geld bezahlt? <strong>Auslage</strong> wählen – du bekommst das Geld zurück.</li>
          <li>Finanzen prüft den Beleg und gibt ihn frei. Erst dann zählt er in der Übersicht.</li>
        </ul>
      </section>
      <section class="card card-pad help-card">
        <h3>${icon("users")}Rollen und Rechte</h3>
        <ul>
          <li><strong>Zuständig</strong> trägt die Verantwortung für einen Bereich.</li>
          <li><strong>Vertretung</strong> springt ein, wenn die zuständige Person nicht da ist.</li>
          <li><strong>Teil</strong> macht mit und sieht alles, ohne Verantwortung.</li>
          <li>Finanzen, Personal und Mitglieder sind <strong>sensibel</strong>: Nur Mitglieder und Admins sehen die Daten.</li>
          <li>Deine eigene Rolle darfst du selbst ändern. Die letzte zuständige Person bleibt geschützt.</li>
        </ul>
      </section>
      <section class="card card-pad help-card">
        <h3>${icon("search")}Schnell finden</h3>
        <p>Mit <kbd>Strg</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> öffnest du die Befehlspalette. Dort findest du Seiten, Aufgaben, Termine, Personen und Inventar – und kannst direkt neue Dinge anlegen.</p>
        <p>Mit <kbd>/</kbd> öffnest du die Suche, wenn du nicht gerade in einem Feld schreibst.</p>
      </section>
      <section class="card card-pad help-card">
        <h3>${icon("shield")}Was die App nicht macht</h3>
        <ul>
          <li>Sie verschickt keine E-Mails und keine Teams-Nachrichten.</li>
          <li>Sie trägt nichts in Google Kalender oder auf die Webseite ein (in dieser Demo).</li>
          <li>Sie ersetzt keine Buchhaltung, keine Rechts- und keine Steuerberatung.</li>
          <li>Sie trifft keine Entscheidungen. Menschen entscheiden, prüfen und unterschreiben.</li>
        </ul>
      </section>
    </div>
    <section class="card card-pad" style="margin-top:16px">
      <h2 style="margin-bottom:8px">Wörter kurz erklärt</h2>
      <dl class="glossary">
        <div class="glossary-item"><dt>Baustein</dt><dd>Ein Stück Arbeit, das immer gleich ist: Aufgaben, Packliste und Tipps.</dd></div>
        <div class="glossary-item"><dt>Ablauf / Paket</dt><dd>Eine fertige Auswahl von Bausteinen für eine Art von Veranstaltung.</dd></div>
        <div class="glossary-item"><dt>Planung</dt><dd>Alles, was zu einem Termin zu tun ist – auf einer Seite.</dd></div>
        <div class="glossary-item"><dt>Aufgabe</dt><dd>Eine Sache, die eine Person übernimmt.</dd></div>
        <div class="glossary-item"><dt>Vorlage</dt><dd>Ein Text, den die App mit Daten füllt – zum Beispiel ein Vertrag.</dd></div>
        <div class="glossary-item"><dt>Einsatz</dt><dd>Arbeit zu einer festen Zeit am Veranstaltungstag, zum Beispiel Theke oder Einlass.</dd></div>
        <div class="glossary-item"><dt>Wiedervorlage</dt><dd>Ein Merkzettel an einer Aufgabe, keine neue Aufgabe.</dd></div>
      </dl>
    </section>
    <section class="card card-pad" style="margin-top:16px">
      <h2 style="margin-bottom:8px">Dein Zugang: ${esc(ACCESS_LABELS[role] || role)}</h2>
      <p class="small muted">${role === "team" ? "Du siehst alle nicht-sensiblen Bereiche und kannst Aufgaben übernehmen." : role === "shift" ? "Du siehst deine Einsätze, deine Zeiten und Nachrichten. Offene Schichten in deinem Bereich kannst du übernehmen." : "Du siehst deine Projektaufgaben, Einkauf und Inventar. Das Team teilt dir keine Aufgaben zu."}</p>
      <div class="row" style="margin-top:10px"><a class="btn btn-sm" href="#/settings?tab=permissions">Rechte-Matrix ansehen</a><a class="btn btn-sm" href="#/dashboard">Zur Startseite</a></div>
    </section>
  </div>`;
}
