// Ansicht: vorgang-neu
// Abbau, der erst nach Mitternacht beginnt, liegt am Tag nach der Veranstaltung. dd = Tag der Veranstaltung (01.01.2027)
const bstTag=(key,von,e,dd)=>key==='abbau'&&von<(e&&e.von||'18:00')?dPlus(dd,1):dd,
 einsatzAm=(a,e)=>a.datum===e.d||a.bz==='abbau'&&a.datum===dPlus(e.d,1)&&aufgEv(a)===e;
function bstZeit(key,e){const v=e&&e.von||'18:00',b=e&&e.bis||'22:00',z=(e&&DEAL[e.i])||{},zl=z.zl||{},ende=z.ende||b,ein=z.einlass||tPlus(v,-30),abVon=a=>{const m=(zMin(a)-zMin(ende)+1440)%1440;return m>0&&m<=720?ende:tPlus(a,-60)};
 return {theke:[ein,b],kasse:[ein,tPlus(v,60)],aufbau:[zl.aufbau||tPlus(v,-120),tPlus(v,-30)],abbau:[zl.abbau?abVon(zl.abbau):b,zl.abbau||tPlus(b,60)],technik:[zl.soundcheck||tPlus(v,-60),b],betreuung:[z.eintr||tPlus(v,-60),b]}[key]||[v,b]}
// Zeitleiste geändert: freie Einsätze rücken mit, vergebene nur als Hinweis, weil die Person zu dieser Zeit zugesagt hat (Testabend 01.01.2027)
// Wird so ein vergebener Einsatz später frei, übernimmt er die neue Zeit: a.zn merkt es vor, zeitFrei trägt es ein (Testlauf 02.01.2027)
// keys = ein Baustein oder mehrere. alt = bisheriger Beginn je Baustein: Nur wer genau dann anfängt, rückt mit, eine zweite Schicht bleibt
const einsNeu=(a,e)=>{const z=bstZeit(a.bz,e),w=a.bz==='abbau'?z:[z[0],a.bis];return {von:w[0],bis:w[1],tag:bstTag(a.bz,w[0],e,e.d),spaet:a.bz!=='abbau'&&tMin(w[0])>=tMin(w[1])}},
 einsSetz=(a,von,bis,tag)=>{a.von=von;a.bis=bis;if(a.datum!==tag){resEinsatz([a]).forEach(r=>{r.z.d=tag});if(a.frist===a.datum)a.frist=tag;a.datum=tag}};
function zeitNach(e,keys,raum='',alt){if(!keys)return;const L=A.filter(a=>a.bz&&[].concat(keys).includes(a.bz)&&isEinsatz(a)&&open(a)&&einsatzAm(a,e)&&aufgEv(a)===e&&(!alt||a.zn||a.von===alt[a.bz]));let n=0;const fest=[],spaet=[];
 L.forEach(a=>{const w=einsNeu(a,e);delete a.zn;if(a.von===w.von&&a.bis===w.bis&&a.datum===w.tag)return;if(a.p||a.ext){a.zn=true;fest.push(a.t+' ('+(a.ext?exN(a.ext):pn(a.p))+', '+a.von+'–'+a.bis+')');return}
   if(w.spaet){spaet.push(a.t+' ('+a.von+'–'+a.bis+')');return}einsSetz(a,w.von,w.bis,w.tag);n++});
 if(n||fest.length||spaet.length||raum)toast(raum+(n?n+(n===1?' freier Einsatz ist':' freie Einsätze sind')+' an die neue Zeit angepasst.':'')+(fest.length?' Schon vergeben, bitte absprechen: '+fest.join(', ')+'. Die neue Zeit gilt, sobald der Einsatz abgegeben und neu übernommen ist.':'')+(spaet.length?' Nicht angepasst, der Einsatz wäre dann schon vorbei: '+spaet.join(', ')+'. Bitte die Zeiten prüfen.':''))}
