// Arbeitszeit-Regeln für Einsätze (Prüfbericht S3, S4, S7; Özkan 27.12.2026, Weg „abgestuft“).
// Angestellte (auch Minijob): Rückfrage mit Begründung. Ehrenamtliche und Leute ohne Eintrag: nur ein freundlicher Hinweis, keine Sperre.
// Grundlage: Arbeitszeitgesetz §§ 3, 4, 5, 11. Eine Begründung macht einen Verstoß nicht erlaubt, nur sichtbar.
// Nicht dabei: Jugendliche, Schwangere, Arbeit bei anderen Arbeitgebern. Der Ausgleich für 10 statt 11 Std. Ruhe in der Gastronomie wird nicht nachgerechnet.
const AZ={ruhe:660,ruheGastro:600,tag:600,schnitt:480,pause:[[540,45],[360,30]],sonntageFrei:15};
const ANST={ehr:'ehrenamtlich',ang:'angestellt (auch Minijob)'},azAng=p=>pp(p).anst==='ang';
const azPflicht=min=>(AZ.pause.find(x=>min>x[0])||[0,0])[1],azGastro=x=>x.b==='bg'||x.b==='ft',azWt=d=>new Date(d+'T12:00:00Z').getUTCDay();
// Netto-Arbeitszeit: gestempelte Zeit, sonst Plan; ohne eingetragene Pause wird die Pflichtpause abgezogen. Liefert die Zeile mit Beginn und Ende in Minuten
function azZeile(x){const z=x.stz&&x.stz.an&&x.stz.ab?x.stz:null,[s,e]=evSpan({d:x.datum,von:z?z.an:x.von,bis:z?z.ab:x.bis}),pa=z&&z.pause!=null?+z.pause:0,br=e-s;
 // Pflichtpause so abziehen, dass die Arbeitszeit ohne Pause zählt (6:15 Std. Anwesenheit = 6 Std. Arbeit)
 let n=br-pa;if(!pa)n=br>585?br-45:br>570?540:br>390?br-30:Math.min(br,360);
 // Abbau nach Mitternacht gehört zum Arbeitstag der Veranstaltung, sonst fehlt scheinbar die Ruhezeit
 const ev=x.bz==='abbau'&&aufgEv(x);return {x,d:ev&&x.datum===dPlus(ev.d,1)?ev.d:x.datum,s,e,n,b:x.b}}
const azSchichten=(p,ohne)=>A.filter(x=>x!==ohne&&isEinsatz(x)&&x.von&&x.bis&&x.fs!=='abgesagt'&&((x.p===p&&x.z==='zugesagt')||(x.mit||[]).includes(p)));
const azSo=r=>{const L=[];if(azWt(r.d)===0)L.push(r.d);const f=dPlus(r.d,1);if(azWt(f)===0&&r.e>evSpan({d:f,von:'00:00',bis:'24:00'})[0])L.push(f);return L};
// Was stimmt nicht, wenn p den Einsatz t übernimmt? dazu = weitere Einsätze, die gerade mit übernommen werden
function azPruef(p,t,dazu){if(!p||!isEinsatz(t)||!t.von||!t.bis)return [];
 const T=azZeile(t),L=azSchichten(p,t).concat((dazu||[]).filter(x=>x!==t&&x.von&&x.bis)).map(azZeile),alle=L.concat(T),tag=alle.filter(r=>r.d===T.d),r=[];
 const ruhe=(o,min,w)=>{const soll=azGastro(o)&&azGastro(T)?AZ.ruheGastro:AZ.ruhe;if(min<soll)r.push('nur '+zHm(Math.max(0,min))+' Std. Ruhe '+w+' „'+o.x.t+'“ am '+fd(o.d)+' (üblich: '+soll/60+')')};
 const vor=L.filter(o=>o.d<T.d).sort((a,b)=>b.e-a.e)[0],nach=L.filter(o=>o.d>T.d).sort((a,b)=>a.s-b.s)[0];
 if(vor&&T.s<=Math.min(...tag.map(o=>o.s)))ruhe(vor,T.s-vor.e,'nach');
 if(nach&&T.e>=Math.max(...tag.map(o=>o.e)))ruhe(nach,nach.s-T.e,'vor');
 const sum=tag.reduce((n,o)=>n+o.n,0);
 if(sum>AZ.tag)r.push(zHm(sum)+' Std. Arbeit an einem Tag (höchstens 10)');
 else if(sum>AZ.schnitt){const ab=dPlus(T.d,-167),s=alle.filter(o=>o.d>=ab&&o.d<=T.d).reduce((n,o)=>n+o.n,0);if(s>AZ.schnitt*144)r.push('im Schnitt der letzten 24 Wochen mehr als 8 Std. am Tag')}
 const mo=dPlus(T.d,-((azWt(T.d)+6)%7)),so=dPlus(mo,6),tage=new Set(alle.flatMap(o=>[o.d,...azSo(o)]).filter(d=>d>=mo&&d<=so));
 if(tage.size>6)r.push('Arbeit an allen 7 Tagen der Woche, ohne freien Tag');
 const sT=azSo(T);if(sT.length){const j=sT[0].slice(0,4),s=new Set(alle.flatMap(azSo).filter(d=>d.startsWith(j)));let n=0;for(let d=j+'-01-01';d.startsWith(j);d=dPlus(d,1))if(azWt(d)===0)n++;
  if(n-s.size<AZ.sonntageFrei)r.push('nur noch '+(n-s.size)+' freie Sonntage im Jahr (mindestens 15)')}
 return r}
