# Büro-App: Überarbeitung von Ablauf, Navigation und Begriffen

Stand: 05.12.2026 · Umsetzungsliste erledigt; Entscheidung für die echte App: Google-Vereinskonto und Apps Script (siehe „Kalender, Bookings und Automatisierung“). Rückmeldungen und Vorschläge sind willkommen.

Die Test-App funktioniert, aber eine Veranstaltung zu planen ist heute auf vier Wege verteilt (Kalender, Vorlage, Bausteine, Deal). Vorschlag: ein Einstieg „Neue Veranstaltung“, eine Seite je Veranstaltung als Mittelpunkt und ein Wortschatz, in dem jedes Wort nur eine Bedeutung hat.

## Begriffe

**Entschieden 05.12.2026 (Özkan), umgesetzt in Commit 80bbb7e:** **Baustein** bleibt · **Ablauf** = fertige Auswahl von Bausteinen (statt „Paket“) · **Vorgang** bleibt (statt „Planung“, weil auch Aufgaben ohne Termin Vorgänge sind) · **Teilaufgabe** bleibt (statt „Aufgabe“, weil „Aufgabe“ in der App meist den ganzen Vorgang meint) · **Vorlage** = nur noch Texte (Vertrag, E-Mail, Setlist). Die Tabelle unten ist der ursprüngliche Vorschlag.

Empfehlung: vier Wörter mit je genau einer Bedeutung – **Baustein, Paket, Planung, Aufgabe**. „Vorlage“ heißt nur noch ein Text oder Dokument.

Heute ist „Vorlage“ doppeldeutig: Das Wort steht für den Ablauf „Konzert mit Band“, aber auch für den Vertrag und die „E-Mail an die Band“. „Abläufe“ und „Vorlage“ meinen dasselbe, und „Vorgang“ klingt nach Behörde.

| Heute | Neu | Bedeutung (ein Satz) | Beispiel |
| --- | --- | --- | --- |
| Baustein | **Baustein** (bleibt) | Ein Stück Arbeit, das immer gleich ist: bringt Aufgaben, Packliste und Tipps mit. | Theke, GEMA, Technik und Bühne |
| Abläufe / Vorlage (für Veranstaltungen) | **Paket** | Eine fertige Auswahl von Bausteinen für eine Art von Veranstaltung, plus eigene Aufgaben. | Paket „Konzert mit Band“ = Grundlage + Theke + Eintritt + … |
| Vorgang | **Planung** | Alles, was zu einem bestimmten Termin zu tun ist, auf einer Seite. | „Planung: Konzert 12.12.“ |
| Teilaufgabe | **Aufgabe** | Eine Sache, die eine Person übernimmt. | „Abendzettel drucken“ |
| Vertragsvorlage, E-Mail-Vorlage | **Vorlage** (nur noch hier) | Ein Text, den die App mit Daten füllt. | Vertrag Band, E-Mail an die Band |
| Termin / Veranstaltung | bleibt | Termin = Eintrag im Kalender. Veranstaltung = Termin mit Publikum. | Raumbelegung ist ein Termin, Konzert ist eine Veranstaltung |

**Merksatz für die Schulung:** Ein *Paket* besteht aus *Bausteinen*. Wählt man ein Paket für einen Termin, entsteht eine *Planung* mit *Aufgaben*. *Vorlagen* sind nur Texte.

**Nachteile:**

- Die Beamer-Schulung und alle, die die App schon kennen, müssen umlernen. „Vorgang“ steht heute an etwa 27 Stellen, „Vorlage“ an etwa 31.
- „Paket“ kann nach Post klingen. Alternativen: „Zusammenstellung“ (lang) oder „Mischung“ (ungewohnt).
- „Planung“ passt schlecht zu Dingen ohne Termin, etwa „Schlüsselübergabe klären“. Die bleiben aber einfache Aufgaben und brauchen kein Wort.
- Nicht empfohlen: nur den Reiter „Abläufe“ in „Vorlagen“ umbenennen. Das ist am wenigsten Arbeit, aber die Doppeldeutigkeit von „Vorlage“ bleibt.

## Der neue Ablauf

Eine Veranstaltung beginnt an einer Stelle und hat eine Seite: die Planung. Alles andere (Deal, Vertrag, Abendzettel, Kasse, Einkauf) erreicht man von dort.

**Vorher**