// Einsatz ist wieder frei: vorgemerkte Zeit eintragen. a.zv = alte Zeit, falls die Person das Abgeben rückgängig macht
function zeitFrei(a,wer){delete a.zv;if(!a.zn||a.p||a.ext)return;const e=aufgEv(a),w=e&&einsNeu(a,e);if(!w||w.spaet)return;delete a.zn;a.zv={p:wer,von:a.von,bis:a.bis,tag:a.datum};einsSetz(a,w.von,w.bis,w.tag);logA(a,'Zeit angepasst: '+w.von+'–'+w.bis)}
// Baustein GEMA oder KSK bei einem Termin, den es schon gab: Haken nachtragen (01.01.2027)
function bstHaken(par,keys){const e=par.ev!=null&&E[par.ev],v=e&&e.cal==='va'?vaId(e):'',x=v&&VD[v];if(!x)return;
 if(keys.includes('M')&&!x.gema){const dd=dealVon(v);if(dd)vtFass(e,dd);x.gema=true;if(x.setlist==='nicht')x.setlist='offen'}if(keys.includes('Ü'))x.ksk=true}
function bstAdd(par,keys,weg,anz){bstHaken(par,keys);weg=weg||(()=>false);const e=par.ev!=null?E[par.ev]:par.zt||null,dd=e?e.d:(par.frist||HEUTE),fr=n=>{const x=dPlus(dd,n);return x<HEUTE?HEUTE:x};let n=0;
 // Nr. 23 (R2-VA-07): Regeln auch gegen schon vorhandene Bausteine prüfen; passende offene Aufgabe zusammenlegen statt doppelt anlegen
 const alt=(par.bst||[]).filter(y=>!keys.includes(y)),alle=keys.concat(alt),skip=new Set(),bn=k=>(BAUST.find(x=>x.k===k)||{}).n||k;let zus=0;
 A.filter(x=>x.parent===par.id&&open(x)&&alt.includes(x.bst)).forEach(x=>{const B1=BAUST.find(y=>y.k===x.bst),src=B1&&B1.i.find(i=>i[0]==='S'&&i[4]&&(i[1]===x.t||i[4].t===x.t));if(!src)return;const rg=src[4];
  if(rg.mit&&keys.includes(rg.mit)){x.t=rg.t;logA(x,'Zusammengelegt mit Baustein „'+bn(rg.mit)+'“');zus++;const B2=BAUST.find(y=>y.k===rg.mit);(B2?B2.i:[]).forEach(i=>{if(i[4]&&i[4].ohne===x.bst)skip.add(rg.mit+'|'+i[1])})}
  else if(rg.ohne&&keys.includes(rg.ohne)){const B2=BAUST.find(y=>y.k===rg.ohne),gem=B2&&B2.i.find(i=>i[4]&&i[4].mit===x.bst);
   if(gem){x.t=gem[4].t;logA(x,'Zusammengelegt mit Baustein „'+bn(rg.ohne)+'“');zus++;skip.add(rg.ohne+'|'+gem[1])}else{x.fs='abgesagt';x.grund='Entfällt, wird vom Baustein „'+bn(rg.ohne)+'“ abgedeckt';logA(x,x.grund)}}});
 if(zus)toast(zus+(zus===1?' vorhandene Aufgabe wurde':' vorhandene Aufgaben wurden')+' zusammengelegt.');
 keys.forEach(k=>{const B0=BAUST.find(x=>x.k===k);if(!B0)return;const neu={};B0.i.forEach((i0,ix)=>{
  // Ohne das Modul Öffentlichkeitsarbeit: kein Sharepic, die Ankündigung für die Webseite macht Veranstaltungen
  let i=i0;if(i[2]==='oe'&&modAus('oe')){if(!/^Ankündigungstext/.test(i[1]))return;i=i.slice();i[2]='va'}
  if((i[0]==='S'||i[0]==='A')&&weg(i[1]))return;if(skip.has(k+'|'+i[1]))return;
  // Entdoppeln: {ohne:'K'} entfällt, wenn Baustein K mit angehakt ist; {mit:'E',t:…} wird dann zur gemeinsamen Aufgabe
  const rg=i[0]==='S'&&i[4];if(rg&&rg.ohne&&alle.includes(rg.ohne))return;const txt=rg&&rg.mit&&alle.includes(rg.mit)?rg.t:i[1];
  if(i[0]==='S'||i[0]==='A'){neu[ix]=T({ersteller:S.me,t:(i[0]==='A'?'Klären: ':'')+txt,b:i[2],parent:par.id,frist:fr(i[3]),bst:k});n++}
  else if(i[0]==='E'){if(anz&&anz(k,ix)<1)return;const z=bstZeit(i[3],e),tag=bstTag(i[3],z[0],e,dd);neu[ix]=T({ersteller:S.me,t:i[1],b:i[2],parent:par.id,art:i[4]||'Einsatz',fach:i[5]||'',datum:tag,von:z[0],bis:z[1],frist:tag,bst:k,bz:i[3],notiz:'Uhrzeit ist ein Vorschlag. Bitte nach der Zeitleiste anpassen.'});n++}
  else if(i[0]==='P'){par.pack=par.pack||[];if(!par.pack.some(x=>x.t===i[1]))par.pack.push({t:i[1],ok:false})}});
  B0.i.forEach(i=>{const z=i[0]==='H'&&neu[i[2]];if(z)z.notiz=(z.notiz?z.notiz+' ':'')+'Tipp: '+i[1]});
  // Personalbedarf: mehrere Leute = mehrere gleiche Einsätze
  if(anz)B0.i.forEach((i,ix)=>{if(i[0]==='E'&&neu[ix])for(let j=anz(k,ix);j>1;j--){pbKlon(neu[ix]);n++}})});
 if(keys.includes('FT')&&par.b!=='ft')ftAnfrage(par,e,dd);par.bst=(par.bst||[]).concat(keys);logA(par,'Bausteine hinzugefügt: '+keys.map(k=>BAUST.find(x=>x.k===k).n).join(', '));return n}
