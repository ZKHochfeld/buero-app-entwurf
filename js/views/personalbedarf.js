// Personalbedarf je Abend (Prüfbericht Punkt 14, Entwurf von Özkan freigegeben am 27.12.2026)
// Ein Platz = ein Einsatz. „Theke, 3 Leute“ sind drei Einsätze mit gleichem Namen am selben Tag; frei ist, wer noch keine Person hat.
// par.bed merkt sich den Bedarf nur, wenn schon mehr Leute eingeteilt sind als nötig: Eingeteilte wirft die App nie raus.
const PB_MAX=20;
const pbName=k=>k.t.replace(/^[^:]*:\s+/,''),pbKey=k=>k.datum+'|'+pbName(k);
const pbDarf=par=>rTeam()&&(darfIn(par.b)||par.p===S.me);
function pbGruppen(par){const g=new Map();
 A.filter(k=>k.parent===par.id&&isEinsatz(k)&&k.fs!=='abgesagt').forEach(k=>{const s=pbKey(k);if(!g.has(s))g.set(s,{key:s,n:pbName(k),d:k.datum,l:[]});g.get(s).l.push(k)});
 return [...g.values()].map(x=>{const da=x.l.filter(k=>!ohneP(k)&&k.z!=='abgesagt'),ang=da.filter(k=>open(k)&&k.z==='angefragt'),b=(par.bed||{})[x.key],soll=b==null?x.l.length:Math.min(b,x.l.length);
  const zeiten=[...new Set(x.l.map(k=>k.von?k.von+'–'+k.bis:''))];
  // nötige Plätze: erst Zusagen, dann Anfragen, der Rest fehlt
  const zu=da.length-ang.length,zuN=Math.min(zu,soll),angN=Math.min(ang.length,soll-zuN);
  return Object.assign(x,{da,ang,zu,soll,zuN,angN,fehlt:soll-zuN-angN,mehr:Math.max(0,da.length-soll),frei:x.l.filter(k=>open(k)&&ohneP(k)),zeit:zeiten.length===1?zeiten[0]:'verschiedene Zeiten'})
 }).sort((p,q)=>p.d.localeCompare(q.d)||(p.l[0].von||'').localeCompare(q.l[0].von||''))}
