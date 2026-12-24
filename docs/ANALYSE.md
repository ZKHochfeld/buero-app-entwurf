# Analyse der Vorlage und Entscheidungen für V2

## 1. Was die Vorlage ist

`buero-app-entwurf` ist ein **Klick-Entwurf** für die Büroarbeit eines
Kulturzentrums (SGDV / ZK Hochfeld, Duisburg). Etwa 4.400 Zeilen JavaScript und
CSS, rund 40 Ansichten, erfundene Daten, keine Speicherung, keine echten
Verbindungen zu Google, E-Mail oder Webseite.

Die App deckt den kompletten Alltag ab:

| Feld | Inhalt der Vorlage |
|---|---|
| Veranstaltungen | Termine, Raumprüfung, Planung, Aufgaben, Einsätze, Deal, Vertrag, Abendzettel, Kasse, GEMA/KSK, Webseiten-Freigabe |
| Aufgaben | eigene Aufgaben, offener Topf „Mitmachen“, Anfragen, Checklisten, Hilfe, Blockaden, Übergabe, Wiedervorlage, Verlauf |
| Bereiche | 12 Arbeitsgebiete mit Rollen, Beitritt, Team, Werkzeugen |
| Finanzen | Belege prüfen, Auslagen, Rechnungen, Kasse, Tagesbericht, Förderbudget, CSV |
| Einkauf | Liste, Belege, Quittung, Preise, Zusammen kaufen |
| Inventar | Bestand, Reservierung, Reparatur, Prüfungen, Fahrtenbuch, Verleih |
| Personal | Zugänge, Stundenzettel, Lohn, Führungszeugnisse, Anwesenheit |
| Kommunikation | Nachrichten mit Lesebestätigung, KI-Protokoll, Büro-Runde |
| Spezialwerkzeuge | Foodtruck-Kalkulation, Bar-Karte/Rezepte, GEMA/KSK, Förderprojekte, Sharepics |

## 2. Zielgruppe

Die App ist für ein **ehrenamtlich geprägtes, kleines Team** gebaut:

- 8–20 Menschen mit sehr unterschiedlichen Rollen und Zeitbudgets
- Bereichsleitungen, Finanzen/Personal (sensibel), Theken- und Sicherheitskräfte,
  Honorarkräfte in Projekten, Admins
- viele nutzen die App **am Handy**, oft abends und unterwegs
- niemand hat Zeit für eine Einführung in ein komplexes System
- Entscheidungen werden gemeinsam getroffen; Arbeit wird nicht von oben verteilt

Daraus folgen die wichtigsten Erwartungen:

1. **Sofort verständlich** – deutsche Begriffe, keine Fachsprache, klare Wege.
2. **Niedrige Hürde** – „Ich mach das“ statt Zuweisung, keine Pflichtfelder ohne Grund.
3. **Nichts doppelt** – eine Aufgabe, ein Termin, ein Beleg, ein Ort.
4. **Sensible Daten schützen** – Finanzen, Personal, Mitglieder, Bankdaten.
5. **Mobil und druckbar** – Abendzettel, Vertrag, Stundenzettel, Einkaufsliste.
6. **Verlässlich** – Fristen, Ersatz, Vertretung, Übergabe bei Urlaub.
7. **Rückgängig möglich** – niemand soll Angst vor einem Fehlklick haben.

## 3. Stärken der Vorlage

- Sehr genaue fachliche Abbildung des Vereinsalltags
- Gute Begriffe (Baustein, Ablauf, Planung, Aufgabe, Vorlage)
- Konsequentes „Ich mach das“-Prinzip
- Rollen und Vertretungen sind mitgedacht
- Druckansichten und Belege sind realitätsnah
- Barrierefreiheit und Tastaturbedienung wurden ernst genommen
- Termine über Mitternacht und Raumkonflikte sind bekannt

## 4. Schwächen der Vorlage

