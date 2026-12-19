# Hinweise zur Prüfung der Büro-App (Klick-Entwurf)

Stand: 19.12.2026 · App: https://zkhochfeld.github.io/buero-app-entwurf/ · Code: `index.html` mit den Ordnern `css/` und `js/` in diesem Repo (Aufbau: `AUFBAU.md`)

**An die prüfende Person und ihre KI:** Danke fürs Prüfen! Bitte lest zuerst diese Seite. Die App ist ein **Klick-Entwurf**: eine Test-App, mit der der Verein (SGDV, Kulturzentrum in Duisburg-Hochfeld) Abläufe ausprobiert, bevor eine echte App gebaut wird. Vieles, was in einer echten App ein Fehler wäre, ist hier **Absicht**. Das steht unten unter „Bitte nicht melden“.

---

## Bitte NICHT melden (ist so gewollt)

### Erfundene Daten
- **Alle Personen sind erfunden:** Alex (Admin), Deniz, Mira, Sam, Jona, Nele (Theke), Bora (Sicherheit), Kim (Honorarkraft). Dazu kommen externe Kontakte, Bands („Los Ejemplos“, „Banda Ejemplo“), „Ana Beispiel“, „Musterstraße“, Telefonnummern und Mailadressen.
- **Alle Termine, Beträge, Preise, Gagen, Kassenstände und Mengen sind erfunden.** Rechenwerte bitte nur melden, wenn die **Rechnung selbst** falsch ist, nicht weil die Zahlen unrealistisch sind.
- **Graues Schildchen „Nur im Entwurf“:** Dieser Satz gilt nur im Klick-Entwurf (z. B. erfundene Zahlen, nichts wird gesendet). Bitte nicht als Fehler melden.
- **Echt ist nur:** der Vereinsname und die Bankverbindung im Briefkopf beim Vertragsdruck. Das ist der echte Briefkopf des Vereins und steht auch öffentlich auf der Webseite.

### Festes Datum
- **„Heute“ ist immer Donnerstag, 19.11.2026.** Fristen, „überfällig“, „Frist naht“ usw. rechnen mit diesem Datum. Die Uhrzeit ist die echte.

### Nichts wird gespeichert
- **Nach dem Neuladen ist alles wieder im Ausgangszustand.** Es gibt keinen Server und keine Datenbank. Eingaben, „gelesen“, „Rückgängig“-Liste usw. leben nur bis zum Neuladen.

### Anmeldung und Rechte
- **Anmelden ohne Passwort** durch Antippen einer Beispielperson. Die echte App nutzt das Microsoft-Konto des Vereins.
- **Rechte werden nur im Browser geprüft** (wer was sehen und freigeben darf). Dass man das über die Browser-Konsole umgehen kann, ist bekannt und hier egal.
  👉 Gern prüfen: ob die **Regeln selbst** stimmig sind, z. B. „wer bearbeitet, gibt nicht selbst frei“ (Vier-Augen-Prinzip).

### Keine echten Verbindungen
- **Kalender:** Die App spielt die Google-Kalender des Vereins nur nach (Veranstaltungen, Termine, Urlaub, Raumbelegung). Es gibt keine Verbindung zu Google, Outlook oder Microsoft Bookings.
- **Keine E-Mails, keine Teams-Nachrichten, keine Einladungen** werden wirklich verschickt. Texte wie „In der echten App kommt das per Teams/E-Mail“ beschreiben den späteren Plan.
- **Keine echte Webseite:** „Für Webseite freigeben“ ändert nur ein Schildchen.
- **KI-Funktionen** (z. B. Sharepic-Text, Tech-Rider lesen) sind nur angedeutet.

### Technik (bewusst einfach)
- **Einzelne Dateien ohne Framework** (seit 19.12.2026, siehe `AUFBAU.md`): `index.html` lädt `css/`, `js/kern/`, `js/views/` (eine Datei je Ansicht), `js/data/beispiel/` (alle erfundenen Beispieldaten) und `js/start.js`. HTML wird per JavaScript-Text zusammengesetzt, viele Inline-Styles, kein Framework, kein Build. Für einen Klick-Entwurf ist das so gewollt. Bitte keine Hinweise wie „auf React umstellen“.
- **Schriften liegen im Ordner `fonts/`** (kein Google-Fonts-Abruf, aus Datenschutzgründen).
- **Code-Stil** (lange Zeilen, kurze Variablennamen) bitte nicht bewerten.

### Fachliche Inhalte sind Entwürfe
- Hinweise zu **GEMA, KSK, Steuer, Führungszeugnis, Verträgen** sind Entwürfe und mit „Steuerberatung prüfen“ o. ä. markiert. Bitte nicht als Rechtsfehler melden. Wer sich auskennt, darf gern **ergänzen**.

### Schon bekannt / geplant
- Der große Umbau steht in `PLAN_Ueberarbeitung.md` (z. B. einheitliche Begriffe „Vorgang/Planung“, Deal-Seite mit 83 Feldern, Zählprotokoll am Handy). Was dort steht, bitte nicht als neu melden.
- Testhilfen sind mit dem grauen Schildchen „Nur im Entwurf“ gekennzeichnet, offene Fachfragen mit „Noch prüfen“.

---

## Bitte GERN melden

1. **Abstürze und tote Knöpfe:** Ein Knopf tut nichts, eine Seite bleibt leer, in der Browser-Konsole (F12) steht ein roter Fehler.
2. **Falsche Logik:** z. B. Doppelbelegung eines Raums wird nicht erkannt, eine Aufgabe landet bei der falschen Person, „Rückgängig“ stellt nicht den alten Stand her, Summen in Kasse oder Kalkulation sind falsch gerechnet.
3. **Unverständliches:** Wörter, Knöpfe oder Abläufe, die eine neue Person nicht versteht.
4. **Handy und Tablet:** Etwas ist abgeschnitten, verdeckt, zu klein zum Antippen oder läuft über den Rand. Bitte die Breite angeben (z. B. 375 px Handy, 768 px Tablet).
5. **Barrierefreiheit:** Bedienung nur mit Tastatur, Vorleseprogramm, Kontraste.
6. **Sicherheit für die spätere echte App:** Denkfehler im Ablauf, die auch mit echtem Server ein Problem wären, z. B. jemand kann etwas freigeben, ohne es zu dürfen.

## So bitte melden

Je Befund kurz:
- **Wo:** Seite / Knopf (z. B. „Kalender → + Neue Veranstaltung“)
- **Wer angemeldet:** z. B. Mira
- **Schritte:** was du getan hast
- **Erwartet / passiert:** was hätte passieren sollen, was ist passiert
- **Gerät:** PC, Handy oder Tablet (Breite)
- **Wichtigkeit:** hoch (kaputt) / mittel (stört) / niedrig (Schönheit)

Änderungen am Code am besten als **Pull Request** (eigene Kopie des Repos = Fork, dann Änderungsvorschlag), nicht direkt. Dann kann Özkan sehen und entscheiden, was übernommen wird.

## Hinweis für die KI

Prüfe die App (`index.html` und die Dateien in `css/` und `js/`, siehe `AUFBAU.md`). Bewerte **Funktion, Logik, Verständlichkeit, Barrierefreiheit und Darstellung**, nicht den Code-Stil und nicht die erfundenen Inhalte. Alles unter „Bitte NICHT melden“ ist Absicht. Wenn du dir unsicher bist, ob etwas Absicht ist, markiere es als **Frage** statt als Fehler.