// Baustein „Foodtruck“: Anfrage an das Foodtruck-Team – Einsatz „angefragt“ + Aufgabe ohne Person im Bereich Foodtruck
function ftAnfrage(par,e,dd){const ev={cal:'te',d:dd,von:(e&&e.von)||'18:00',bis:(e&&e.bis)||'22:00',t:'Foodtruck: '+par.t,o:(e&&e.o)||'',b:'ft',st:'angefragt',i:E.length,wer:S.me,anf:par.id,pub:!!(e&&e.cal==='va')};E.push(ev);
 const fr=dPlus(dd,-14),a=T({ersteller:S.me,t:'Foodtruck-Anfrage: '+par.t+' ('+fd(dd)+')',b:'ft',frist:fr<HEUTE?HEUTE:fr,notiz:'Angefragt von '+pn(S.me)+'. Bitte zusagen oder absagen.'});ev.anfA=a.id;logA(par,'Foodtruck angefragt')}
// Foodtruck-Anfrage: Kundschaft, Stellplatz, Strom und Wasser (Felder mit Oezkan abgestimmt 13.12.2026). Gespeichert einmal je Einsatz in FTK[v].anf,
// gezeigt auf der Foodtruck-Seite und in den Teilaufgaben. Alle sehen das Feld (eintragen erst nach „Ich mach das“), den Kontakt der Kundschaft nur Foodtruck und Finanzen (canFt).
const FTA_ZAHL={'':'– bitte wählen –',vor:'wir verkaufen vor Ort',pausch:'Pauschale vom Veranstalter',beides:'beides'},FTA_GRUND={'':'– bitte wählen –',fest:'fest (Asphalt, Pflaster)',wiese:'Wiese',schotter:'Schotter'},
 FTA_DA={'':'unklar',ja:'vorhanden',nein:'nicht vorhanden'},FTA_DOSE={'':'– bitte wählen –','230':'normale Steckdose (230 V)','400':'Starkstrom (400 V)'};
