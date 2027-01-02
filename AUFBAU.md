# Aufbau des Klick-Entwurfs (seit 19.12.2026 in einzelnen Dateien)

Bis zum 19.12.2026 stand die ganze App in einer einzigen `index.html` (1,1 MB).
Dieser Stand ist im Git mit der Markierung `vor-aufteilung` gesichert.
Beim Aufteilen wurde nichts am Verhalten geändert. Geprüft wurde das so:
- Alle 316 Daten-Werte nach dem Laden sind gleich.
- 205 Seitenansichten (5 Personen) sind Zeichen für Zeichen gleich.
- Das Aussehen ist auf PC und Handy gleich.
- Die Wege-Prüfung klickt 1410 Mal und findet 0 Fehler.

## Ordner

| Ordner / Datei | Was drin ist |
|---|---|
| `index.html` | nur noch das Gerüst: lädt CSS und JavaScript in fester Reihenfolge |
| `css/` | Aussehen: `schriften`, `grundlagen`, `ansichten`, `handy-und-tablet`, `cockpit`, `inventar-verleih` |
| `fonts/` | die Schriften Bricolage Grotesque und Barlow (liegen hier, kein Laden von Google) |
| `vorlagen/` | leere Setlist-Vorlage für Bands (Excel), verlinkt bei „GEMA“ |
| `js/lib/` | zwei fremde Hilfsprogramme für QR-Codes, unverändert: `jsqr.js` (QR lesen, Apache-2.0) und `qrcode-generator.js` (QR erzeugen, MIT) |
| `js/kern/` | Grundlagen, die alle Seiten brauchen: Zustand `S`, Hilfsfunktionen, Rechte, Navigation, Zeichnen (`render`) |
| `js/views/` | eine Datei je Ansicht, z. B. `finanzen.js`, `foodtruck.js`, `kalender.js`, `aufgabe.js` |
| `js/data/anschluss.js` | **Datenanschluss**: die einzige Stelle, an der echte Daten in die Seite kommen |
| `js/data/beispiel/` | **alle erfundenen Beispieldaten** (Alex, Mira, Deniz …), getrennt nach Thema |
| `js/ereignisse.js` | kleine Wächter für Tastatur, Zurück-Taste, Fenstergröße |
| `js/aktionen/` | was bei Klick, Änderung, Eingabe und Absenden passiert. `rechte.js` prüft vorher an einer Stelle, wer welche Aktion auslösen darf |
| `js/start.js` | bereitet die Daten auf und zeichnet die erste Seite |
| `js/views/inventar-verleih.js` | Scannen, QR-Etiketten, Fotos, Verleih-Seite, Leihschein, Rechnung (seit 19.12.2026 aus dem Zweig vom 11./12.12. übernommen). **Ausnahme: wird nach `js/start.js` geladen** (siehe unten) |

## Wichtig: Reihenfolge

Die Dateien teilen sich einen gemeinsamen Speicher. Die Reihenfolge in `index.html` ist deshalb wichtig:
1. `js/kern/` und `js/views/`: Funktionen und Einstellungen. Beim Laden passiert hier noch nichts mit Daten.
2. `js/data/anschluss.js`, dann `js/data/beispiel/`: die Daten.
3. `js/ereignisse.js` und `js/aktionen/`: die Reaktionen auf Klicks.
4. `js/start.js`: der Start.
5. `js/views/inventar-verleih.js`: Diese Datei kommt **ganz zum Schluss**. Sie erweitert `render()` und baut auf den fertig vorbereiteten Inventar-Daten auf (z. B. den Inventar-Nummern `INV-000001`). So stand der Teil auch früher als eigener Block am Ende.

Bei einer neuen Datei gilt deshalb:
- Eine **Funktion** darf in jede Datei unter `kern/` oder `views/`.
- Etwas, das **beim Laden schon Daten braucht** (z. B. `A.forEach(...)`), gehört nach `js/start.js`.

## Beispieldaten und echte Daten

Jede Datei in `js/data/beispiel/` legt Datensammlungen an:

