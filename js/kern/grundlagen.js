// Grundlagen: Einstellungen, Zustand (S), Hilfsfunktionen, Rechte, Meldungen, Navigation
const HEUTE='2026-11-19';
function naEmpf(n){const r=new Set();if(n.an.alle)P.forEach(x=>r.add(x.id));
 n.an.b.forEach(b=>{M.filter(m=>m.b===b&&m.status==='aktiv').forEach(m=>r.add(m.p));if(b==='bg')P.filter(x=>machtEin(x.id)&&x.fach==='Theke').forEach(x=>r.add(x.id))});
 n.an.p.forEach(x=>r.add(x));r.delete(n.von);return [...r]}
const naFuer=n=>naEmpf(n).includes(S.me),naOffen=n=>n.best&&naFuer(n)&&!n.gel[S.me];
function naAnTxt(n){const l=[];if(n.an.alle)l.push('Alle');n.an.b.forEach(b=>l.push(bb(b).name));n.an.p.forEach(x=>l.push(pn(x)));return l.join(', ')}
// Fuer die Glocke: neu (noch nicht geoeffnet) oder Frist naht und noch nicht bestaetigt
function naGlocke(){return NA.filter(n=>naFuer(n)&&(!(n.ges||{})[S.me]||(naOffen(n)&&n.frist&&n.frist<=dPlus(HEUTE,2)))).map(n=>({n,t:naOffen(n)&&(n.ges||{})[S.me]?'Bitte bis '+fd(n.frist)+' lesen und bestätigen: '+n.t:'Nachricht von '+pn(n.von)+': '+n.t}))}
// Kasten oben auf der Startseite: Nachrichten, die man lesen und bestaetigen soll
function naBox(){const l=NA.filter(naOffen);if(!l.length)return '';
 return '<section class="panel" style="margin:12px 0;border-left:4px solid var(--warn,#d9a400)"><h2 style="margin-top:0">Bitte lesen und bestätigen</h2><ul class="list">'+
  l.map(n=>'<li><button class="go" data-act="na" data-id="'+n.id+'">'+esc(n.t)+'</button><div class="muted" style="font-size:.8125rem">von '+esc(pn(n.von))+(n.frist?' · bis '+fd(n.frist):'')+'</div></li>').join('')+'</ul></section>'}
// Admin ist, wer auf der Liste steht oder in Finanzen ist (Entscheidung Oezkan 07.12.2026), seit 01.01.2027 als Regel „adm“ schaltbar
const ADMINS=['alex'],isAdm=p=>!!p&&(ADMINS.includes(p)||regel('adm')&&M.some(m=>m.b==='fi'&&m.p===p&&m.status==='aktiv'));
// Sonderwerkzeuge (Gerichte/Portionen, Prüftermine, Barlager, Sharepics, Führungszeugnisse, Fördermitglieder, Anwesenheit, Fahrtenbuch):
// in echt nur Özkan und Lena, im Entwurf steht Alex für beide. Alle anderen sehen sie nicht.
// Ausnahme (Özkan, 07.12.2026): Gerichte und Einsatz-Planung sieht auch der Bereich Foodtruck (und Finanzen), Code canFt().
// Dazu alle aus Finanzen, weil Finanzen alles sieht (Entscheidung Oezkan 07.12.2026).
// 08.12.2026: KI-Protokoll nach Vorbild Büro-KI-Prompt 4.5/4.6 – was die KI vorbereitet hat und was ein Mensch daraus gemacht hat.
// Einträge werden nicht nachträglich umgeschrieben; nur die menschliche Prüfung (Stand, wer, wann) kommt dazu.
const KIP=[],KIST=['zu prüfen','übernommen','verworfen'];let kipId=1;
function KIPL(){if(!KIP.ok){KIP.ok=1;const f=re=>A.find(a=>!a.parent&&re.test(a.t)),r=A.find(a=>a.rider&&/^Musterabend 14\.11\.: Tech-Rider/.test(a.t)),g=f(/^Raumanfrage Geburtstagsfeier/),v=f(/^Verwendungsnachweis/);
  if(r)KIP.push({id:kipId++,art:'rider',t:'Tech-Rider ausgewertet',am:'12.11.2026, 10:12',von:'mira',b:'va',a:r.id,was:'Tech-Rider gelesen und mit dem Inventar verglichen',quelle:'Tech-Rider im Vorgang',erg:'Entwurf: was fehlt, dazu Vorschläge für Teilaufgaben',verl:'nicht verifiziert',stand:'übernommen',pv:(r.rider&&r.rider.okVon)||'mira',pam:'12.11.2026, 11:40'});
  if(v)KIP.push({id:kipId++,t:'Frist im Förderbescheid gefunden',am:'16.11.2026, 09:05',von:'jona',b:'fm',a:v.id,was:'Förderbescheid gelesen und die Frist für den Verwendungsnachweis herausgesucht',quelle:'Förderbescheid, Seite 2 (Datei im Vorgang)',erg:'Frist 28.11.2026 (Frist von außen), Aufgabe vorgeschlagen',verl:'belegt',stand:'übernommen',pv:'jona',pam:'16.11.2026, 09:30'});
  if(g)KIP.push({id:kipId++,t:'Antwort auf Raumanfrage entworfen',am:'18.11.2026, 16:20',von:'deniz',b:'vm',a:g.id,was:'Antwort-Mail an die Mieterin entworfen: Raum frei, Vortreffen anbieten',quelle:'Anfrage-Mail und Raumbelegung im Kalender',erg:'Entwurf einer E-Mail, nicht versendet',verl:'Annahme',stand:'zu prüfen'})}
 return KIP}
function kiLog(o){KIPL();const x=Object.assign({id:kipId++,am:now(),von:S.me,stand:'zu prüfen'},o);KIP.unshift(x);return x}
function kiDone(m,st){const x=KIPL().find(k=>k.stand==='zu prüfen'&&Object.keys(m).every(q=>k[q]===m[q]));if(x){x.stand=st;x.pv=S.me;x.pam=now()}}
const WZ=['alex'],wz=()=>!!S.me&&(WZ.includes(S.me)||ADMINS.includes(S.me)||M.some(m=>m.b==='fi'&&m.p===S.me&&m.status==='aktiv'));
function T(o){const a=Object.assign({id:++nid,seit:HEUTE,blk:null,parent:null,p:'',frist:'',fs:'offen',art:'Büro',z:'',grund:'',k:[],pack:null,datum:'',von:'',bis:'',notiz:'',wv:'',wvText:'',ks:'',log:[],ext:null,fach:'',rider:null,rechnung:null,kasse:null,mit:[],erl:'einer',done:{},rem:'',remAn:'zust',ersteller:'',inv:null,hilfe:[],pflicht:null},o);A.push(a);return a}
const KS=['–','Eigenveranstaltung','Vermietung','Projekt Nachbarschaft (Fördermittel)','Kinder und Jugend (Fördermittel)','Bar und Gastronomie','Foodtruck','Verein allgemein'];
// Getränkekarte und Lager der Bar, übernommen aus „Kalkulation Getränke“ (Stand 29.10.2026). Gerechnet wird jetzt in der App (Reiter „Kalkulation“).
const BKAT=['Cocktails','Longdrinks','Shots','Specials','Bier','Wein und Sekt','Softdrinks und Säfte']
// Einzelgetränke ohne Rezept (kein Zutaten-Feld, kein „Rezept drucken“)
const BOHNE=['Shots','Bier','Wein und Sekt','Softdrinks und Säfte'];
const ZS={1:'mit Konservierungsstoff',2:'mit Farbstoff',3:'mit Antioxidationsmittel',4:'mit Süßungsmittel Saccharin',5:'mit Süßungsmittel Cyclamat',6:'mit Süßungsmittel Aspartam, enth. Phenylalaninquelle',7:'mit Süßungsmittel Acesulfam',8:'mit Phosphat',9:'geschwefelt',10:'chininhaltig',11:'coffeinhaltig'};
const eur=v=>v.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const VB=[];
// Gruppen fuers Inventar (zum Aufklappen); jede Kategorie gehoert zu genau einer Gruppe (Entscheidung Oezkan 07.12.2026)
const IGR=[['Technik',['Tontechnik','Lichttechnik','Videotechnik','Foto und Video','Strom und Kabel']],['Bühne und Musik',['Bühne','Musikinstrumente']],
 ['Küche und Theke',['Küche','Theke','Geschirr und Gläser','Kasse']],['Möbel',['Möbel']],['Draußen',['Zelt und Draußen']],
 ['Haus und Werkzeug',['Werkzeug','Reinigung','Haustechnik','Sicherheit']],['Spiel und Basteln',['Spiel und Sport','Basteln']],['Büro und Werbung',['Büro und IT','Werbemittel']],['Fahrzeuge',['Fahrzeug']]];
const KAT=['Tontechnik','Lichttechnik','Videotechnik','Bühne','Strom und Kabel','Küche','Theke','Geschirr und Gläser','Kasse','Möbel','Werkzeug','Reinigung','Sicherheit','Haustechnik','Zelt und Draußen','Fahrzeug','Spiel und Sport','Musikinstrumente','Basteln','Foto und Video','Werbemittel','Büro und IT'];
const BEZ=['Barkasse','Auslage (eigenes Geld)','Karte des Vereins','Überweisung (Rechnung)'];
const FACH=['Ton','Licht','Theke','Sicherheit','Fotografie','Aufbau','Sonstiges'];
const exN=id=>{const e=EX.find(x=>x.id===id);return e?e.n:''};

// Frist eines Vorlagen-Schritts: Tage-Abstand zum Termin, nie vor heute
function vlFrist(i,dd){if(typeof i.tg!=='number'||!dd)return dd;const f=dPlus(dd,i.tg);return f<HEUTE?HEUTE:f}

// Mitglieder in zwei Gruppen. Nur erfundene Beispiele – echte Daten liegen auf der geschützten Seite.
const IV={monatlich:12,'vierteljährlich':4,'halbjährlich':2,'jährlich':1},POS=['Mitglied','Vorstand','Kassenprüfung'];
const dLang=d=>d?d.split('-').reverse().join('.'):'–';