function ftAnfFeld(e,teil){if(!e)return '';const kt=canFt();const k=ftk(vaId(e)),x=k.anf||(k.anf={}),i=e.i,
  inp=(f,l,t,w)=>'<label'+(w?'':' class="grow"')+'>'+l+'<input data-fta="'+f+'" data-ftv="'+i+'" value="'+esc(x[f]||'')+'" '+(t||'')+(w?' style="width:'+w+'px"':'')+'></label>',
  sel=(f,l,o)=>'<label>'+l+'<select data-fta="'+f+'" data-ftv="'+i+'">'+Object.keys(o).map(v=>'<option value="'+v+'"'+((x[f]||'')===v?' selected':'')+'>'+o[v]+'</option>').join('')+'</select></label>',
  zahl='type="number" min="0" step="0.5"',row=c=>'<div class="row" style="align-items:flex-end;flex-wrap:wrap">'+c+'</div>',T={};
 T.anfrage='<section class="panel"><h3>Anfrage</h3><p class="muted" style="margin:0 0 6px;font-size:.875rem">'+fd(e.d)+(e.von?', '+zeitE(e)+' Uhr':'')+(e.o?' · '+esc(e.o):'')+' (aus dem Kalender)</p>'+
  row(inp('wer','Wer fragt an? (Name, Firma oder Verein)')+(kt?inp('kontakt','Kontakt (Telefon oder E-Mail)'):''))+row(inp('anlass','Anlass','placeholder="z. B. Firmenfeier, Straßenfest"')+inp('gaeste','Wie viele Gäste?','type="number" min="0"',110)+sel('zahl','Wie wird bezahlt?',FTA_ZAHL))+
  '<label class="grow">Wünsche der Kundschaft<textarea data-fta="wunsch" data-ftv="'+i+'" rows="2" placeholder="z. B. vegetarisch, gern etwas Warmes">'+esc(k.wunsch||'')+'</textarea></label></section>';
 T.stellplatz='<section class="panel"><h3>Stellplatz</h3>'+row(inp('breite','Breite (m)',zahl,100)+inp('laenge','Länge (m)',zahl,100)+sel('grund','Untergrund',FTA_GRUND))+row(inp('zufahrt','Zufahrt','placeholder="z. B. über den Hof, Tor 3 m breit"'))+'</section>';
 T.strom='<section class="panel"><h3>Strom und Wasser vor Ort</h3>'+row(sel('strom','Strom',FTA_DA)+sel('dose','Steckdose',FTA_DOSE)+inp('stromM','Wie weit entfernt? (m)',zahl,110))+row(sel('wasser','Wasser',FTA_DA)+inp('wasserM','Wie weit entfernt? (m)',zahl,110))+'</section>';
 return teil?T[teil]:T.anfrage+T.stellplatz+T.strom}
function ftAnfHtml(){const an=E.filter(e=>e.b==='ft'&&e.anf!=null&&e.st==='angefragt'&&!e.weg);if(!an.length)return '';
 return '<div class="box" style="margin:10px 0"><p style="margin-top:0"><strong>Offene Anfragen</strong></p>'+an.map(e=>{const par=A.find(x=>x.id===e.anf);return '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span>'+esc(par?par.t:e.t)+' · '+fd(e.d)+(e.von?', '+zeitE(e)+' Uhr':'')+(e.o?' · '+esc(e.o):'')+' <span class="muted">· angefragt von '+esc(pn(e.wer))+'</span></span><span class="row"><button class="small primary" data-act="ftanf" data-ev="'+e.i+'" data-z="ja">Zusagen</button><button class="small" data-act="ftanf" data-ev="'+e.i+'" data-z="nein">Absagen</button></span></div>'}).join('')+'</div>'}
