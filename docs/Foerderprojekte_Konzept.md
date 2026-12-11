# Projekte mit Fördermitteln: Pflichten aus den Unterlagen und was die App daraus machen kann

Stand: 11.12.2026. Erstellt von Claude für Özkan. **Öffentliche Fassung: alle echten Angaben aus dem Bescheid (Projekt, Beträge, Behörde, Programm, Daten) sind durch Beispielwerte ersetzt.** Die vollständige Fassung liegt nur lokal.

Grundlage war ein echter Förderbescheid mit Anlagen:
- Zuwendungsbescheid (Bewilligung)
- ANBest-P
- Vordruck Mittelanforderung
- Vordruck Verwendungsnachweis
- Infoblatt und Tabelle Media-Kit des Förderprogramms
- Belegliste (leeres Muster)

> ⚠️ Der Klick-Entwurf liegt **öffentlich** auf GitHub. Echte Angaben aus dem Bescheid (Aktenzeichen, Beträge, Namen) gehören **nicht** in den Entwurf. Dort arbeiten wir mit einem erfundenen Beispielprojekt. Echte Daten kommen erst in die echte App.

---

## 1. Was die Unterlagen verlangen

### 1.1 Eckdaten eines Bescheids (Beispielwerte)

| Angabe | Wert | Was die App damit braucht |
|---|---|---|
| Geldgeber / Programm | Land, über eine Bewilligungsbehörde, Programm „X“ | Geldgeber und Programm als Feld; die Regeln hängen daran |
| Aktenzeichen | steht im Bescheid | muss auf jedem Beleg stehen (ANBest-P 6.9: „Projektnummer“) |
| Bewilligungszeitraum | ein Kalenderjahr (Förderjahr) | **alle Ausgaben müssen bis zum Ende des Zeitraums bezahlt sein** |
| Förderung | z. B. 36.000 € | Höchstbetrag |
| Finanzierungsart | **Anteilfinanzierung z. B. 90 %** von 40.000 € zuwendungsfähigen Ausgaben | Eigenanteil/Dritte = 4.000 €. **Sinken die Ausgaben, sinkt die Förderung anteilig** (ANBest-P 2.1) |
| Auszahlung | 2 Raten ohne Anforderung, z. B. Februar und Juli | Raten als erwartete Einnahmen; Eingang abhaken |
| Mittel nicht übertragbar | nicht abgerufene Mittel verfallen am Jahresende | Warnung im Herbst |

### 1.2 Fristen

| Wann | Was | Quelle |
|---|---|---|
| laufend, **vorher** | Änderungen an Termin, Inhalt oder Finanzen **vorher** anzeigen und genehmigen lassen | Bescheid Nr. 2 |
| unverzüglich | Mitteilungspflichten: weitere Fördergelder, Zweck ändert sich, Zweck nicht erreichbar, Inventar wird nicht mehr genutzt | ANBest-P Nr. 5 |
| je Veranstaltung: **4 Wochen vorher** | Media-Kit an das Programmbüro (Text, Bilder, Alternativtexte, Links, Urheber*innen) | Bescheid Nr. 7, Infoblatt |
| je Druckerzeugnis: **1 Woche vorher** | Freigabe beim Programmbüro einholen; bei einem Katalog 2 Wochen, Freigabe durch das Ministerium | Infoblatt Nr. 3 |
| Mitte des Förderjahres (Empfehlung) | aktualisierter Kosten- und Finanzierungsplan | Bescheid Nr. 4 |
| Ende des Zeitraums | letzte Zahlung | Bescheid Nr. 6 |
| **4 Wochen nach Abschluss** | Wirkungsdaten an das Programmbüro: Besuchende, Namen und Anzahl der Künstler*innen und Netzwerkpartner, Klickzahlen | Bescheid Nr. 7 |
| **6 Monate nach Ende** | Verwendungsnachweis (Sachbericht + Zahlen + Belegliste), digital; Sachbericht **auch** an das Programmbüro | Bescheid Nr. 7 |
| 5 Jahre nach Vorlage des Nachweises | alle Belege und Unterlagen aufbewahren, auch die Preisvergleiche | ANBest-P 6.10 |
| Anschaffungen: je nach Gerät 3–7 Jahre | Zweckbindung (Beamer 7, Drucker 3, Handy 5, Monitor 7, PC/Notebook 3 Jahre) | Bescheid Nr. 7 |