const pbStep=(name,wert,min,was)=>'<div class="pb-step"><button type="button" data-act="pbz" data-r="-1" data-min="'+min+'" aria-label="'+esc(was)+': eine Person weniger">−</button><strong aria-live="polite">'+wert+'</strong><input type="hidden" name="'+esc(name)+'" value="'+wert+'"><button type="button" data-act="pbz" data-r="1" data-min="'+min+'" aria-label="'+esc(was)+': eine Person mehr">+</button></div>';
// Nur die Zahl im Formular ändern, nicht neu zeichnen: sonst wären die anderen Eingaben weg
function pbKlick(el){const w=el.parentElement,i=w.querySelector('input'),n=Math.max(+el.dataset.min,Math.min(PB_MAX,+i.value+ +el.dataset.r));i.value=n;w.querySelector('strong').textContent=n}
// Neben den Bausteinen beim Anlegen (sichtbar, sobald das Häkchen sitzt, siehe .pb-anz im CSS)
const pbBaustein=x=>{const l=x.i.map((i,ix)=>({i,ix})).filter(y=>y.i[0]==='E');return l.length?'<div class="pb-anz">'+l.map(({i,ix})=>'<div class="pb-zeile"><span>'+esc(i[1])+': wie viele Leute?</span>'+pbStep('pb-'+x.k+'-'+ix,1,0,i[1])+'</div>').join('')+'</div>':''};
// 0 = niemand nötig: Der Einsatz wird nicht angelegt, die übrigen Aufgaben des Bausteins schon (Özkan 28.12.2026)
const pbAnzahl=f=>(k,ix)=>{const i=f.querySelector('input[name="pb-'+k+'-'+ix+'"]');return i?Math.max(0,Math.min(PB_MAX,+i.value||0)):1};
// Zusätzliche Plätze verteilen sich auf die Schichten: immer die mit den wenigsten Plätzen zuerst (01.01.2027)
function pbSchicht(l){const z=k=>l.filter(y=>y.von===k.von&&y.bis===k.bis).length;return l.reduce((a,b)=>z(b)<z(a)?b:a)}
function pbKlon(k){return T({ersteller:S.me,t:k.t,b:k.b,parent:k.parent,art:k.art,fach:k.fach,datum:k.datum,von:k.von,bis:k.bis,frist:k.frist,ks:k.ks,bst:k.bst,bz:k.bz,notiz:k.notiz})}
// Einsätze, die schon im Ablauf stehen (z. B. Foodtruck: „Theke am Foodtruck“): Anzahl beim Anlegen
const pbVlEins=v=>v?v.items.filter(i=>i.typ==='Einsatz'):[];
const pbVorlage=v=>{const l=pbVlEins(v);return l.length?'<h3 style="margin:0 0 2px;font-size:.9375rem">Wie viele Leute braucht ihr?</h3>'+l.map((i,j)=>'<div class="pb-zeile"><span>'+esc(i.t)+'</span>'+pbStep('pb-vl-'+j,1,0,i.t)+'</div>').join(''):''};
// Foodtruck-Seite: gehört zum Einsatz noch kein Vorgang (z. B. dazugebucht), legt ihn erst das Speichern an
const pbFt=e=>vorgangEv(e)||{id:'',ev:e.i,b:'ft',p:''};
function pbVonForm(d){if(d.id)return A.find(x=>x.id===+d.id)||null;const e=d.ev!==''&&d.ev!=null&&E[+d.ev];return e&&e.b==='ft'&&!e.weg?pbFt(e):null}
// Aufbau vor der ersten oder Abbau nach der letzten Schicht: Plätze können voll sein und die Zeiten trotzdem nicht reichen (Befund 09, 31.12.2026)
function pbZeitLuecke(par,e){const z=e&&e.von&&DEAL[e.i]&&DEAL[e.i].zl;if(!z)return '';const L=A.filter(k=>k.parent===par.id&&isEinsatz(k)&&k.fs!=='abgesagt'&&k.von&&k.bis&&einsatzAm(k,e));if(!L.length)return '';
 const s=L.map(k=>evSpan({d:k.datum,von:k.von,bis:k.bis})),r=raumSpan(e),f=L[s.findIndex(x=>x[0]===Math.min(...s.map(y=>y[0])))],l=L[s.findIndex(x=>x[1]===Math.max(...s.map(y=>y[1])))],t=[];
 if(z.aufbau&&evSpan({d:e.d,von:f.von,bis:f.bis})[0]>r[0])t.push('Aufbau ab '+z.aufbau+', die erste Schicht beginnt um '+f.von);
 if(z.abbau&&evSpan({d:l.datum,von:l.von,bis:l.bis})[1]<r[1])t.push('Abbau bis '+z.abbau+', die letzte Schicht endet um '+l.bis);
 return t.length?'<br><strong>Zeiten prüfen:</strong> '+t.join('. ')+'.':''}