// Saal = immer mit Theke
const SAAL_BST=o=>/Saal/i.test(o||'')?['K']:[];
const ohneSp=t=>modAus('oe')?t.replace('Ankündigung, Sharepic und','Ankündigung und').replace('Sharepic, ','').replace('kein Sharepic, ',''):t;
function bstRows(vor,hat){vor=vor||[];hat=hat||[];return BAUST.filter(x=>x.k!=='FT'||!modAus('ft')).map(x=>{const da=hat.includes(x.k),an=da||vor.includes(x.k);return '<label class="check" style="flex-direction:row;align-items:center;gap:10px;padding:5px 0;border-top:1px solid var(--line);font-size:.875rem;line-height:1.35;color:var(--fg)"><input type="checkbox" name="bst" value="'+x.k+'" style="flex-shrink:0;margin:0"'+(an?' checked':'')+(da?' disabled':'')+'><span><strong>'+esc(x.n)+'</strong> <span class="muted">· '+esc(ohneSp(x.h))+(da?' · <em>schon hinzugefügt</em>':'')+'</span></span></label>'+(da?'':pbBaustein(x))}).join('')}
// Bausteine passen nur zu Abenden: Veranstaltung, Vermietung, Aufgabe mit Termin – oder wenn schon Bausteine dran sind
const bstPasst=a=>a.ev!=null||!!a.zt||a.b==='va'||a.b==='vm'||!!(a.bst&&a.bst.length);
function bstForm(a){const hat=a.bst||[],par=a.parent&&A.find(x=>x.id===a.parent),ev=a.ev!=null?E[a.ev]:par&&par.ev!=null?E[par.ev]:null;return '<form class="panel" data-form="bst" data-id="'+a.id+'" style="width:100%"><h3 style="margin-top:0">Bausteine hinzufügen</h3>'+
 '<p class="muted" style="font-size:.8125rem;margin-top:0">Hake an, was der Abend braucht. Die Teilaufgaben entstehen ohne Person und erscheinen bei allen unter „Aufgaben“ › „Mitmachen“. Die Fristen richten sich nach dem Termin und sind Vorschläge.'+(ev&&SAAL_BST(ev.o).length?' Im Saal ist die Theke immer dabei.':'')+'</p>'+
 '<div class="haken">'+bstRows(ev?SAAL_BST(ev.o):[],hat)+'</div>'+
 '<p style="margin:10px 0 0">Nicht dabei? <button type="button" class="link" data-act="form" data-f="teil">Eigene Teilaufgabe hinzufügen</button></p>'+
 '<div class="row" style="margin-top:10px"><button class="primary">Hinzufügen</button><button type="button" data-act="form" data-f="bst">Abbrechen</button></div></form>'}
// Neue Veranstaltung: Raum prüfen gegen Raumbelegung UND Veranstaltungen (eine Veranstaltung ohne eigene Raumbelegung zählt auch)
function nvKonflikt(x){return rbKonflikt(x)} // rbKonflikt nimmt seit Nr. 21 die Veranstaltungen schon mit
function nvNeuPruefen(){const f=document.querySelector('form[data-form="neu"]');if(!f)return;delete f.dataset.trotz;delete f.dataset.grund;const w=document.getElementById('nv-warn'),d=(document.getElementById('nv-d')||{}).value;if(w)w.innerHTML=d&&d<HEUTE?'<div class="box warn"><p style="margin:0">Das Datum liegt in der Vergangenheit. Zum Nachtragen ist das in Ordnung, sonst bitte ändern.</p></div>':''}
function nvWarnHtml(k){const gesp=k.some(e=>e.st==='gesperrt'),zu=raumZu(k);return '<div class="box crit"><p><strong>'+(gesp?'Der Raum ist zu der Zeit gesperrt.':'Der Raum ist zu der Zeit schon belegt:')+'</strong></p>'+k.map(e=>'<p>'+fd(e.d)+' '+raumZeit(e)+' · '+esc(e.t)+' · '+(e.cal==='va'?'Veranstaltung':ST[e.st])+'</p>').join('')+
 (zu?gesp?'':'<p>'+RAUM_NIE+'</p>':'<label style="display:block;margin:8px 0">Warum trotzdem? <span class="muted">(Pflicht. Steht danach im Kalender und in der Büro-Runde.)</span><input id="nv-grund" style="width:100%" placeholder="z. B. Mit '+raumWer()+' abgesprochen, die Probe endet früher"></label>')+'<div class="row"><button type="button" class="primary" data-act="nvaendern">Zeit oder Raum ändern</button>'+(zu?'':'<button type="button" data-act="nvtrotz">Trotzdem anlegen</button>')+'</div></div>'}