| Datei | legt an |
|---|---|
| `personen.js` | `P` Personen, `B` Bereiche, `M` wer in welchem Bereich, `FZ` Führungszeugnisse |
| `nachrichten.js` | `NA`, `naNr` |
| `aufgaben.js` | `nid`, `A` Aufgaben, `DA`/`daid` Daueraufgaben |
| `inventar.js` | `INV`, `FB` Fahrtenbuch, `PREIS`, `PRFH`/`prfhNr` Prüftermine |
| `einkauf-belege.js` | `invId`, `ekId`, `EK` Einkaufsliste, `belId`, `BEL` Belege |
| `gastro.js` | `GER` Gerichte, `ZP`, `gid`, `FTK`, `GK` Getränkekarte, `gkId`, `LAG` Lager, `lagId`, `lagGez` |
| `finanzen.js` | `FIN`, `VERANST`, `BK` |
| `externe.js` | `RIDER`, `EX` |
| `ablauf-vorlagen.js` | `VL` |
| `mitglieder.js` | `MG` |
| `protokolle.js` | füllt `PROT` (Protokolle und Beschlüsse, angelegt in `js/views/protokoll.js`) |
| `arbeitszeiten.js` | `V`, `vid` |
| `termine.js` | `E` (nimmt echte Termine aus dem Anschluss, sonst die Beispiele) |
| `foerderprojekte.js` | `FP` |
| `presse.js` | `PM` |
| `cockpit.js` | `DOKUMENTE`, `dokId`, `KI_LOG`, `kiId`, `GASTRO_BEWEGUNGEN`, `HYGIENE` |
| `deals.js`, `musterabend.js` | Beispiel-Deals und der Musterabend |
| `verleih.js` | zwei Beispiel-Verleihe (Funktion `beispielVerleih`, füllt `VLG`) |

Dazu kommen drei Abläufe, die nur Beispiele verknüpfen: `beispielVorgaenge`, `beispielWartezeit` und `beispielZettelNele`.
`js/start.js` ruft sie nur auf, wenn es sie gibt. Genauso ruft `js/views/inventar-verleih.js` die Funktion `beispielVerleih` nur auf, wenn es sie gibt.

**Für echte Daten:** In `index.html` werden die Dateien aus `js/data/beispiel/` nicht mehr geladen.
Stattdessen kommen Datendateien, die **dieselben Namen** mit echten Daten anlegen (am Anfang leer).
Am übrigen Code muss dafür nichts geändert werden.

## Echte App auf Google (Apps Script)

Google Apps Script liefert keine einzelnen Dateien aus, sondern eine Seite.
Für die echte App braucht es deshalb später einen kleinen **Zusammenbau-Schritt**: ein Befehl, der alle Dateien wieder zu einer `index.html` zusammensetzt.
Der ist noch nicht gebaut.

## Prüfen nach Änderungen

`pruefung/wege-pruefen.js`: `index.html` im Browser öffnen, die Datei in die Konsole einfügen.
Sie klickt als Alex, Mira und Nele alle Wege durch. Bei Modulen einmal mit Modul an und einmal mit Modul aus laufen lassen.
`pruefung/breite-pruefen.js`: öffnet jede Seite bei sechs Breiten (320 bis 1280) und meldet, was rechts herausragt.

## Feste Nummern und Eingabeschutz (23.12.2026)
- **Veranstaltungen:** Jede hat eine feste Nummer (`vid`, z. B. `VA-0007`). Alles, was dazugehört (Finanzen, Kasse, GEMA, Speiseplan, Einkauf, Reservierungen), hängt daran. `vaId(e)` zum Speichern und Vergleichen, `vaT(k)` zum Anzeigen. Den Namen nie als Schlüssel benutzen.
- **Rechte:** `darfIn(bereich)` fragt, ob jemand darf (Mitglied oder Admin). `isMem` heißt nur „macht dort mit“.
- **Fassungen:** `js/kern/fassungen.js` hält die Regeln für korrigierte Belege, Storno, Zahlungsvermerke und Vertragsnachträge. Übernehmen, Bezahlen und Dateitausch laufen immer über `belFreiSperre`, `belZahlen` und `belDateiSetzen`, nie direkt über `b.st`, `b.erst` oder `b.datei`.
- **Einsatzzeiten:** `bstZeit` (`js/views/vorgang-neu.js`) rechnet die Zeit je Baustein aus Beginn, Einlass, „Band ist da um“ und Zeitleiste. `zeitNach` verschiebt freie Einsätze. Vergebene merkt es mit `a.zn` vor, `zeitFrei` trägt die neue Zeit ein, sobald der Einsatz frei wird. Wer einen Einsatz frei macht, ruft danach `zeitFrei` auf.
- **Gage-Art:** leer heißt „noch nicht entschieden“ und fehlt im Vertrag. Beim Rechnen zählt leer wie ohne Gage, abgefragt mit `dOhne(d)`.
- **Eingaben:** `js/kern/eingaben.js` rettet Getipptes, Tab-Sprung und Klicks über den Neuaufbau in `render()`. Felder brauchen dafür eine `id` oder stehen in einem `form` mit `data-form`.

## Fenster über der Seite (23.12.2026)
- „Meine Zeiten“ (`S.zFenster`) und der Tag im Kalender (`S.tagFenster` = Datum) sind `dialog.zfenster`. Klick auf ein Tagesfeld im Monatsblatt öffnet den Tag (`tagFensterHtml`), am PC und am Handy.
- Schließen läuft immer über `zfSchliessen` (Knopf, Klick daneben, Escape, Zurück-Taste). Meldungen liegen bei offenem Fenster im Fenster (`toastOben`), sonst wäre „Rückgängig“ nicht anklickbar.