### 1.3 Dauerpflichten

- **Förderhinweis auf allem, was veröffentlicht wird:** Landeswappen + Fördersatz des Ministeriums + Logo des Programms. Das gilt für Plakate, Flyer, Webseite und Social Media.
- **Social Media:** Konten von Programm und Ministerium verlinken, vorgegebene Hashtags.
- **Sparsamkeit nachweisen:** Für **jeden** Einkauf mindestens einen Preisvergleich festhalten. Ab 50.000 € netto drei Angebote, sonst begründen (ANBest-P 3).
- **Inventar:** Anschaffungen über 1.000 € netto inventarisieren und für das Projekt kennzeichnen (ANBest-P 4.2).
- **Belege** (ANBest-P 6.9): Empfänger, Grund und Tag der Zahlung, Zahlungsbeweis, **Projektnummer**.
- **Belegliste** (Muster): laufende Nr., Rechnungsdatum, Zahlungsdatum, Empfänger, Zweck, Betrag, davon Umsatzsteuer.
- **Datenschutz** (Bescheid Nr. 8): Wer namentlich an die Behörde gemeldet wird (z. B. Künstler*innen in den Wirkungsdaten), muss vorher darüber informiert werden.

### 1.4 Was am Ende im Verwendungsnachweis steht

- **I. Erfolgskontrolle A/B/C**:
  - A = Namen und Anzahl der Beteiligten
  - B = Anzahl der Angebote laut Antrag
  - C = mindestens ein Media-Kit
- **II. Sachbericht**: Beginn, Dauer und Abschluss, gefördertes Personal, Ergebnis gegenüber den Zielen, Abweichungen vom Plan.
- **III. Zahlen**: Einnahmen und Ausgaben je Position, jeweils „laut Bescheid“ und „laut Abrechnung“.
- **IV. Ist-Ergebnis**: Mehr- oder Minderausgaben.
- **V. Bestätigungen**: Nebenbestimmungen beachtet, sparsam gewirtschaftet, Inventar erfasst.

Fast alles davon **entsteht im Laufe des Jahres in der App**: Termine, Teilnehmende, Belege, Media-Kits. Die App kann den Nachweis deshalb am Ende größtenteils vorausfüllen.

---

## 2. Was die App heute kann und was nicht

Geprüft im Code des Klick-Entwurfs (`index.html`), Stand 87d155c.

**Vorhanden** (Bereich „Fördermittel“, Reiter „Projekte & Budget“; nur für Mitglieder von Fördermittel und Finanzen):
- Finanzplan-Positionen je Projekt anlegen, Budget eintragen, Positionen entfernen.
- Je Position: gebucht (von Finanzen geprüft), bezahlt, Rest, Warnung bei Überziehung.
- Finanzen ordnet jeden Beleg bei der Prüfung einer Position zu, mit Vorschlag.
- Wer die Frist für den Verwendungsnachweis einträgt, erzeugt damit eine Aufgabe in Fördermittel. Finanzen bekommt 4 Wochen vorher einen Hinweis.

**Fehlt oder hakt. Das erklärt deine Beobachtungen:**

