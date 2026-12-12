// Büro-App – Server-Teil (Google Apps Script)
// Liefert die Seite aus und ist die einzige Stelle, die Tabelle und Kalender liest und schreibt.
// Die Web-App läuft als Vereinskonto (USER_DEPLOYING), Zugriff nur für Konten der Vereins-Domain.

/** Nur dieses Konto darf die Einrichtung auslösen. */
var VERWALTER = 'google-admin@sgdv.org';

/** Die Kalender der App: Schlüssel (für die App) → Name bei Google. Thekenschichten erzeugt die App selbst. */
var KALENDER = [
  { key: 'va', name: 'Veranstaltungen', farbe: CalendarApp.Color.RED },
  { key: 'te', name: 'Allgemein', farbe: CalendarApp.Color.BLUE },
  { key: 'ur', name: 'SGDV Urlaub', farbe: CalendarApp.Color.GREEN },
  { key: 'rb', name: 'Raumbelegung', farbe: CalendarApp.Color.ORANGE }
];

/** Seite ausliefern. Mit ?einrichten=1 legt der Verwalter einmalig Kalender, Inventar-Tabelle und Foto-Ordner an. */
function doGet(e) {
  if (e && e.parameter && e.parameter.einrichten === '1') {
    return einrichtenSeite_();
  }
  // Die Oberfläche ist der Klick-Entwurf (src/index.html). Ohne Vorlagen-Auswertung ausliefern.
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Büro-App')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Wer ist angemeldet? Bereiche und Rechte kommen später aus dem Blatt „Personen“. */
function ich() {
  return { email: Session.getActiveUser().getEmail() };
}

/**
 * Legt die Kalender an, falls es sie im Verwalter-Konto noch nicht gibt, und merkt sich ihre IDs.
 * Kann gefahrlos mehrmals laufen: Vorhandene Kalender werden nur gefunden, nicht doppelt angelegt.
 */
function kalenderEinrichten() {
  var props = PropertiesService.getScriptProperties();
  return KALENDER.map(function (k) {
    var gemerkt = props.getProperty('KAL_' + k.key);
    var kal = gemerkt ? CalendarApp.getCalendarById(gemerkt) : null;
    var neu = false;
    if (!kal) {
      var gefunden = CalendarApp.getOwnedCalendarsByName(k.name);
      kal = gefunden.length ? gefunden[0] : null;
    }
    if (!kal) {
      kal = CalendarApp.createCalendar(k.name, { timeZone: 'Europe/Berlin', color: k.farbe });
      neu = true;
    }
    props.setProperty('KAL_' + k.key, kal.getId());
    return { name: k.name, neu: neu };
  });
}

/** Ergebnisseite der Einrichtung. Andere Konten sehen nur einen Hinweis. */
function einrichtenSeite_() {
  var wer = Session.getActiveUser().getEmail();
  var text;
  if (wer !== VERWALTER) {
    text = '<p>Die Einrichtung darf nur das Verwalter-Konto ausführen.</p>';
  } else {
    // Inventar (11.12.2026): Tabelle „Büro-App Inventar“ und Foto-Ordner kommen dazu, siehe Inventar.gs
    var zeilen = kalenderEinrichten().concat(inventarEinrichten()).map(function (r) {
      return '<li>' + r.name + ': ' + (r.neu ? 'neu angelegt' : 'war schon da') + '</li>';
    });
    text = '<p>Kalender, Inventar-Tabelle und Foto-Ordner sind eingerichtet:</p><ul>' + zeilen.join('') + '</ul>';
  }
  return HtmlService.createHtmlOutput(
    '<div style="font:16px/1.5 system-ui,sans-serif;padding:24px"><h1 style="font-size:22px">Büro-App: Einrichtung</h1>' + text + '</div>'
  ).setTitle('Büro-App: Einrichtung');
}
