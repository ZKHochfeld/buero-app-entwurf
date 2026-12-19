// BEISPIELDATEN (erfunden, keine echten Personen): cockpit. Für echte Daten wird diese Datei nicht geladen
const DOKUMENTE=[
 {id:1,titel:'Künstlervertrag Los Ejemplos',typ:'Vertrag',status:'unterschrieben',version:1,erstellt:'Mira',geprueft:'Alex',am:'2026-10-20, 14:30',bereich:'va',event:'Musterabend: Konzert mit Band',pflichtOk:true,snapshot:'Feste Momentaufnahme v1: Vertrag Nr. 00124 · Gage 450 € · Los Ejemplos GbR.'},
 {id:2,titel:'Tech-Rider Lesung',typ:'Dokumentprüfung',status:'in Prüfung',version:1,erstellt:'Automatik',geprueft:'',am:'2026-11-18, 21:14',bereich:'va',event:'Lesung: Geschichten aus Hochfeld',pflichtOk:true},
 {id:3,titel:'Kassenbericht Musterabend',typ:'Kassenbericht',status:'freigegeben',version:1,erstellt:'Mira',geprueft:'Alex',am:'2026-11-14, 23:40',bereich:'fi',event:'Musterabend: Konzert mit Band',pflichtOk:true},
 {id:4,titel:'Rechnung Los Ejemplos',typ:'Rechnung',status:'in Prüfung',version:1,erstellt:'Mira',geprueft:'',am:'2026-11-16, 10:10',bereich:'fi',event:'Musterabend: Konzert mit Band',pflichtOk:true},
 {id:5,titel:'Hygiene-Checkliste Spieleabend',typ:'Hygienedokumentation',status:'freigegeben',version:1,erstellt:'Sam',geprueft:'Sam',am:'2026-11-19, 17:45',bereich:'bg',event:'Spieleabend',pflichtOk:true}
];
let dokId=5;
const KI_LOG=[
 {id:1,was:'Tech-Rider ausgelesen und Prüfpunkte vorgeschlagen',quelle:'TechRider_Lesung.pdf',ergebnis:'Entwurf',am:'2026-11-18, 21:16',bereich:'va',event:'Lesung: Geschichten aus Hochfeld',pruefung:'offen',pruefer:''},
 {id:2,was:'Sharepic-Text formuliert',quelle:'Veranstaltungsdaten und Bandinfo',ergebnis:'Vorschlag',am:'2026-11-18, 16:40',bereich:'oe',event:'Musterabend: Konzert mit Band',pruefung:'übernommen',pruefer:'Jona'},
 {id:3,was:'Mögliche Aufgaben aus Tech-Rider vorgeschlagen',quelle:'Rider und Inventarabgleich',ergebnis:'angelegte Aufgabe',am:'2026-11-19, 09:00',bereich:'va',event:'Musterabend: Konzert mit Band',pruefung:'geprüft',pruefer:'Mira'}
];
let kiId=3;
const GASTRO_BEWEGUNGEN=[
 {typ:'Wareneingang',ware:'Tonic Water',menge:'6 Kisten',am:'2026-11-18, 15:20',von:'Sam',grund:'Lieferung übernommen',wert:'Warenwert 72 € · Pfand 19,20 €'},
 {typ:'Schwund',ware:'Pils',menge:'2 Flaschen',am:'2026-11-14, 23:15',von:'Sam',grund:'Bruch beim Abräumen',wert:'Warenwert 4,80 € · Pfand 0,16 €'},
 {typ:'Inventur',ware:'Barlager',menge:'gezählt',am:'2026-11-18, 18:00',von:'Sam',grund:'Wöchentliche Inventur',wert:'Abweichung dokumentiert'}
];
const HYGIENE=[
 {id:1,typ:'Öffnungscheckliste',event:'Spieleabend',datum:'2026-11-19',person:'Sam',ergebnis:'ok',punkte:'Hände, Kühlschrank, Flächen, Allergenkarten geprüft'},
 {id:2,typ:'Temperaturprotokoll',event:'Spieleabend',datum:'2026-11-19',person:'Sam',ergebnis:'5,2 °C',punkte:'Kühlschrank Theke'},
 {id:3,typ:'Reinigungsprotokoll',event:'Musterabend',datum:'2026-11-14',person:'Sam',ergebnis:'ok',punkte:'Theke, Spülbereich und Abfall abgeschlossen'}
];