const TAGE=['Mo','Di','Mi','Do','Fr','Sa','So'];
// Wer ist an einem Tag da? (Rückmeldung Team 08.12.2026) Andere sehen nur da / abwesend / Einsatz, keine genauen Zeiten und keine Gründe.
function zeitTag(pid,ds){const wt=TAGE[(new Date(ds+'T12:00').getDay()+6)%7];
 return {ur:E.some(e=>e.cal==='ur'&&!e.weg&&e.p===pid&&e.d<=ds&&(e.ende||e.d)>=ds),ein:A.filter(a=>isEinsatz(a)&&a.datum===ds&&a.fs!=='abgesagt'&&a.z!=='abgesagt'&&(a.p===pid||(a.mit||[]).includes(pid))&&a.z!=='angefragt'),v:V.filter(x=>x.p===pid&&x.tag===wt)}}
function zeitZelle(pid,ds,me){const z=zeitTag(pid,ds);if(z.ur)return '<span class="muted">abwesend</span>';
 // 10.12.2026 (Özkan, Variante A): „Einsatz“ antippbar → öffnet den Einsatz (nur wenn man ihn öffnen darf; sonst Schildchen wie bisher)
 if(z.ein.length)return z.ein.map(a=>{const t='Einsatz'+(pid===me&&a.von?' '+esc(a.von):''),zz=zg(),darf=zz==='team'?canSee(a.b):zz==='einsatz'?barTheke()&&a.b==='bg':ownTask(a);
  return darf?'<button type="button" class="chip ok zchip" data-act="aufgabe" data-id="'+a.id+'" title="'+esc(a.t)+'" aria-label="'+esc(a.t)+' öffnen">'+t+' ›</button>':'<span class="chip ok">'+t+'</span>'}).join('<br>');
 if(!z.v.length)return '';return pid===me?z.v.map(x=>x.von.slice(0,2)+'–'+x.bis.slice(0,2)+(x.art==='freiwillig'?' (einspringen)':'')).join('<br>'):(z.v.some(x=>x.art!=='freiwillig')?'da':'<span class="muted">kann einspringen</span>')}
