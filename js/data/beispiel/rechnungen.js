// BEISPIELDATEN (erfunden, keine echten Personen): Rechnungen an Kund*innen. Für echte Daten wird diese Datei nicht geladen
// RE_VEREIN: Steuernummer und Registernummer sind Musterwerte. Solange sie dastehen, trägt jede Rechnung den Vermerk „MUSTER“.
const RE_VEREIN={stnr:'000/0000/0000',ustid:'',reg:'VR 0000'};
const REN=[{id:1,nr:'',st:'entwurf',am:'2026-11-19',leist:'2026-11-14',bis:'2026-12-03',name:'Beispiel Kunde GmbH',str:'Probestraße 2',plz:'54321',ort:'Beispielstadt',mail:'einkauf@kunde.example',ref:'',va:'',grund:'Muster: steuerfrei, den Grund legt die Steuerberatung fest',
 pos:[{n:'Technikmiete',m:2,e:'C62',p:100,s:'19'},{n:'Speisen und Getränke',m:10,e:'C62',p:12,s:'7'},{n:'Workshop',m:1,e:'LS',p:80,s:'0'}]}];
let reId=2;