1. **„+ Neue Veranstaltung“** (auf Start, im Kalender und im Bereich Veranstaltungen). Ein Formular auf einer Seite: Name, Datum, Uhrzeit, Raum, Paket.
   - Die App zeigt sofort, ob der Raum frei ist.
   - Das Paket hakt die Bausteine an, der Saal hakt die Theke an. Häkchen lassen sich ändern.
   - „Anlegen“ erzeugt in einem Schritt: Termin im Kalender, Raumvormerkung, Planung mit Aufgaben. Mit Baustein Künstler\*innen auch den Deal.
2. **Aufgaben verteilen.** Die Aufgaben stehen ohne Person unter „Was kann ich tun?“. Wer etwas übernimmt, drückt „Ich mach das“.
3. **Deal und Vertrag** (nur mit Künstler\*innen). Von der Planung aus: Deal ausfüllen, Vertrag prüfen und drucken.
4. **Ankündigung und Sharepic** aus dem Baustein Grundlage.
5. **Einkauf** aus einer Aufgabe mit „Dafür einkaufen“. Der Einkauf zeigt, wofür er ist, und hat das Veranstaltungsdatum als Frist.

**Am Abend**

6. **Abendzettel** von der Planung aus drucken (eine Seite, Zählprotokoll mit Unterschrift).
7. **Einsätze** (Theke, Einlass, Technik) stehen mit Uhrzeit auf der Zeitleiste der Planung.

**Danach**

8. **Kasse abrechnen**: Das Zählprotokoll vom Papier in die App übertragen.
9. **Belege, GEMA-Setlist, Nachbericht** als Aufgaben mit Frist nach dem Termin.
10. **Planung abschließen.** Sind noch Aufgaben offen, fragt die App nach, statt still abzuschließen.

**Was sich gegenüber heute ändert:** Ein Einstieg statt vier (Kalender, „Neuer Vorgang“, Bausteine, „Termin kopieren“). Der Termin entsteht immer mit, deshalb haben Aufgaben wie „Abendzettel drucken“ oder „Absprache (Deal)“ immer ihren Knopf.

**Aufgaben ohne Doppelungen.** Das Konzert im Saal erzeugt heute 35 Aufgaben. Vorschlag:

- Gage, Eintritt und Absprache mit der Band werden **eine** Aufgabe im Baustein Künstler\*innen („Deal mit Künstler\*in klären: Gage, Eintritt, Technikwünsche“). Der Baustein Eintritt behält nur Abendkasse und Einlass.
- Die Quittung bei „Eintritt an die Band“ steht nur noch im Baustein Eintritt.
- Sind Theke und Eintritt gewählt, entsteht eine Aufgabe „Kassen vorbereiten (Theke und Abendkasse)“ statt zwei.
- Die Aufgaben der Planung werden in drei Gruppen gezeigt: **vorher**, **am Abend**, **danach**. Erledigte klappen zu.
- Schritte, die das Formular schon beantwortet hat (z. B. „Ort festlegen“), entstehen gar nicht erst.

**Nachteile:** Das Formular „Neue Veranstaltung“ wird länger als heute. Wer nur schnell einen Raum blocken will, braucht weiterhin „Raum belegen“ als kurzen Weg. Zusammengelegte Aufgaben kann man schlechter auf zwei Personen verteilen.

## Navigation

Vier Regeln reichen, damit jeder Klick logisch weiterführt.

1. **Jedes Ding hat genau eine Heimatseite.** Eine Veranstaltung → ihre Planung. Eine Aufgabe → ihre Aufgabenseite. Eine Person (auch extern) → ihre Zeile mit „Eingesetzt bei“. Überall, wo der Name steht, führt ein Klick dorthin (mit dem „›“, wie heute schon teilweise).
2. **Der Pfad oben zeigt immer, wo man ist,** und jedes Stück ist klickbar: Start › Veranstaltungen › Planung: Konzert 12.12. › Abendzettel drucken. Damit braucht keine Seite einen eigenen „Zurück“-Knopf.
3. **Knöpfe nur, wenn sie etwas bewirken.** Ist eine Aufgabe extern angefragt, verschwindet „Ich mach das“. Hat ein Vorgang keinen Termin, gibt es keinen toten Knopf zum Deal.
4. **Das Hauptmenü wird kürzer.** Heute gibt es zehn Punkte. Vorschlag: Start · Kalender · Bereiche · Einkauf · Mehr. Unter „Mehr“ stehen Inventar, Externe, Sharepics, GEMA & KSK, Meine Zeiten, Runde und So geht's. Am Handy stehen dieselben fünf als feste Leiste unten.