function teamTageHtml(me){const st=S.ztStart||HEUTE,tage=[...Array(14)].map((_,i)=>dPlus(st,i));
 return '<div class="row" style="align-items:center;gap:8px;margin-bottom:8px"><button class="small" data-act="ztw" data-n="-14" aria-label="Zwei Wochen zurück">‹</button><strong>'+fd(tage[0])+' bis '+fd(tage[13])+'</strong><button class="small" data-act="ztw" data-n="14" aria-label="Zwei Wochen weiter">›</button>'+(st!==HEUTE?'<button class="small" data-act="ztw" data-n="0">Ab heute</button>':'')+'</div>'+
 '<div class="scroll"><table><thead><tr><th>Person</th>'+tage.map(d=>'<th style="font-size:.75rem;white-space:nowrap'+(d===HEUTE?';color:var(--accent)':'')+'">'+fd(d).replace(/\.$/,'')+'</th>').join('')+'</tr></thead><tbody>'+
 P.filter(p=>planbar(p.id)).map(p=>'<tr><td>'+esc(p.name)+'</td>'+tage.map(d=>'<td style="font-size:.75rem;white-space:nowrap">'+zeitZelle(p.id,d,me)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function zeit(p,tage,von,bis,art,b){tage.forEach(t=>V.push({id:vid++,p,tag:t,von,bis,art,b:b||[]}))}
const CAL=[
 {id:'va',name:'Veranstaltungen',c:'#e63323',pub:true},{id:'te',name:'Allgemein',c:'#3b7dd8'},
 {id:'ur',name:'Urlaub',c:'#8a7a6a'},{id:'rb',name:'Raumbelegung (neu)',c:'#d99a12'},{id:'th',name:'Thekenschichten',c:'#2f9e5b'},{id:'fr',name:'Fristen meiner Aufgaben',c:'#7a5cc4'}];
/* ===== DATENANSCHLUSS – die einzige Stelle, an der echte Daten in die Seite kommen =====
   Echte App (Google): Der Server ersetzt null durch {termine:[…]} aus den Google-Kalendern (src/Code.js, datenEinsetzen_).
   Ohne Server (Klick-Entwurf, Ordner ohne Google): Es bleibt null, die Seite zeigt ihre Beispieldaten.
   Umzug auf einen eigenen Server: nur den Server-Teil neu schreiben, er setzt hier dieselben Daten ein. */
// Kasse: Zählprotokoll je Veranstaltung (Beträge in Cent, damit nichts falsch rundet)
const KASSE={},KKEINE={};
const STUECK=[20000,10000,5000,2000,1000,500,200,100,50,20,10,5,2,1];
const cent=c=>eur(c/100);
const stLbl=c=>c>=500?(c/100)+' € (Schein)':c>=100?(c/100)+' € (Münze)':c+' Cent';
function kSum(o){return STUECK.reduce((s,c)=>s+c*(+o[c]||0),0)}
// Geld rein/raus waehrend des Abends (z. B. Wechselgeld nachgelegt, Scheine in den Tresor) ist keine Einnahme und keine Ausgabe, wird aber verrechnet
// IBAN mit Prüfziffer (Prüfbericht F11): Buchstaben werden zu Zahlen, der Rest beim Teilen durch 97 muss 1 sein. Deutsche IBANs haben 22 Stellen.
function ibanOk(i){if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(i)||(i.startsWith('DE')&&!/^DE\d{20}$/.test(i)))return false;let r=0;for(const z of i.slice(4)+i.slice(0,4))for(const c of String(parseInt(z,36)))r=(r*10+ +c)%97;return r===1}
function kCalc(k){const a=kSum(k.a),e=kSum(k.e),aus=k.aus.reduce((s,x)=>s+x.c,0),karte=k.karte||0,rein=k.rein||0,raus=k.raus||0,ein=e-a+aus-rein+raus;return {a,e,aus,karte,rein,raus,ein,ges:ein+karte,getr:k.getr,pf:k.pfand||0,sw:(k.schw||'').trim(),swE:k.schwE||0,dt:(k.diffTxt||'').trim()}}
// Nach jeder Veranstaltung: Übersicht bei Finanzen und Aufgabe „Kasse abrechnen“ von selbst anlegen
function vaName(e){const dt=new Date(e.d+'T12:00:00');return e.t+' ('+TAGE[(dt.getDay()+6)%7]+' '+e.d.slice(8)+'.'+e.d.slice(5,7)+'.)'}
// F-04 (23.12.2026): Jede Veranstaltung hat eine feste Nummer (e.vid, z. B. „VA-0007“), die beim Verschieben und Umbenennen gleich bleibt.
// Finanzen, Kasse, GEMA, Speiseplan, Einkauf, Reservierungen hängen an dieser Nummer, nicht mehr am Namen. In VERANST stehen die Nummern.
//   vaId(e)  = Schlüssel zum Speichern und Vergleichen      vaT(k) = Name zum Anzeigen, auch für Einträge ohne Termin („laufender Betrieb“)
// Während des Starts (Beispieldaten mit Namen) liefert vaId noch den Namen; vaNummern() stellt danach alles einmal um.
const VA_NR={};let vaFest=false,vaZahl=0;
function vaId(e){if(!vaFest)return vaName(e);if(!e.vid||VA_NR[e.vid]!==e){e.vid='VA-'+String(++vaZahl).padStart(4,'0');VA_NR[e.vid]=e}return e.vid}
function vaT(k){const e=VA_NR[k];if(!e)return k;const n=vaName(e),gl=E.filter(x=>x!==e&&x.cal==='va'&&vaName(x)===n);if(!gl.length)return n;
 // Gleicher Name am gleichen Tag: Uhrzeit dazu, notfalls eine Zählnummer. Gleicher Tag in einem anderen Jahr: das Jahr dazu
 const tag=gl.filter(x=>x.d===e.d);let z=tag.length?'':e.d.slice(0,4);if(tag.length){if(e.von)z=', '+e.von+' Uhr';if(!e.von||tag.some(x=>x.von===e.von))z+=', Nr. '+(tag.filter(x=>x.i<e.i).length+1)}
 return n.replace(/\)$/,z+')')}
const vaGleich=t=>String(t||'').trim().replace(/\s+/g,' ').toLowerCase();
function vaDoppelt(t,d,ohne){return E.find(x=>x.cal==='va'&&x!==ohne&&!x.weg&&x.d===d&&vaGleich(x.t)===vaGleich(t))}
const vaDoppeltFrage=x=>'„'+x.t+'“ gibt es am '+fd(x.d)+' schon'+(x.von?' (um '+x.von+' Uhr)':'')+'. Wirklich eine zweite Veranstaltung mit gleichem Namen? Geld, Kasse und GEMA laufen dann getrennt.';
// Alle Speicher, in denen Veranstaltungen als Schlüssel oder Wert vorkommen. Neue Speicher hier eintragen, solange Beispieldaten mit Namen angelegt werden.
const VA_SPEICHER=['VERANST','FIN','VD','VA_E','KASSE','FTK','BEL','EK','INV','IV','ZM','A','DEAL','SETL','KB','EKB','VL','VERL','PM','ZETTEL','GASTRO_BEWEGUNGEN','PPA','KKEINE','AZFOTO','AUSG','VB'];
// Läuft einmal beim Start: ersetzt in allen Speichern den Namen durch die feste Nummer (Schlüssel und Felder mit genau diesem Wert, Titel t bleiben Text)
function vaNummern(){const um=new Map();E.filter(e=>e.cal==='va').forEach(e=>{const n=vaName(e);vaFest=true;if(!um.has(n))um.set(n,vaId(e));else vaId(e);vaFest=false});vaFest=true;const seen=new Set();
 const geh=o=>{if(!o||typeof o!=='object'||seen.has(o)||E.includes(o))return;seen.add(o);
  if(Array.isArray(o)){o.forEach((x,i)=>{if(um.has(x))o[i]=um.get(x);else geh(x)});return}
  const ks=Object.keys(o),neuK=ks.some(k=>um.has(k));ks.forEach(k=>{let w=o[k];if(k!=='t'&&um.has(w))w=o[k]=um.get(w);else geh(w);if(neuK){delete o[k];o[um.get(k)||k]=w}})}; // Reihenfolge bleibt
 VA_SPEICHER.forEach(n=>{let st;try{st=(0,eval)(n)}catch(_){return}geh(st)});E.forEach(e=>{if(e.cal==='va')VA_E[vaId(e)]=e})}
// Verschieben: Die Daten hängen fest an der Nummer, nur der Grund auf der Einkaufsliste nennt den Tag im Text
function vaEkText(alt,neu,id){if(alt===neu)return;EK.forEach(x=>{if(x.va===id&&typeof x.grund==='string')x.grund=x.grund.split(alt).join(neu)})}
// Foodtruck-Einsätze aus einer Anfrage (cal 'te') haben eine eigene Kasse und zählen mit, sobald sie zugesagt sind (Testabend 01.01.2027)
// Mitglied und Person in der App sind dieselbe: gleiche E-Mail oder gleicher Name
const mgIst=(m,p)=>{const k=x=>(x||'').trim().toLowerCase();return !!k(m.mail)&&k(m.mail)===k(p.mail)||k(m.name)===k(p.name)};
// Austritt (Regel „frei“, Özkan 01.01.2027): offene Aufgaben und kommende Einsätze gehen zurück an den Bereich, sobald der Austrittstag da ist. Gibt die Person und die frei gewordenen Aufgaben zurück
function mgFrei(m){const q=m.g==='verein'&&m.aus&&m.aus<=HEUTE&&!m.frei&&regel('frei')&&P.find(p=>mgIst(m,p));if(!q)return null;m.frei=true;
 const L=A.filter(a=>a.p===q.id&&open(a)&&!einsVorbei(a)).map(a=>[a,aStand(a)]);L.forEach(([a])=>{a.p='';if(isEinsatz(a))a.z='';logA(a,'Wieder frei: '+q.name+' ist ausgetreten');zeitFrei(a,q.id)});return {q,L}}
function nachVeranstaltung(){E.filter(e=>(e.cal==='va'||e.b==='ft'&&e.st==='fest'&&!e.weg)&&evVorbei(e)).forEach(e=>{const v=vaId(e),da=VERANST.includes(v);if(e.st==='abgesagt'&&(da||!(FIN[v]||[]).length))return;
 // K2: In der App angelegte Veranstaltungen stehen schon in der Übersicht, brauchen die Aufgabe aber auch
 if(da&&(e.cal==='va'&&!A.some(a=>a.ev===e.i&&a.vl!=null)||A.some(a=>a.kasse&&a.kasse.va===v)||KKEINE[v]||(KASSE[v]&&KASSE[v].fertig)))return;
 if(!da){VERANST.unshift(v);FIN[v]=[]}
 const t=T({t:'Kasse abrechnen: '+vaT(v),b:'fi',frist:new Date(Date.parse(e.d)+7*864e5).toISOString().slice(0,10),ks:/Foodtruck/.test(vaT(v))?'Foodtruck':'Eigenveranstaltung',kasse:{va:v},
  notiz:'Von selbst angelegt, weil die Veranstaltung vorbei ist. Die Übersicht „Einnahmen und Ausgaben“ ist auch schon angelegt. Bitte das Zählprotokoll ausfüllen.'});
 t.log=[{p:'auto',t:'Nach der Veranstaltung von selbst angelegt',am:e.d.slice(8)+'.'+e.d.slice(5,7)+'., 23:00'}]})}
// Rechnung der Band eingegangen (Überweisung): Aufgabe „Gage überweisen“ für Finanzen, Frist 14 Tage laut Vertrag. Ändert sich das Datum, wandert die Frist mit.
function gageAufg(e){const d=dl(e);if(d.art!=='band'||dOhne(d)||d.zweg!=='ueber'||!d.rdat)return;const bis=dPlus(d.rdat,14),a=A.find(x=>x.gageUeb===e.i&&open(x)),
  nz=()=>'Rechnung eingegangen: '+fd(d.rdat)+d.rdat.slice(0,4)+'. Laut Vertrag innerhalb von 14 Tagen zahlen an '+(d.kinh||'[Kontoinhaber*in fehlt]')+', IBAN '+(d.iban||'[fehlt]')+'.'+(+d.vorsch?' Vorschuss von '+eur(+d.vorsch)+' abziehen.':'')+(d.ausl?' Band aus dem Ausland: Ausländersteuer prüfen.':'');
 if(a){if(a.frist!==bis){a.frist=bis;a.notiz=nz();logA(a,'Rechnungsdatum geändert: zahlen bis '+fd(bis))}return}
 if(A.some(x=>x.gageUeb===e.i))return;
 const t=T({t:'Gage überweisen: '+(d.partner||'Band'),b:'fi',frist:bis,ks:'Eigenveranstaltung',ev:e.i,gageUeb:e.i,notiz:nz()});
 t.log=[{p:'auto',t:'Von selbst angelegt, weil die Rechnung der Band eingegangen ist',am:now()}];toast('Aufgabe „Gage überweisen“ für Finanzen angelegt.')}
const ST={angefragt:'angefragt',optioniert:'optioniert (vorgemerkt)',fest:'fest gebucht',gesperrt:'gesperrt',abgesagt:'abgesagt'};

const S={me:null,view:'login',b:null,a:null,tab:'aufgaben',cals:{va:1,te:1,ur:1,rb:1,th:1,fr:0},form:'',bell:false,vorlage:null,calView:'monat',calM:{y:2026,m:10},calTag:'',calBer:'monat',cf:{raum:'',st:''},finM:{y:2026,m:10},finTag:''};

const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const wt=s=>TAGE[(dt(s).getDay()+6)%7];
const fd=s=>s?wt(s)+' '+s.slice(8,10)+'.'+s.slice(5,7)+'.':'–';
const pn=id=>{if(id==='auto')return 'Automatik';if(id==='ki')return 'Büro-KI';const p=P.find(x=>x.id===id);return p?p.name:'niemand'};
const bb=id=>B.find(x=>x.id===id)||modFinde('B',id);
const open=a=>a.fs!=='erledigt'&&a.fs!=='abgesagt';
const over=a=>open(a)&&a.frist&&a.frist<HEUTE;
const isMem=(b,p)=>M.some(m=>m.b===b&&m.p===p&&m.status==='aktiv');
// Bereiche für Kacheln und Auswahllisten, ohne archivierte (01.01.2027)
const bDa=()=>B.filter(b=>!b.archiviert);
// Sensible Bereiche: Mitglieder und eingetragene Admins (Özkan 23.12.2026). Bewusst ADMINS statt isAdm, sonst sähe jedes Finanzen-Mitglied auch Personal.
const canSee=b=>!modAus(b)&&(!bb(b).s||darfIn(b));
// Rechte in einem Bereich: Mitglieder und eingetragene Admins, damit Admins überall helfen können (Özkan 23.12.2026).
// isMem dagegen heißt „macht dort mit“ und steuert nur Anzeige und Hinweise.
const darfP=(b,p)=>!!p&&(isMem(b,p)||ADMINS.includes(p)),darfIn=b=>darfP(b,S.me);
// KI-Prüfung 01.01.2027: Darf diese Person Aufgaben aus dem Bereich sehen? Für Hilfe und weitere Personen bei geschützten Bereichen
const sichtP=(b,p)=>!bb(b).s||darfP(b,p);
// Fest eingetragene Admins. Nur sie geben Zugang zu geschützten Bereichen und schalten Module, nicht alle aus Finanzen (isAdm)
const festAdm=()=>!!S.me&&ADMINS.includes(S.me),festWer=()=>ADMINS.map(pn).join(', ');
// Zugangsarten: team (wie bisher), einsatz (nur eigene Einsätze), projekt (nur eigenes Projekt + Einkauf)
const pp=id=>P.find(p=>p.id===(id||S.me))||{};
// Abgeschlossenes Förderprojekt (Verwendungsnachweis eingereicht): kein Topf mehr für neue Belege, Rechnungen, Kostenstellen (R4-FP-01, 20.12.2026)
// Geplant oder echt (Nr. 02 / R1-GELD-02, Özkan 20.12.2026): geplante Posten zählen NICHT im Ergebnis, sie stehen daneben („geplant … · bisher belegt …“).
// Geplant ist: Kästchen „nur geplant“ beim Eintragen (plan:true), die geplante Gage aus GEMA & KSK und ältere Einträge mit „(Schätzung)“ oder „(… geplant)“ im Text
const finPlan=x=>!!x.plan||x.q==='Gage laut GEMA und KSK'||/\((Schätzung|[^()]*geplant)\)/.test(x.p||''),
 finIst=(v,art)=>(FIN[v]||[]).filter(x=>x.art===art&&!finPlan(x)).reduce((s,x)=>s+(+x.b||0),0),
 finPl=(v,art)=>(FIN[v]||[]).filter(x=>x.art===art&&finPlan(x)).reduce((s,x)=>s+(+x.b||0),0),
 finTr=x=>x.sto?'<tr style="text-decoration:line-through;opacity:.65">':x.stoZu?'<tr style="opacity:.65">':finPlan(x)?'<tr title="geplant, zählt nicht im Ergebnis">':'<tr>',
 finArt=x=>'<span class="chip'+(x.art==='Einnahme'?' ok':'')+'">'+x.art+'</span>'+(finPlan(x)?' <span class="chip">geplant</span>':''),
 mwOpt=w=>'<option value="">–</option>'+MWST.filter(Boolean).map(m=>'<option'+(m===w?' selected':'')+'>'+m+'</option>').join(''),
 finPlanKb=i=>'<label class="grow">Belegnummer oder wo der Beleg liegt<input id="fi-bl-'+i+'" placeholder="z. B. RE-1024, Ordner Bank"></label><label>MwSt<select id="fi-mw-'+i+'">'+mwOpt('')+'</select></label><label>Zahlungsdatum<input type="date" id="fi-zd-'+i+'" max="'+HEUTE+'"></label><label>Zahlweg<select id="fi-zw-'+i+'"><option value="">– bitte wählen –</option>'+ZAHLWEG.map(w=>'<option>'+w+'</option>').join('')+'</select></label><label style="flex-direction:row;align-items:center;gap:6px;color:var(--fg)"><input type="checkbox" id="fi-pl-'+i+'"> nur geplant</label>';
const ksZu=k=>typeof FP!=='undefined'&&!!FP[k]&&!!FP[k].ab,projOffen=()=>(pp().proj||[]).filter(k=>!ksZu(k));
const zg=id=>pp(id).zugang||'team';
const ZUG={team:'Team',einsatz:'nur Einsatz',projekt:'nur Projekt'};
// Team-Leute koennen zusaetzlich bei Einsaetzen (Einsatzbereich, Lohn, Stundenzettel) oder in Projekten (Honorar) arbeiten (Oezkan 14.12.2026)
const machtEin=id=>zg(id)==='einsatz'||(zg(id)==='team'&&!!pp(id).zEin),machtProj=id=>zg(id)==='projekt'||(zg(id)==='team'&&!!pp(id).zProj);
const projTask=a=>{if(!a)return false;const r=a.parent?A.find(x=>x.id===a.parent):a;return !!r&&(pp().proj||[]).includes(r.ks)};
const ownTask=a=>projTask(a)&&a.p===S.me;
const planbar=id=>zg(id)!=='projekt';
const hOk=a=>zg()==='team'||(zg()==='einsatz'?isEinsatz(a)&&a.p===S.me:ownTask(a));
const oder=l=>l.length>1?l.slice(0,-1).join(', ')+' oder '+l[l.length-1]:(l[0]||'');
// Wer im Bereich mitmacht, darf dort alles (kein Sonderrecht mehr, Entscheidung Oezkan 07.12.2026)
const canFg=b=>!!S.me&&darfIn(b);
const FS={offen:'Nicht begonnen',arbeit:'In Arbeit',erledigt:'Erledigt',abgesagt:'Abgesagt'};
const ARTEN=['Büro','Einsatz','Theke','Einkauf','Putzen','Küche','Sonstiges'];
const isEinsatz=a=>!!a.datum;
// Lohn-Auszahlung: Standard je Person (ueb = Ueberweisung, bar = bar am Abend aus der Einnahmekasse), am Einsatztag aenderbar (a.ausw)
// M04, CL-006, CL-007 (23.12.2026): Termin einer Aufgabe über die Verknüpfung (selbst oder übergeordnete Aufgabe), nie über Wörter im Titel.
// Ohne Verknüpfung gilt beim Barlohn nur der Tag, und nur wenn es dort genau eine Veranstaltung gibt.
// Veranstaltung und Tag hinter dem Aufgabentitel, wenn sie dort nicht schon stehen („Aufbau“ sagt allein zu wenig, Befund 08)
const aufgZu=a=>{const e=aufgEv(a);return e&&e.d&&!a.t.includes(e.d.slice(8)+'.'+e.d.slice(5,7)+'.')?' („'+e.t+'“, '+fd(e.d)+(e.von?', '+e.von+' Uhr':'')+(e.o&&!e.t.startsWith(e.o)?', '+e.o:'')+')':''};
function aufgEv(a){for(let x=a,n=0;x&&n<5;x=x.parent&&(A.find(y=>y.id===x.parent)||modFinde('A',x.parent)),n++)if(x.ev!=null)return E[x.ev]||null;return null}
const auswA=a=>a.ausw||pp(a.p).ausw||'ueb',einsVa=a=>{const e=aufgEv(a);if(e)return e.cal==='va'?vaId(e):null;const L=E.filter(e=>e.cal==='va'&&e.d===a.datum&&!e.weg&&e.st!=='abgesagt');return L.length===1?vaId(L[0]):null},einsKasse=a=>a.b==='ft'?'ft':'theke';
const now=()=>{const d=new Date();return '19.11.2026, '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
// Meldungen als Popover: so liegen sie auch über dem Fenster „Meine Zeiten“ (10.12.2026)
// M08, CL-003 (23.12.2026): Die Meldung darf keinen Knopf dauerhaft verdecken. Die Seite bekommt unten so viel Platz, wie die Meldung hoch ist (bis zum nächsten Neuzeichnen),
// und Antippen schließt die Meldung. Der Tipp geht nicht an den verdeckten Knopf weiter, sonst löst man etwas aus, das man nicht sieht.
// Ist ein Fenster (dialog.zfenster) offen, muss die Meldung darin liegen: Alles außerhalb ist dann verdeckt und nicht anklickbar
function toastOben(el){const zf=document.querySelector('dialog.zfenster[open]'),ort=zf||document.body;if(el.parentNode!==ort)ort.appendChild(el);if(el.showPopover){try{el.hidePopover()}catch(e){}try{el.showPopover()}catch(e){}}document.documentElement.style.setProperty('--meldung',el.offsetHeight+24+'px')}
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('#toast');if(el&&!e.target.closest('button')){el.hidden=true;clearTimeout(toast.h)}});
// Meldung wegnehmen, z. B. beim Abmelden: Der Nächste am Gerät soll keinen Betrag, Namen oder Rückgängig-Knopf vom Vorigen sehen (Befunde 37, 44, 59)
function toastWeg(){const el=$('#toast');clearTimeout(toast.h);el.hidden=true;el.textContent=''}
function toast(t){t+=azAnhang();const el=$('#toast');el.textContent=t;el.hidden=false;toastOben(el);clearTimeout(toast.h);toast.h=setTimeout(()=>el.hidden=true,Math.max(2600,t.length*70));if(fzJetzt)fzJetzt.t=t}
// Nr. 37 (R6-BED-01, F26 a): Fehler beim Absenden stehen als feste rote Zeile im Formular statt nur kurz unten.
// Erkennung: Es kam eine Meldung, aber die Seite wurde nicht neu gezeichnet – dann ist nichts gespeichert worden.
let fzJetzt=null;
function fzStart(e){const btn=e.type==='submit'?e.submitter:e.target.closest&&e.target.closest('button');if(e.type==='click'&&(!btn||(btn.type==='submit'&&btn.form)))return;
 const host=e.type==='submit'?e.target:btn.closest('form,section.panel');if(!host||!host.closest('#app'))return;
 // Nur Leerzeichen in einem Pflichtfeld: wie leer behandeln, damit der Hinweis am Feld kommt, statt dass nichts passiert (Kritik 32, 01.01.2027)
 if(e.type==='submit'&&!(btn&&btn.formNoValidate)){const L=[...host.querySelectorAll('input[required]:not([type=password]),textarea[required]')].filter(f=>f.value&&!f.value.trim());if(L.length){e.preventDefault();e.stopImmediatePropagation();L.forEach(f=>f.value='');fzWeg(host);host.reportValidity();return}}
 const q=fzJetzt={t:'',n:render.n||0};setTimeout(()=>{if(fzJetzt===q)fzJetzt=null;if(!host.isConnected||q.n!==(render.n||0))return;
  if(e.type==='submit'||q.t)fzWeg(host);if(!q.t||/^Nichts geändert/.test(q.t)||(e.type==='click'&&!/bitte|fehlt|nicht|muss|schon|nur /i.test(q.t)))return;fzZeige(host,btn,q.t)})}
