// Nachweise je Person (Prüfbericht S5, Punkt 13; Özkan 27.12.2026): Bescheinigung vom Gesundheitsamt, Belehrung im Verein, Kassen-Einweisung.
// Grundlage: § 43 Infektionsschutzgesetz. Die erste Bescheinigung macht das Gesundheitsamt (oder ein beauftragter Arzt), die Belehrung nach dem Start und dann alle 2 Jahre der Arbeitgeber.
// Gespeichert wird nur Datum und wer es gesehen oder gemacht hat, keine Kopie. Eintragen und sehen: wie beim Führungszeugnis nur Personal mit Schreibrecht.
// NW['sam'] = Person mit Zugang, NW['x:4'] = Person ohne Zugang (Liste EX). Je Art eine Liste [{am,von}], es zählt das neueste Datum.
// NWS: was das Gesundheitsamt geklärt hat. theke = Getränkeverkauf zählt als Arbeit mit Lebensmitteln, ehr = Ehrenamtliche brauchen die Bescheinigung ('' = offen, 'ja', 'nein')
const NW_ART={ga:'Bescheinigung vom Gesundheitsamt',ver:'Belehrung im Verein',ka:'Kassen-Einweisung'},NW_TAGE=60;
const nwNeu=(k,a)=>((NW[k]||{})[a]||[]).reduce((m,x)=>!m||x.am>=m.am?x:m,null);
const nwBis=s=>(+s.slice(0,4)+2)+(s.slice(4)==='-02-29'?'-02-28':s.slice(4));
const nwLeute=()=>P.filter(p=>planbar(p.id)).map(p=>({k:p.id,n:p.name,anst:p.anst||''})).concat(EX.filter(isEhr).map(x=>({k:'x:'+x.id,n:x.n,anst:'ehr'}))).sort((a,b)=>a.n.localeCompare(b.n));
// Stand je Art: [Schild, Farbe, Text darunter]
function nwStand(q,a){const x=nwNeu(q.k,a),wer=x?(a==='ga'?'vom '+reDat(x.am)+', gesehen von ':'am '+reDat(x.am)+' von ')+pn(x.von):'';
 if(x&&a==='ver'){const bis=nwBis(x.am);return bis<HEUTE?['abgelaufen',' crit','zuletzt '+wer+', fällig war '+reDat(bis)]:bis<=dPlus(HEUTE,NW_TAGE)?['läuft bald ab',' warn','zuletzt '+wer+', gilt bis '+reDat(bis)]:['vorhanden',' ok','zuletzt '+wer+', gilt bis '+reDat(bis)]}
 if(x)return ['vorhanden',' ok',wer];
 if(a==='ga'){if(q.anst==='ang')return ['fehlt',' crit','nötig vor dem ersten Einsatz mit Lebensmitteln'];if(q.anst==='ehr'&&NWS.ehr==='nein')return ['nicht nötig','','laut Gesundheitsamt nicht für Ehrenamtliche'];return NWS.ehr==='ja'&&q.anst==='ehr'?['fehlt',' crit','laut Gesundheitsamt auch für Ehrenamtliche nötig']:['noch zu klären','',q.anst?'Ob Ehrenamtliche sie brauchen, sagt das Gesundheitsamt':'Unter „Zugänge“ fehlt noch: ehrenamtlich oder angestellt']}
 return ['noch offen','',a==='ver'?'nach dem Start, danach alle 2 Jahre':'vor der ersten Schicht an der Kasse']}
