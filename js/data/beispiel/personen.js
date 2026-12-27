// BEISPIELDATEN (erfunden, keine echten Personen): personen. Für echte Daten wird diese Datei nicht geladen
const P=[
 {id:'alex',name:'Alex',info:'Admin'},{id:'deniz',name:'Deniz'},{id:'mira',name:'Mira',anst:'ang'},{id:'sam',name:'Sam',anst:'ehr',tel:'0170 0000000',mail:'sam@example.org',gern:'Theke, Aufbau',zeit:'Freitag und Samstag abends',ok:{von:'alex',am:'01.11., 10:00'}},{id:'jona',name:'Jona'},
 {id:'nele',name:'Nele',anst:'ang',info:'Thekenkraft',zugang:'einsatz',fach:'Theke',lohn:13.9,ausw:'ueb',kinh:'Nele Beispiel',iban:'DE89 3704 0044 0532 0130 00'},{id:'bora',name:'Bora',info:'Sicherheit',zugang:'einsatz',fach:'Sicherheit'},{id:'kim',name:'Kim',info:'Honorarkraft',zugang:'projekt',proj:['Projekt Nachbarschaft (Fördermittel)']}];
const B=[
 {id:'vm',name:'Vermietung',k:'VM'},{id:'va',name:'Veranstaltungen',k:'VA'},{id:'bg',name:'Bar und Gastronomie',k:'BG'},
 {id:'fi',name:'Finanzen',k:'FI',s:1},{id:'fm',name:'Förderprojekte',k:'FM'},{id:'pe',name:'Personal',k:'PE',s:1},
 {id:'mi',name:'Mitglieder',k:'MI',s:1},{id:'oe',name:'Öffentlichkeitsarbeit',k:'ÖA'},{id:'ep',name:'E-Mail und Post',k:'EP'},
 {id:'ht',name:'Haus und Technik',k:'HT'},{id:'vb',name:'Verein und Behörden',k:'VB'},{id:'ft',name:'Foodtruck',k:'FT'},
 {id:'kj',name:'Kinder und Jugend',k:'KJ'}];
const M=[
 ['vm','deniz','zuständig',1],['vm','mira','Vertretung',1],['va','mira','zuständig',1],['va','jona','Vertretung',0],
 ['bg','sam','zuständig',1],['fi','alex','zuständig',1],['pe','alex','zuständig',1],['mi','alex','zuständig',1],
 ['oe','jona','zuständig',1],['ep','deniz','zuständig',0],['ht','jona','zuständig',1],['ht','sam','Vertretung',0],
 ['vb','alex','zuständig',1],['ft','deniz','zuständig',1],['ft','mira','Vertretung',1],['kj','sam','zuständig',1]
].map(x=>({b:x[0],p:x[1],r:x[2],seit:'2026-11-02',status:'aktiv'}));
M.push({b:'pe',p:'mira',r:'zuständig',seit:'2026-11-18',status:'angefragt'});
// Nachweise (erfunden): ga = Bescheinigung vom Gesundheitsamt, ver = Belehrung im Verein, ka = Kassen-Einweisung. Siehe js/views/nachweise.js
const NW={mira:{ga:[{am:'2024-02-14',von:'alex'}],ver:[{am:'2024-12-03',von:'deniz'}],ka:[{am:'2026-03-12',von:'alex'}]},nele:{ka:[{am:'2026-11-05',von:'alex'}]},sam:{ver:[{am:'2026-11-05',von:'deniz'}],ka:[{am:'2026-11-05',von:'alex'}]},
 alex:{ka:[{am:'2026-03-12',von:'deniz'}]},deniz:{ka:[{am:'2026-03-12',von:'alex'}]}},NWS={theke:false,ehr:''};
// Führungszeugnis (§ 72a SGB VIII, Stufe 2 – erst klären): nur wer, eingesehen am, von wem. Kein Zeugnis, keine Kopie, kein Inhalt.
const FZ=[{p:'sam',am:'2026-11-05',von:'alex'},{p:'mira',am:'',von:''},{p:'jona',am:'2026-03-02',von:'alex',ende:'2026-08-14'}];
M.push({b:'ep',p:'sam',r:'Vertretung',seit:'2026-11-19',status:'gefragt',von:'deniz'});