| Befund | Ursache im Code |
|---|---|
| **Man kann kein neues Projekt anlegen** | Projekte sind eine feste Liste (`KS`). Es zählt alles, was auf „(Fördermittel)“ endet, also nur die zwei Beispiele. Dafür gibt es keinen Knopf und kein Formular. |
| **Unterlagen landen „in den Finanzen“** | Es gibt **keinen Projektordner**. Hochladen geht nur als Beleg, Honorarrechnung (→ Prüfung bei Finanzen), Nachrichten-Anhang, Webseitenfoto oder Abendzettel. Für Bescheid, Angebote, Sachbericht oder Pressespiegel gibt es keinen Ort. |
| Keine Eckdaten | Es fehlen Geldgeber, Aktenzeichen, Zeitraum, Förderquote, Eigenanteil und Raten. |
| Nur eine Frist | Es gibt nur die Verwendungsnachweis-Frist. Media-Kit, Druckfreigabe, Wirkungsdaten, Finanzplan-Update und „letzte Zahlung“ fehlen. |
| Keine Verbindung zu Veranstaltungen | Termine des Projekts kennen ihre Pflichten nicht (Media-Kit 4 Wochen vorher, Förderhinweis). |
| Kein Nachweis-Export | Es gibt keine Belegliste im Musterformat und kein vorausgefülltes VN-Formular. |
| Belege ohne Projektnummer | ANBest-P 6.9 verlangt sie. |
| Inventar ohne Förderbezug | Projekt-Kennzeichen und Zweckbindungsfrist fehlen. |
| Einkauf ohne Preisvergleich | Die Mindestdokumentation (ANBest-P 3.1) fehlt. |
| Name | Der Bereich heißt „Fördermittel“, gemeint sind **Projekte mit Fördermitteln**. |
| Honorarkraft keinem Projekt zuordenbar | Wer den Zugang „Projekt“ bekommt, landet **immer** im fest eingetragenen „Projekt Nachbarschaft“. Ein Projekt auswählen kann man nicht, eine Rolle im Projekt gibt es auch nicht. |
| Kein Honorarvertrag in der App | Nur ein Schalter „Projektmittel laut Honorarvertrag ja/nein“. Leistung, Zeitraum, Vergütung, Finanzplan-Position oder Vertragsdatei fehlen. |
| Honorarrechnung | Sie geht als Beleg an Finanzen und ist dem Projekt zugeordnet. Es wird aber **nur der Dateiname** gespeichert (P08 der Wegeanalyse). Finanzen kann die Rechnung nicht gegen einen Vertrag prüfen, und die Position muss von Hand gewählt werden. |
| Budget kennt keine Verpflichtungen | Ein unterschriebener Honorarvertrag zählt erst, wenn die Rechnung kommt. Bis dahin zeigt der „Rest“ zu viel freies Geld. |

---

## 3. Vorschlag: so könnte es in der App aussehen

### 3.0 Zuerst eine Blankovorlage (Wunsch Özkan 11.12.2026)
Ziel: **Jede beliebige Förderung** soll sich abbilden lassen, ob Land, Stadt, Stiftung, EU oder Spende mit Auflagen. Deshalb baut die App **keine Regeln eines Förderers fest ein**. Sie bekommt ein leeres Gerüst, in dem alles frei eintragbar ist. Der Land/Programm X-Bescheid ist nur der erste Test, ob das Gerüst reicht.

| Teil | Was man frei einträgt | Beispiel Land/Programm X (nur zum Test) |
|---|---|---|
| Stammdaten | Projektname, Geldgeber, Programm, Aktenzeichen/Projektnummer, Datum des Bescheids, Zeitraum, zuständige Person + Vertretung | Behörde, Programm X, Förderjahr |
| Finanzierung | Art (Anteil / Fehlbedarf / Festbetrag / Voll / sonstige), Förderbetrag, zuwendungsfähige Ausgaben, Quote, Eigenanteil, Leistungen Dritter. **Mehrere Geldgeber** je Projekt möglich. Alles änderbar, mit Verlauf | Anteil z. B. 90 % |
| Auszahlung | **feste Raten** (Liste Datum + Betrag) **oder Mittelabruf** (eigene Regel, z. B. „innerhalb 4 Monaten verbrauchen“); Verfall am Jahresende ja/nein | 2 Raten, Verfall ja |
| Finanzplan | Positionen frei: Name, Betrag **insgesamt** und **davon zuwendungsfähig** (so verlangt es der Nachweis, Teil III.2), dazu eine **Art** aus einer Vorschlagsliste (siehe unten) | steht nicht im Bescheid, sondern im Kosten- und Finanzierungsplan des Antrags |
| Fristen | Liste frei: Name, Empfänger, **Art der Frist**: festes Datum / X Tage vor bzw. nach Projektende / **X Tage vor jeder Veranstaltung** des Projekts / wiederkehrend. Daraus entstehen Aufgaben | VN 6 Monate nach Ende; Media-Kit 28 Tage vor jeder Veranstaltung |
| Dauerpflichten | Checkliste frei, jeweils mit einem Bezug: *Veröffentlichung*, *Beleg*, *Einkauf*, *Inventar*, *allgemein*. Dort erscheint der Punkt dann von selbst | Förderhinweis auf Veröffentlichungen; Projektnummer auf Belegen |
| Förderhinweis | Text, Logos (Dateien), Social-Media-Verlinkungen, Hashtags. Wird bei Webseite und Sharepic angeboten | Wappen + Fördersatz + Programmlogo, Programm-Konto |
| Ziele / Kennzahlen | Liste frei: Name, Zielwert, Quelle (*von Hand* oder *automatisch*: Anzahl Termine, Besuchende aus Abendzetteln, Beteiligte aus Deals) | A/B/C |
| Belegregeln | Netto statt brutto (Vorsteuerabzug) ja/nein; Preisvergleich ab __ €; drei Angebote ab __ €; inventarisieren ab __ €; Zweckbindung je Geräteart | 1.000 € Inventar; Beamer 7 J. … |
| Nachweis | Form (einfach / ausführlich / Verwendungsbestätigung / Zwischennachweis), Vordruck als Datei, Spalten der Belegliste | Grundmuster 3, Musterbelegliste |
| Aufbewahrung | Jahre nach Vorlage des Nachweises | 5 Jahre |
| Ablage | Standard-Fächer (Bescheid, Antrag/Finanzplan, Angebote, Schriftverkehr, Öffentlichkeit, Nachweis), **erweiterbar** | |