## Einstellungen und Regeln (31.12.2026)
Eine Seite nur für Admins: Verein, Bereiche, Module, Zugänge, Regeln, Aufbewahrung. Code: `js/views/einstellungen.js`; welcher Punkt offen ist, steht in `S.es`. `go('module')`, `go('bereichverwaltung')` und `go('zugang')` führen dorthin.
- **Regeln:** Entscheidungen des Vereins als Schalter in `REGEL`, abgefragt mit `regel('eigen')` (eigene Auslagen freigeben, `belFreiSperre`), `regel('zwei')` (zweite Person beim Kassenabschluss, `kFertig`), `regel('leih')` (Namen beim Verleih für Honorarkräfte, `resFremd` und `leihFremd`).
- **Aufbewahrung** (`AUFBEW`) hält die Fristen nur fest. Es wird nichts gelöscht oder zum Löschen vorgeschlagen.

## Geld und Bestand, die zusammenhängen (01.01.2027)

- **Zahlung vom Geldgeber** (`f.mittel` in `foerderprojekte.js`): `mitBuch` legt dazu eine Einnahme „Zuschüsse“ unter Finanzen an (Kennzeichen `mit`), `mitBuchWeg` bucht beim Entfernen ein Storno. In Finanzen lässt sie sich nicht einzeln stornieren. Steht dieselbe Zahlung (Betrag und Tag) dort schon von Hand, verbindet `mitVerbinden` beide, statt doppelt zu buchen. Umgekehrt fragt das Formular in Finanzen nach (`mitSchon`).
- **Beschädigte Stücke** (`x.def` am Gegenstand, `inventar.js`): `invDa(x)` ist die Menge ohne Beschädigtes. Wer Freies zählt, nimmt `invDa` statt `x.m`. Eine eingetragene Menge 0 bleibt 0. Geändert wird `x.def` über `invDef`; sind alle Stücke beschädigt, steht der ganze Posten auf „in Reparatur“. Ausgetragenes merkt sich den Schaden (`AUSG`, `def` und `rep`) und bringt ihn bei „Wieder ins Inventar“ mit. Reservierungen gelten nur als gedeckt, wenn genug einsatzbereit ist (`eqKnapp`, Foodtruck).
- **Protokolle**: War eines schon abgeschlossen (`prWar`), bleibt ein entfernter Beschluss im Verlauf, seine Nummer wird nicht neu vergeben (`nrWeg`), und das Protokoll lässt sich nicht löschen.
- **Abgesagte Veranstaltungen**: Die Webseiten-Freigabe (`e.web`) bleibt, der Termin steht dort als abgesagt (`webAbg`), neu freigeben geht nicht. Sharepics bieten Abgesagtes nicht mehr an (`pmAbg`), Infoblatt und Technikblatt nennen die Absage.
- **Offenes Sharepic**: `spAbgleich` übernimmt Änderungen am Termin. Selbst Geändertes bleibt stehen, dann kommt ein Hinweis.
- **Setlist ersetzt** nach dem Einreichen: Stand zurück auf „liegt vor“, die alte Einreichung steht in `x.setlV`.
- **Foodtruck-Kalkulation**: Gebucht wird der volle Betrag vom Beleg, das Ist rechnet mit dem MwSt-Satz der Zeile auf netto um.