function fzWeg(host){host.querySelectorAll('[data-fehlt]').forEach(x=>x.removeAttribute('data-fehlt'));host.querySelectorAll('.fzeile').forEach(x=>x.remove());host.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'))}
function hakenZeige(host,g,z,p){g.dataset.fehlt='1';z.closest('label').before(p);g.addEventListener('change',()=>fzWeg(host),{once:true});z.focus({preventScroll:true});const q=p.getBoundingClientRect();if(q.top<80||q.bottom>innerHeight-160)p.scrollIntoView({block:'center'})}
// Liste steht in einem anderen Abschnitt als der Knopf (Protokoll abschließen)
function hakenFehlt(g,t){const z=g&&g.querySelector('input[type=checkbox]:not(:disabled)');if(!z){toast(t);return}fzJetzt=null;toastWeg();const host=g.closest('.wrap')||g;fzWeg(host);const p=document.createElement('p');p.className='fzeile';p.setAttribute('role','alert');p.textContent=t;hakenZeige(host,g,z,p)}
function fzZeige(host,btn,t){const el=$('#toast');el.hidden=true;clearTimeout(toast.h);const p=document.createElement('p');p.className='fzeile';p.setAttribute('role','alert');
 let k=btn;while(k&&k.parentElement!==host)k=k.parentElement;if(k&&k!==btn)k.after(p);else host.append(p);p.textContent=t;
 // Feld markieren, dessen Beschriftung in der Meldung vorkommt; leere Felder zuerst
 const tl=t.toLowerCase(),F=[...host.querySelectorAll('label')].map(l=>{const f=l.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea'),n=(l.firstChild&&l.firstChild.nodeType===3?l.firstChild.textContent:'').replace(/\(.*?\)|[?:]/g,'').trim().toLowerCase();return f&&n.length>3&&tl.includes(n)?f:null}).filter(Boolean),leer=F.filter(f=>!f.value.trim()),Z=leer.length?leer:F;
 Z.forEach(f=>{f.setAttribute('aria-invalid','true');f.addEventListener('input',()=>f.removeAttribute('aria-invalid'),{once:true})});
 // Kein Textfeld gemeint, sondern ein Häkchen: zum ersten in diesem Formular. Liegt das Feld außerhalb des Bildes, holt die Seite es herein und die Meldung bleibt zusätzlich unten stehen (01.01.2027)
 const z=Z[0]||(host.tagName==='FORM'&&/anhaken|ankreuzen/i.test(t)?[...host.querySelectorAll('input[type=checkbox]:not(:disabled)')].find(x=>x.offsetParent):null);
 // Liste mit Häkchen: roter Rahmen, Meldung über dem ersten Häkchen, bis etwas angekreuzt ist (Özkan 02.01.2027)
 const g=!Z.length&&z&&z.closest('.haken');if(g){hakenZeige(host,g,z,p);return}
 if(z)z.focus({preventScroll:true});p.scrollIntoView({block:'nearest'});if(!z)return;const r=z.getBoundingClientRect();if(r.top>=80&&r.bottom<=innerHeight-80)return;
 z.scrollIntoView({block:'center'});const q=p.getBoundingClientRect();if(q.top<80||q.bottom>innerHeight-80){el.hidden=false;toastOben(el);toast.h=setTimeout(()=>el.hidden=true,Math.max(2600,t.length*70))}}
document.addEventListener('submit',fzStart,true);document.addEventListener('click',fzStart,true);
// „Meine letzten Aktionen“: Rückgängig ohne Zeitlimit (Özkan 05.12.2026), je Person die letzten 10.
// merke(Text, wie rückgängig, Zustand): Zustand zeigt beim Rückgängigmachen, ob inzwischen jemand etwas geändert hat.
const HIST=[],WEGH=[],VNEIN=[]; // VNEIN: abgelehnte Vertretungen, Hinweis an die Person, die gefragt hat (01.01.2027)
let hid=1;
// M02, CL-002 (23.12.2026): Rückgängig nimmt nur die eigenen Einträge zurück, nie ganze Listen. Sonst verschwindet, was andere danach eingetragen haben.
const ausListe=(L,...xs)=>xs.forEach(x=>{const i=L.indexOf(x);if(i>=0)L.splice(i,1)});
// Buchungen in FIN und Kassenbuch nimmt „Rückgängig“ nie heraus, sondern bucht sie gegen: finZurueck/finWieder in fassungen.js (Punkt 10, 27.12.2026)
// 10.12.2026: Entfernen überall mit Rückgängig (Vorschlag „Entfernen absichern“). Nimmt ein Element aus einer Liste und merkt es sich.
function wegUndo(arr,j,was){const x=arr.splice(+j,1)[0];if(x===undefined){render();return}const nm=was||('Entfernt'+(x&&(x.n||x.t||x.p)?': '+(x.n||x.t||x.p):''));
 merke(nm,()=>{if(!arr.includes(x))arr.splice(Math.min(+j,arr.length),0,x)},()=>arr.includes(x)?'da':'weg');toastUndo(nm+'.');render();return x}
// Wer hat die Aufgabe gerade: Person aus dem Team oder extern
const halter=x=>x.p||(x.ext?'ext'+x.ext:'');
// M10 (Befund 75): Hat seit der gemerkten Aktion jemand anderes die Aufgabe, nimmt „Rückgängig“ sie nicht wieder weg. Liefert den Text der Meldung oder ''
function undoSperre(h){const w=h.wer.find(([x,p])=>{const j=halter(x);return (j||p)&&j!==p&&j!==S.me});if(!w)return '';const x=w[0];
 if(!halter(x))return 'Geht nicht mehr: „'+x.t+'“ ist inzwischen wieder frei. Bitte sprecht euch direkt ab.';
 const n=x.p?pn(x.p):(EX.find(e=>e.id===x.ext)||{n:'Jemand anderes'}).n;
 return 'Geht nicht mehr: '+(x.z==='angefragt'?n+' ist für „'+x.t+'“ inzwischen angefragt.':n+' hat „'+x.t+'“ inzwischen übernommen.')+' Bitte sprecht euch direkt ab.'}
function merke(txt,undo,zust){const z=zust||(()=>'');HIST.unshift({id:hid++,p:S.me,am:now().slice(-5),txt,undo,zust:z,z0:z(),wer:(z.xs||[]).map(x=>[x,halter(x)])});
 const m=HIST.filter(h=>h.p===S.me);if(m.length>10)HIST.splice(HIST.indexOf(m[10]),1)}
const aZust=x=>Object.assign(()=>[x.fs,x.p||'',x.z||'',x.ext?1:0,JSON.stringify(x.done||{})].join('|'),{xs:[x]});
const aZustL=l=>Object.assign(()=>l.map(x=>aZust(x)()).join('#'),{xs:l});
const aStand=x=>({anf:x.anf,nein:x.nein,fs:x.fs,p:x.p,z:x.z,ext:x.ext,ueb:x.ueb,abg:x.abg,done:x.done?Object.assign({},x.done):x.done});
// Hinweise an abgelöste Personen (Befund 76): eine Liste, damit die nächste Übernahme den Hinweis der vorigen Person nicht überschreibt. Je Person zählt der neueste
let uebNr=0;function uebNeu(a,u){a.ueb=(a.ueb||[]).filter(x=>x.von!==u.von).concat(Object.assign({nr:++uebNr,am:now()},u))}
// Anfrage statt einer anderen Person zurückgenommen: Die bisherige Person erfährt, dass sie wieder eingeplant ist
function anfZurueck(a,p){if(p&&p!==S.me)uebNeu(a,{von:p,durch:S.me,zurueck:true,anfrage:true})}
function uebText(a,u){const e=isEinsatz(a),w=a.t+(e?' ('+fd(a.datum)+', '+a.von+'–'+a.bis+')':'');
 if(u.zurueck)return pn(u.durch)+' hat die '+(u.anfrage?'Anfrage':'Übernahme')+' zurückgenommen. '+(e?'Du bist wieder eingeplant: ':'Die Aufgabe liegt wieder bei dir: ')+w+'.';
 if(u.anfrage)return pn(u.durch)+' hat statt dir '+u.anN+' angefragt: '+a.t+' ('+fd(a.datum)+'). Du bist dort nicht mehr eingeplant.';
 return e?pn(u.an)+' hat deinen Einsatz übernommen: '+w+'. Du bist dort nicht mehr eingeplant.':pn(u.an)+' hat deine Aufgabe übernommen: '+a.t}
function aZurueck(x,s,was){Object.assign(x,s);if(x.zv&&x.p&&x.zv.p===x.p){einsSetz(x,x.zv.von,x.zv.bis,x.zv.tag);delete x.zv;x.zn=true}logA(x,'Rückgängig gemacht: '+was)}
// Meldung mit „Rückgängig“ für die zuletzt gemerkte Aktion; danach bleibt sie unter „Rückgängig“ erreichbar
function toastUndo(t){t+=azAnhang();const el=$('#toast'),h=HIST.find(x=>x.p===S.me);el.innerHTML=esc(t)+(h?' <button type="button" data-act="hundo" data-h="'+h.id+'" class="small" style="margin-left:10px">Rückgängig</button>':'');el.hidden=false;toastOben(el);clearTimeout(toast.h);
 // Nr. 57 (R6-BED-07): Meldung bleibt stehen, solange „Rückgängig“ den Fokus hat; wer mit der Tastatur arbeitet und dessen Fokus durch die Aktion verloren ging, landet auf „Rückgängig“
 const zu=()=>{if(el.contains(document.activeElement)){toast.h=setTimeout(zu,2000);return}el.hidden=true};toast.h=setTimeout(zu,10000);
 if(tastatur)setTimeout(()=>{const f=document.activeElement,b=el.querySelector('button');if(b&&!el.hidden&&(!f||f===document.body||f.id==='inhalt'||f.tagName==='H1'))b.focus({preventScroll:true})})}
let tastatur=false;document.addEventListener('keydown',()=>{tastatur=true},true);document.addEventListener('pointerdown',()=>{tastatur=false},true);
// Strg+Z (außerhalb von Eingabefeldern) = „Rückgängig“ in der gerade sichtbaren Meldung; Esc schließt sie
document.addEventListener('keydown',e=>{const el=$('#toast'),b=el&&!el.hidden&&el.querySelector('[data-act="hundo"]');if(!b)return;
 if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();b.click()}
 else if(e.key==='Escape'&&el.contains(document.activeElement)){el.hidden=true;const m=$('#inhalt');if(m)m.focus({preventScroll:true})}});
function vRueck(){const m=HIST.filter(h=>h.p===S.me);
 return '<div class="wrap"><h1>Rückgängig</h1><p class="sub">Deine letzten Aktionen, die man versehentlich auslösen kann: Erledigt, Übernehmen, Abgeben und Löschen. Ohne Zeitlimit. Es bleiben die letzten 10. Bei Geld wird nichts gelöscht: Die App hebt die Buchung mit einer Gegenbuchung auf, beides bleibt sichtbar.</p>'+
  '<section class="panel">'+(m.length?'<ul class="list">'+m.map(h=>'<li class="row" style="justify-content:space-between;align-items:center"><span><span class="muted">'+esc(h.am)+'</span> · '+esc(h.txt)+'</span><button class="small" data-act="hundo" data-h="'+h.id+'">Rückgängig</button></li>').join('')+'</ul>':'<p class="muted">Noch nichts. Hier erscheint, was du erledigst, übernimmst, abgibst oder löschst.</p>')+
  '<p class="muted" style="font-size:.8125rem;margin-bottom:0">In der Test-App ist die Liste nach dem Neuladen leer. In der echten App bleibt sie gespeichert.</p></section></div>'}
// Daueraufgaben entfernen darf, wer im Bereich mitmacht, und wer in Finanzen ist (in jedem Bereich, Wunsch Oezkan 07.12.2026); mit „Rueckgaengig“
const daWer=x=>[...new Set(M.filter(m=>(m.b===x.b||m.b==='fi')&&m.status==='aktiv').map(m=>m.p))],canDa=x=>canFg(x.b)||canFg('fi');
let perPfad=false;
// Herkunft merken. Klick im Pfad oben = zurueck: dann bleibt die Herkunft der Zielseite, wie sie im Pfad stand (Fund Wege-Pruefung 08.12.2026)
// „Neue Veranstaltung“ merkt sich die Herkunft auch; der neu angelegte Vorgang übernimmt sie (Özkan 26.12.2026)
function go(view,o){S.ehrF=null;S.nwF=null;const pf=perPfad;perPfad=false;const von={v:S.view,b:S.b,a:S.a,ev:S.ev,zf:S.zFenster},hier={aufgabe:S.aufVon,deal:S.dealVon,vertrag:S.vertVon,bericht:S.vertVon}[S.view];if(view==='deal'&&!['deal','vertrag','bericht'].includes(S.view)&&!pf)S.dealVon=von;if(view==='neu'&&S.view!=='neu')S.neuVon=von;if(view==='aufgabe'&&S.view!=='aufgabe'&&!pf)S.aufVon=S.view==='neu'&&S.neuVon?S.neuVon:von;if(view==='bereich'&&S.view!=='bereich')S.berVon=pf&&hier?hier:von;if((view==='vertrag'||view==='bericht')&&!['vertrag','bericht'].includes(S.view)&&!pf)S.vertVon=S.view==='deal'?null:von;if(view==='finanzen'){view='bereich';o=Object.assign({b:'fi',tab:'geld'},o)}if(view==='gema'){view='bereich';o=Object.assign({b:darfIn('fi')?'fi':'va',tab:'gema'},o)}if(view==='zugang'||(view==='bereich'&&o&&o.tab==='zugang')){view='einstellungen';o={es:'zugang'}}if(view==='module'||view==='bereichverwaltung'){o={es:view==='module'?view:'bereiche'};view='einstellungen'}if(view==='presse'){view='bereich';o=Object.assign({b:'va',tab:'presse'},o)}if(view==='theke'){view='bereich';o=Object.assign({b:'bg',tab:'aufgaben'},o)}if(view==='zeiten'&&zg()==='team'){view='kalender';o=Object.assign({zFenster:true},o)}if(S.stTab==='ber')S.stTab=null;if(view==='kalender'&&S.view!=='kalender')S.calBer='monat';Object.assign(S,{view,zFenster:false,tagFenster:null,form:'',bell:false,mehr:false,ichMenu:false,invMsg:'',invDel:null,invMeld:null,es:null,esVon:null,_fokus:'h1'},o||{});render();window.scrollTo(0,0);verlauf('push')}
// Zurück-/Vor-Taste des Browsers und Zurück-Geste am Handy (Özkan 10.12.2026, Video „Tastatur, Fokus und Navigation“ Kap. 6/10):
// Jeder Seitenwechsel kommt in den Browser-Verlauf. Gemerkt wird nur, WELCHE Seite offen ist – keine Daten. In der echten App (Google Apps Script) dasselbe mit google.script.history.
const NAVK=['prot','view','b','tab','a','ev','zFenster','tagFenster','calView','calM','calTag','bd','bm','bt','ftv','m','na','vo','vorlage','y','v','aufVon','neuVon','dealVon','etVon','et','vertVon','berVon','jVon','jAbs','jArt','stTab','reId','kbW','kbM','es'];
let nachZurueck=null,verlaufErsetzen=false;
function navSnap(){const o={};NAVK.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});return JSON.parse(JSON.stringify(o))}
function verlauf(art){if(art==='push'&&verlaufErsetzen){art='replace';verlaufErsetzen=false}const n=navSnap(),alt=history.state&&history.state.bueroNav;if(art==='push'&&alt&&JSON.stringify(alt)===JSON.stringify(n))return;
 try{history[art==='push'?'pushState':'replaceState']({bueroNav:n},'')}catch(e){}}