#### Ausgaben-Positionen und ihre Art

Die Unterlagen legen **keine** festen Ausgabenarten fest. Bescheid, ANBest-P und Nachweis sagen nur: gegliedert „**wie im Finanzierungsplan**“. Die Positionen kommen also aus dem jeweiligen Antrag und sind bei jedem Geldgeber anders. Deshalb gibt die App die Namen frei vor. Jede Position bekommt aber eine **Art**, und an der Art hängen die Regeln:

| Art (Vorschlag) | Beispiele | was die App dann von selbst tut |
|---|---|---|
| Honorare | Künstler*innen, Workshopleitung | Honorarvertrag verlangt, KSK-Hinweis |
| Ehrenamtspauschale | Helfer*innen, Betreuung | Jahresgrenze je Person, Erklärung; ohne Budget → je nach Häkchen im Steckbrief Eigenanteil |
| Personal | Minijob, Anstellung | Hinweis Besserstellungsverbot (ANBest-P 1.3) |
| Miete / Raumkosten | Fremdräume, Bühne, Technikmiete | eigene Räume (ZK): je nach Häkchen im Steckbrief als Eigenanteil, Wert je Nutzung frei eingetragen |
| Sachkosten | Material, Verbrauch | Preisvergleich festhalten |
| Anschaffungen | Beamer, Laptop | Preisvergleich + ab Grenze Inventar mit Zweckbindung |
| Öffentlichkeitsarbeit | Druck, Plakate, Anzeigen | Förderhinweis-Häkchen, Druckfreigabe-Frist |
| Reise / Fahrt | Fahrkarten, Übernachtung | Reisekostenrecht-Hinweis |
| Verwaltung / Sonstiges | Porto, Gebühren | nichts Besonderes |

Die Liste ist erweiterbar. Eine Position darf auch ohne Art bleiben.

**Entscheidung Özkan 11.12.2026: Was erlaubt ist, legt jedes Projekt selbst fest.** Ein Förderer erlaubt etwa Miete für eigene Räume, ein anderer nicht. Deshalb gibt es im Steckbrief je Art einen Schalter: **erlaubt / nicht erlaubt / nur mit Hinweis**. Bei „nicht erlaubt“ lässt sich diese Art im Projekt nicht buchen, und ein Beleg dieser Art wird mit Hinweis abgewiesen. Den Antrag braucht die App dafür nicht.

#### Rechte und Honorarkräfte (Entscheidung Özkan 11.12.2026)