**Einzelne Seiten:**

- **Planung** (heute Vorgang): oben Termin, Raum und Stand, darunter Abschnitte zum Aufklappen: Aufgaben (vorher / am Abend / danach) · Deal und Vertrag · Abendzettel und Kasse · Einkauf · Verlauf.
- **Deal-Seite** (heute 83 Felder): nur Termin, Künstler\*in, Gage/Eintritt und der Knopf zum Vertrag sind offen. Kalkulation, Freifelder und „Termin kopieren“ sind zugeklappt.
- **Kalender**: ein Umschalter statt zwei (Liste · Woche · Monat), dazu „+ Neue Veranstaltung“ und „Raum belegen“.

**Nachteile:** Unter „Mehr“ braucht man für Inventar und Externe einen Klick mehr. Zugeklappte Abschnitte verstecken Felder, die manche suchen werden, deshalb gehört zu jedem Abschnitt eine Zeile, was darin steckt.

## Kalender, Bookings und Automatisierung

Der Termin muss dort entstehen, wo die Website ihn liest. Die App hängt nur die Planung daran, verbunden über die feste Termin-Nummer, nicht über den Namen.

### Entscheidung vom 05.12.2026: Google-Vereinskonto und Apps Script

- **Kalender:** Neue Kalender in einem **Google-Vereinskonto** (Google Workspace for Nonprofits, kostenlos; Antrag gestellt, Prüfung etwa 3 Werktage). Die bisherigen Kalender in privaten Gmail-Konten werden nicht umgezogen, sondern abgelöst; kommende Termine werden bis zu einem Stichtag übertragen.
  - Gemeinsame Kalender: Veranstaltungen, Allgemein, Urlaub. Thekenschichten erzeugt die App aus den Einsätzen.
  - Räume als **Raum-Ressourcen**: Saal, Gruppenraum, Hof. Google zeigt beim Eintragen, ob der Raum frei ist.
- **Echte Büro-App:** der Klick-Entwurf als **Google Apps Script Web-App** (eigenes Repo `buero-app`). Daten in einer Google-Tabelle im Vereins-Drive, Termine direkt in den Google-Kalendern, Anmeldung mit dem Vereinskonto. Kein eigener Server, nicht mehr Power Apps und SharePoint.
- **Stufe 1:** Anmeldung, Kalender mit Raumprüfung, „+ Neue Veranstaltung“ legt echte Termine an, Aufgaben und Teilaufgaben werden gespeichert. Danach Bereich für Bereich.
- **E-Mail bleibt bei Microsoft 365.** Im Google-Konto Gmail nicht einschalten und die MX-Einträge der Domain nicht ändern; für die Domain-Bestätigung reicht ein TXT-Eintrag.
- **Jede Person, die die App nutzt, braucht ein Google-Konto des Vereins** (im Nonprofit-Paket kostenlos).
- **Datenschutz:** Sobald echte Daten in der App stehen, in der Google-Verwaltung den Vertrag zur Auftragsverarbeitung (Data Processing Amendment) annehmen.
- **Sicherheit, bevor echte Daten hineinkommen** (Ideen aus dem Repo Claude-BugHunter, ohne Installation):
  - [ ] **Rechte im Hintergrund prüfen:** Jede Abfrage an den Google-Teil prüft, wer fragt, und schickt nur, was diese Person sehen darf (z. B. Beträge, IBAN und Belege nur an Finanzen). Knöpfe nur auszublenden reicht nicht; im Klick-Entwurf steckt heute alles in der Seite.
  - [ ] **Tabelle privat:** Die App läuft unter dem Vereinskonto. Die Google-Tabelle wird nicht mit dem Team geteilt; alle sehen die Daten nur über die App.
  - [ ] **Uploads begrenzen:** Quittungen nur als Bild oder PDF, mit Größengrenze, in einem Drive-Ordner, den nur Finanzen sieht.
  - [ ] Vor dem Start eine eigene Prüfung des Codes nach den zehn häufigsten Web-Schwachstellen (OWASP Top 10).

### Entscheidung vom 06.12.2026: Alles in die App, kein Bookings

