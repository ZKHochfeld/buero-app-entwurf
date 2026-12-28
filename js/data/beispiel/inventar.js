// BEISPIELDATEN (erfunden, keine echten Personen): inventar. Für echte Daten wird diese Datei nicht geladen
const INV=[
 {id:1,k:'Bühne',n:'Bühne (4 × 3 m, Elemente)',m:1,o:'Lager Keller',res:[{d:'2026-11-28',z:'Nachbarschaftsfest (Foodtruck)',p:'deniz'}]},
 {id:2,k:'Tontechnik',n:'Musikanlage (2 Boxen, Mischpult)',m:1,o:'Saal, Technikschrank',pr:'2027-02-15',res:[{d:'2026-11-27',z:'Lesung',p:'mira'}]},
 {id:3,k:'Möbel',n:'Biertischgarnituren',m:10,o:'Lager Hof',res:[{d:'2026-11-21',z:'Verliehen an Nachbarschaftsverein (Vertrag „Nur Equipment“)',p:'deniz'}]},
 {id:4,k:'Zelt und Draußen',n:'Pavillon 3 × 3 m',m:2,o:'Lager Hof',res:[{d:'2026-11-28',z:'Nachbarschaftsfest (Foodtruck)',p:'deniz'}]},
 {id:5,k:'Strom und Kabel',n:'Kabeltrommel 25 m',m:2,o:'Lager Keller',res:[],pr:'2026-11-25'},
 {id:6,k:'Fahrzeug',n:'Foodtruck',m:1,o:'Hof',res:[{d:'2026-11-28',z:'Nachbarschaftsfest',p:'deniz'}]},
 {id:7,k:'Tontechnik',n:'Gesangsmikrofon',m:2,o:'Saal, Technikschrank',res:[]},
 {id:8,k:'Videotechnik',n:'Beamer',m:1,o:'Büro',res:[]},
 {id:9,k:'Lichttechnik',n:'Scheinwerfer (LED)',m:4,o:'Saal',res:[],st:'reparatur'},
 {id:10,k:'Küche',n:'Kaffeemaschine',m:1,o:'Küche',res:[]},
 {id:11,k:'Geschirr und Gläser',n:'Einwegteller (Verbrauch)',m:120,mb:100,o:'Küche, Regal 2',res:[]}];
INV.push({id:12,k:'Geschirr und Gläser',n:'Einwegbecher (Verbrauch)',m:200,mb:150,o:'Küche, Regal 2',res:[]});
INV.push({id:13,k:'Geschirr und Gläser',n:'Pommesschalen (Verbrauch)',m:170,mb:150,o:'Foodtruck, Fach unten',res:[]});
INV.push({id:14,k:'Küche',n:'Fritteuse',m:1,o:'Foodtruck',res:[]},{id:15,k:'Küche',n:'Kochtopf 10 l',m:2,o:'Küche, Regal 1',res:[]},{id:16,k:'Küche',n:'Löffel, Kellen und Zangen (Kiste)',m:1,o:'Foodtruck, Schublade',res:[]});
INV.push({id:17,k:'Fahrzeug',n:'Vereinsauto',m:1,o:'Hof',res:[]});
const FB=[{d:'2026-11-18',fz:17,von:'sam',km1:48210,km2:48236,zweck:'Einkauf Großmarkt (Bar und Gastronomie)'}];
const PREIS={2:1200,5:45,7:110,8:900,9:150,10:350,11:0.12,12:0.08,13:0.05};
// Pruefungen fest im Haus (Oezkan 13.12.2026): wie die Kabeltrommel, aber ohne Inventareintrag; gehoert zur Haustechnik (Reiter „Pruefungen“)
const PRFH=[{id:'h1',n:'Licht im Saal',o:'Saal',pr:'2026-11-14',prLog:[]}];let prfhNr=2;