**Förderprojekte anlegen** ist ein eigenes Recht:
- Es kann einzelnen Personen zugewiesen werden.
- **Finanzen hat es immer.**
- Es gibt **keinen neuen Menüpunkt**. Der Knopf „Neues Förderprojekt“ sitzt im Bereich Förderprojekte, damit die App nicht aufgebläht wird.

**Honorarkräfte** lassen sich auf zwei Arten anlegen:

| | Honorarkraft **mit** Fördermitteln | Honorarkraft **ohne** Fördermittel |
|---|---|---|
| gehört zu | einem oder mehreren Förderprojekten | keinem Förderprojekt |
| Raum bei uns **anfragen** (Vermietung bestätigt) | ja | ja |
| Inventar reservieren und ausleihen | ja | ja |
| Belege einreichen | ja, gebucht auf ihr Förderprojekt | ja, auf den allgemeinen Topf |
| eigene Rechnungen einreichen und den Stand sehen | ja, gebucht auf ihr Förderprojekt | ja |
| Budget, andere Verträge, fremde Belege | nein | nein |

Das ersetzt die heutige feste Zuordnung zu „Projekt Nachbarschaft“. Raum und Inventar hängen dann nicht mehr am Schalter „laut Honorarvertrag“, sondern gelten für alle Honorarkräfte. **Raum (Entscheidung Özkan 11.12.):** Honorarkräfte und Ehrenamtliche dürfen nur **anfragen**. Bestätigen, fest buchen oder vermieten kann nur Vermietung, so wie heute.

#### Rollen im Projekt (Korrektur Özkan 11.12.2026: bleiben drin)

Projektleitung, Öffentlichkeit und Ehrenamt sind wichtige Teile eines Förderprojekts und gehören dazu. Jede Person wird dem Projekt **mit einer Rolle** zugeordnet. Eine Person kann in mehreren Projekten sein.

| Rolle | sieht / darf |
|---|---|
| **Projektleitung** | alles im Projekt, Steckbrief ändern, Personen zuordnen, Fristen und Pflichten verantworten |
| **Abrechnung** (Finanzen, immer dabei) | Geld, Belege, Verträge, Nachweis, Projekte anlegen |
| **Öffentlichkeit** | Termine, Media-Kit, Förderhinweis, Druckfreigaben, Ablagefach Öffentlichkeit |
| **Honorarkraft** (mit/ohne Fördermittel, siehe oben) | Raum, Inventar, eigene Belege und Rechnungen; kein Budget |
| **Ehrenamt** | eigene Aufgaben und Termine, Raum und Inventar wie Honorarkräfte, eigene Auslagen-Belege |

Die Rollen tauchen nur **innerhalb** des Förderprojekts auf. Es gibt keine neuen Menüpunkte.

#### Ehrenamt und Ehrenamtspauschale

- Der Verein kann Ehrenamtlichen eine **Ehrenamtspauschale** zahlen.
- **Mit Budget:** Hat das Projekt eine Position dafür (Art „Ehrenamtspauschale“), wird die Zahlung dort gebucht wie andere Ausgaben.
- **Ohne Budget:** Zahlt der Verein trotzdem, geschieht **nichts automatisch**. Ob solche Zahlungen als Eigenanteil zählen, wird **beim Anlegen des Förderprojekts mit einem Häkchen** festgelegt (siehe „Eigenanteil“ unten). Nur wenn das Häkchen gesetzt ist, erscheint die Zahlung im Nachweis als Eigenanteil.
- **Jahresgrenze je Person:** Die Pauschale ist nur bis zu einem Höchstbetrag im Jahr steuerfrei, und zwar **über alle Projekte und den Verein zusammen**. Die App zählt je Person mit und warnt Finanzen vor der Grenze. Den Betrag trägt Finanzen als Einstellung ein (gesetzlicher Wert, ändert sich gelegentlich).
- Je Zahlung braucht es eine kurze Erklärung der Person, dass sie die Pauschale nicht schon anderswo ausschöpft. Die App kann diese Erklärung als Vordruck mit Häkchen „liegt vor“ führen.

#### Eigenanteil: je Projekt beim Anlegen festlegen (Entscheidung Özkan 11.12.2026)

Was als Eigenanteil des Vereins zählt, ist bei jedem Förderer anders. Im Steckbrief gibt es deshalb eine kurze Liste mit **je einem Häkchen**. Ein Klick genügt, voreingestellt ist alles **aus**:

