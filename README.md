# Büro-App Kulturzentrum · V2

Eigenständiger Neuaufbau des Klick-Entwurfs aus `../buero-app-entwurf`.
Der alte Ordner wurde **nicht verändert**.

## Starten

Die App besteht aus ES-Modulen und braucht deshalb einen kleinen lokalen Server
(kein Build, keine Installation):

```bash
cd "App V2"
./start.sh          # oder: python3 -m http.server 8080
# danach im Browser: http://localhost:8080
```

Alternativ jeder andere statische Server (z. B. `npx serve`).
Ein Öffnen per Doppelklick (`file://`) funktioniert bei ES-Modulen nicht.

## Was die App ist

Büro- und Veranstaltungsorganisation für ein Kulturzentrum:

- **Start:** persönlicher Überblick, Heute, eigene Aufgaben, „Mitmachen“
- **Kalender:** Monat, Woche, Liste, Räume, Urlaub, Doppelbelegungen inkl. über Mitternacht
- **Veranstaltungen:** Planung mit Aufgaben, Einsätzen, Finanzen, Deal/Vertrag und Webseiten-Freigabe
- **Abläufe:** wiederverwendbare Aufgabenpakete für wiederkehrende Abende, mit Fristen relativ zum Termin
- **Aufgaben:** eigene Aufgaben, offene Aufgaben für alle, Anfragen, Checklisten, Kommentare, Verlauf
- **Bereiche:** Arbeitsgebiete mit Rollen (zuständig / Vertretung / Teil), Team und Beitritt
- **Finanzen:** Belege prüfen und freigeben, Buchungen, Kasse zählen, CSV-Export
- **Einkauf:** Liste, „Gekauft“ mit Beleg, Druckansicht
- **Inventar:** Bestand, Zustand, Reservierungen, Prüftermine, Schaden melden
- **Personen:** Verzeichnis, Profil, Zugänge, sensible Daten nur für Berechtigte
- **Mitglieder:** Vereins- und Fördermitglieder, Beiträge und Austritte (geschützter Bereich)
- **Nachrichten:** an alle, Bereiche oder Personen, mit Lesebestätigung
- **Zeiten:** Stundenzettel, Einreichen, Prüfen und Bestätigen
- **Förderprojekte / GEMA & KSK / Foodtruck:** Budget, Fristen, Musiknutzung, Speisekarte
- **Suchen:** globale Suche und Befehlspalette (`Strg`/`⌘` + `K`)

## Technik

- Vanilla JavaScript mit ES-Modulen, **kein Build**, keine externen Bibliotheken
- Lokale Speicherung im Browser (`localStorage`), Export/Import als JSON
- PWA-fähig (Manifest, Service Worker), Schriften lokal
- Eine zentrale Rechte-Engine, dieselben Regeln für Navigation und Aktionen
- Responsive: Seitenleiste am Desktop, feste Leiste am Handy

## Ordner

```
App V2/
├── index.html
├── manifest.json
├── sw.js
├── assets/               # Icons und lokale Schriften
├── src/
│   ├── main.js           # Einstieg
│   ├── app.js            # Routing und globale Ereignisse
│   ├── core/             # Zustand, Rechte, Format, Router, Modale, Aktionen
│   ├── data/             # Demo-Daten und Datenhaltung
│   ├── ui/               # Icons, Bausteine, Layout
│   ├── features/         # je Modul eine Ansicht
│   └── styles/           # Tokens, Basis, Layout, Komponenten, Ansichten, Druck
└── docs/                 # Analyse, Architektur, Rechte
```

Mehr dazu in [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md).

## Daten und Datenschutz

- Alle Personen, Termine und Beträge sind **erfunden**.
- Änderungen bleiben in diesem Browser. Nichts wird an einen Server geschickt.
- Unter **Einstellungen → Daten** gibt es Export, Import und Zurücksetzen.
- Für die echte App wird die Datenhaltung in `src/data/repository.js` gegen
  Google Apps Script / Google Sheets getauscht. Die Rechteprüfung muss dort
  zusätzlich serverseitig wiederholt werden.

## Dokumentation

- [`docs/ANALYSE.md`](docs/ANALYSE.md) – was die Vorlage leistet, für wen sie ist und was V2 anders macht
- [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md) – Aufbau, Datenmodell, Erweiterbarkeit
- [`docs/RECHTE.md`](docs/RECHTE.md) – Rollen, Fähigkeiten und Prüfregeln
