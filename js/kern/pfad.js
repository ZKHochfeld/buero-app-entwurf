// Pfad oben (Brotkrumen): woher man kam
function evZiel(e){return (modAus(e.b)?null:e.b)||({va:'va',rb:modAus('vm')?'va':'vm'})[e.cal]||null}
// Brotkrumen: erster Teil = woher man kam (eine Regel fuer alle Seiten, Fund Oezkan 07.12.2026: „Weg muss zum Klick passen“)
const VON_N={nachrichten:'Nachrichten',ueberblick:'Überblick',start:'Aufgaben',kalender:'Kalender',bereiche:'Bereiche',module:'Module',cockpit:'Arbeitslage',einkauf:'Einkauf',runde:'Büro-Runde',kiprot:'KI-Protokoll',foodtruck:'Foodtruck',inventar:'Inventar',externe:'Externe und Ehrenamtliche',eapq:'Quittung Ehrenamtspauschale',einsaetze:'Meine Einsätze',zeiten:'Meine Zeiten',uebergabe:'Übergabe',projekt:'Mein Projekt',suche:'Suche',satzung:'Satzung und Beitragsordnung',protokolle:'Protokolle und Beschlüsse',protokoll:'Protokoll',hilfe:'So geht’s'};
// Vertrag und Abrechnung: vom Deal aus "Deal und Vertrag", sonst woher man kam (z. B. Bereiche › Finanzen)
function vtVonCrumb(e){return S.vertVon?vonCrumb(S.vertVon):'<button class="link" data-act="deal" data-ev="'+e.i+'">Deal und Vertrag</button>'}
function vonCrumb(o,b){o=o||{};if((o.v==='bereich'&&modAus(o.b))||MODULE.some(m=>!m.an&&m.views.includes(o.v)))o={};if(modAus(b))b=null;if(zg()==='einsatz'&&(o.v==='bereich'||o.v==='bereiche'))return '<button class="link" data-act="nav" data-v="theke">Bar und Gastronomie</button>';const bL=b?' › <button class="link" data-act="bereich" data-b="'+b+'">'+esc(bb(b).name)+'</button>':'',
  t=o.v==='aufgabe'&&A.find(x=>x.id===o.a);
 if(o.v==='bereich'&&o.b)return '<button class="link" data-act="nav" data-v="bereiche">Bereiche</button> › <button class="link" data-act="bereich" data-b="'+o.b+'">'+esc(bb(o.b).name)+'</button>';
 if(t)return '<button class="link" data-act="aufgabe" data-id="'+t.id+'">'+esc(t.t)+'</button>';
 if(o.v==='deal'&&E[o.ev])return '<button class="link" data-act="deal" data-ev="'+o.ev+'">Deal und Vertrag</button>';
 // 10.12.2026: aus dem Fenster „Meine Zeiten“ gekommen → Brotkrume führt dorthin zurück (Fenster wieder offen)
 if(o.v==='kalender'&&o.zf)return '<button class="link" data-act="nav" data-v="kalender">Kalender</button> › <button class="link" data-act="nav" data-v="zeiten">Meine Zeiten</button>';
 if(VON_N[o.v])return '<button class="link" data-act="nav" data-v="'+o.v+'">'+VON_N[o.v]+'</button>'+(['ueberblick','start','bereiche'].includes(o.v)?bL:'');
 return '<button class="link" data-act="nav" data-v="start">Aufgaben</button>'+bL}
// Kalendereintrag, der zu einem Vorgang gehoert (gleicher Anfang vor dem Doppelpunkt, z. B. „Musterabend 14.11.:“): direkt zum Vorgang statt zum Bereich
function evVorgangTitel(e){if(!e.b||e.t.indexOf(':')<1)return null;const p=e.t.split(':')[0]+':';return A.find(a=>!a.parent&&a.b===e.b&&a.t.startsWith(p))||null}