- [ ] Ehrenamtspauschalen, die der Verein ohne Budget-Position zahlt
- [ ] Bereitstellung eigener Räume (Wert **je Nutzung frei eingetragen**, Entscheidung Özkan 11.12.2026; beim **Bestätigen** der Raumanfrage eines Projekttermins tragen Vermietung oder Finanzen „Wert als Eigenanteil: __ €“ ein, nicht die anfragende Person)
- [ ] unbezahltes Ehrenamt als bewertete Eigenleistung (Stunden × Satz)
- [ ] weitere, frei benennbar

Ist ein Häkchen gesetzt, zählt die App das von selbst mit und führt es im Nachweis als Eigenanteil (bar bzw. unbar). Ohne Häkchen wird nichts angerechnet. Später ändern geht, mit Verlauf wie bei den anderen Finanzierungswerten.

**Honorarvertrag je Honorarkraft und Projekt:**
- Leistung (kurz), Zeitraum
- Vergütung: **Pauschale** oder **Satz × geplante Einheiten** (Stunden, Termine, Workshops)
- Finanzplan-Position (z. B. „Honorare“), damit die Rechnung später **automatisch** richtig gebucht wird
- Rechnungsrhythmus (einmal, monatlich, je Termin)
- ~~Projektmittel/Inventar/Fahrzeug erlaubt ja/nein~~ **entfällt** (Entscheidung Özkan 11.12.2026: Schalter ganz weg; Raum anfragen, Inventar und Fahrzeug für alle Honorarkräfte)
- Vertrag als Datei → Ablagefach „Verträge“ (nur Projektleitung und Abrechnung sehen es)
- Status: Entwurf → unterschrieben → erfüllt (vorhandenen Vertragsweg der App nutzen)

**Weg einer Honorarrechnung:**
1. Die Honorarkraft lädt die Rechnung hoch. **Die Datei selbst** wird gespeichert, nicht nur ihr Name (behebt P08). Projekt und Vertrag sind schon gewählt.
2. Finanzen prüft mit dem Vertrag daneben. Die App zeigt: „Vertrag 1.200 €, bisher abgerechnet 450 €, diese Rechnung 150 € → Rest 600 €“. **Warnung, wenn die Summe den Vertrag übersteigt.** Dazu ein Hinweis, falls die Projektnummer auf der Rechnung fehlt (Belegregel).
3. Die Position kommt aus dem Vertrag, eine Handauswahl ist nur noch zur Korrektur nötig.
4. Überwiesen → bezahlt. Die Honorarkraft sieht den Stand („geprüft“, „überwiesen am …“).

**Budget in fünf Stufen** je Finanzplan-Position:

| Plan | gebunden | gebucht | bezahlt | frei |
|---|---|---|---|---|
| laut Finanzplan | unterschriebene Verträge, die noch nicht abgerechnet sind | geprüfte Belege/Rechnungen | davon überwiesen | Plan − gebunden − gebucht |

So sieht man **früh**, wenn Verträge mehr versprechen, als die Position hergibt. Für die Rechnung gilt: gebunden + gebucht ≤ Plan, sonst rot.

**Verbindungen:**
- **Kennzahl „Beteiligte“** (im Beispiel Punkt A: Namen und Anzahl) zählt sich aus den Projektrollen Honorarkraft und Netzwerkpartner. Mit dem Häkchen „über Weitergabe an Geldgeber informiert“ (Datenschutz-Hinweis aus dem Bescheid).
- **Künstlersozialabgabe:** Honorare an Künstler*innen markiert die App für Finanzen als „KSK-relevant“. Was genau abgabepflichtig ist, klärt die Steuerberatung (steht schon als offener Punkt in TASKS).
- **Scheinselbstständigkeit:** Die heutigen Regeln bleiben: keine Zuteilung, keine Dienste, eigene Rechnung statt Stundenzettel. Die Rolle „Honorarkraft“ übernimmt sie.

**Leere Felder sind erlaubt.** Was der Geldgeber nicht verlangt, bleibt einfach leer, und die App erzeugt dazu weder Aufgaben noch Hinweise.