// Neuer Vorgang: Häkchen nach Vorlage und Ort setzen
// Regeln „Öffentlich / Privat“ an einer Stelle (Wenn → Dann). In der echten App später auf einer Einstellungsseite „Regeln“.
const NV_REGEL={
 oeffentlich:{name:'Öffentlich',kal:'va',ohne:[],nichtAnhaken:[],
  info:'Kommt in den Kalender „Veranstaltungen“ und nach „Für Webseite freigeben“ auf die Webseite. Ankündigung, Sharepic und Nachbericht entstehen als Aufgaben.'},
 privat:{name:'Privat',kal:'rb',ohne:[/Ankündigungstext/,/Sharepic erstellen/,/Nachbericht schreiben/],nichtAnhaken:['E','V'],
  info:'Kommt nie auf die Webseite: mit Raum in „Raumbelegung“, ohne Raum in „Allgemein“. Keine Ankündigung, kein Sharepic, kein Nachbericht; Eintritt und Versammlung anzeigen sind nicht vorab angehakt.'}};
const nvPub=()=>{const x=document.querySelector('form[data-form="neu"] input[name=nv-pub]:checked');return x?x.value:''};
function nvBst(){const g=id=>(document.getElementById(id)||{}).value,v=VL.find(x=>x.id===+g('nv-v')),o=g('nv-o'),rg=NV_REGEL[nvPub()],soll=(v?v.bst:[]).concat(SAAL_BST(o)).filter(k=>!rg||!rg.nichtAnhaken.includes(k));
 const inf=document.getElementById('nv-pub-info');if(inf)inf.textContent=rg?ohneSp(rg.info):'Bitte wählen. Davon hängt ab, welcher Kalender und welche Aufgaben entstehen.';document.querySelectorAll('form[data-form="neu"] input[name=bst]').forEach(c=>c.checked=soll.includes(c.value));
 const pb=document.getElementById('nv-pb');if(pb&&v&&pb.dataset.v!==String(v.id)){pb.dataset.v=v.id;pb.innerHTML=pbVorlage(v)}
 const ft=document.getElementById('nv-ft');if(ft){ft.style.display=v&&v.b==='ft'?'':'none';nvFtEk()}}