// Fenster „Meine Zeiten“ schließen: war das Öffnen ein Verlaufsschritt, geht es einen Schritt zurück (dann schließt auch die Zurück-Geste das Fenster)
// Tagesfenster im Kalender (S.tagFenster = Datum): gleicher Weg, danach liegt der Fokus wieder auf dem Tag
const tagKnopf=d=>'[data-act="montag"][data-d="'+d+'"]';
function tagSchliessen(){const d=S.tagFenster,n=history.state&&history.state.bueroNav;if(n&&n.tagFenster){nachZurueck=tagKnopf(d);history.back();return}
 S.tagFenster=null;render();const b=$(tagKnopf(d));if(b)b.focus({preventScroll:true})}
function zfSchliessen(){if(S.tagFenster){tagSchliessen();return}if(history.state&&history.state.bueroNav&&history.state.bueroNav.zFenster){nachZurueck='[data-act="zfauf"]';history.back();return}
 S.zFenster=false;render();const b=$('[data-act="zfauf"]');if(b)b.focus()}
function logA(a,t){a.log.unshift({p:S.me,t,am:now()})}
const wer=a=>a.ext?esc(exN(a.ext))+' <span class="chip">'+(EX.some(x=>x.id===a.ext&&x.ehr)?'ehrenamtlich':'extern')+'</span>':(a.p?esc(pn(a.p)):'<strong>noch niemand</strong>');
const ohneP=a=>!a.p&&!a.ext;
// Einsatz, den diese Person abgesagt hat und der noch frei ist (Kritik Schichtabsage 11.12.2026)
const meineAbs=(a,me)=>!a.p&&!a.ext&&!!a.abg&&!!a.abg.abs&&a.abg.von===me;