**Später:** Ein ausgefülltes Projekt lässt sich als **Vorlage je Geldgeber** speichern, z. B. „Land / Programm X“. Beim nächsten Antrag beim selben Geldgeber kommen Fristen, Pflichten und Belegregeln schon mit (siehe 3.5).

### 3.1 Bereich umbenennen
„Fördermittel“ → **„Förderprojekte“** (kurz fürs Menü) mit der Unterzeile „Projekte mit Fördermitteln“. Der genaue Wortlaut ist deine Entscheidung.

### 3.2 „Neues Förderprojekt“ anlegen (Steckbrief)
Ein Knopf, dazu ein Formular in einfachen Worten:
- Name des Projekts, Geldgeber, Programm, **Aktenzeichen**, Datum des Bescheids
- Zeitraum von/bis, Förderbetrag, **Finanzierungsart** (Anteil / Fehlbedarf / Festbetrag), zuwendungsfähige Gesamtausgaben → die App rechnet Förderquote und Eigenanteil selbst aus
- **Alle Finanzierungswerte bleiben jederzeit änderbar** (Wunsch Özkan 11.12.2026): Finanzierungsart, Quote, Förderbetrag, zuwendungsfähige Ausgaben, Eigenanteil, Leistungen Dritter, Raten. Sie ändern sich z. B. durch einen Änderungsbescheid oder einen neuen Finanzplan. Jede Änderung wird mit Datum, Person und Grund (z. B. „Änderungsbescheid vom …“) festgehalten. Die alten Werte bleiben sichtbar, damit der Verwendungsnachweis „laut Bescheid“ und „laut Abrechnung“ richtig gegenüberstellen kann. Die Quote im Beispiel ist nur der Wert eines einzelnen Bescheids.
- Auszahlung: feste Raten (Datum, Betrag) **oder** Mittelabruf (dann gilt die 4-Monats-Regel)
- Finanzplan-Positionen (wie heute)
- Ziele / Kennzahlen laut Bescheid (A/B/C), z. B. „Anzahl Angebote laut Antrag: __“
- Verantwortliche Person + Vertretung

*Später möglich:* Die KI liest den Bescheid und schlägt die Felder vor, ein Mensch prüft sie. Das ist erst möglich, wenn der KI-Anbieter geklärt ist (siehe README, „Pflicht vor echten Daten“).

### 3.3 Projektseite mit Reitern
1. **Übersicht**: Ampel (Geld, Fristen, Pflichten), nächste Frist, Rest je Position, Raten eingegangen?
2. **Geld & Belege**: wie heute, plus Einnahmen (Raten, Eigenanteil, Eintritt). Bei Anteilfinanzierung der Hinweis „Sinken die Ausgaben, sinkt die Förderung um [aktuelle Quote] %“. Die Quote kommt aus dem Steckbrief und ist dort änderbar.
3. **Fristen & Pflichten**: Die App erzeugt die **Aufgaben selbst** aus dem Steckbrief, mit der zuständigen Person:
   - Finanzplan-Update
   - letzte Zahlung
   - Wirkungsdaten
   - Verwendungsnachweis
   - Sachbericht an das Programmbüro
   - Aufbewahrung bis …

   Dazu eine Liste der Mitteilungspflichten mit dem Knopf „Änderung anzeigen“ (wird festgehalten).
4. **Öffentlichkeit**:
   - Termine des Projekts, je Termin eine **Media-Kit-Checkliste** (die 10 Pflichtpunkte aus der Tabelle) mit Frist 4 Wochen vorher
   - Druckfreigabe mit Frist 1 Woche vorher
   - Pressespiegel-Sammlung
5. **Ablage** (Projektordner, *das ist dein Punkt*): feste Fächer
   - Bescheid & Nebenbestimmungen
   - Antrag & Finanzplan
   - Angebote/Preisvergleiche
   - Schriftverkehr mit Behörde und Programmbüro
   - Media-Kits & Druckfreigaben
   - Pressespiegel
   - Nachweis

   Belege bleiben bei Finanzen, erscheinen hier aber **verlinkt**, damit nichts doppelt liegt.
