# Rechte und Rollen

## Grundsatz

Rechte werden **nicht** an Knöpfen versteckt, sondern an einer Stelle geprüft:
`src/core/permissions.js`. Jede Ansicht und jede Aktion fragt dieselbe Funktion.
Für die echte App gilt: Dieselben Regeln müssen zusätzlich **serverseitig**
laufen, weil Browser-Prüfungen umgehbar sind.

## Drei Zugangsarten

| Zugang | Für wen | Sieht |
|---|---|---|
| **Team** | feste Mitarbeit, Bereichsrollen | alle nicht-sensiblen Bereiche, Aufgaben, Termine, Einkauf, Inventar, Personen |
| **Einsatz** | Thekenkräfte, Sicherheit | eigene Einsätze, eigene Zeiten, Nachrichten, offene Schichten im eigenen Fach |
| **Projekt** | Honorarkräfte | eigene Projektaufgaben, Einkauf, Inventar, Nachrichten |

## Bereichsrollen

Je Person und Bereich genau eine Rolle:

| Rolle | Bedeutung |
|---|---|
| **Zuständig** | trägt die Verantwortung, darf Team und Aufgaben verwalten |
| **Vertretung** | springt ein, darf ebenfalls verwalten |
| **Teil** | macht mit und sieht alles, ohne Verantwortung |

Die letzte zuständige Person eines Bereichs kann nicht entfernt oder
herabgestuft werden. Das verhindert verwaiste Bereiche.

## Sensible Bereiche

Finanzen, Personal und Mitglieder sind `sensitive`. Wer nicht Mitglied ist,
sieht weder Aufgaben noch Belege, Personendaten oder Mitgliederlisten.
Admins sehen alles. Bei Finanzen gilt zusätzlich:

- **Mitglied** (auch Teil) sieht Finanzdaten.
- **Zuständig/Vertretung** darf Belege freigeben und Buchungen anlegen.
- Globale Adminrechte gibt es nur über die Admin-Einstellung an einer Person.
  Finanzverantwortung ersetzt keine Adminrechte.

## Wichtige Fähigkeiten

| Fähigkeit | Team | Einsatz | Projekt | Leitung | Finanzen | Admin |
|---|---|---|---|---|---|---|
| Startseite und eigene Aufgaben | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Alle Aufgaben im Bereich | ✓ | – | – | ✓ | ✓ | ✓ |
| Aufgaben anlegen/übernehmen | ✓ | – | ✓ | ✓ | ✓ | ✓ |
| Aufgaben zuweisen | ✓ | – | – | ✓ | ✓ | ✓ |
| Aufgaben löschen | ✓ | – | – | ✓ | ✓ | ✓ |
| Veranstaltungen bearbeiten | ✓ | – | – | ✓ | ✓ | ✓ |
| Webseiten-Freigabe | – | – | – | ✓ | ✓ | ✓ |
| Bereiche verwalten | – | – | – | – | – | ✓ |
| Belege prüfen/freigeben | – | – | – | – | ✓ | ✓ |
| Finanzdaten sehen | – | – | – | – | ✓ | ✓ |
| Förderprojekte | ✓ | – | ✓ | ✓ | ✓ | ✓ |
| GEMA & KSK | – | – | – | ✓ | ✓ | ✓ |
| Personen/Zugänge verwalten | – | – | – | – | – | ✓ |
| Stundenzettel prüfen | – | – | – | – | ✓ | ✓ |
| Inventar bearbeiten | ✓ | – | – | ✓ | ✓ | ✓ |
| Datenexport/Zurücksetzen | – | – | – | – | – | ✓ |

Die Matrix ist auch in der App unter **Einstellungen → Rechte** sichtbar.

## Prüfstellen im Code

| Funktion | Prüft |
|---|---|
| `can(cap, ctx)` | eine Fähigkeit, optional für einen Bereich/Termin/Aufgabe |
| `canSeeArea(id)` | sensibler Bereich + Mitgliedschaft |
| `canSeeTask(task)` | Bereich, eigene Aufgabe oder Projektzuordnung |
| `canSeeEvent(event)` | Termin im sichtbaren Umfeld |
| `canSeeMessage(message)` | Empfängerkreis (alle, Bereiche, Personen) |
| `canSeeReceipt(receipt)` | Finanzen oder eigene Einreichung |
| `canSeePerson(person)` | Verzeichnis nur für Team; sonst selbst |
| `canSeePersonSensitive(person)` | Finanzen/Personal/Admin oder selbst |
| `visibleAreas()` | alle Bereiche, die die Person sehen darf |
| `navGroups(person)` | Menü passend zum Zugang |

## Grenzen der Demo

- Die Prüfung läuft im Browser und ist über die Konsole umgehbar.
- Es gibt keine echte Anmeldung; die Person wird ausgewählt.
- Für die echte App: Google-Anmeldung, Prüfung im Apps-Script-Backend,
  Daten nur nach Prüfung ausliefern, Uploads begrenzen, DPA annehmen.
- Diese Demo ersetzt keine Datenschutz- oder Sicherheitsprüfung.