- **Kein Bookings, kein Buchungsprogramm.** Wer einen Raum oder eine Veranstaltung anfragen will, ruft an, mailt oder kommt vorbei. Das Team trägt es in der App ein (Raum: „Raum belegen“, Status „angefragt“). So groß ist Duisburg nicht, ein Buchungssystem wäre übertrieben.
- **Veranstaltungen entstehen nur in der App.** Künstler\*innen, Bands und Veranstalter\*innen bekommen **keinen Zugang** zur Webseite oder zur App. Sie schicken uns **Bild und Text** (per Mail o. ä.). Wir laden beides in der App beim Termin hoch (Foto, Bildnachweis, Bildrechte bestätigt, Infotext) und geben die Veranstaltung frei.
- **Die App exportiert auf die Webseite.** „Für Webseite freigeben“ setzt die Veranstaltung auf eine Liste der App; das Plugin der Webseite holt die Liste regelmäßig ab und veröffentlicht sofort im Veranstaltungskalender, ohne zweiten Klick in WordPress. „Von der Webseite nehmen“ nimmt sie wieder herunter. Raumbelegung, Vermietung, Caterings und Privates kommen nie auf die Liste.
  - Auf der Liste: Titel, Datum, Einlass, Beginn, Ende, Raum, Infotext, **Foto ohne Schrift** mit Bildnachweis, Eintritt (AK/VVK), Links, freiwillig eine **Kategorie** (zu Beginn wie die Filter der Webseite: Kids-Workshops, Beratung, Kultur, Bildung, Quartier; ohne Kategorie nur unter „Alle“). Die Liste der Kategorien ist in der App **ergänzbar**; eine neue Kategorie wird auf der Webseite automatisch ein neuer Filter. Das Sharepic mit Schrift bleibt für Social Media.
  - Format: JSON statt iCal, weil iCal keine Bilder sauber mitnimmt. Die Adresse ist ohne Anmeldung erreichbar und enthält nur öffentliche Angaben. Erst testen, sobald das Google-Vereinskonto steht.
  - Der Google-Kalender „Veranstaltungen“ bleibt, aber fürs Team (Handy-Kalender, Raumprüfung), nicht für die Webseite.
- **Veranstaltungen über Mitternacht** (Özkan 06.12.2026): Liegt das Ende vor dem Beginn (z. B. 20:00 bis 05:00), endet die Veranstaltung am nächsten Tag. Die App darf sie nicht um 0 Uhr als vorbei behandeln oder von der Webseite nehmen. Gilt überall: im Formular der Hinweis „endet am nächsten Tag (So 13.12.)“; „kommend“, „Für Webseite freigeben“ und die Liste für die Webseite bis zum echten Ende; Raumprüfung über Mitternacht (Doppelbelegung am selben Abend und am nächsten Morgen); „Kasse abrechnen“ erst nach dem echten Ende. Die Liste für die Webseite schickt das volle Ende mit Datum und Uhrzeit mit.
  - [x] Im Klick-Entwurf umsetzen (erledigt 06.12.2026, Commit 364ca2b; Einsätze über Mitternacht noch nach altem Muster). Heute vergleicht er nur das Datum: Eine Veranstaltung von 20 bis 5 Uhr gilt ab 0 Uhr als vorbei, und die Raumprüfung übersieht Doppelbelegungen über Mitternacht (z. B. Saal 20–05 belegt, neu 22–23 wird nicht gemeldet).
- **Webseite betroffen** (Plugin zk-veranstaltungen 1.2.0; erst wenn die Webseite wieder dran ist, im Webseiten-Projekt): Liste der App lesen statt iCal-Link; neue Kategorien aus der Liste automatisch als Filter anlegen; Foto einmal in die Mediathek übernehmen; sofort veröffentlichen; Veranstaltungen offline nehmen, wenn sie nicht mehr auf der Liste stehen oder abgesagt sind; vergangene Veranstaltungen erst nach dem Ende mit Datum und Uhrzeit ausblenden (über Mitternacht: am nächsten Morgen), nicht um 0 Uhr; Formular „Veranstaltung einreichen“ entfernen; Bookings auf der neuen Seite nicht einbauen (auf neu.zkhochfeld.de ist es nicht drin, nur auf der alten Seite), dafür Telefon, Mail und Öffnungszeiten; den Satz „Neue Termine erscheinen automatisch aus dem Google-Kalender oder werden im WP-Backend gepflegt“ unter „Veranstaltungen“ ändern; vor dem Start HTTPS (die Test-Seite läuft nur über http); 4 Beispiel-Termine aus dem Einrichtungs-Assistenten vor dem Start löschen.
- Abgewogen und verworfen: A (zweiter Google-Kalender „Webseite“, braucht Abgleich), B (Markierung im Termin, Webseite bekommt alle Termine und muss aussortieren), C (Freigabe in WordPress, Entscheidung läge nicht in der App); ein persönlicher Link für Künstler\*innen zum Selbst-Eintragen (zu kompliziert, Özkan 06.12.2026).