function nwKarte(q){const alt=Object.keys(NW_ART).flatMap(a=>((NW[q.k]||{})[a]||[]).map((x,i)=>({a,x,i})));
 return '<section class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+esc(q.n)+'</h3><span class="chip">'+(q.anst==='ang'?'angestellt':q.anst==='ehr'?'ehrenamtlich':'Mitarbeit offen')+'</span></div><ul class="list" style="margin-top:8px">'+
 Object.keys(NW_ART).map(a=>{const [s,c,t]=nwStand(q,a);return '<li class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div class="main"><strong>'+NW_ART[a]+'</strong><div class="muted" style="font-size:.8125rem">'+esc(t)+'</div></div><span class="chip'+c+'">'+s+'</span></li>'}).join('')+'</ul>'+
 (alt.length?'<details><summary class="muted" style="font-size:.875rem;padding:6px 0">Alle Einträge ('+alt.length+')</summary><ul class="list">'+alt.map(({a,x,i})=>'<li class="row" style="justify-content:space-between"><div class="main">'+NW_ART[a]+', '+reDat(x.am)+'</div><button class="small" data-act="nwweg" data-k="'+q.k+'" data-a="'+a+'" data-i="'+i+'" aria-label="'+esc(NW_ART[a]+' vom '+reDat(x.am)+' bei '+q.n+' entfernen')+'">Entfernen</button></li>').join('')+'</ul></details>':'')+
 '<p class="row" style="margin:8px 0 0"><button data-act="nwauf" data-k="'+q.k+'" aria-label="Nachweis eintragen für '+esc(q.n)+'">Nachweis eintragen</button></p></section>'}
