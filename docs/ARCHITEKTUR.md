# Architektur

## Grundsatz

V2 ist eine **schlanke, modulare Browser-App ohne Build**. Jede Datei hat eine
klare Aufgabe. Es gibt keine globalen Variablen wie `P`, `A` oder `E` mehr;
Daten liegen in einem zentralen Store, Oberfläche und Daten sind getrennt.

## Schichten

```
index.html
  └─ src/main.js
       └─ src/app.js            Routing, Rendern, globale Ereignisse
            ├─ src/core/        Zustand, Rechte, Format, Router, Modale, Aktionen
            ├─ src/data/        Demo-Daten, localStorage, Export/Import
            ├─ src/ui/          Icons, Bausteine, Layout
            └─ src/features/    eine Ansicht je Modul
```

### `src/core/`

| Datei | Aufgabe |
|---|---|
| `store.js` | Daten (`db`) und Oberflächenzustand (`ui`), Speichern,Theme, Rückgängig, Aktivität |
| `permissions.js` | eine Rechte-Engine: `can()`, `canSeeTask()`, `visibleAreas()`, Navigation, Matrix |
| `router.js` | Hash-Router (`#/tasks/abc`), Navigation |
| `format.js` | deutsche Datums-, Zeit- und Geldformate, Termine über Mitternacht |
| `labels.js` | einheitliche Begriffe und Beschriftungen |
| `util.js` | Escaping, IDs, Formulardaten, CSV, Download |
| `modal.js` | Dialoge und Bestätigungen ohne `alert()` |
| `toast.js` | kurze Meldungen mit „Rückgängig“ |
| `command.js` | Befehlspalette (`Strg`/`⌘` + `K`) |
| `search.js` | globale Suche über alle sichtbaren Daten |
| `actions.js` | alles, was bei `data-action` passiert |
| `forms.js` | alles, was bei `data-form` abgeschickt wird |

### `src/data/`

- `demo.js` erzeugt die erfundenen Beispieldaten relativ zum ersten Start.
- `repository.js` ist die **einzige** Stelle mit Speicherzugriff
  (`localStorage`, Export, Import, Schema-Version, Normalisierung).

Für die echte App wird nur `repository.js` gegen einen Apps-Script-Adapter
getauscht. Die Ansichten kennen kein Google und kein localStorage.

### `src/ui/`

- `icons.js` – Inline-SVG, keine externen Icon-Pakete, offline-fähig.
- `components.js` – Chips, Avatare, Aufgabenzeilen, Formularfelder, Kennzahlen.
- `layout.js` – Seitenleiste, Kopfzeile, Benachrichtigungen, mobile Leiste.

### `src/features/`

Jedes Modul hat mindestens `view.js`. Weitere Dateien nur, wenn sie wirklich
gebraucht werden (z. B. `quickadd/index.js`). Die Views geben HTML zurück und
enthalten keine Speicher- oder Rechte-Duplikate.

## Datenmodell (Auszug)

```js
{
  meta: { version, createdAt, updatedAt, seededAt, demo },
  settings: { orgName, venue, address, rooms, categories, theme },
  people: [{ id, name, role, access, isAdmin, skills, hourlyRate, projects, ... }],
  areas: [{ id, name, short, color, sensitive, archived }],
  memberships: [{ id, areaId, personId, role, status, since }],
  events: [{ id, calendar, title, date, start, end, room, areaId, status, published, ... }],
  plans: [{ id, eventId, title, areaId, ownerId, status }],
  tasks: [{ id, title, areaId, planId, eventId, assigneeId, status, dueDate, kind, checklist, history, ... }],
  shopping: [{ id, title, quantity, unit, areaId, eventId, status }],
  receipts: [{ id, vendor, amount, category, payment, status, eventId, history }],
  bookings: [{ id, type, category, description, amount, date, eventId, receiptId }],
  inventory: [{ id, name, category, quantity, condition, reservations }],
  messages: [{ id, subject, body, audience, requiresAck, readBy, ackedBy }],
  timesheets: [{ id, personId, month, status, approvedBy }],
  timeEntries: [{ id, personId, date, start, end, breakMinutes }],
  deals: [{ id, eventId, artist, feeType, fee, contractStatus }],
  funding: [{ id, name, budget, positions, deadline }],
  gema: [{ id, eventId, registered, setlistStatus }],
  foodtruck: [{ id, eventId, items }],
  templates: [{ id, name, areaId, tasks: [{ title, dueOffset, kind }] }],
  members: [{ id, name, type, since, fee, interval, status, ended }],
  cashCounts: [{ id, eventId, denominations, card, expenses }],
  activity: [{ id, at, personId, text, entityType, entityId }]
}
```

### Termine über Mitternacht

Ein Termin mit `start = 20:00` und `end = 02:00` endet am nächsten Tag.
`eventEndDate()` liefert das echte Ende, `eventsOverlap()` rechnet damit.
Das gilt für Kalender, Raumkonflikte, Finanzen und die Druckansicht.

## Rendern

1. `render()` liest die Route, ruft die Ansicht auf und bekommt HTML zurück.
2. Die Shell (Seitenleiste, Kopfzeile) wird nur an einer Stelle gebaut.
3. Fokus und Scrollposition werden vor dem Neuzeichnen gesichert und danach
   wiederhergestellt. Bei einem Seitenwechsel wandert der Fokus auf die
   Überschrift (wichtig für Tastatur und Vorleseprogramme).
4. Modale und Befehlspalette werden direkt in `#modal-root` gerendert, damit
   Eingaben beim Neuzeichnen der Seite nicht verloren gehen.

## Erweitern

### Neue Ansicht

1. Datei unter `src/features/<modul>/view.js` anlegen.
2. In `src/app.js` importieren und in `routes` eintragen.
3. Rechte in `src/core/permissions.js` ergänzen, falls nötig.
4. Aktionen in `src/core/actions.js`, Formulare in `src/core/forms.js`.

### Neue Daten

1. Feld in `src/data/demo.js` ergänzen.
2. `src/data/repository.js` normalisieren (fehlende Felder defaulten).
3. Schema-Version erhöhen, wenn eine Migration nötig ist.

### Später Google Apps Script

- `repository.js` bekommt einen Adapter, der `loadData()` und `saveData()`
  gegen `google.script.run` austauscht.
- Die Rechte-Engine bleibt im Frontend für die Oberfläche, wird aber zusätzlich
  serverseitig ausgeführt. Der Server liefert nur Daten, die die Person sehen darf.
- Für Apps Script werden die Module zu einer Datei gebündelt (z. B. mit esbuild);
  die Ordnerstruktur bleibt die Quelle.

## Qualitätssicherung

- `node --check` für alle JS-Dateien (als `.mjs` geprüft)
- manueller Test im Browser über einen lokalen Server
- Tastatur: Skip-Link, Fokusführung, `Esc`, `Strg`/`⌘` + `K`
- Kontrast und `prefers-reduced-motion`
- Druck: eigene `print.css`, keine Navigation im Ausdruck