Die folgenden Abschnitte bis „Eigener Server“ sind der **bisherige Vorschlag** (Microsoft 365, Wege A–C) und bleiben zum Nachlesen stehen.

### Ist-Zustand

- Der Kalender wird aus mehreren Google-Kalendern zusammengeführt. Sie liegen in privaten Gmail-Konten, nicht in einem Konto des Vereins.
- Microsoft Bookings ist auf der Website zk-hochfeld eingebunden; Externe fragen darüber Räume an.
- Die Website (WordPress, Plugin zk-veranstaltungen 1.2.0) importiert Termine per iCal und hat seit 30.11. eine Freigabe-Funktion für den Import.
- Die Büro-App ist eine Test-App ohne Verbindung zu all dem: eigene erfundene Termine, nichts wird gespeichert.
- Power Automate ist geplant, aber noch nicht im Einsatz.

**Folge:** Heute gibt es drei Stellen, an denen ein Termin stehen kann (Kalender, Bookings, App), aber keine Regel, welche gilt.

### Soll-Zustand mit Microsoft 365

| Was | Wo es lebt | Wer schreibt |
| --- | --- | --- |
| Datum, Uhrzeit, Raum | Outlook-Raumkalender (Saal, Gruppenraum, Hof) | Team über die App oder Outlook; Externe über Bookings |
| öffentlich / intern | Merkmal im Kalendereintrag (z. B. Kategorie „öffentlich“) | wer den Termin anlegt; die Website zeigt nur „öffentlich“ |
| Planung, Aufgaben, Deal, Kasse, Einkauf | Büro-App (Daten z. B. in SharePoint-Listen) | Team |
| Verbindung | Termin-Nummer aus Outlook in der Planung | Power Automate |

Flows mit Power Automate:

1. Neue Bookings-Anfrage → Planung mit Paket „Raumanfrage“, Status „angefragt“.
2. Termin in Outlook verschoben → Fristen der Aufgaben wandern mit.
3. Termin abgesagt → Planung als „abgesagt“ markiert, nicht gelöscht.
4. Wiedervorlage und Erinnerung → Mail oder Teams-Nachricht.
5. Externe anfragen → Outlook-Einladung, Antwort zurück in die App.

**Nachteile:** Flows reagieren mit Minuten Verzögerung. Bookings kennt nach unserem Kenntnisstand kein „optioniert“ (am echten System prüfen). Flows laufen unter einem Konto, deshalb ein Dienstkonto des Vereins nutzen. Manche Verbindungen brauchen Premium-Lizenzen (mit den Nonprofit-Lizenzen abgleichen). Fehlgeschlagene Flows bemerkt niemand, wenn keiner die Fehlermails bekommt. Das Datenmodell ist an SharePoint-Listen gebunden und lässt sich nur begrenzt umbauen.

### Alternativen, die beweglicher sind

Drei Wege, vom kleinsten zum größten Umbau. In allen bleibt die Oberfläche der Büro-App gleich; es ändert sich nur, woher sie ihre Daten holt.

| | A: Microsoft 365 mit Power Automate | B: Mischform (empfohlen) | C: Offener Baukasten |
| --- | --- | --- | --- |
| Kalender und Buchung | Outlook + Bookings | Outlook + Bookings bleiben | Nextcloud-Kalender + Buchungsseite (z. B. Cal.com oder Nextcloud Appointments) |
| Automatisierung | Power Automate | n8n (Open Source, verbindet sich auch mit Microsoft 365) | n8n |
| Daten der App | SharePoint-Listen | eigene Datenbank mit Oberfläche, z. B. NocoDB oder Baserow (Open Source) | NocoDB oder Baserow |
| Anpassbar | begrenzt: was Microsoft anbietet | hoch: eigene Felder, eigene Abläufe, offene Schnittstelle | sehr hoch |
| Kosten | Lizenzen, evtl. Premium | Server ab wenigen Euro im Monat, Software frei | Server, Software frei |
| Wartung | Microsoft kümmert sich | Server muss jemand pflegen (Updates, Sicherung) | alles muss jemand pflegen |
| Team muss umlernen | nein | kaum: Kalender bleibt | ja: neuer Kalender, neue Konten |
| Datenschutz | Daten bei Microsoft | App-Daten auf eigenem Server in der EU | alles auf eigenem Server |
| Wechsel später möglich | schwer | leicht: Kalender kann später getauscht werden | leicht |