function nwFormHtml(){const k=S.nwF.k,q=nwLeute().find(x=>x.k===k),team=P.filter(p=>zg(p.id)==='team'),art=k?'ga':'ver';
 return '<p class="row"><button data-act="nwauf" data-k="0">← Zurück</button></p><section class="panel"><h2 style="margin-top:0">'+(q?'Nachweis eintragen: '+esc(q.n):'Für mehrere eintragen')+'</h2><form class="inline" data-form="nwneu" style="flex-direction:column;align-items:stretch">'+
 '<label>Was?<select id="nw-a">'+Object.keys(NW_ART).map(a=>'<option value="'+a+'"'+(a===art?' selected':'')+'>'+NW_ART[a]+'</option>').join('')+'</select></label><label>Wann? (Datum auf der Bescheinigung oder Tag der Belehrung)<input type="date" id="nw-d" value="'+HEUTE+'" max="'+HEUTE+'" required></label>'+
 '<label>Wer hat belehrt, eingewiesen oder die Bescheinigung gesehen?<select id="nw-v">'+team.map(p=>'<option value="'+p.id+'"'+(p.id===S.me?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label>'+
 (q?'':'<fieldset style="border:0;padding:0;margin:0"><legend>Wer war dabei?</legend>'+nwLeute().map(x=>'<label class="check" style="min-height:44px"><input type="checkbox" class="nw-p" value="'+x.k+'"> '+esc(x.n)+'</label>').join('')+'</fieldset>')+
 '<button class="primary">Speichern</button></form><p class="muted" style="font-size:.8125rem;margin-bottom:0">Die erste Bescheinigung stellt das Gesundheitsamt aus, sie darf beim Start höchstens 3 Monate alt sein. Danach belehrt der Verein selbst: nach dem Start und dann alle 2 Jahre. Teilnahmeliste und Bescheinigungen im Ordner aufheben.</p></section>'}
function nwHtml(){if(!rWz())return '';if(S.nwF)return nwFormHtml();const L=nwLeute(),F=L.map(q=>({q,x:nwNeu(q.k,'ver')})).filter(o=>o.x&&nwBis(o.x.am)<=dPlus(HEUTE,NW_TAGE));
 return '<p class="sub">Wer hat welche Belehrung oder Einweisung? Die App erinnert, bevor etwas abläuft.</p>'+(F.length?'<div class="box warn" style="margin-bottom:12px"><strong>Fällig:</strong> '+F.map(o=>esc(o.q.n)+', Belehrung im Verein bis '+reDat(nwBis(o.x.am))).join('; ')+'</div>':'')+
 '<p class="row"><button class="primary" data-act="nwauf" data-k="">Belehrung für mehrere eintragen</button></p>'+L.map(nwKarte).join('')+
 '<section class="panel"><h3 style="margin-top:0">Vom Gesundheitsamt geklärt?</h3><label>Brauchen Ehrenamtliche die Bescheinigung?<select data-act="nwehr">'+[['','noch zu klären'],['ja','ja'],['nein','nein']].map(([v,t])=>'<option value="'+v+'"'+(NWS.ehr===v?' selected':'')+'>'+t+'</option>').join('')+'</select></label><label style="margin-top:10px">Zählt der Getränkeverkauf als Arbeit mit Lebensmitteln?<select data-act="nwtheke"><option value="">nein oder noch zu klären</option><option value="ja"'+(NWS.theke?' selected':'')+'>ja</option></select></label></section>'+
 '<p class="muted" style="font-size:.8125rem">Hier steht nur, wann der Nachweis vorlag und wer ihn gesehen hat. Die Papiere bleiben im Ordner. Sehen kann das nur Personal, dazu jede Person den Hinweis zum eigenen Einsatz.</p>'}
// Was fehlt für diesen Einsatz? muss = Angestellte brauchen eine Begründung, soll = nur ein Hinweis
const nwEssen=t=>t.b==='ft'||/küche|koch|essen|buffet|speise|grill|foodtruck/i.test(t.t+' '+(t.art||''))||(NWS.theke&&/theke/i.test(t.t+' '+(t.art||''))),nwKasse=t=>/theke|kasse/i.test(t.t+' '+(t.art||''));
function nwPruef(p,t){const r={muss:[],soll:[]};if(!isEinsatz(t))return r;const an=pp(p).anst;
 if(nwEssen(t)){if(!nwNeu(p,'ga')){if(an==='ang')r.muss.push('Bescheinigung vom Gesundheitsamt');else if(an==='ehr'&&NWS.ehr==='ja')r.soll.push('Bescheinigung vom Gesundheitsamt')}
  const v=nwNeu(p,'ver');if(v&&nwBis(v.am)<t.datum)r.soll.push('Auffrischung der Belehrung im Verein')}
 if(nwKasse(t)&&!nwNeu(p,'ka'))r.soll.push('Kassen-Einweisung');return r}
function nwKlick(act,d){if(!rWz())return;
 if(act==='nwauf'){S.nwF=d.k==='0'?null:{k:d.k};render();scrollTo(0,0)}
 else if(act==='nwweg'){const L=(NW[d.k]||{})[d.a],x=L&&L[+d.i],q=nwLeute().find(y=>y.k===d.k);if(!x||!q)return;if(!frag(NW_ART[d.a]+' vom '+reDat(x.am)+' bei '+q.n+' entfernen?'))return;L.splice(+d.i,1);
  merke('Nachweis entfernt: '+q.n,()=>{if(!L.includes(x))L.push(x);return true});toastUndo('Eintrag entfernt: '+q.n+'.');render()}}
function nwAendern(act,w){if(!rWz())return;if(act==='nwehr')NWS.ehr=['ja','nein'].includes(w)?w:'';else NWS.theke=w==='ja';toast('Gespeichert.');render()}
function nwSubmit(val){if(!rWz()||!S.nwF)return;const a=val('nw-a'),am=val('nw-d')||'',von=val('nw-v'),alle=nwLeute(),K=(S.nwF.k?[S.nwF.k]:[...document.querySelectorAll('.nw-p:checked')].map(x=>x.value)).filter(k=>alle.some(q=>q.k===k));
 if(!NW_ART[a]||!P.some(p=>p.id===von))return;if(!/^\d{4}-\d\d-\d\d$/.test(am)||am<'2000'){toast('Bitte das Datum eintragen.');return}if(am>HEUTE){toast('Das Datum liegt nach heute. Bitte erst eintragen, wenn es so weit ist.');return}
 if(!K.length){toast('Bitte ankreuzen, wer dabei war.');return}
 const neu=K.filter(k=>!((NW[k]||{})[a]||[]).some(x=>x.am===am)).map(k=>{const L=(NW[k]=NW[k]||{})[a]=(NW[k]||{})[a]||[],x={am,von};L.push(x);return [L,x]});
 if(!neu.length){toast('Das ist schon eingetragen.');return}
 merke(NW_ART[a]+' eingetragen',()=>{neu.forEach(([L,x])=>{const i=L.indexOf(x);if(i>=0)L.splice(i,1)});return true});S.nwF=null;toastUndo(NW_ART[a]+' eingetragen für '+(neu.length===1?alle.find(q=>q.k===K.find(k=>NW[k][a].includes(neu[0][1]))).n:neu.length+' Personen')+'.');render()}