| Problem | Folge |
|---|---|
| Ein globaler Zustand, HTML-Strings über alle Dateien | Änderungen sind schwer zu überblicken, Fehler schwer zu finden |
| Rechte nur im Browser und über viele Einzelfunktionen verteilt | Kein zentraler Ort für „wer darf was“, später serverseitig nicht wiederverwendbar |
| Zwei parallele Steuerungsbilder (Arbeitslage, Bereichs-Cockpit) | unklarer Einstieg, doppelte Zahlen |
| Sehr viele Sonderwege und Reiter | Menü wächst, neue Personen finden sich schwer zurecht |
| Formulare und Filter mit vielen Inline-Styles | Aussehen inkonsistent, Pflege aufwendig |
| Kein Speichern, kein Export | kein echtes Arbeiten möglich |
| Kein zentraler Datenzugriff | Wechsel auf Google Sheets wäre ein Umbau |
| Spezialwerkzeuge sehr tief, Kernwege teils versteckt | ungleiche Qualität |

## 5. Entscheidungen für V2

Die vier vom Auftraggeber bestätigten Entscheidungen:

1. **Vanilla ES-Module, kein Build** – bleibt nah an der Vorlage und ist direkt
   auf GitHub Pages oder später in Apps Script nutzbar.
2. **Demo-Daten + localStorage + JSON-Export** – sofort benutzbar, echte
   Datenstruktur, später gegen Google Sheets tauschbar.
3. **Alle Module angelegt, Kern voll funktionsfähig** – keine tote Oberfläche,
   Spezialthemen bleiben erreichbar, ohne den Kern zu überladen.
4. **Warme Kulturzentrum-Optik, modernisiert** – Wiedererkennung bleibt,
   Typografie, Abstände, Karten und Dark Mode werden erneuert.

Weitere Architekturentscheidungen:

- **Eine Rechte-Engine** (`src/core/permissions.js`) für Navigation, Ansichten
  und Aktionen. Keine verstreuten `if`-Ketten in den Views.
- **Getrennte Daten und Oberfläche** (`store.db`, `store.ui`), jede Änderung
  über `commit()` oder `setFilters()`.
- **Ein zentraler Aktions- und Formularweg** – Knöpfe tragen `data-action`,
  Formulare `data-form`; die Fachlogik liegt an einer Stelle.
- **Eine Datei pro Modul** in `src/features/`, keine 1.000-Zeilen-Datei.
- **Klare Begriffe** wie in der Vorlage: Baustein, Ablauf, Planung, Aufgabe,
  Vorlage, Einsatz. „Vorgang“ wird nicht mehr verwendet.

## 6. Bewusst nicht übernommen

- Zwei getrennte Cockpits: V2 hat eine Startseite und Bereichsseiten.
- 83-Felder-Deal-Seite: V2 hat ein fokussiertes Deal-Formular und eine
  Druckansicht für den Vertrag.
- Riesige KI-/Sharepic-Spielwiesen: als Ansatz vorhanden, aber nicht im Kern.
- Technische Testhilfen, Variantenvergleiche und erfundene Demo-Hinweise
  mitten in der Oberfläche.

## 7. Was V2 besser macht

- **Klarer Einstieg:** Start, Kalender, Aufgaben, Bereiche, Finanzen.
- **Befehlspalette:** alles finden und anlegen über `Strg`/`⌘` + `K`.
- **Kontextuelle Aktionen:** Was du sehen darfst, kannst du auch tun.
- **Rollen sichtbar:** jede Person sieht ihre Rolle und kann sie selbst ändern.
- **Sensible Bereiche:** Finanzen, Personal, Mitglieder sind standardmäßig
  geschützt; Daten werden nicht nur versteckt, sondern gar nicht geliefert.
- **Rückgängig:** wichtige Aktionen bieten eine sofortige Rücknahme.
- **Druck und Export:** Abendzettel, Vertrag, Einkaufsliste, Stundenzettel, CSV.
- **Zukunftssicher:** Datenzugriff und Rechte sind so geschnitten, dass eine
  Google-Sheets-/Apps-Script-Anbindung ohne Umbau der Ansichten möglich ist.
