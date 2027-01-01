// BEISPIELDATEN (erfunden, keine echten Personen): nachrichten. Für echte Daten wird diese Datei nicht geladen
// Nachrichten (Entscheidung Oezkan 08.12.2026): an Alle, an einen oder mehrere Bereiche oder an einzelne Personen.
// Alle duerfen an alle schreiben, auch Thekenkraefte. „Lesen bestaetigen“ mit Frist: dann oben bei den Aufgaben nur der Knopf „Gelesen“.
// n.ges = geoeffnet, n.gel = gelesen/bestaetigt (je Person mit Datum), n.dat = angehaengte Datei geoeffnet (vorher geht „Gelesen“ nicht, Özkan 01.01.2027)
const NA=[{id:1,von:'sam',an:{alle:false,b:['bg'],p:['mira','deniz']},t:'Neue Hygieneregeln an der Theke',am:'2026-11-17',best:true,frist:'2026-11-27',datei:'Hygieneregeln_Theke_2026.pdf',ges:{mira:1},gel:{mira:'2026-11-18'},
 text:'Hallo zusammen,\n\nab sofort gilt an der Theke:\n1. Vor Schichtbeginn und nach jeder Pause Hände waschen.\n2. Gläser nur in der Spülmaschine spülen, nicht im Handwaschbecken.\n3. Offene Lebensmittel abdecken und mit Datum beschriften.\n4. Zu Schichtbeginn die Kühlschrank-Temperatur auf dem Zettel eintragen (höchstens 7 °C).\n5. Wer krank ist (Durchfall, Fieber), arbeitet nicht an der Theke und sagt Bescheid.\n\nDie ausführlichen Regeln hängen als Datei an. Bitte lesen und bestätigen.\n\nSam'},
 {id:2,von:'alex',an:{alle:true,b:[],p:[]},t:'Büro über Weihnachten zu',am:'2026-11-16',best:false,frist:'',datei:'',ges:{},gel:{},
 text:'Vom 23.12. bis 2.1. ist das Büro zu. Dringendes bitte in den Bereich schreiben, der zuständig ist.'}];
let naNr=2;