**Empfehlung: B, die Mischform.** Der Kalender bleibt, weil er läuft und das Team ihn kennt. Die Automatisierung und die Daten der App kommen in offene Werkzeuge, die selbst angepasst werden können. So bleibt später jeder Wechsel möglich, auch weg von Microsoft.

**Nachteile von B und C:** Es braucht eine Person oder einen Dienstleister für den Server, sonst hängt alles an einer ehrenamtlichen Person, wie bei Flows unter einem persönlichen Konto. Die Anmeldung von n8n bei Microsoft 365 muss eine Admin-Person einmal einrichten. Bei C kommt der Umzug aller Kalender und Konten dazu; das lohnt sich nur, wenn Microsoft ganz verlassen werden soll.

### Eigener Server: das NAS des Vereins

Der Verein hat ein NAS (Netzwerkspeicher) **Synology DS920+**: Intel Celeron J4125 mit 4 Kernen, 4 GB Arbeitsspeicher fest eingebaut, ein freier Steckplatz, 4 Festplatten-Schächte. Es kann Docker (bei Synology „Container Manager“). Damit kann es für Weg B oder C der Server sein: NocoDB oder Baserow für die Daten der App und n8n für die Automatisierung. Die Server-Miete fällt weg, die Daten bleiben im Haus.

- **Arbeitsspeicher:** 4 GB reichen fürs Erste (entschieden 05.12.2026). Im „Ressourcen-Monitor“ von DSM prüfen; ist der Speicher dauerhaft über etwa 85 % oder wird die App langsam, einen günstigen Markenriegel nachrüsten (DDR4-SO-DIMM 2666, z. B. Crucial oder Kingston 8 GB). Der Synology-Riegel (199 €) lohnt sich nicht.
- **Offen: Zugang von außen.** Handys müssen die App am Abend und unterwegs erreichen, sicher und verschlüsselt, z. B. über Tailscale oder einen eigenen Namen mit HTTPS. Das NAS nicht ungeschützt ins Internet stellen.
- **Offen: Sicherung.** Eine Kopie muss außer Haus liegen, z. B. mit Hyper Backup in OneDrive oder auf einer USB-Platte, die jemand mitnimmt.
- **Offen: Pflege.** Wer spielt Updates für DSM und die Container ein und merkt, wenn etwas nicht läuft? Fallen im Büro Strom oder Internet aus, ist die App für alle weg.

**Für die Test-App heute:** keine Änderung nötig. Die echte App entsteht im eigenen Repo `buero-app`.

## Lösungen zu den Befunden

13 Befunde aus der Prüfung, die auch in der Test-App stören, sortiert nach Wichtigkeit. Aufwand: klein = unter 30 Minuten, mittel = 1–2 Stunden, groß = ein Abend oder mehr.

