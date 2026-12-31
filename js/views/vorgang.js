// Ansicht: vorgang
// Vertrag aus der Aufgabe: Aufgabe mit einem Termin verknüpfen, dann Deal und Vertrag
function vtDarf(){return darfIn('vm')||darfIn('va')||darfIn('fi')}
function vorgangEv(e){return A.find(x=>!x.parent&&x.ev===e.i)}
function evNameLink(e,inner){const vo=vorgangEv(e);if(vo)return '<button class="go" data-act="aufgabe" data-id="'+vo.id+'">'+inner+'</button>';if((e.cal==='va'||(e.cal==='rb'&&e.miete))&&canDeal(e))return '<button class="go" data-act="deal" data-ev="'+e.i+'">'+inner+'</button>';if(e.cal==='rb'){const m=(e.va!=null&&E[e.va])||E.find(x=>x.cal==='va'&&x.d===e.d);if(m){const mv=vorgangEv(m);if(mv)return '<button class="go" data-act="aufgabe" data-id="'+mv.id+'">'+inner+'</button>';if(canDeal(m))return '<button class="go" data-act="deal" data-ev="'+m.i+'">'+inner+'</button>'}}return (e.cal==='va'||e.cal==='rb')&&S.me&&!evModAus(e)?'<button class="go" data-act="vgneu" data-ev="'+e.i+'">'+inner+'</button>':inner}
// Eintrag ohne Vorgang: erst fragen, dann Vorgang anlegen. Er gehört niemandem; wer ihn angelegt hat, steht im Verlauf.
const vgName=e=>e.o&&e.t.indexOf(e.o+': ')===0?e.t.slice(e.o.length+2):e.t;
function vgFrageHtml(){const e=E[S.vgFrage];if(!e)return '';return '<div class="wrap" style="padding-bottom:0"><div class="box" role="alertdialog" aria-labelledby="vgf-t"><p id="vgf-t"><strong>Zu „'+esc(vgName(e))+'“ am '+fd(e.d)+' gibt es noch keinen Vorgang.</strong></p><p>Leg ihn an, dann kannst du Teilaufgaben hinzufügen. Der Vorgang gehört niemandem. Teilaufgaben ohne Person erscheinen bei allen unter „Aufgaben“ › „Mitmachen“, dort sucht sich jede Person ihre Arbeit aus. Dass du ihn angelegt hast, steht im Verlauf.</p><div class="row"><button class="primary" data-act="vganlegen" data-ev="'+e.i+'">Vorgang anlegen</button><button data-act="vgabbruch">Abbrechen</button></div></div></div>'}
function aItemHub(k,o){const es=isEinsatz(k),frei=open(k)&&!k.p&&!k.ext;let act='';if(open(k)){if(frei)act+=urlaubSperre(k)?URL_CHIP:'<button class="small primary" data-act="nehme" data-id="'+k.id+'">Ich mach das</button>';if(es&&!k.ext){const pa=EX.filter(x=>exAktiv(x)&&(!k.fach||x.f===k.fach));if(pa.length)act+='<select data-act="extrow" data-id="'+k.id+'" aria-label="Externe Person anfragen"><option value="">Extern anfragen …</option>'+pa.map(x=>'<option value="'+x.id+'">'+esc(x.n)+' ('+esc(x.f)+')</option>').join('')+'</select>'}act+=erlKnopf(k,true)}if(k.parent&&!(o&&o.ohneWeg)&&teilWegDarf(k))act+='<button class="small" style="color:var(--crit);border-color:var(--crit);margin-left:8px" data-act="teilweg" data-id="'+k.id+'" aria-label="Entfernen: '+esc(k.t)+'">🗑 Entfernen</button>';return '<li><div class="main"><button class="go" data-act="aufgabe" data-id="'+k.id+'">'+esc(k.t)+'</button><div class="muted" style="font-size:.8125rem">'+wer(k)+(k.frist&&!(es&&k.datum&&k.frist===k.datum)?' · bis '+fd(k.frist):'')+(es&&k.datum?' · '+fd(k.datum)+' '+k.von+'–'+k.bis:'')+'</div></div><div class="chips">'+chipsFor(k)+'</div>'+(act?'<div class="row">'+act+'</div>':'')+'</li>'}
// Aufgabe „Gage überweisen“: direkter Weg zur Rechnung (Belege zu prüfen); Deal und Unterlagen kommen über a.ev oben (Probelauf Finanzen 05.12.2026)
// Pruefmappe: ist die Gage schon ueberwiesen? (Aufgabe „Gage ueberweisen“ erledigt, mit Datum und Person)
function gageBezahlt(e){const t=A.find(a=>a.ev===e.i&&/Gage.*überweisen/.test(a.t));if(!t)return '';if(open(t))return ' · <span class="chip warn">noch nicht überwiesen</span>';const l=t.log.filter(x=>/^Erledigt/.test(x.t)).pop();return ' · <span class="chip ok">bezahlt'+(l?' am '+esc(l.am.slice(0,10))+' von '+esc(pn(l.p)):'')+'</span>'}
function gageKnopf(a){if(!open(a)||a.b!=='fi'||!/Gage.*überweisen/.test(a.t)||!canSee('fi'))return '';return '<button class="primary" data-act="bereich" data-b="fi">Rechnung prüfen</button>'}
// Knopf „Deal und Vertrag öffnen“ an Teilaufgaben: eigener Termin wie bisher; sonst bei „Vertrag“/„Deal“ im Namen der Termin des Vorgangs
// Arbeitsfeld direkt in der Teilaufgabe (Oezkan 13.12.2026: „Wenn ich die Teilaufgabe anklicke, soll direkt das Arbeitsfeld zeigen“, kein extra Knopf;
// bearbeiten erst nach „Ich mach das“). Die Felder kommen aus der Deal-Seite, gleiche Daten, kein zweiter Speicherort.
// Quelle je Aufgabe: Liste = Abschnitte der Deal-Seite; Funktion (a,e,par) = vorhandenes Arbeitsfeld aus einem Bereich. Reihenfolge zaehlt (erster Treffer).
// Anmeldung bei der Behoerde (Oezkan 13.12.2026): Ordnungsamt (z. B. Strassenfest) und Versammlungsanzeige. Daten an der Aufgabe (a.bh).
// ANNAHME: In Duisburg ist die Versammlungsbehoerde (Kreispolizeibehoerde) das Polizeipraesidium Duisburg.
const BH_ERG={'':'noch offen',ok:'genehmigt',auflagen:'genehmigt mit Auflagen',nein:'abgelehnt'},BH_WEG=['','online','E-Mail','Post','persönlich'];
function bhFeld(a){const e=afEv(a),vs=/Versammlung/.test(a.t),o=a.bh||{},w=(f,d)=>o[f]!=null?o[f]:d||'',q=f=>' data-bh="'+a.id+'" data-bf="'+f+'"',
  inp=(f,l,t,d,ph,wd)=>'<label'+(wd?'':' class="grow"')+'>'+l+'<input'+q(f)+' value="'+esc(w(f,d))+'"'+(t?' type="'+t+'"':'')+(ph?' placeholder="'+esc(ph)+'"':'')+(wd?' style="width:'+wd+'px"':'')+'></label>',
  sel=(f,l,opts)=>'<label>'+l+'<select'+q(f)+'>'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(w(f)===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>',
  row=c=>'<div class="row" style="align-items:flex-end;flex-wrap:wrap">'+c+'</div>';
 let h='<section class="panel"><h3>Anmeldung bei der Behörde</h3>';
 if(vs)h+='<p class="muted" style="margin:0 0 6px;font-size:.875rem">Eine Versammlung (z. B. Kundgebung oder Gedenken im Freien) muss <strong>spätestens 48 Stunden vor der ersten Ankündigung</strong> angezeigt werden – also bevor sie auf der Webseite, auf Plakaten oder auf Instagram steht.</p>'+
  (!o.am&&a.frist&&a.frist<HEUTE?'<p class="chip crit" style="display:inline-block;margin:0 0 6px">Frist überschritten: Ist schon etwas angekündigt? Dann sofort anzeigen.</p>':'');
 h+=row(inp('stelle','Bei welcher Stelle?','',vs?'Polizeipräsidium Duisburg (Versammlungsbehörde)':'Ordnungsamt Duisburg'))+
  row(inp('was','Was wird angemeldet?','',e?e.t:'',vs?'z. B. Gedenken am Hochfelder Markt':'z. B. Straßenfest im Frühjahr')+inp('d','Datum','date',e?e.d:'','',150)+inp('ort','Ort','',e?e.o:'','z. B. Hochfelder Markt')+inp('leute','Erwartete Personen','number','','',120))+
  row(inp('am','Angemeldet am','date','','',150)+sel('weg','Wie?',BH_WEG.map(x=>[x,x||'– bitte wählen –']))+inp('az','Aktenzeichen','','','steht auf der Eingangsbestätigung'))+
  row(sel('erg','Antwort der Behörde',Object.keys(BH_ERG).map(k=>[k,BH_ERG[k]])));
 if(o.erg==='auflagen')h+='<label style="display:block;margin-top:6px">Welche Auflagen?<textarea'+q('auflagen')+' rows="3" placeholder="z. B. Ordner*innen stellen, Ende 22 Uhr">'+esc(w('auflagen'))+'</textarea></label>';
 h+=(o.bescheid?'<p style="margin:8px 0 0">📄 Bescheid: '+esc(o.bescheid.name)+'</p>':'')+row('<label>'+(o.bescheid?'Bescheid ersetzen':'Bescheid hochladen')+' (PDF oder Bild)<input type="file" accept="application/pdf,image/*"'+q('bescheid')+' data-bhfile="1"></label>');
 return h+'</section>'}
const afPar=a=>a.parent?A.find(x=>x.id===a.parent):null;
const afVa=(a,e)=>e&&e.cal==='va'?vaId(e):(VERANST.find(v=>a.t.indexOf(vaT(v).replace(/ \(.*\)$/,''))===0)||'');
// Aufgabe „Einsätze im <Monat> abstimmen“ (Özkan 20.12.2026, war eine Sackgasse): alle Einsätze des Monats in der Aufgabe, offene zuerst
function einsMonHtml(a){const mi=MONATE.findIndex(m=>a.t.includes(' '+m));if(mi<0)return '';const y=+HEUTE.slice(0,4)+(mi<+HEUTE.slice(5,7)-1?1:0),ym=y+'-'+String(mi+1).padStart(2,'0'),mn=MONATE[mi]+' '+y;
 const es=A.filter(x=>isEinsatz(x)&&x.fs!=='abgesagt'&&x.datum.startsWith(ym)).sort((p,q)=>(p.datum+p.von).localeCompare(q.datum+q.von));
 if(!es.length)return '<section class="panel"><h3>Einsätze im '+mn+'</h3><p class="muted" style="margin:0">Im '+mn+' sind noch keine Einsätze eingetragen.</p></section>';
 const frei=es.filter(x=>open(x)&&((!x.p&&!x.ext)||x.z==='abgesagt')),anf=es.filter(x=>open(x)&&x.p&&x.z==='angefragt'),bes=es.filter(x=>!frei.includes(x)&&!anf.includes(x));
 const grp=(t,l,leer)=>'<p style="margin:12px 0 4px"><strong>'+t+' ('+l.length+')</strong></p>'+(l.length?'<ul class="list">'+l.map(k=>aItemHub(k,{ohneWeg:1})).join('')+'</ul>':'<p class="muted" style="margin:0">'+leer+'</p>');
 return '<section class="panel"><h3>Einsätze im '+mn+'</h3><p class="muted" style="margin:0">'+es.length+' Einsätze, davon '+frei.length+' noch ohne Person und '+anf.length+' angefragt ohne Zusage. Offene bitte in der Runde ansprechen.</p>'+
  grp('Noch niemand eingeteilt',frei,'Alle Einsätze haben jemanden.')+grp('Angefragt, Zusage fehlt',anf,'Keine offenen Anfragen.')+grp('Besetzt',bes,'Noch keiner.')+'</section>'}
// Aufgabe „Saal vormerken“ u. ä. (Özkan 20.12.2026): Raumformular schon ausgefüllt, darüber was an dem Tag schon eingetragen ist. „Café“ ist kein eigener Raum, sondern die Gastronomie im Saal.
function raumAfHtml(a,p){const tx=a.t+' '+(p?p.t:''),o=RAEUME.find(r=>a.t.includes(r))||'Saal',m=tx.match(/am (\d\d)\.(\d\d)\./);
 const d=m?(+HEUTE.slice(0,4)+(m[2]<HEUTE.slice(5,7)?1:0))+'-'+m[2]+'-'+m[1]:(a.frist||HEUTE),wof=p?p.t.replace(/^[^:]*:\s*/,'').replace(/ am \d.*$/,''):'';
 const da=E.filter(e=>e.cal==='rb'&&e.o===o&&e.d===d);
 let h='<section class="panel"><h3>'+esc(o)+' am '+fd(d)+'</h3>'+(da.length?'<p style="margin:0 0 4px"><strong>Schon in der Raumbelegung:</strong></p><ul style="margin:0 0 6px;padding-left:18px">'+da.map(e=>'<li>'+zeitE(e)+' · '+esc(e.t)+' · '+ST[e.st]+'</li>').join('')+'</ul>':'<p class="muted" style="margin:0">'+(open(a)?'An dem Tag ist der '+esc(o)+' noch frei.':'Kein Eintrag in der Raumbelegung gefunden.')+'</p>')+'</section>';
 if(!open(a))return h;const war=S.rbDraft;if(!war)S.rbDraft={o,d,von:'18:00',bis:'22:00',t:wof,st:'angefragt'};try{h+=raumFormHtml()}finally{if(!war)S.rbDraft=null}return h}
// Aufbau einer Projekt-Honorarkraft (z. B. Kim, Özkan 20.12.2026): bleibt bei ihr; sie kann Hilfe holen, aus dem Inventar reservieren und von außen ausleihen (geht an Haus und Technik)
function aufbauHtml(a){if(!a.datum||!a.p||planbar(a.p))return '';const d=a.datum,z=a.t,eq=INV.filter(x=>(x.res||[]).some(r=>r.d===d&&r.z===z)),am=x=>(x.res||[]).filter(r=>r.d===d&&r.z!==z),zm=ZM.filter(m=>m.aufgabe===a.id);
 return '<section class="panel"><h3>Für den Aufbau am '+fd(d)+'</h3>'+
  '<p style="margin:0 0 12px"><strong>Hilfe holen:</strong> Brauchst du jemanden zum Mithelfen? Drück oben auf „Hilfe“ und wähle eine Person. Sie bekommt deine Bitte als Nachricht. Die Aufgabe bleibt bei dir.</p>'+
  (!invAn()?'':'<p style="margin:0 0 4px"><strong>Aus dem Inventar</strong> <span class="muted">('+(eq.length?eq.length+' reserviert':'noch nichts reserviert')+')</span></p>'+
  (eq.length?'<ul class="list">'+eq.map(x=>'<li><div class="main">'+esc(x.n)+'<div class="muted" style="font-size:.8125rem">'+esc(x.o||'')+'</div></div><button class="small" data-act="afresweg" data-a="'+a.id+'" data-x="'+x.id+'">Nicht mehr nötig</button></li>').join('')+'</ul>':'')+
  '<form class="inline" data-form="afres" data-a="'+a.id+'" style="margin:6px 0 14px"><label class="grow">Was brauchst du?<select id="ar-x">'+INV.filter(x=>!eq.includes(x)&&x.k!=='Fahrzeug').map(x=>'<option value="'+x.id+'">'+esc(x.n)+(x.st==='reparatur'?' (in Reparatur)':am(x).length?' (schon reserviert'+(resFremd(am(x)[0])?'':': '+esc(vaT(am(x)[0].z)))+')':'')+'</option>').join('')+'</select></label><button>Reservieren</button></form>')+
  '<p style="margin:0 0 4px"><strong>Von außen ausleihen</strong></p>'+
  (zm.length?'<ul class="list">'+zm.map(m=>'<li><div class="main">'+m.m+' × '+esc(m.n)+' <span class="muted">· bei '+esc(m.bei)+'</span></div><span class="chip warn">bei Haus und Technik</span></li>').join('')+'</ul>':'')+
  '<form class="inline" data-form="afzum" data-a="'+a.id+'" style="margin-top:6px"><label class="grow">Was fehlt?<input id="az-n" required placeholder="z. B. Stehtische"></label><label>Anzahl<input id="az-m" type="number" min="1" value="1" style="width:80px"></label><label>Bei wem<select id="az-bei">'+VERL.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label><button>Anfragen</button></form>'+
  '<p class="muted" style="font-size:.8125rem;margin-bottom:0">Haus und Technik bekommt dafür eine Aufgabe mit fertiger Bestell-Mail und kümmert sich ums Mieten und Abholen.</p></section>'}
const afPack=(a,p)=>{const z=a.pack?a:p&&p.pack?p:null;if(!z)return '';return '<section class="panel">'+z.pack.map((x,i)=>'<label class="check" style="color:var(--fg);font-size:.9375rem;flex-direction:row"><input type="checkbox" data-act="pack" data-pa="'+z.id+'" data-i="'+i+'"'+(x.ok?' checked':'')+'><span class="'+(x.ok?'done':'')+'">'+esc(x.t)+'</span></label>').join('')+'</section>'};
const AF=[[/^Absprache mit den Künstler/,['Band / Veranstalter','Deal','Betreuung']],[/Tech-Rider anfordern|^Technik klären/,['Technik']],[/^Eintritt klären/,['Eintritt']],[/^Bekommt die Künstler\*in den Eintritt/,['Eintritt','Deal']],
 [/^Essen und Getränke für Künstler/,['Betreuung']],[/^Ankündigungstext/,['Webseite']],[/^Zeitleiste des Tages/,['Zeitleiste']],[/Infoblatt|Technik-Blatt|Nachbericht/,['Berichte']],[/^Ort festlegen/,['Termin']],
 [/GEMA|Setlist/,(a,e)=>{if(!(darfIn('va')||darfIn('fi')))return '';const v=afVa(a,e),t=document.createElement('div');t.innerHTML=gemaHtml();const d=[...t.querySelectorAll('details[data-gemaauf]')].filter(x=>!v||((x.querySelector('summary strong')||{}).textContent||'')===vaT(v));d.forEach(x=>x.open=true);return d.map(x=>x.outerHTML).join('')}],
 [/Künstlersozialabgabe|Künstlersozialkasse/,()=>{if(!darfIn('fi'))return '';const t=document.createElement('div');t.innerHTML=gemaHtml();const h=[...t.querySelectorAll('h2')].find(x=>/^KSK-Liste/.test(x.textContent)),r=h&&h.nextElementSibling,s=r&&r.nextElementSibling;return h&&s?'<section class="panel"><h3>'+esc(h.textContent)+'</h3>'+r.outerHTML+s.innerHTML+'</section>':''},'Diese Liste steht auch auf der Seite „GEMA & KSK“.'],
 [/Plakat (gestalten|fertigstellen)/,a=>wbFeld(a,'plakat')],[/(Plakat|Flyer).*drucken/,a=>wbFeld(a,'druck')],[/Instagram|Sharepic posten/,a=>wbFeld(a,'insta')],
 [/Sharepic/,a=>wz()&&!modAus('oe')?presseHtml(aufgEv(a)):''],
 [/Packliste/,(a,e,p)=>afPack(a,p)],
 [/Einkauf|einkaufen|bestellen/,()=>vEinkauf()],
 [/^Abendzettel drucken|kasse mit Wechselgeld/,(a,e,p)=>{if(!p||!e||e.cal!=='va')return '';const t=document.createElement('div');t.innerHTML=abendExtraHtml(p);const d=[...t.querySelectorAll('details')].find(x=>/Abendzettel und Kasse/.test((x.querySelector('summary')||{}).textContent||''));if(!d)return '';d.open=true;return '<section class="panel">'+d.outerHTML+'</section>'}],
 [/^Einsätze im \S+ abstimmen/,a=>einsMonHtml(a)],
 [/^Aufbau/,a=>aufbauHtml(a),'Was du hier reservierst, steht auch im Inventar. Was du ausleihen willst, geht an Haus und Technik.'],
 [/^(Raum|Saal|Gruppenraum|Hof|Küche|Büro)\b.*vormerken$/,(a,e,p)=>raumAfHtml(a,p),'Was du hier einträgst, steht auch im Kalender unter Raumbelegung.'],
 [/^Helfer\*innen ansprechen|^Offene Einsätze/,(a,e,p)=>{const es=p?A.filter(x=>x.parent===p.id&&isEinsatz(x)):[];return es.length?'<section class="panel"><ul class="list">'+es.map(aItemHub).join('')+'</ul></section>':''}],
 [/Beitrittsformular/,()=>modAus('mi')?'':darfIn('mi')||isAdm(S.me)?mgHtml('verein'):''],
 [/^Verwendungsnachweis/,()=>fpHtml()],
 [/^Anfrage aufnehmen: wer/,(a,e)=>e&&e.b==='ft'?ftAnfFeld(e,'anfrage'):''],[/^Stellplatz klären/,(a,e)=>e&&e.b==='ft'?ftAnfFeld(e,'stellplatz'):''],[/^Strom- und Wasseranschluss/,(a,e)=>e&&e.b==='ft'?ftAnfFeld(e,'strom'):''],
 [/^Kühlschrank .*prüfen/,a=>hyFeld(a,'kuehl')],[/^Küche: Grundreinigung/,a=>hyFeld(a,'rein')],
 [/^Barkasse .*abrechnen/,a=>bkHtml(a.bk)],
 [/^Prüfung fällig: |^Licht im Saal prüfen/,a=>prfFeld(a),'Was du hier einträgst, steht auch im Inventar beim Gerät.'],
 [/^Ordnungsamt|^Versammlung bei der Kreispolizeibehörde anzeigen/,a=>bhFeld(a)],
 [/^Kasse abrechnen: /,a=>a.kasse&&a.kasse.va?kasseHtml(a.kasse.va):''],
 [/^Raumanfrage|^Anfrage .*am \d/,()=>darfIn('vm')||isAdm(S.me)?vmBelegHtml():'']];
function afEv(a){if(a.ev!=null)return E[a.ev];const par=afPar(a);return par&&par.ev!=null?E[par.ev]:null}
// Von selbst angelegte Aufgaben mit Ziel-Reiter (z. B. Stundenzettel pruefen): den Reiter selbst zeigen, mit den Rechten des Reiters
const AF_TAB={stz:()=>darfIn('pe')||isAdm(S.me)?stzHtml():'',fz:()=>wz()?fzHtml():'',anw:()=>wz()?anwHtml():'',zugang:()=>zugangHtml(),gema:()=>darfIn('va')||darfIn('fi')?gemaHtml():'',fp:()=>fpDarf()?fpHtml():'',verein:()=>modAus('mi')?'':darfIn('mi')||isAdm(S.me)?mgHtml('verein'):'',foerder:()=>wz()&&!modAus('mi')?mgHtml('foerder'):'',belegung:()=>raumDarf()||isAdm(S.me)?vmBelegHtml():'',termine:()=>vaTermineHtml()};
function afHtml(a){const zl=a.ziel||(a.pflicht&&a.pflicht.ziel),z=zl&&zl.v==='bereich'&&AF_TAB[zl.tab],m=z?[null,()=>z()]:AF.find(x=>x[0].test(a.t));if(!m)return '';const e=afEv(a),p=afPar(a);let html='',sel;
 if(Array.isArray(m[1])){if(!e||!canDeal(e))return '';const alt={ev:S.ev,dv:S.dealVon};S.ev=e.i;try{html=vDeal()}finally{S.ev=alt.ev;S.dealVon=alt.dv}
  sel=t=>[...t.querySelectorAll('section.panel,details[data-dealauf]')].filter(s=>{const n0=s.dataset.dealauf?s.dataset.dealauf.split('|')[1]:((s.querySelector('h3')||{}).textContent||'');return m[1].some(n=>n0.trim().startsWith(n))})}
 else{html=m[1](a,e,p)||'';sel=t=>{t.querySelectorAll('.crumb,h1').forEach(x=>x.remove());return [t]}}
 if(!html)return '';const t=document.createElement('div');t.innerHTML=html;const sec=sel(t);if(!sec.length||!sec.some(s=>s.textContent.trim()))return '';sec.forEach(s=>{if(s.tagName==='DETAILS')s.open=true});
 const darf=open(a)&&a.p===S.me;if(!darf)sec.forEach(s=>s.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=true));
 const hin=!open(a)?'Erledigt. Hier siehst du, was eingetragen wurde.':a.p===S.me?(Array.isArray(m[1])?'Was du hier einträgst, steht auch auf der Seite „Deal und Vertrag“.':((invAn()||!/Inventar/.test(m[2]||''))&&m[2]||'Was du hier einträgst, steht auch an der gewohnten Stelle im Bereich.')):a.p?esc(pn(a.p))+' macht das. Du siehst den Stand, eintragen kann nur '+esc(pn(a.p))+'.':(sec.some(s=>s.querySelector('input,select,textarea'))?'Erst „Ich mach das“ drücken, dann kannst du hier eintragen.':'Hier siehst du den Stand.');
 return '<h2 style="margin:18px 0 4px">Arbeitsfeld</h2><p class="muted" style="margin:0 0 6px;font-size:.875rem">'+hin+'</p><div class="af">'+sec.map(s=>s===t?s.innerHTML:s.outerHTML).join('')+'</div>'}