6. **Nachweis**:
   - Kennzahlen sammeln sich von selbst (Angebote aus den Terminen, Besuchende aus den Abendzetteln, Beteiligte aus Deals/Verträgen)
   - Belegliste im Musterformat zum Herunterladen
   - Verwendungsnachweis vorausgefüllt (III und IV aus den Zahlen, I aus den Kennzahlen, II als Entwurf)

### 3.4 Verbindungen in die übrige App
- **Veranstaltung**: Feld „gehört zu Förderprojekt“. Dann erscheinen automatisch die Media-Kit-Aufgabe und bei der Webseiten-Freigabe und im Sharepic-Generator ein Häkchen „Förderhinweis (Wappen + Satz + Programmlogo) drauf?“.
- **Beleg**: Projekt gewählt → Aktenzeichen als Projektnummer automatisch auf dem Beleg. Bei Einkäufen das Feld „Preisvergleich“ (Link/Foto/Notiz).
- **Inventar**: Anschaffung aus Projekt → Kennzeichen + „zweckgebunden bis“. Warnung, wenn etwas vorher ausgemustert werden soll (Mitteilungspflicht 5.5).
- **Kalender/Erinnerungen**: Raten-Eingang, Jahresende-Warnung („noch X € nicht ausgegeben“).

### 3.5 Regeln je Geldgeber als Vorlage
Andere Geldgeber haben andere Regeln. Deshalb die Pflichten nicht fest einbauen, sondern als **Vorlage** („Land/Programm X“, „Stadt Duisburg“, „Stiftung …“). Beim Anlegen wählt man die Vorlage, und die Fristen und Checklisten kommen mit. Das passt zum vorhandenen Baustein-System.

---

## 4. Offene Fragen an Özkan

1. Name des Bereichs: „Förderprojekte“ oder „Projekte mit Fördermitteln“?
2. ~~Wer darf Förderprojekte anlegen?~~ **Entschieden 11.12.:** eigenes zuweisbares Recht, Finanzen immer, Knopf im Bereich Förderprojekte.
3. „Abschluss der Maßnahme“ ist der Tag, ab dem die 4 Wochen für die Wirkungsdaten laufen. Ist das das Ende der letzten Veranstaltung oder das Ende des Bewilligungszeitraums?
4. Soll Kim (Honorarkraft, Zugang „Projekt“) die Ablage des eigenen Projekts sehen, oder nur Aufgaben?
5. Wo sollen die Dateien der Ablage später wirklich liegen (Google Drive, eigener Server)? Das hängt an der Datenbank-Entscheidung.

## 5. Vorgeschlagene Reihenfolge (jeweils nach OK)

| Schritt | Inhalt | Aufwand (grob) |
|---|---|---|
| 1 | Umbenennen + „Neues Förderprojekt“ als **Blankovorlage** (Abschnitt 3.0): Stammdaten, Finanzierung mit Verlauf, Auszahlung, Finanzplan, Fristen-Liste, Pflichten-Liste, Kennzahlen, Belegregeln. Im Entwurf mit einem erfundenen Beispielprojekt | 4–5 h, in 2–3 Teilschritten |
| 1b | Recht „Förderprojekte anlegen“, Honorarkräfte mit/ohne Fördermittel, Honorarvertrag, Rechnungsweg, Budget in fünf Stufen, Erlaubt-Schalter je Art | 3–4 h |
| 1c | Status laufend/abgeschlossen: laufende Projekte je ein Reiter; abgeschlossene (Nachweis eingereicht) **nicht als Reiter, sondern als Liste** im Reiter „Abgeschlossene“, lesbar bis Ende der Aufbewahrung (Entscheidung Özkan 11.12.2026) | 1–2 h |
| 2 | Ablage mit festen Fächern | 2 h |
| 3 | Fristen & Pflichten automatisch als Aufgaben | 2–3 h |
| 4 | Veranstaltung ↔ Projekt, Media-Kit-Checkliste, Förderhinweis | 3 h |
| 5 | Belegliste-Export + vorausgefüllter Verwendungsnachweis | 3–4 h |
| 6 | Inventar-Zweckbindung, Preisvergleich bei Einkäufen | 1–2 h |
