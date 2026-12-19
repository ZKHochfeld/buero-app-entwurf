// BEISPIELDATEN (erfunden, keine echten Personen): Beispiel-Verleihe. Für echte Daten wird diese Datei nicht geladen.
// Wird von js/views/inventar-verleih.js aufgerufen, nur im Klick-Entwurf.
function beispielVerleih(){const ding=id=>INV.find(x=>x.id===id)||{};const b=(id,m)=>{const x=ding(id);return {aid:x.assetId,n:x.n,m,zAus:'gut',zurueck:false,zZur:'',rueckAm:'',rueckVon:''}};
 VLG.push({id:1,nr:'VL-0001',an:'Ayse Demir',org:'Kulturverein Hochfeld',kontakt:'kultur@example.org',zweck:'Straßenfest',ab:'2026-11-12',bis:'2026-11-17',gebuehr:0,notiz:'',von:'deniz',vonName:'Deniz',am:'2026-11-12',posten:[b(3,4),b(4,1)],status:'verliehen'},
  {id:2,nr:'VL-0002',an:'Marco',org:'',kontakt:'0157 1234567',zweck:'Geburtstag im Hof',ab:'2026-11-18',bis:'2026-11-21',gebuehr:20,adresse:'Musterstraße 1, 47053 Duisburg',notiz:'Kabel liegen in der Kiste',von:'mira',vonName:'Mira',am:'2026-11-18',posten:[b(2,1)],status:'verliehen'});vlId=3;vlRechnungAnlegen(VLG[1])}