function pbHtml(par){const g=pbGruppen(par),e=par.ev!=null&&E[par.ev],darf=pbDarf(par);
 if(!g.length&&!(e&&(e.cal==='va'||e.b==='ft')&&e.d>=HEUTE&&darf))return '';
 if(g.length&&g.every(x=>x.d<HEUTE))return ''; // vorbei: nichts mehr zu besetzen
 if(S.form==='pb'&&darf)return pbForm(par,g);
 const su=f=>g.reduce((s,x)=>s+x[f],0),soll=su('soll'),fe=su('fehlt'),an=su('angN'),zu=su('zuN'),tage=new Set(g.map(x=>x.d)).size>1;
 return '<section class="panel" id="pb" style="margin:14px 0"><h2 style="margin-top:0">Wer wird gebraucht?</h2>'+
  (g.length?'<div class="box'+(fe||an?' warn':'')+'" style="margin-bottom:8px"><strong>'+(fe?'Noch '+fe+(fe===1?' Platz':' Plätze')+' frei':an?'Es fehlen nur noch Zusagen':'Alle Plätze sind besetzt')+'</strong><br>'+(soll===1?'1 Platz':soll+' Plätze')+': '+zu+' zugesagt'+(an?', '+an+' angefragt':'')+(fe?', '+fe+' frei':'')+pbZeitLuecke(par,e)+'</div><ul class="list">'+g.map(x=>{
   const ich=x.da.some(k=>k.p===S.me),k=x.frei[0],namen=x.da.map(y=>(y.ext?esc(exN(y.ext)):esc(pn(y.p)))+(x.ang.includes(y)?' (angefragt)':'')).join(', '),
    chip=x.fehlt?'<span class="chip crit">'+(x.fehlt===1?'1 fehlt':x.fehlt+' fehlen')+'</span>':x.angN?'<span class="chip warn">Zusage offen</span>':x.mehr?'<span class="chip">'+x.mehr+' mehr als nötig</span>':'<span class="chip ok">besetzt</span>';
   return '<li class="pb-li"><div class="pb-kopf"><div><strong>'+esc(x.n)+'</strong> <span class="muted" style="font-size:.8125rem">'+(tage?fd(x.d)+' ':'')+x.zeit+'</span></div>'+chip+'</div><div>'+x.zu+' von '+x.soll+': '+(namen||'noch niemand')+'</div>'+
    (x.fehlt&&k&&!ich&&x.d>=HEUTE&&darfAktion('act','nehmeId',{id:k.id})?'<div class="row" style="margin-top:8px">'+(urlaubSperre(k)?URL_CHIP:'<button class="small primary" data-act="nehmeId" data-id="'+k.id+'" aria-label="Ich mach das: '+esc(x.n)+'">Ich mach das</button>')+'</div>':'')+'</li>'}).join('')+'</ul>':'<p class="muted" style="margin:0">Noch keine Einsätze geplant.</p>')+
  (darf?'<p class="row" style="margin:10px 0 0"><button data-act="form" data-f="pb">Bedarf ändern</button></p>':'')+'</section>'}
function pbForm(par,g){const e=par.ev!=null&&E[par.ev]||par.zt||{},tage=new Set(g.map(x=>x.d)).size>1,vor=!g.length&&par.b==='ft'?pbVlEins(VL.find(v=>v.b==='ft')):[];
 return '<form class="panel" id="pb" data-form="pb" data-id="'+par.id+'" data-ev="'+(par.ev==null?'':par.ev)+'" style="margin:14px 0"><h2 style="margin-top:0">Bedarf ändern</h2><p class="muted" style="margin-top:0">Wie viele Leute '+(par.b==='ft'?'braucht dieser Einsatz':'braucht dieser Abend')+'? Wer schon eingeteilt ist, bleibt eingeteilt.</p>'+
  g.map((x,i)=>'<div class="pb-zeile"><div><strong>'+esc(x.n)+'</strong><div class="muted" style="font-size:.8125rem">'+(tage?fd(x.d)+' ':'')+x.zeit+'</div></div><input type="hidden" name="pbk-'+i+'" value="'+esc(x.key)+'">'+pbStep('pbn-'+i,x.soll,0,x.n)+'</div>').join('')+
  vor.map((i,j)=>'<div class="pb-zeile"><strong>'+esc(i.t)+'</strong><input type="hidden" name="pbv-'+j+'" value="'+esc(i.t)+'">'+pbStep('pbvn-'+j,1,0,i.t)+'</div>').join('')+
  '<details'+(g.length||vor.length?'':' open')+' style="margin:12px 0"><summary style="cursor:pointer;padding:10px 0"><strong>Weitere Aufgabe dazu</strong></summary><label style="display:block">Was ist zu tun?<input name="pb-neu" maxlength="60" placeholder="z. B. Garderobe" style="width:100%"></label><div class="row" style="margin-top:8px"><label>Von<input type="time" name="pb-von" value="'+esc(e.von||'18:00')+'"></label><label>Bis<input type="time" name="pb-bis" value="'+esc(e.bis||'22:00')+'"></label></div><div class="pb-zeile"><span>Wie viele Leute?</span>'+pbStep('pb-neun',1,1,'Weitere Aufgabe')+'</div></details>'+
  '<div class="row"><button class="primary">Speichern</button><button type="button" data-act="form" data-f="pb">Abbrechen</button></div></form>'}