// Kalendereintrag liegt an Tag d (Urlaub kann über mehrere Tage gehen: e.ende = letzter Tag)
const eAn=(e,d)=>e.d===d||(!!e.ende&&e.d<d&&d<=e.ende);
function abwesend(p,d){return !!d&&E.some(e=>e.cal==='ur'&&!e.weg&&e.p===p&&eAn(e,d))}
// Urlaub: Einsätze an Urlaubstagen sind gesperrt, bei Fristen im Urlaub kommt eine Rückfrage
// Geht der Einsatz über Mitternacht, zählt auch der Folgetag (01.01.2027)
const einsEnde=a=>uebernacht(a)&&a.bis>'00:00'?dPlus(a.datum,1):a.datum,urlTag=(p,a)=>a.datum?[a.datum,einsEnde(a)].find(d=>abwesend(p,d))||'':'';
const urlaubSperre=t=>isEinsatz(t)&&!!urlTag(S.me,t),URL_CHIP='<span class="chip warn">Du bist an dem Tag abwesend</span>';
function urlaubOk(t){if(urlaubSperre(t)){toast('Am '+fd(urlTag(S.me,t))+' bist du laut Urlaubskalender abwesend. Diesen Einsatz kannst du nicht übernehmen.');return false}
 if(!isEinsatz(t)&&t.frist&&abwesend(S.me,t.frist))return frag('Die Frist ('+fd(t.frist)+') fällt in deinen Urlaub. Trotzdem übernehmen?');return true}
// Zwei Einsätze gleichzeitig (R3-PERS-02, Özkan 20.12.2026, Weg A = Sperre): gleiche Person, Zeiten überschneiden sich, auch über Mitternacht.
// mitAnfrage: auch Einsätze zählen, für die die Person erst angefragt ist (für „Wer kann?“)
function einsatzKonflikt(p,a,mitAnfrage){if(!p||!isEinsatz(a)||!a.von)return null;const s=x=>({d:x.datum,von:x.von,bis:x.bis});
 return A.find(x=>x!==a&&x.p===p&&isEinsatz(x)&&x.von&&x.fs!=='abgesagt'&&(x.z==='zugesagt'||(mitAnfrage&&x.z==='angefragt'))&&ueberlapp(s(x),s(a)))||null}
// Zusage ersetzen (Nr. 06 / R3-PERS-01, Özkan 20.12.2026, F10 b): nur mit Rückfrage, Hinweis an die Person, „Rückgängig“; wer schon gestempelt hat, bleibt drin
function ersatzOk(a,neuN){const vor=a.p?pn(a.p):a.ext?(EX.find(x=>x.id===a.ext)||{}).n:'';
 if(a.p&&a.stz&&a.stz.an){toast(vor+' hat für diesen Einsatz schon gestempelt. Austauschen geht nicht mehr, sonst fehlt die Zeit im Stundenzettel. Bitte mit '+vor+' klären.');return null}
 if(a.z!=='zugesagt'||!vor)return {};
 if(!frag(vor+' hat zugesagt. Wirklich stattdessen '+neuN+' anfragen?'+(a.p?' '+vor+' ist dann nicht mehr eingeplant und bekommt einen Hinweis.':'')))return null;
 return {vor,p:a.p||''}}
// Weitere Personen (Prüfbericht S2, Özkan 27.12.2026, Weg B = nachfragen): Wer irgendwo mithilft, gilt dort als belegt. Eintragen bleibt nach Rückfrage möglich.
function mitKonflikt(p,a){if(!p||!isEinsatz(a)||!a.von)return null;const s=x=>({d:x.datum,von:x.von,bis:x.bis});
 return A.find(x=>x!==a&&x.p!==p&&(x.mit||[]).includes(p)&&isEinsatz(x)&&x.von&&x.fs!=='abgesagt'&&ueberlapp(s(x),s(a)))||null}
const eTxt=x=>'„'+x.t+'“, '+fd(x.datum)+', '+x.von+'–'+x.bis;
// p soll bei a als weitere Person dazu: bei Überschneidung nachfragen
function mitFrag(p,a){const x=einsatzKonflikt(p,a)||mitKonflikt(p,a);if(!x)return true;const ich=p===S.me;
 return frag((ich?'Du bist':pn(p)+' ist')+' zu der Zeit schon eingeteilt: '+eTxt(x)+'. '+(ich?'Trotzdem hier mithelfen?':'Trotzdem hier dazunehmen?'))}
function mitDazu(a,p){if(!a||!p||a.p===p||a.mit.includes(p)||!mitFrag(p,a)||!azOk(p,a))return;a.mit.push(p);a.mitVon=(a.mitVon||[]).filter(x=>x.p!==p).concat({p,von:S.me,am:now()});logA(a,pn(p)+' dazugenommen');render()}
function konfliktOk(t){const x=einsatzKonflikt(S.me,t);if(!x){const m=mitKonflikt(S.me,t);return !m||frag('Du hilfst zu der Zeit schon mit bei '+eTxt(m)+'. Trotzdem übernehmen?')}
 toast('Du hast zu der Zeit schon einen Einsatz: „'+x.t+'“, '+fd(x.datum)+', '+x.von+'–'+x.bis+'. Bitte erst dort absagen.');return false}
function verfuegbar(p,a){
 if(urlTag(p,a))return {ok:false,txt:'abwesend'};
 const k=einsatzKonflikt(p,a,true);if(k)return {ok:false,txt:(k.z==='angefragt'?'schon angefragt ':'hat schon Einsatz ')+k.von+'–'+k.bis+' ('+esc(k.t)+')'};
 // Nr. 28: in Minuten rechnen, Ende vor Beginn = über Mitternacht (+24 Std.)
 const sp=(v,b)=>{const m=u=>+u.slice(0,2)*60+ +u.slice(3,5),x=m(v),y=m(b||'24:00');return [x,y<=x?y+1440:y]},az=sp(a.von,a.bis);
 const vs=V.filter(x=>{if(x.p!==p||x.tag!==wt(a.datum))return false;const z=sp(x.von,x.bis);return z[0]<=az[0]&&z[1]>=az[1]});
 if(!vs.length)return {ok:false,txt:'keine Zeit eingetragen',frag:true};
 const v=vs.find(x=>!(x.b||[]).length||x.b.includes(a.b));
 if(!v)return {ok:false,txt:'möchte lieber: '+[...new Set(vs.flatMap(x=>x.b))].filter(k=>!modAus(k)).map(k=>bb(k).name).join(', ')};
 const mk=mitKonflikt(p,a);
 return {ok:true,txt:(mk?'hilft schon mit '+mk.von+'–'+mk.bis+' ('+esc(mk.t)+') · ':'')+(v.art==='fest'?'Feste Zeit':'Kann einspringen')+((v.b||[]).length?' · '+bb(a.b).name:''),rang:((v.b||[]).length?0:2)+(v.art==='fest'?0:1)};
}
// Titel ohne vorangestellten Raum („Saal: Chorprobe“ → „Chorprobe“), wenn der Raum schon daneben steht
const ohneRaum=e=>e.o&&e.t.indexOf(e.o+': ')===0?e.t.slice(e.o.length+2):e.t;
// Doppelbelegung mit Begründung („Trotzdem eintragen“): wer und warum
function ausnHtml(p){const a=p[0].ausn||p[1].ausn;return a?'<br><span class="muted" style="font-size:.8125rem">Bewusst so eingetragen von '+esc(pn(a.wer))+', '+esc(a.am)+': „'+esc(a.grund)+'“</span>':''}
function konflikte(){const r=[],rb=E.filter(e=>e.von&&e.o&&rbAktiv(e)&&(e.cal==='rb'||(e.cal==='va'&&!rbVon(e))));
 for(let i=0;i<rb.length;i++)for(let j=i+1;j<rb.length;j++){const x=rb[i],y=rb[j];
  if(x.o===y.o&&x.d<=dPlus(y.d,2)&&y.d<=dPlus(x.d,2)&&raumTrifft(x,y))r.push([x,y])}return r}
