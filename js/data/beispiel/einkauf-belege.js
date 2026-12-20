// BEISPIELDATEN (erfunden, keine echten Personen): einkauf-belege. Für echte Daten wird diese Datei nicht geladen
let invId=100,ekId=1;
const EK=[
 {id:ekId++,n:'Kabeltrommel 25 m',m:1,grund:'kaputt (Kabel beschädigt)',quelle:'Inventar',o:'Lager Keller',von:'jona',am:'17.11.'},
 {id:ekId++,n:'Müllbeutel, groß',m:2,grund:'Packungen fast leer',quelle:'eingetragen',o:'',von:'sam',am:'18.11.'}];
// Belege (Vorschlag 2 und 3): Wer einkauft, sagt die Veranstaltung; Finanzen legt Topf und Kategorie fest und übernimmt. Keine KI.
let belId=1;
const BEL=[{id:belId++,n:'Getränke (Großmarkt)',betrag:80,teile:[{zweck:'Bar und Gastronomie',va:'Ohne Veranstaltung (laufender Betrieb)',b:60},{zweck:'Kinder und Jugend (Fördermittel)',va:'Ohne Veranstaltung (laufender Betrieb)',b:20}],bez:'Auslage (eigenes Geld)',rdat:'2026-11-18',empf:'Großmarkt',datei:'bon_getraenke.jpg',von:'mira',am:'18.11.',st:'zu prüfen',pos:[['Cola 24 x 0,33 l',22.8],['Apfelschorle 24 x 0,5 l',25.2],['Mineralwasser 12 x 1 l',12],['Apfelsaft 10 x 1 l',20]]}];
BEL.push({id:belId++,n:'Putzmittel (Drogerie)',betrag:14.9,teile:[{zweck:'Bar und Gastronomie',va:'Ohne Veranstaltung (laufender Betrieb)',b:14.9}],bez:'Barkasse',rdat:'2026-11-12',empf:'Drogerie',datei:'bon_putzmittel.jpg',von:'mira',am:'12.11.',st:'zu prüfen'});