## Module (23.12.2026)
Admins schalten unter Einstellungen › Module Teile der App für alle an und aus. Bisher: Foodtruck, Inventar und Verleih, Kinder und Jugend, Vermietung, Öffentlichkeitsarbeit, Mitglieder, Förderprojekte, Problem melden. Code: `js/kern/module.js`.
- **Aus heißt beiseitegelegt, nicht gelöscht:** Aufgaben, Einkaufsposten, Daueraufgaben, Bereich und Mitgliedschaften wandern nach `MODBEI` (`modRaeumen`, läuft bei jedem `render()`). Beim Einschalten legt `modHolen` alles an die alte Stelle zurück.
- **Termine (`E`) bleiben stehen,** weil sie über ihre Position angesprochen werden. Anfragen und private Einsätze (`cal:'te'`) werden nur ausgeblendet (`e.weg` und `e.modAus`). Echte Veranstaltungen und Raumbelegungen bleiben im Kalender.
- **Immer sichtbar** (`modBleibt`): gestempelte und gearbeitete Zeiten, Kasse, Rechnungen. Gebuchte Beträge in `FIN` werden nie angefasst.
- **Nachricht beim Ausschalten:** Wer einen offenen Einsatz zugesagt hat, bekommt eine Nachricht mit seinen Einsätzen (`modZusagen`, `modMelden`). Der Einsatz gilt damit nicht als abgesagt. Beim Einschalten geht keine Nachricht raus.
- **Abfragen:** `modAus('ft')` fragt, ob ein Modul aus ist. `canSee` und `canFt` berücksichtigen das schon. `modWaechter` lenkt Aufrufe ausgeschalteter Seiten um, auch bei der Zurück-Taste.
- **Aktionen, die Beiseitegelegtes mitändern** (Rückgängig, Termin verschieben, Absagen), rufen vorher `modHolen` oder `modMitAllem` auf.
- **Inventar und Verleih** (`inv`) ist kein Bereich: `INV` und `VLG` bleiben unverändert stehen, nur die Wege dorthin verschwinden. Neue Knöpfe oder Texte zum Inventar deshalb immer an `invAn()` hängen. Beiseitegelegt werden nur Einkaufsposten mit `quelle:'Inventar'`. Prüftermine und Reparaturaufgaben bleiben bei Haus und Technik.
- **Kinder und Jugend** (`kj`) ist ein eigener Bereich ohne eigene Seiten. Beim Ausschalten verschwinden Bereich, Aufgaben, Abläufe (`nvErlaubt` über `canSee`), Anwesenheit und Einkaufsposten. Raumbelegungen bleiben im Kalender, dort aber ohne Link, wenn kein anderer Vorgang oder Deal dazugehört (`evModAus`). Die Anwesenheitszahlen (`e.anw`) stehen am Termin und bleiben unverändert. Führungszeugnisse (Personal) und Fördermittel (Finanzen) gehören nicht zum Modul. `modBerBericht` nennt in der Rückfrage die offenen Aufgaben und kommenden Termine.
- **Vermietung** (`vm`): Raumbelegungen und Mietverträge bleiben am Kalendertermin. Solange das Modul aus ist, bestätigt Veranstaltungen die Räume und bekommt dafür den Reiter „Belegungen“. Rechte an Räumen deshalb immer über `raumDarf()` prüfen, den Namen im Text über `raumWer()` holen.
- **Öffentlichkeitsarbeit** (`oe`): Aufgaben, Pressematerial und Sharepics verschwinden. Die Freigabe für die Webseite bleibt. Bei neuen Veranstaltungen geht die Aufgabe „Ankündigungstext“ dann an Veranstaltungen, das Sharepic entfällt (`bstAdd`, `ohneSp`).
- **Mitglieder** (`mi`): Bereich, Mitgliederlisten und Beitragsliste verschwinden, `MG` bleibt unverändert. Gebuchte Beiträge in `FIN`, Satzung und Beitragsordnung bleiben.
- **Förderprojekte** (`fm`, Özkan 23.12.2026): `fpDarf` und `fpAnlDarf` sind dann falsch, `FP` bleibt stehen, weil Finanzen Belege weiter auf den Topf bucht. Offene Honorarrechnungen und Fristen gehen als Liste an Finanzen (`modFmBericht`, Empfänger `an2`). Honorarkräfte behalten Zugang, Verträge, Rechnungen und Aufgaben in anderen Bereichen.
- **Rundnachricht:** Beim Ausschalten geht eine Nachricht an alle (`modRund`). Hat ein Modul `bericht`, steht in der Rückfrage, was noch offen ist (`kurz`). Nur ein gefülltes `lang` geht an Haus und Technik. Beim Inventar bekommt Haus und Technik die ausführliche Liste mit Kontakten (`modInvBericht`, `modInvMelden`). Namen von Leihenden nie in die Rundnachricht.
- **Problem melden** (`prob`, 02.01.2027): am Anfang aus. Knopf auf jeder Seite (`probKnopf`), Fenster (`probFenster`) und Liste für Admins (`vProbleme`), alles in `js/views/probleme.js` und `css/probleme.css`. `leise:true` heißt: schaltet ohne Rückfrage und ohne Rundnachricht. Person, Seite, Uhrzeit und Bildschirmgröße trägt die App ein, einzelne Vorgänge ohne ihren Titel (`PROB_ALLG`). Meldungen stehen in `PROB` und sind nach dem Neuladen weg. Für die echte App fehlen Speichern, Dateiablage und das Leserecht nur für Admins.
- **Neues Modul:** Eintrag in `MODULE` (id = Bereich, Name, Seiten), dann die Stellen suchen, die nicht über den Bereich laufen (Menü, Hilfe, Bausteine, Querverweise).
- Nicht verwechseln mit „Bereiche verwalten“ › Archivieren (`b.archiviert`). Im Entwurf setzt Neuladen die Schalter zurück.