// Foodtruck: beim Anlegen nur der Wunsch der Kundschaft als Text. Gerichte und Portionen plant das Foodtruck-Team später auf der Foodtruck-Seite.
function nvFtHtml(){return '<label style="max-width:560px">Was wünscht sich die Kundschaft? (freiwillig)<textarea id="nv-ftw" rows="3" placeholder="z. B. vegetarisch, ca. 80 Leute, gern etwas Warmes"></textarea></label><p class="muted" style="margin:4px 0 0;font-size:.8125rem">Gerichte und Portionen trägt das Foodtruck-Team später selbst ein. Daraus rechnet die App dann Einkaufsliste und Kalkulation.</p>'}
function nvFtGs(){return [...document.querySelectorAll('form[data-form="neu"] input[data-ftg]')].map(i=>({g:+i.dataset.ftg,port:Math.max(0,Math.round(+i.value||0))})).filter(x=>x.port>0&&gg(x.g)).map(x=>({g:x.g,preis:gg(x.g).preis,port:x.port,verk:''}))}
function nvFtEk(){const el=document.getElementById('nv-ftek');if(!el)return;const gs=nvFtGs();if(!gs.length){el.innerHTML='';return}
 const zut=ftZut({gs}),sum=gs.reduce((s,x)=>s+x.port,0);
 el.innerHTML='<p style="margin:0 0 4px"><strong>Einkaufsliste</strong> <span class="muted">('+sum+' Portionen)</span></p>'+(zut.length?'<ul class="list">'+zut.map(z=>'<li><span>'+esc(z.n)+': '+(z.kauf?menge(z.kauf.m)+' '+esc(z.kauf.e)+(z.kauf.e!==z.u&&z.u!=='Packung'?' <span class="muted">('+menge(z.q)+' '+esc(z.u)+')</span>':''):menge(z.q)+' '+esc(z.u))+(z.warn&&z.warn!=='Preis fehlt'?' <span class="chip warn">'+esc(z.warn)+'</span>':'')+'</span></li>').join('')+'</ul>':'<p class="muted" style="margin:0">Für diese Gerichte sind noch keine Zutaten eingetragen.</p>')}