const einsVorbei=a=>isEinsatz(a)&&!!a.datum&&a.datum<HEUTE;
function hinweise(){const me=S.me,h=[];
 A.forEach(a=>{
  if(isEinsatz(a)&&!a.p&&!a.ext&&a.abg&&a.abg.abs&&a.abg.von!==me&&a.datum>=HEUTE){const v=a.parent&&A.find(x=>x.id===a.parent);if(v&&v.p===me)h.push({a,t:'Ersatz gesucht: '+pn(a.abg.von)+' hat abgesagt: '+a.t+' ('+fd(a.datum)+', '+a.von+'–'+a.bis+')'})}
  if(a.htAn===me&&a.ersteller!==me&&!a.p&&open(a))h.push({a,t:pn(a.ersteller)+' meldet: '+a.htm});
  if(a.nein&&a.nein.von===me&&!a.p&&!a.ext&&open(a))h.push({a,t:a.nein.n+' hat abgesagt: '+a.t+'. Die Aufgabe ist wieder frei'});
  if(a.p===me&&a.z==='angefragt'&&!einsVorbei(a))h.push({a,t:isEinsatz(a)?'Neue Einsatzanfrage: '+a.t+' ('+fd(a.datum)+', '+a.von+'–'+a.bis+')':'Neue Anfrage: '+a.t+' ('+ehrWann(a)+')'+aufgZu(a)});
  else if(a.p===me&&open(a)&&a.frist&&a.frist>=HEUTE&&a.frist<=dPlus(HEUTE,2))h.push({a,t:'Frist naht: '+a.t+' ('+fd(a.frist)+')'});
  // K5: Raum kurz vor dem Termin noch nicht fest
  if(a.p===me&&open(a)&&!a.parent&&a.ev!=null&&E[a.ev]&&E[a.ev].cal==='va'&&E[a.ev].d>=HEUTE&&E[a.ev].d<=dPlus(HEUTE,14)){const rb=rbVon(E[a.ev]);if(rb&&['angefragt','optioniert'].includes(rb.st))h.push({a,t:'Raum ist nur vorgemerkt: '+rb.o+' am '+fd(rb.d)+' für „'+a.t+'“ – bitte fest buchen'})}
  if(a.p===me&&open(a)&&isEinsatz(a)&&a.datum>=HEUTE&&urlTag(me,a))h.push({a,t:'Einsatz in deinem Urlaub: '+a.t+' ('+fd(a.datum)+') – bitte abgeben'});
  else if(a.p===me&&open(a)&&!isEinsatz(a)&&a.frist&&a.frist>=HEUTE&&abwesend(me,a.frist)&&!(a.uebg&&a.uebg.von===me))h.push({a,t:'Frist fällt in deinen Urlaub: '+a.t+' ('+fd(a.frist)+') – abgeben?'});
  // ich: geht an die Person selbst, auch wenn sie die Aufgabe nicht mehr hat (Einsatzkräfte und Projektleute dürfen sie dann nicht mehr öffnen, darum führt der Hinweis auf ihre Startseite)
  (a.ueb||[]).forEach(u=>{if(u.von===me&&!u.gesehen&&(a.p===me)===!!u.zurueck)h.push(Object.assign({a,ich:true,z:u.nr,t:uebText(a,u)},zg()==='team'?{}:{ziel:{v:zg()==='projekt'?'projekt':'einsaetze'}}))});
  if(a.uebg&&a.uebg.an===me&&a.p!==me&&open(a)&&dPlus(a.uebg.ende,3)>=HEUTE)h.push({a,t:'Übergabe von '+pn(a.uebg.von)+' (Urlaub '+uebZr(a.uebg.d,a.uebg.ende)+'): '+a.t});
  a.hilfe.forEach(x=>{if(x.an===me&&x.st==='offen'){if(sichtP(a.b,me))h.push({a,t:open(a)?pn(x.von)+' braucht Hilfe: '+a.t+aufgZu(a):'Hat sich erledigt: '+pn(x.von)+' braucht keine Hilfe mehr bei: '+a.t+aufgZu(a),z:x.am})}else if(x.von===me&&x.st!=='offen')h.push({a,t:pn(x.an)+(x.st==='hilft'?' hilft dir: ':' kann gerade nicht helfen: ')+a.t,z:x.am})});
  // Weitere Person: erfährt, dass sie dazugenommen wurde (Befund 06, 31.12.2026)
  (a.mitVon||[]).forEach(x=>{if(x.p===me&&x.von!==me&&open(a)&&a.mit.includes(me)&&sichtP(a.b,me))h.push({a,t:pn(x.von)+' hat dich dazugenommen: '+a.t+aufgZu(a),z:x.am})});
  if(a.wv&&a.wv<=HEUTE&&open(a)&&a.p===me)h.push({a,t:'Wiedervorlage: '+a.wvText});
  if(a.rechnung&&open(a)&&isMem('fi',me))h.push({a,t:'Neue Verbrauchsrechnung: '+vaT(a.rechnung.va)});
  if(a.rem&&a.rem<=HEUTE&&open(a)&&(a.remAn==='alle'?(a.p===me||a.mit.includes(me)):a.remAn==='bereich'?isMem(a.b,me):a.p===me))h.push({a,t:'Erinnerung: '+a.t});
  if(isEinsatz(a)&&a.p===me&&a.z==='zugesagt'&&a.datum>=HEUTE&&a.datum<=dPlus(HEUTE,3))h.push({a,t:'Bald dein Einsatz: '+a.t+' ('+fd(a.datum)+', '+a.von+' Uhr)'});
  if(isEinsatz(a)&&a.p===me&&a.z==='zugesagt'&&a.stz&&a.stz.an&&!a.stz.ab&&a.datum===dPlus(HEUTE,-1))h.push({a,t:'Ausstempeln vergessen? '+a.t+' ('+fd(a.datum)+'): bitte unter „Meine Einsätze“ „Ich bin fertig“ drücken',ziel:{v:'einsaetze'}});
  if(a.kasse&&open(a)&&isMem('fi',me))h.push({a,t:'Veranstaltung vorbei, Kasse abrechnen: '+vaT(a.kasse.va)});
  if(a.rider&&!a.rider.ok&&isMem(a.b,me))h.push({a,t:'Neuer Tech-Rider eingegangen: '+a.t});
 });
 WEGH.forEach(x=>{const a=x.p===me&&A.find(y=>y.id===x.par);if(a)h.push({a,b:x.b,t:pn(x.von)+' hat deine Teilaufgabe entfernt: '+x.t})});
 // Titel aus geschützten Bereichen nur für Leute mit Zugang. Was der Person selbst zugeteilt ist, bleibt; wurde es ihr abgenommen, steht der Bereich statt des Titels da (zweiter KI-Test 01.01.2027)
 const zuB=x=>zg()==='team'&&[x.b,x.a.b].find(b=>b&&!sichtP(b,me));
 h.filter(x=>x.ich&&zuB(x)).forEach(x=>{x.t=x.t.split(x.a.t).join('„'+bb(zuB(x)).name+'“')});h.splice(0,h.length,...h.filter(x=>x.ich||x.a.p===me&&!x.b||!zuB(x)));
 VNEIN.forEach(x=>{if(x.an===me)h.push({a:{id:'vn'+x.b+x.p},t:pn(x.p)+' kann die Vertretung für '+bb(x.b).name+' nicht übernehmen. Bitte jemand anderen fragen',z:x.am,ziel:{v:'bereich',b:x.b,tab:'leute'}})});
 // Stundenzettel: Personal bekommt neue Zettel, die Person die Antwort von Personal
 Object.keys(ZETTEL).forEach(key=>{const z=ZETTEL[key],a=z.zeilen[0]&&z.zeilen[0].a,mn=zTitel(z);if(!a)return;
  if(z.st==='eingereicht'&&isMem('pe',me))h.push({a,t:(z.p===me?'Dein Stundenzettel wartet auf Bestätigung: ':'Neuer Stundenzettel: '+pn(z.p)+', ')+mn,ziel:{v:'bereich',b:'pe',tab:'stz'}});
  if(z.st==='bestaetigt'&&!z.aus&&isMem('fi',me))h.push({a,t:'Stundenzettel zur Auszahlung: '+pn(z.p)+', '+mn,ziel:{v:'bereich',b:'fi',tab:'geld'}});
  if(z.p===me&&z.aus)h.push({a,t:'Dein Lohn für den Stundenzettel '+mn+' ist ausgezahlt',ziel:{v:'zeiten',zMon:z.mon}});
  if(z.p===me&&z.st==='bestaetigt')h.push({a,t:'Personal hat deinen Stundenzettel '+mn+' bestätigt',ziel:{v:'zeiten',zMon:z.mon}});
  if(z.p===me&&z.st==='zurueck')h.push({a,t:'Personal hat deinen Stundenzettel '+mn+' zurückgegeben: '+z.grund,ziel:{v:'zeiten',zMon:z.mon}})});
 // Beitrittsanfragen zu sensiblen Bereichen: Admins sehen sie als Hinweis
 if(isAdm(me))M.filter(m=>m.status==='angefragt'&&m.p!==me).forEach(m=>h.push({a:{id:'mb'+m.b+m.p},t:'Beitrittsanfrage: '+pn(m.p)+' möchte zu '+bb(m.b).name,ziel:{v:'bereich',b:m.b,tab:'leute'}}));
 // Fuehrungszeugnis: Personal wird ans Loeschen erinnert (§ 72a SGB VIII, 3 Monate nach Ende)
 if(isMem('pe',me))nwLeute().forEach(q=>{const x=nwNeu(q.k,'ver'),b=x&&nwBis(x.am);if(b&&b<=dPlus(HEUTE,NW_TAGE))h.push({a:{id:'nw'+q.k},t:(b<HEUTE?'Belehrung im Verein abgelaufen: ':'Belehrung im Verein läuft bald ab: ')+q.n+' ('+reDat(b)+')',ziel:{v:'bereich',b:'pe',tab:'nw'}})});
 FZ.forEach(f=>{if(f.ende&&fzLoesch(f.ende)<=HEUTE&&isMem('pe',me))h.push({a:{id:'fz'+f.p},t:'Führungszeugnis-Eintrag löschen: '+pn(f.p)+' (Tätigkeit beendet am '+fzD(f.ende)+')',ziel:{v:'bereich',b:'pe',tab:'fz'}})});
 // Auslagenerstattung: Finanzen soll erstatten, die Person erfaehrt, dass das Geld unterwegs ist
 BEL.forEach(b=>{if(!b.bez.startsWith('Auslage')||b.st!=='geprüft')return;const a={id:'bel'+b.id};
  if(!b.erst&&isMem('fi',me))h.push({a,t:'Auslage erstatten: '+pn(b.von)+', '+zahl(belRest(b)/100)+' €',ziel:{v:'bereich',b:'fi',tab:'geld'}});
  if(b.erst&&b.von===me)h.push({a,t:'Deine Auslage „'+b.n+'“ ist erstattet ('+zahl(b.betrag)+' €)',ziel:{v:'einkauf'}})});
 // Rechnung per Ueberweisung: Finanzen soll ueberweisen, die Person (z. B. Honorarkraft) erfaehrt, dass bezahlt ist
 BEL.forEach(b=>{if(b.st!=='geprüft'||b.bez!=='Überweisung (Rechnung)'||b.vertrag)return;const a={id:'bez'+b.id};
  if(!b.bezahlt&&isMem('fi',me))h.push({a,t:'Rechnung überweisen: '+pn(b.von)+', '+zahl(belRest(b)/100)+' €',ziel:{v:'bereich',b:'fi',tab:'geld'}});
  if(b.bezahlt&&b.von===me)h.push({a,t:'Deine Rechnung „'+b.n+'“ ist bezahlt (überwiesen am '+b.bezahlt.am+')',ziel:{v:zg()==='projekt'||(b.hon&&machtProj())?'projekt':'start'}})});
 // Verwendungsnachweis in vier Wochen faellig: Hinweis an Finanzen (die Aufgabe selbst liegt bei Foerdermittel)
 if(isMem('fi',me))A.forEach(t=>{if(t.fproj&&open(t)&&!(FP[t.fproj]||{}).ab&&t.frist&&tageZw(HEUTE,t.frist)<=28)h.push({a:{id:'fpf'+t.id},t:'Verwendungsnachweis „'+fpKurz(t.fproj)+'“ fällig am '+fd(t.frist)+': bitte die Belege des Projekts prüfen',ziel:{v:'bereich',b:'fm',tab:'fp'}})});
 // Foodtruck-Anfrage beantwortet: Hinweis an die Person, die angefragt hat
 // Foodtruck-Anfrage ohne Antwort: beim Foodtruck-Team, bis jemand zu- oder absagt. Ab 5 Tage vor dem Termin auch bei der Person, die angefragt hat (M13, 31.12.2026)
 if(!modAus('ft'))E.forEach(e=>{if(e.b!=='ft'||e.anfA==null||e.st!=='angefragt'||e.weg||e.d<HEUTE)return;const q=A.find(y=>y.id===e.anfA),bis=dPlus(e.d,-5),spaet=HEUTE>=bis,ich=e.wer===me,a=ich?A.find(y=>y.id===e.anf):q;
  if(!q||!a||!(ich?spaet:isMem('ft',me)))return;const t=q.t.replace(/^Foodtruck-Anfrage: /,''),z=besetzung('ft').z.map(pn).join(', ');
  h.push({a,t:spaet?'Foodtruck: noch keine Antwort für '+t+'. Die Zusage sollte bis '+fd(bis)+' stehen'+(z?', zuständig: '+z:''):'Foodtruck angefragt: '+t+', bitte zu- oder absagen'})});
 E.forEach(e=>{if(modAus('ft')||e.b!=='ft'||e.anf==null||e.wer!==me||!e.antwVon||e.antwVon===me)return;const a=A.find(y=>y.id===e.anf);if(a&&(e.st==='fest'||e.st==='abgesagt'))h.push({a,t:pn(e.antwVon)+(e.st==='fest'?' hat den Foodtruck zugesagt: ':' hat den Foodtruck abgesagt: ')+a.t})});
 uebHinweise(me,h);h.forEach(x=>x.k=x.a.id+'|'+x.t+'|'+(x.z||''));return h}