function pbSubmit(f){let par=pbVonForm(f.dataset);if(!par||!pbDarf(par))return;const w=n=>{const i=f.querySelector('[name="'+n+'"]');return i?i.value:''},
  g=pbGruppen(par),neu=w('pb-neu').trim(),von=w('pb-von'),bis=w('pb-bis'),e=par.ev!=null&&E[par.ev]||par.zt||null,dat=e?e.d:(g[0]?g[0].d:par.frist);
 if(neu){if(!von||!bis){toast('Bitte Anfang und Ende für „'+neu+'“ eintragen.');return}
  if(!dat){toast('Der Vorgang hat noch keinen Termin.');return}
  if(g.some(x=>x.d===dat&&x.n.toLowerCase()===neu.toLowerCase())){toast('„'+neu+'“ gibt es schon. Bitte dort die Zahl ändern.');return}}
 const alt=par.bed,bed=Object.assign({},alt||{}),dazu=[],vorg=[],weg=[],text=[];
 for(let i=0,inp;(inp=f.querySelector('[name="pbv-'+i+'"]'));i++){const n=Math.min(PB_MAX,+w('pbvn-'+i)||0);if(n>0)vorg.push([inp.value,n])}
 if(!par.id&&(vorg.length||neu)){par=T({ersteller:S.me,t:vgName(e)+' '+e.d.slice(8,10)+'.'+e.d.slice(5,7)+'.',b:'ft',ev:e.i,frist:e.d,sammel:true,notiz:'Vorgang zum Foodtruck-Einsatz, angelegt mit dem Personalbedarf.'});logA(par,'Vorgang zum Foodtruck-Einsatz angelegt');dazu.push(par)}
 vorg.forEach(([t,n])=>{const k=T({ersteller:S.me,t,b:par.b,parent:par.id,art:'Einsatz',datum:dat,von:e.von||'18:00',bis:e.bis||'22:00',frist:dat,notiz:'Uhrzeit ist die Zeit der Veranstaltung. Bitte nach der Zeitleiste anpassen.'});dazu.push(k);for(let j=1;j<n;j++)dazu.push(pbKlon(k));text.push(t+': '+n)});
 for(let i=0,inp;(inp=f.querySelector('[name="pbk-'+i+'"]'));i++){const x=g.find(y=>y.key===inp.value),n=Math.max(0,Math.min(PB_MAX,+w('pbn-'+i)||0));if(!x||n===x.soll)continue;
  text.push(x.n+' '+x.soll+' → '+n);
  {const da=x.l.slice();while(da.length<n){const k=pbKlon(pbSchicht(da));da.push(k);dazu.push(k)}}
  // zu viel: nur freie Plätze streichen, die zuletzt angelegten zuerst
  const los=x.frei.slice().reverse().slice(0,Math.max(0,x.l.length-n));weg.push(...los);
  if(x.l.length-los.length>n)bed[x.key]=n;else delete bed[x.key]}
 if(neu){const n=Math.max(1,Math.min(PB_MAX,+w('pb-neun')||1)),bi=BAUST.flatMap(x=>x.i).find(i=>i[0]==='E'&&i[1].toLowerCase()===neu.toLowerCase());
  const k=T({ersteller:S.me,t:neu.replace(/:\s+/g,', '),b:bi?bi[2]:par.b,parent:par.id,art:bi&&bi[4]||'Einsatz',fach:bi&&bi[5]||'',datum:dat,von,bis,frist:dat});dazu.push(k);for(let j=1;j<n;j++)dazu.push(pbKlon(k));text.push(neu+' neu: '+n)}
 if(!text.length){S.form='';toast('Nichts geändert.');render();return}
 const pos=weg.map(x=>({x,i:A.indexOf(x)})).sort((p,q)=>p.i-q.i);pos.slice().reverse().forEach(y=>A.splice(y.i,1));
 par.bed=Object.keys(bed).length?bed:null;S.form='';logA(par,'Personalbedarf geändert: '+text.join(', '));
 merke('Personalbedarf geändert',()=>{dazu.forEach(x=>{const i=A.indexOf(x);if(i>=0)A.splice(i,1)});pos.forEach(y=>{if(!A.includes(y.x))A.splice(Math.min(y.i,A.length),0,y.x)});par.bed=alt;logA(par,'Rückgängig gemacht: Personalbedarf geändert')},
  ()=>A.filter(x=>x.parent===par.id&&isEinsatz(x)).map(x=>x.id+aZust(x)()).join('#')+JSON.stringify(par.bed||null));
 toastUndo('Gespeichert: '+text.join(', ')+'.');render()}