// Ablauf ist nicht vorbelegt (Probelauf 05.12.2026: Konzert wurde sonst als Foodtruck-Einsatz angelegt)
// Neue Veranstaltung / neuer Vorgang aus Vorlage: legt auch den Kalendereintrag an (Veranstaltung = Google-Kalender „Veranstaltungen“)
const NV_VA=b=>b==='va'||b==='ft';
// Nr. 05 (R2-VA-02, Özkan 20.12.2026): Unter „Neue Veranstaltung“ nur echte Veranstaltungs-Abläufe (Foodtruck, Raumanfrage, Konzert, Kindernachmittag).
// Büro-Abläufe (Monatsabschluss, Neue Aushilfe …) nur im eigenen Bereich und nur, wenn man den Bereich sehen darf.
const NV_VERANST=['ft','vm','va','kj'],nvErlaubt=v=>!!v&&canSee(v.b)&&(S.b?v.b===S.b:NV_VERANST.includes(v.b));
function vNeu(){const vs=VL.filter(nvErlaubt);const sel=S.vorlage||(vs.length===1?vs[0].id:''),tit=S.b==='ft'?'Neuer Foodtruck-Einsatz':S.b&&!NV_VA(S.b)?'Neuer Vorgang aus Ablauf':'Neue Veranstaltung';
 return '<div class="wrap"><div class="crumb">'+vonCrumb(S.neuVon,S.b)+' › '+tit+'</div><h1>'+tit+'</h1>'+
 (vs.length?'<form class="panel" data-form="neu" style="display:flex;flex-direction:column;gap:12px;max-width:560px"><div><div class="row" role="radiogroup" aria-label="Öffentlich oder privat" style="gap:10px">'+
 ['oeffentlich','privat'].map(k=>'<label style="flex:1;flex-direction:row;align-items:center;gap:8px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;cursor:pointer;font-weight:600;color:var(--fg)"><input type="radio" name="nv-pub" value="'+k+'" required onchange="nvBst();nvNeuPruefen()" style="margin:0"> '+NV_REGEL[k].name+'</label>').join('')+
 '</div><p id="nv-pub-info" class="muted" style="margin:6px 0 0;font-size:.8125rem">Bitte wählen. Davon hängt ab, welcher Kalender und welche Aufgaben entstehen.</p></div>'+
 '<label>Ablauf<select id="nv-v" required onchange="nvBst()">'+(sel?'':'<option value="" selected disabled>– bitte wählen –</option>')+vs.map(v=>'<option value="'+v.id+'"'+(v.id==sel?' selected':'')+'>'+esc(v.name)+' ('+esc(bb(v.b).name)+')</option>').join('')+'</select></label>'+
 '<label>'+(tit==='Neuer Foodtruck-Einsatz'?'Name des Einsatzes<input id="nv-t" required placeholder="z. B. Catering Firma Yilmaz">':tit==='Neue Veranstaltung'?'Name der Veranstaltung<input id="nv-t" required placeholder="z. B. Konzert: Latin Night">':'Name<input id="nv-t" required placeholder="z. B. Geburtstag Familie Yilmaz">')+'</label><label>Datum<input id="nv-d" type="date" value="2026-12-12" required oninput="nvNeuPruefen()"></label>'+
 '<div class="row" style="gap:12px"><label style="flex:1">Von<input id="nv-von" type="time" value="18:00" required oninput="nvNeuPruefen()"></label><label style="flex:1">Bis<input id="nv-bis" type="time" value="22:00" required oninput="nvNeuPruefen()"></label></div>'+
 '<p id="nv-nacht" class="muted" style="font-size:.8125rem;margin:-4px 0 0" aria-live="polite"></p>'+
 '<label>Ort<select id="nv-o" required onchange="nvBst();nvNeuPruefen();document.getElementById(\'nv-ander\').style.display=this.value===\'anderer Ort\'?\'\':\'none\'">'+['',...RAEUME.filter(r=>r.va&&!r.aus).map(r=>r.n),'anderer Ort'].map(o=>'<option value="'+esc(o)+'"'+(!o?' disabled selected':'')+'>'+(esc(o)||'– bitte wählen –')+'</option>').join('')+'</select></label>'+
 // Anderer Ort: wo genau (Pflicht, freier Text, auch Feld oder Park), Name freiwillig (Wunsch Oezkan 07.12.2026)
 '<div id="nv-ander" style="display:none"><label>Name des Ortes (freiwillig)<input id="nv-on" placeholder="z. B. Stadtteilbibliothek oder Rheinpark"></label>'+
 '<label>Wo genau? (Pflicht)<input id="nv-ow" placeholder="z. B. Musterstraße 12, 47053 Duisburg – oder: Rheinpark, Wiese hinter dem Spielplatz"></label>'+
 '<p class="muted" style="font-size:.8125rem;margin:2px 0 0">Alles, womit man den Ort findet: Adresse oder eine Beschreibung.</p></div>'+
 '<div id="nv-warn"></div>'+
 '<div><h3 style="margin:0 0 2px;font-size:.9375rem">Bausteine</h3><p class="muted" style="margin:0 0 4px;font-size:.8125rem">Passend zum Ablauf schon angehakt. Im Saal ist die Theke immer dabei. Du kannst Häkchen dazunehmen oder abwählen.</p>'+bstRows((VL.find(v=>v.id==sel)||{bst:[]}).bst)+'</div>'+
 '<div id="nv-pb">'+pbVorlage(VL.find(v=>v.id==sel))+'</div>'+
 '<div id="nv-ft"'+((VL.find(v=>v.id==sel)||{}).b==='ft'?'':' style="display:none"')+'>'+nvFtHtml()+'</div>'+
 '<p class="muted" style="margin:0;font-size:.8125rem">Die App trägt den Termin in den Kalender ein, je nach „Öffentlich“ oder „Privat“ (siehe oben). Mit Raum prüft sie vorher, ob er frei ist, und merkt ihn vor. Dann legt sie alle Schritte und Einsätze als Teilaufgaben an und übernimmt die Packliste. Personen trägst du danach ein, für Einsätze schlägt die App passende Leute vor.</p><button class="primary">Anlegen</button></form>':'<p>Für diesen Bereich gibt es noch keinen Ablauf.</p>')+'</div>'}