// Hinweise als gelesen (Punkt 5d): je Person; Schlüssel = Aufgabe + Text, also wird etwas Neues zur selben Aufgabe wieder ungelesen
const GEL={};const hGel=x=>!!(GEL[S.me]||{})[x.k],hMark=k=>{(GEL[S.me]=GEL[S.me]||{})[k]=1};

function chipsFor(a){let c='';
 if(over(a))c+='<span class="chip crit">überfällig</span>';
 if(a.blk&&open(a))c+='<span class="chip crit">blockiert: '+esc(a.blk.grund.length>40?a.blk.grund.slice(0,40)+' …':a.blk.grund)+'</span>';
 if(a.fs!=='offen')c+='<span class="chip'+(a.fs==='erledigt'?' ok':'')+'">'+FS[a.fs]+'</span>';
 if(a.art!=='Büro')c+='<span class="chip">'+esc(a.art)+'</span>';
 if(a.z)c+='<span class="chip'+(a.z==='zugesagt'?' ok':a.z==='abgesagt'?' crit':' warn')+'">'+(a.z==='angefragt'?'Zusage offen':a.z)+'</span>';

 if(isEinsatz(a)&&a.p&&a.z==='zugesagt'&&open(a)&&urlTag(a.p,a))c+='<span class="chip crit">an dem Tag abwesend</span>';
 if(a.abg&&!a.p&&!a.ext)c+=a.abg.abs?'<span class="chip crit">Ersatz gesucht: '+esc(pn(a.abg.von))+' hat abgesagt</span>':'<span class="chip warn">abgegeben von '+esc(pn(a.abg.von))+(a.abg.grund?': '+esc(a.abg.grund):'')+'</span>';
 return c}
const bChip=b=>'<span class="chip bk">'+esc(bb(b).name)+'</span>';
// Knopf „Erledigt ✓“: gleiche Regeln wie das Feld „Fortschritt“ (Wer hakt ab?); nur für Beteiligte
function erlKnopf(a,klein){const me=S.me;if(!open(a)||!(a.p===me||a.mit.includes(me)))return '';
 if(a.erl==='autor'&&me!==(a.ersteller||a.p))return '';if(a.erl==='jeder'&&a.done[me])return '';if(isEinsatz(a)&&a.z==='angefragt')return '';
 return '<button class="'+(klein?'small':'primary')+' erl-knopf" data-act="erledigt" data-id="'+a.id+'"'+(klein?' aria-label="'+(a.erl==='jeder'?'Mein Teil erledigt':'Erledigt')+': '+esc(a.t)+'"':'')+'>'+(a.erl==='jeder'?'Mein Teil erledigt':'Erledigt')+' <span aria-hidden="true">✓</span></button>'}
// Wartezeit: wie lange eine Aufgabe schon ohne Person ist und wie viel Zeit bis zur Veranstaltung bleibt (Dringlichkeit ohne Chefansage)
function tageZw(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5)}
function evTag(a){let t=a;while(t.parent!=null){const p=A.find(x=>x.id===t.parent);if(!p)break;t=p}const e=t.ev!=null?E[t.ev]:null;return e?e.d:t.zt?t.zt.d:''}
function wartHtml(a){if(!open(a)||!ohneP(a))return '';const n=tageZw(a.seit||HEUTE,HEUTE),d=evTag(a),r=d&&d>=HEUTE&&(!a.frist||a.frist<=d)?tageZw(HEUTE,d):null;
 return ' · '+(n<=0?'seit heute offen':n===1?'seit gestern offen':'<strong>seit '+n+' Tagen offen</strong>')+(r==null?'':r===0?' · Termin ist heute':r===1?' · Termin ist morgen':' · noch '+r+' Tage bis zum Termin')}
// Schicht in einer Liste: für welchen Abend und wann (Testlauf 02.01.2027)
const einsTxt=a=>{const e=isEinsatz(a)&&aufgEv(a);return e&&!a.t.includes(e.t)&&!a.t.includes(e.d.slice(8)+'.'+e.d.slice(5,7)+'.')?esc(e.t):''},
 einsWann=a=>isEinsatz(a)&&a.von?fd(a.datum)+', '+a.von+'–'+a.bis+' Uhr':'';
function aItem(a,showB,knopf){const kids=A.filter(x=>x.parent===a.id);
 return '<li><div class="main"><button class="go" data-act="aufgabe" data-id="'+a.id+'">'+esc(a.t)+'</button>'+
 '<div class="muted" style="font-size:.8125rem">'+(showB?bChip(a.b)+' ':'')+wer(a)+
 (einsTxt(a)?' · '+einsTxt(a):'')+(einsWann(a)?' · '+einsWann(a):'')+(a.frist&&!(einsWann(a)&&a.frist===a.datum)?' · bis '+fd(a.frist):'')+wartHtml(a)+(kids.length?' · '+kids.filter(open).length+' von '+kids.length+' Teilaufgaben offen':'')+(chipsFor(a)?' <span class="chipsin">'+chipsFor(a)+'</span>':'')+'</div></div>'+
 (knopf?erlKnopf(a,true):'')+'</li>'}
// Inventarnummer: immer sechs Stellen (Özkan, 23.12.2026). Verglichen wird nur die Zahl, damit alte Etiketten mit vier Stellen gültig bleiben
const invNr=n=>'INV-'+String(n).padStart(6,'0');
function invFinden(text){const m=String(text||'').match(/INV-(\d+)/i);return m?INV.find(x=>x.assetId&&+x.assetId.slice(4)===+m[1])||null:null}
