// Ansicht: vorgang-bausteine

// Bausteine (Entwurf Veranstaltungs-Vorlagen_Bausteine_ENTWURF.md): an jedem Vorgang wählbar. Teilaufgaben entstehen ohne Person,
// Fristen relativ zum Termin (T-14 = 14 Tage vorher), alle Fristen sind Vorschläge. S=Schritt, E=Einsatz, A=Anforderung (Klären), P=Packliste, H=Hinweis
const BAUST=[
 {k:'G',n:'Grundlage',h:'Ort, Zeitleiste, Ankündigung, Sharepic, Infoblatt, Nachbericht',i:[
  ['S','Ort festlegen; Raumbelegung im Kalender prüfen','va',-60],['S','Zeitleiste des Tages anlegen: Aufbau, Probe/Soundcheck, Einlass, Beginn, Ende, Abbau','va',-21],
  ['S','Ankündigungstext schreiben und Termin für die Webseite freigeben','oe',-21],['S','Sharepic erstellen (Generator in der App oder Team-Canva)','oe',-14],
  ['S','Infoblatt für Künstler*innen, Veranstalter oder Gäste erstellen (ohne Beträge)','va',-7],['S','Nachbericht schreiben','va',7]]},
 {k:'K',n:'Theke',h:'Bestand, Thekenkasse, Abendzettel, Thekenkraft',i:[
  ['S','Getränke- und Verbrauchsbestand prüfen, Einkauf anlegen','bg',-7],['S','Thekenkasse mit Wechselgeld vorbereiten, PayPal POS bereitlegen','bg',-1,{mit:'E',t:'Theke- und Abendkasse mit Wechselgeld vorbereiten, PayPal POS bereitlegen'}],
  ['S','Abendzettel drucken','bg',0],['E','Theke','bg','theke','Theke'],
  ['H','„Kasse abrechnen“ entsteht nach der Veranstaltung von selbst bei Finanzen.',3]]},
 {k:'E',n:'Eintritt und Einlass',h:'Eintritt klären (auch: Künstler*in nimmt ihn selbst, ohne Vertrag), Abendkasse, Einlass',i:[
  ['S','Eintritt klären: Höhe, wer kassiert, wer ihn bekommt (auch möglich: die Künstler*in nimmt den Eintritt selbst, ohne Vertrag)','va',-28,{ohne:'B'}],
  ['S','Abendkasse mit Wechselgeld vorbereiten, PayPal POS bereitlegen','fi',-1,{ohne:'K'}],['E','Einlass und Abendkasse','va','kasse'],
  ['S','Bekommt die Künstler*in den Eintritt: Quittung an Finanzen','va',7],
  ['H','Nimmt die Künstler*in den Eintritt selbst, entfällt unsere Abendkasse. Den Einlass trotzdem besetzen.',2]]},
 {k:'S',n:'Schichten und Helfer*innen',h:'Aufbau, Abbau, Helfer*innen suchen',i:[
  ['S','Helfer*innen ansprechen (Zusage: angefragt, zugesagt, abgesagt)','va',-14],['E','Aufbau','va','aufbau'],['E','Abbau und Aufräumen','va','abbau'],
  ['S','Offene Einsätze kurz vorher noch einmal sichtbar machen („Hilfe anfordern“)','va',-3]]},
 {k:'B',n:'Künstler*innen',h:'Band, Lesende, Moderation: Absprache, Technikwünsche, Essen, Betreuung',i:[
  ['S','Absprache mit den Künstler*innen: Gage oder Eintritt (Höhe, wer kassiert, wer ihn bekommt), Betreuung, Technikwünsche (Deal)','va',-42],['S','Technikwünsche bzw. Tech-Rider anfordern','va',-28],
  ['S','Essen und Getränke für Künstler*innen und Moderation: wie viele, vegetarisch oder vegan','bg',-3],['E','Betreuung der Künstler*innen am Abend','va','betreuung'],
  ['H','„Tech-Rider prüfen“ entsteht von selbst, sobald die Mail eingeht.',1]]},
 {k:'M',n:'GEMA',h:'bei Livemusik oder Musik vom Band',i:[
  ['S','Bei der GEMA anmelden (je früher desto besser)','va',-14],['S','Setlist von der Künstler*in anfordern','va',-7],
  ['S','Setlist und Einnahmen bei der GEMA melden (spätestens 3 Wochen danach, die Setlist kann auch die Künstler*in einreichen)','va',21],['S','GEMA-Rechnung an Finanzen weitergeben','va',14],
  ['A','Auch GEMA-freie Musik anmelden und die Setlist einreichen („als GEMA-frei melden“)','va',-14],
  ['H','Ohne Livemusik und ohne Musik vom Band ist keine GEMA nötig. Spielen Musiker*innen ohne Gage, gibt es eventuell 10 % Benefiznachlass (prüfen).',0]]},
 {k:'Ü',n:'KSK',h:'bei Gage an selbstständige Künstler*innen',i:[
  ['S','Unter „GEMA & KSK“ eintragen: Künstler*in, Gage-Art, Gage','va',7],
  ['A','Ist der Verein KSK-abgabepflichtig, zählt ausgezahlter Eintritt mit? (Steuerberatung)','fi',30],
  ['H','Die Jahresmeldung an die Künstlersozialkasse (bis 31.03.) macht Finanzen gesammelt, nicht je Termin.',0]]},
 {k:'T',n:'Technik und Bühne',h:'Mikrofone, Ton, Licht, Beamer, Bühne, Tontechnik extern',i:[
  ['S','Technik klären: Mikrofone (wie viele, Funk oder Kabel, Ständer), Ton, Licht, Beamer','ht',-14],['S','Technik-Blatt erstellen (ohne Beträge)','ht',-7],
    ['E','Ton','ht','technik','Einsatz','Ton'],
  ['P','Mikrofone, Ständer, Kabel'],['P','Beamer (VT-054) und Leinwand (VT-055)'],['P','Bühne 6×4 m (VT-056), Molton (VT-057), Podestfläche (VT-058)'],['P','Rednerpult (VT-063, prüfen)'],
  ['H','Intern besetzen oder unter „Extern anfragen …“ die Tontechnik anfragen.',2]]},
 {k:'D',n:'Draußen',h:'Strom, Pavillons, Wetter',i:[
  ['A','Stromanschluss vor Ort: welche Steckdose, wie weit entfernt?','ht',-14],['S','Wetter prüfen, Plan B bei Regen festlegen','va',-2],
  ['P','Faltpavillons (HA-017 bis HA-021), Kabeltrommel'],['H','Arbeiten am Strom nur durch eine Elektrofachkraft.',0]]},
 {k:'V',n:'Versammlung anzeigen',h:'bei Kundgebung oder Gedenken unter freiem Himmel',i:[
  ['S','Versammlung bei der Kreispolizeibehörde anzeigen: spätestens 48 Stunden vor der Einladung, also vor der Ankündigung','vb',-28],
  ['A','Zuständige Stelle in Duisburg; gilt ein Gedenken im Freien als Versammlung?','vb',-28]]},
 {k:'F',n:'Filmvorführung',h:'Lizenz für die öffentliche Vorführung',i:[['A','Lizenz für die öffentliche Filmvorführung klären','va',-28]]},
 {k:'A',n:'Auswärts',h:'Absprachen am Ort, Transport',i:[
  ['S','Ansprechperson und Absprachen am Ort klären: Zufahrt, Aufbauzeit, Strom, Wasser','va',-21],['S','Packliste zusammenstellen, Transport planen','va',-3],
  ['H','Den Platz vorher fotografieren lassen.',0]]},
 {k:'FT',n:'Foodtruck',h:'Foodtruck dazubuchen: Anfrage an das Foodtruck-Team',i:[]}];
const tPlus=(t,m)=>{const p=(t||'18:00').split(':').map(Number);let x=((p[0]*60+p[1]+m)%1440+1440)%1440;return String(x/60|0).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
