// BEISPIELDATEN (erfunden, keine echten Personen): mitglieder. Für echte Daten wird diese Datei nicht geladen
const MG=[
 {id:1,g:'verein',name:'Erika Mustermann',adr:'Musterstraße 1, 47053 Duisburg',mail:'erika@example.org',tel:'',seit:'2019-03-01',pos:'Vorstand'},
 {id:2,g:'verein',name:'Max Beispiel',adr:'Beispielweg 2, 47053 Duisburg',mail:'max@example.org',tel:'0203 000000',seit:'2021-06-15',pos:'Mitglied'},
 {id:3,g:'verein',name:'Lena Probe',adr:'Probeplatz 3, 47051 Duisburg',mail:'lena@example.org',tel:'',seit:'2023-01-10',pos:'Kassenprüfung'},
 {id:6,g:'verein',name:'Alex',adr:'',mail:'alex@example.org',tel:'',seit:'2020-02-01',pos:'Vorstand'},
 {id:4,g:'foerder',name:'Hans Muster',adr:'Musterallee 4, 47057 Duisburg',mail:'hans@example.org',tel:'',seit:'2022-05-01',summe:10,iv:'monatlich',
  zahl:['01','02','03','04','05','06','07','08','09'].map(k=>({d:'2026-'+k+'-05',b:10,w:'Überweisung',j:'2026',von:'alex',am:'05.'+k+'.2026'}))},
 {id:5,g:'foerder',name:'Beispiel GmbH',adr:'Industriestraße 5, 47053 Duisburg',mail:'info@example.org',tel:'',seit:'2024-02-01',summe:250,iv:'jährlich',
  zahl:[{d:'2026-01-20',b:250,w:'Überweisung',j:'2026',von:'alex',am:'20.01.2026'}]}];
// Die Beispiel-Zahlungen stehen auch unter Finanzen
MG.forEach(m=>(m.zahl||[]).forEach(z=>beiBuch(m,z)));