| # | Problem | Lösung | Nachteil | Aufwand |
| --- | --- | --- | --- | --- |
| 1 | Absturz bei „Ablauf anlegen“ und dann „Vorgang daraus starten“ | Neue Pakete bekommen leere Bausteine-Liste, die Liste fängt „nichts“ ab | keiner | klein |
| 2 | „Konzert mit Band“ heißt vorbelegt „Foodtruck beim Adventsmarkt“ | Name leer lassen, als Hinweis den Paketnamen zeigen | keiner | klein |
| 3 | Vorgang aus Vorlage legt keinen Termin an, Knöpfe zu Deal und Abendzettel fehlen | Formular „Neue Veranstaltung“ legt Termin, Raum und Planung zusammen an (siehe Ablauf); in der echten App entsteht der Termin im Kalender, die App speichert nur seine Nummer | Formular wird länger | groß |
| 4 | Neue Veranstaltung ist kaum zu finden | Knopf „+ Neue Veranstaltung“ auf Start, im Kalender und im Bereich; zeigt die Belegung aus Kalender und Bookings | dritter Knopf neben „Raum belegen“ | mittel |
| 5 | 35 Aufgaben mit Doppelungen | Bausteine entdoppeln, Aufgaben nach vorher / am Abend / danach gruppieren | Zusammengelegte Aufgaben schlechter auf zwei Personen verteilbar | mittel |
| 6 | Einkauf löschen ohne Nachfrage, auch fremde Einträge | Meldung mit „Rückgängig“ für 10 Sekunden; fremde Einträge nur mit Rückfrage | ein Klick mehr bei fremden Einträgen | klein |
| 7 | „Erledigt“ schließt Vorgang mit offenen Aufgaben still ab | Vorher fragen: „3 Aufgaben sind noch offen. Trotzdem abschließen?“ | ein Klick mehr | klein |
| 8 | Deal-Seite mit 83 Feldern | Abschnitte zum Aufklappen, nur das Nötige offen | Felder sind versteckt, Zeile „was steckt drin“ nötig | mittel |
| 9 | Abendzettel und Zählprotokoll am Handy zu breit | Am Handy je Schein eine Zeile „vorher / nachher“ untereinander | Am Handy länger zu scrollen | mittel |
| 10 | Quittung lässt sich nicht nachreichen | Knopf „Quittung nachreichen“ unter „Meine Belege“ | keiner | klein |
| 11 | Beleg: „Barkasse“ vorbelegt, „Wofür“ doppelt gefragt | Bezahlart leer lassen; eine Frage „Wofür?“ mit Veranstaltungen und Zwecken in einer Liste, nur kommende Termine | Liste wird länger | mittel |
| 12 | Nach „Extern angefragt“ steht weiter „Ich mach das“ | Knopf ausblenden, solange extern angefragt ist | keiner | klein |
| 13 | Kalender: zwei Umschalter mit „Monat“, Monatsauswahl mit 48 Einträgen | Ein Umschalter (Liste · Woche · Monat), Monat mit ‹ › blättern | Sprung zu einem fernen Monat dauert länger | mittel |

Nicht aufgenommen, weil es in einer Test-App gewollt oder ohne Folgen ist: festes Datum 19.11.2026, Rechte nur im Browser, keine Speicherung, Testhilfen wie „Variante A/B“, ungeschützter Name auf der Anmeldeseite, Schrift von Google.

## Reihenfolge der Umsetzung

Erst die kleinen Reparaturen, dann die Begriffe, dann der große Umbau. Die Begriffe stehen vor dem Umbau, damit neue Knöpfe gleich richtig heißen. Jeder Schritt einzeln, mit Test und Freigabe vor dem Hochladen.

- [x] Absturz beheben (Nr. 1) – erledigt 02.12.2026, Commit 6207cfd
- [x] Vorbelegung „Foodtruck“ entfernen (Nr. 2) – erledigt 02.12.2026, Commit 6207cfd
- [x] Kleine Rückfragen: Löschen mit „Rückgängig“, Abschließen mit offenen Aufgaben, „Ich mach das“ bei extern (Nr. 6, 7, 12) – erledigt 02.12.2026, Commit 6207cfd
- [x] Begriffe entscheiden und umbenennen: Ablauf statt Vorlage, Vorgang und Teilaufgabe bleiben, Vorlage nur für Texte – erledigt 05.12.2026, Commit 80bbb7e
- [x] „+ Neue Veranstaltung“: ein Formular, legt Termin, Raum und Planung an (Nr. 3, 4) – erledigt 05.12.2026, Commit f7cd45e
- [x] Bausteine entdoppeln, Aufgaben nach vorher / am Abend / danach gruppieren (Nr. 5) – Gruppieren erledigt 05.12.2026 (Commit b57406f), Entdoppeln erledigt 05.12.2026: „Konzert mit Band“ legt 27 statt 35 Teilaufgaben an (eine Kasse vorbereiten, Eintritt in der Absprache, Band-Schritte des Ablaufs gestrichen, Ton nur als Einsatz, Licht entfällt, „Ort festlegen“ nur ohne gewählten Raum)
- [x] Deal-Seite und Planung mit Abschnitten zum Aufklappen (Nr. 8) – erledigt 05.12.2026, Commits b57406f (Planung), c21fedd (Deal-Seite), d94f54c (für Finanzen alles offen)
- [x] Hauptmenü kürzen: Start · Kalender · Bereiche · Einkauf · Mehr – erledigt 05.12.2026, Commit 9e593d2; Menüs schließen beim Klick daneben (Commit c92180b)
- [x] Am Handy: Zählprotokoll untereinander (Nr. 9) – erledigt 05.12.2026, Commit 38757ab
- [x] Beleg: Quittung nachreichen, eine Frage „Wofür?“ (Nr. 10, 11) – Nr. 10 erledigt 02.12.2026 (Commit 6207cfd), Nr. 11 erledigt 05.12.2026 (Commit 078d6bb; „Bezahlt mit“ startet auf „Karte des Vereins“ statt leer)
- [x] Kalender: ein Umschalter (Nr. 13) – erledigt 05.12.2026, Commit f224673
- [x] Danach: Beamer-Schulung und lokale Kopien nachziehen – erledigt 05.12.2026 (Schulung lokal angeglichen, Kopien bei jedem Schritt)