// Freundlicher Hinweis: hängt sich an die nächste Meldung an, damit „Rückgängig“ sichtbar bleibt
let azHin='';function azHinweis(t){azHin=t;setTimeout(()=>{if(azHin)toast(azHin.trim())},0)}
function azAnhang(){const t=azHin;azHin='';return t?' '+t:''}
// Darf p übernehmen? true = weiter. dazu und mehrere Einsätze für „Alle übernehmen“
// Dazu die Nachweise (nwPruef in js/views/nachweise.js): beides in einer einzigen Rückfrage
function azOk(p,ts){const L=[].concat(ts),ich=p===S.me,N=L.map(t=>({t,n:nwPruef(p,t)})),soll=[...new Set(N.flatMap(x=>x.n.soll))],M=N.filter(x=>x.n.muss.length),F=L.map(t=>({t,r:azPruef(p,t,L)})).filter(x=>x.r.length);
 const nwTxt=soll.length?'Noch offen'+(ich?'':' bei '+pn(p))+': '+soll.join(', ')+'. '+(ich?'Bitte vorher mit Personal absprechen.':'Bitte vorher absprechen.'):'',hin=t=>{const x=[t,nwTxt].filter(Boolean).join(' ');if(x)azHinweis(x)};
 if(!F.length&&!M.length){hin('');return true}
 const was=F.map(f=>'„'+f.t.t+'“ am '+fd(f.t.datum)+': '+f.r.join('; ')).join('. ');
 if(!azAng(p)){hin((ich?'Kurzer Hinweis zu ':'Kurzer Hinweis für '+pn(p)+' zu ')+was+'. Passt das für '+(ich?'dich':pn(p))+'?');return true}
 const g=fragGrund((ich?'':pn(p)+': ')+(M.length?'Noch offen: Bescheinigung vom Gesundheitsamt für '+M.map(x=>'„'+x.t.t+'“ am '+fd(x.t.datum)).join(', ')+' Angestellte brauchen sie vor dem ersten Einsatz mit Lebensmitteln. Bitte sprich mit Personal. ':'')+(F.length?'Das passt nicht zu den Arbeitszeit-Regeln. '+was+'. Lieber anders planen? ':'')+(M.length?'Wenn es trotzdem passt, schreib bitte kurz, warum.':'Wenn es nicht anders geht, schreib bitte kurz, warum.'));if(!g)return false;hin('');
 M.forEach(x=>logA(x.t,'Bescheinigung vom Gesundheitsamt offen bei '+pn(p)+'. Begründung: '+g));
 F.forEach(f=>{(f.t.azg=f.t.azg||[]).push({p,von:S.me,am:now(),was:f.r.join('; '),g});logA(f.t,'Arbeitszeit '+pn(p)+': '+f.r.join('; ')+'. Begründung: '+g)});return true}
// Pflichtpause beim Ausstempeln und beim Stundenzettel. L = [{a,an,ab,pause}]. Gibt true oder false
function azPauseOk(p,L){const F=L.filter(r=>!(r.a.azp&&r.a.azp.pause===(+r.pause||0)&&r.a.azp.an===r.an&&r.a.azp.ab===r.ab)).map(r=>{const m=zDauer(r.an,r.ab)-(+r.pause||0),s=azPflicht(m);return {r,m,s}}).filter(x=>x.s>(+x.r.pause||0));if(!F.length)return true;
 const was=F.map(x=>fd(x.r.a.datum)+': '+zHm(x.m)+' Std. Arbeit mit '+(+x.r.pause||0)+' Minuten Pause, üblich sind '+x.s).join('; ');
 if(!azAng(p)){azHinweis('Denk an dich: '+was+'.');return true}
 const g=fragGrund('Die Pause ist zu kurz. '+was+'. Stimmt die Zeit? Wenn ja, schreib bitte kurz, warum die Pause nicht ging.');if(!g)return false;
 F.forEach(x=>{x.r.a.azp={an:x.r.an,ab:x.r.ab,pause:+x.r.pause||0,g,am:now()};logA(x.r.a,'Pause zu kurz ('+(+x.r.pause||0)+' statt '+x.s+' Minuten). Begründung: '+g)});return true}
// Nur zur Zeit, für die die Erklärung geschrieben wurde. Nach einer Korrektur steht sie nur noch im Verlauf (Befund 84, 31.12.2026)
const azPauseChip=r=>r.a&&r.a.azp&&r.a.azp.an===r.an&&r.a.azp.ab===r.ab&&r.a.azp.pause===(+r.pause||0)?'<span class="chip warn">Pause zu kurz: '+esc(r.a.azp.g)+'</span> ':'';
// Auswahl auf der Seite „Zugänge“
function azWahl(q){return '<label style="flex:1 0 100%;flex-direction:row;align-items:center;gap:6px;color:var(--fg);font-size:.8125rem">Mitarbeit<select data-act="zanst" data-p="'+q.id+'" aria-label="Mitarbeit von '+esc(q.name)+'"><option value="">bitte eintragen</option>'+Object.keys(ANST).map(k=>'<option value="'+k+'"'+(q.anst===k?' selected':'')+'>'+ANST[k]+'</option>').join('')+'</select></label>'}