function vtKnopf(a){if(!a.parent||!open(a))return '';const btn=e=>'<button class="primary" data-act="deal" data-ev="'+e.i+'">Deal und Vertrag öffnen</button>';if(a.ev!=null){const e=E[a.ev];return e&&canDeal(e)?btn(e):''}if(!/Vertrag|Deal/i.test(a.t))return '';const par=A.find(x=>x.id===a.parent),e=par&&par.ev!=null?E[par.ev]:null;if(e&&isDealEv(e))return canDeal(e)?btn(e):'';return '<p class="muted" style="margin:0;font-size:.8125rem;flex-basis:100%">Für einen Vertrag braucht der Vorgang einen Termin mit Raum (Saal, Gruppenraum oder Hof). Dieser Vorgang wurde ohne Raum angelegt.</p>'}
function vtAufg(e){const ts=A.filter(t=>t.ev===e.i&&canSee(t.b)&&t!==lsVg(e));return ts.length?'<p class="row" style="margin:0 0 6px">'+ts.map(t=>'<button class="small" data-act="aufgabe" data-id="'+t.id+'">Zur Aufgabe: '+esc(t.t)+'</button>').join('')+'</p>':''}
function vtForm(a){const va=a.b==='va',evs=E.filter(e=>isDealEv(e)&&canDeal(e)&&(va?e.cal==='va':e.cal==='rb')).sort((x,y)=>x.d<y.d?-1:1),
  raeume=[...new Set(E.map(e=>e.o).filter(Boolean))],name=a.t.replace(/^Mietvertrag\s*/,'').replace(/\s*vorbereiten$/,''),kern=name.replace(/\s*\(.*\)$/,''),ahn=E.filter(e=>kern&&e.t.includes(kern)).pop(),raum=ahn&&ahn.o?ahn.o:'Saal',erst=(evs.find(evKommt)||{}).i;
 return '<div class="box" style="margin-top:10px"><p style="margin:0"><strong>Ein Vertrag gehört zu einem Termin.</strong> Wähle den Termin aus dem Kalender oder lege ihn neu an. Danach bleibt die Aufgabe mit dem Termin verknüpft.</p>'+
 (evs.length?'<form class="inline" data-form="vtwahl"><label class="grow">Termin aus dem Kalender<select id="vt-ev">'+evs.map(e=>'<option value="'+e.i+'"'+(e.i===erst?' selected':'')+'>'+fd(e.d)+' · '+esc(e.t)+(e.st?' · '+ST[e.st].replace(/ \(.*\)$/,''):'')+'</option>').join('')+'</select></label><button class="primary">Verknüpfen und öffnen</button></form>':'')+
 '<p style="margin:12px 0 0"><strong>Oder neuen Termin anlegen</strong> <span class="muted" style="font-size:.8125rem">('+(va?'Kalender „Veranstaltungen“, noch nicht auf der Webseite':'Kalender „Raumbelegung“, Status „angefragt“')+')</span></p>'+
 '<form class="inline" data-form="vtneu"><label class="grow">Was<input id="vt-t" required value="'+esc(name)+'"></label>'+
 '<label>Raum / Ort<select id="vt-o">'+raeume.map(o=>'<option'+(o===raum?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>'+
 '<label>Datum<input id="vt-d" type="date" required></label><label>von<input id="vt-von" type="time" value="'+(ahn&&ahn.von||'19:00')+'"></label><label>bis<input id="vt-bis" type="time" value="'+(ahn&&ahn.bis||'22:00')+'"><span id="vt-nacht" class="muted" style="font-size:.75rem" aria-live="polite"></span></label><button>Termin anlegen und öffnen</button></form></div>'}
// PC: Abstand oben = echte Höhe der festen Kopfleiste (das Menü kann bei schmalem Fenster zweizeilig werden), damit Felder beim Springen nicht verdeckt sind
function kopfAbstand(){const hd=$('header.top'),s=document.documentElement.style;s.scrollPaddingTop=hd&&innerWidth>960?(hd.offsetHeight+12)+'px':''}
// Doppelklick-Schutz: Nach dem Neuzeichnen rutscht die nächste Zeile unter die Maus. Löschen-Knöpfe kurz danach nicht annehmen.
let renderZeit=0;const KLICK_SCHUTZ=['ekdel','teilweg','zdel'];
// Pflicht-Aufgaben (Wunsch Oezkan 07.12.2026): Was eine Nachricht verlangt, steht auch als Aufgabe im Bereich, damit es nicht untergeht.
// Die Aufgabe legt sich selbst an, erledigt sich selbst, sobald die Sache an ihrer Stelle gemacht ist, und geht bei „Rueckgaengig“ wieder auf.
function pflichtAufgaben(){const soll={},MON=z=>pn(z.p)+', '+zTitel(z);
 Object.keys(ZETTEL).forEach(k=>{const z=ZETTEL[k];
  if(z.st==='eingereicht')soll['stzp|'+k]={t:'Stundenzettel prüfen: '+MON(z),b:'pe',ziel:{v:'bereich',b:'pe',tab:'stz'},was:'den Stundenzettel unter Personal › „Stundenzettel“ prüfen, dann bestätigen oder mit Grund zurückgeben',fertig:'Stundenzettel bestätigt oder zurückgegeben'};
  if(z.st==='bestaetigt'&&!z.aus)soll['stza|'+k]={t:'Lohn überweisen: '+MON(z),b:'fi',ziel:{v:'bereich',b:'fi',tab:'geld'},was:'den Lohn unter Finanzen › Geld › „Stundenzettel zur Auszahlung“ überweisen und dort „Überwiesen“ drücken',fertig:'Lohn als überwiesen abgehakt'}});
 BEL.forEach(b=>{if(b.bez.startsWith('Auslage')&&b.st==='geprüft'&&!b.erst)soll['ausl|'+b.id]={t:'Auslage erstatten: '+pn(b.von)+', '+zahl(belRest(b)/100)+' €',b:'fi',ziel:{v:'bereich',b:'fi',tab:'geld'},was:'den Betrag unter Finanzen › Geld › „Auslagenerstattung“ überweisen und dort „Überwiesen“ drücken',fertig:'Auslage als erstattet abgehakt'}});
 FZ.forEach(f=>{if(f.ende&&fzLoesch(f.ende)<=HEUTE)soll['fz|'+f.p+'|'+f.ende]={t:'Führungszeugnis-Eintrag löschen: '+pn(f.p),b:'pe',frist:fzLoesch(f.ende),ziel:{v:'bereich',b:'pe',tab:'fz'},was:'den Eintrag unter Personal › „Führungszeugnisse“ löschen (Pflicht: 3 Monate nach Ende der Tätigkeit)',fertig:'Eintrag gelöscht'}});
 Object.keys(soll).forEach(k=>{const x=soll[k];let a=A.find(y=>y.pflicht&&y.pflicht.k===k);
  if(!a){a=T({t:x.t,b:x.b,frist:x.frist||dPlus(HEUTE,7),notiz:'Von selbst angelegt, damit es nicht untergeht. Zu tun: '+x.was+'. Die Aufgabe erledigt sich von selbst, sobald das gemacht ist.',pflicht:{k,ziel:x.ziel,fertig:x.fertig}});a.log=[{p:'auto',t:'Von selbst angelegt',am:now()}]}
  else if(a.fs==='erledigt'&&a.pflicht.auto){a.fs='offen';a.pflicht.auto=false;a.log.unshift({p:'auto',t:'Wieder offen (zurückgenommen)',am:now()})}});
 A.forEach(a=>{if(a.pflicht&&open(a)&&!soll[a.pflicht.k]){a.fs='erledigt';a.pflicht.auto=true;a.log.unshift({p:'auto',t:'Von selbst erledigt: '+a.pflicht.fertig+(S.me?' ('+pn(S.me)+')':''),am:now()})}})}
// Nr. 25 (R2-VA-09, Özkan 20.12.2026, F5 a): Teilaufgaben entfernen nur, wer im Bereich des Vorgangs oder der Teilaufgabe mitmacht oder den Vorgang verantwortet
function teilWegDarf(k){const par=A.find(x=>x.id===k.parent);return !!S.me&&(darfIn(k.b)||(par&&(darfIn(par.b)||par.p===S.me)))}