## Offene Entscheidungen

- [x] **Begriffe:** „Paket“ und „Planung“ übernehmen, oder andere Wörter? (Alternativen: Zusammenstellung, Mischung; Vorgang behalten) – entschieden 05.12.2026: Ablauf, Vorgang, Teilaufgabe
- [ ] **Deal automatisch:** Soll „Neue Veranstaltung“ mit dem Baustein Künstler\*innen gleich einen Deal anlegen, oder erst auf Knopfdruck?
- [x] **Hauptmenü:** Einkauf oben lassen und den Rest unter „Mehr“, oder alle zehn Punkte behalten? – entschieden 06.12.2026: kurzes Menü bleibt; GEMA & KSK als Reiter in Finanzen und Veranstaltungen, Meine Zeiten als Fenster auf Start, Zugänge als Reiter in Personal (nur Admins), Sharepics als Reiter in Veranstaltungen, „So geht’s“ fest in der Kopfleiste. Unter „Mehr“ bleiben Büro-Runde, Foodtruck, Inventar, Externe
- [ ] **Fremde Einkäufe:** Dürfen alle fremde Einträge löschen (mit Rückfrage), oder nur, wer sie eingetragen hat, und Finanzen?
- [x] **Zusammengelegte Aufgaben:** Theke- und Abendkasse als eine Aufgabe, oder getrennt lassen, weil oft zwei Leute zuständig sind? – entschieden 05.12.2026: Vorbereitung der Kassen ist eine Aufgabe; die Einsätze am Abend (Theke, Einlass und Abendkasse) bleiben getrennt. Einzelne Teilaufgaben lassen sich entfernen und hinzufügen.
- [x] **System:** Weg A (nur Microsoft), B (Mischform, empfohlen) oder C (offener Baukasten)? – entschieden 05.12.2026: keiner der drei, sondern Google-Vereinskonto mit Apps Script (siehe Entscheidung oben); das NAS bleibt für Sicherungen oder n8n im Gespräch. Wer pflegt bei B oder C den Server? (Als Server kommt das NAS DS920+ des Vereins in Frage, siehe „Eigener Server“.)
- [x] **Termine auf der Website:** Woran erkennt die Website, ob ein Termin öffentlich ist? – entschieden 06.12.2026: Die App exportiert freigegebene Veranstaltungen mit Foto und Text auf die Webseite, kein Bookings, alles in die App (siehe Entscheidung oben). Damit ist die frühere Idee, dass die Webseite den Kalender „Veranstaltungen“ liest (05.12.2026), abgelöst.

Folgefragen zur Entscheidung vom 06.12.2026 (Einschätzung Claude, vom Team zu entscheiden):

- [ ] **Wer lädt hoch?** Bild und Text kommen per Mail, jemand muss sie beim Termin hochladen und freigeben. Vorschlag: Bereich Veranstaltungen ist zuständig; die App erinnert z. B. drei Wochen vorher, wenn eine Veranstaltung noch nicht auf der Webseite ist. Frist und Zuständigkeit festlegen.
- [ ] **Webseite ohne App:** Ist die App kurz nicht erreichbar, darf der Veranstaltungskalender nicht leer werden. Vorschlag: Das Plugin behält die zuletzt geholte Liste. Webseite betroffen (noch nicht in der ZK-ToDo).
- [ ] **Anfragen sammeln:** Ohne Formular kommen Anfragen per Telefon, Mail oder persönlich bei einzelnen Leuten an. Vorschlag: eine feste Adresse (kontakt@) und jede Anfrage gleich in der App als „angefragt“ eintragen.
- [ ] **Antwortvorlage für Künstler:** Fotos per Mail oder WhatsApp kommen oft verkleinert, Bildrechte bleiben unklar. Vorschlag: kurze Vorlage „Bitte Foto ohne Schrift in guter Größe, Name der Fotografin oder des Fotografen, und dass wir es auf der Webseite zeigen dürfen“.
- [ ] **Übergangszeit:** Der Export funktioniert erst mit der echten App. Bis dahin: Veranstaltungen von Hand in WordPress eintragen, oder die Webseite erst mit der App starten?
