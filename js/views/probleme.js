// Modul „Problem melden“ (Özkan 02.01.2027): kleiner Knopf auf jeder Seite, Fenster zum Melden, Liste für Admins. Am Anfang ausgeschaltet.
// Alles steht hier und in css/probleme.css. Im Entwurf bleiben Meldungen nur bis zum Neuladen, gespeichert wird erst in der echten App.
const PROB=[],PROB_ST=['neu','wird geprüft','bestätigt','behoben','nicht nachstellbar'],PROB_F={neu:'crit','wird geprüft':'warn','bestätigt':'warn',behoben:'ok','nicht nachstellbar':''},PROB_MB=20;
const probAn=()=>!modAus('prob'),probDarf=()=>probAn()&&isAdm(S.me);
const PROB_SYM='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5M12 17.5h.01"/></svg>';
const probKnopf=()=>probAn()?'<button type="button" class="prob-k" data-prob="auf" aria-label="Problem melden" title="Problem melden">'+PROB_SYM+'</button>':'';
// Seite in Worten. Einzelne Vorgänge ohne ihren Namen, damit nichts Vertrauliches in der Liste landet
const PROB_ALLG={start:'Aufgaben (Startseite)',aufgabe:'Einzelne Aufgabe',journal:'Verlauf einer Aufgabe',nachricht:'Einzelne Nachricht',deal:'Absprache einer Veranstaltung',evteil:'Einzelne Veranstaltung',vertrag:'Vertrag',bericht:'Abrechnung einer Veranstaltung',zettel:'Abendzettel',uebergabe:'Übergabe',protokoll:'Einzelnes Protokoll',redruck:'Rechnung',projekt:'Mein Projekt'};
function probSeite(){if(PROB_ALLG[S.view])return PROB_ALLG[S.view];const t=x=>x?x.textContent.replace(/\s+/g,' ').trim():'',r=S.view==='bereich'?t(document.querySelector('#inhalt [role="tab"][aria-selected="true"]')):'';return (t(document.querySelector('#inhalt h1'))||S.view)+(r?' › '+r:'')}
function probFenster(){if(!S.me||!probAn()||document.querySelector('dialog[open]'))return;
 const vor=document.activeElement,seite=probSeite(),d=document.createElement('dialog');let dat=[],los=false;d.className='prob-d';d.setAttribute('aria-labelledby','prob-h');
 d.innerHTML='<form novalidate><h2 id="prob-h">Problem melden</h2><p class="muted">Ein Satz reicht. Auch „Ich habe den Knopf nicht gefunden“ hilft.</p>'+
  '<label for="prob-t">Was ist passiert?</label><textarea id="prob-t" rows="4" maxlength="4000" aria-describedby="prob-f"></textarea><p id="prob-f" class="prob-fehlt" role="alert"></p>'+
  '<label for="prob-a">Foto oder Aufnahme <span class="muted">(freiwillig)</span></label><input id="prob-a" type="file" accept="image/*,video/*,audio/*" multiple><p id="prob-af" class="prob-fehlt" role="alert"></p>'+
  '<details><summary>Was hättest du erwartet? (freiwillig)</summary><textarea id="prob-e" rows="2" maxlength="2000" aria-label="Was hättest du erwartet?"></textarea></details>'+
  '<p class="prob-w"><span class="muted">Das schreibt die App selbst dazu:</span><br><strong>'+esc(pn(S.me))+'</strong> · '+esc(seite)+' · Uhrzeit und Bildschirmgröße</p>'+
  '<p class="prob-w prob-e">Klick-Entwurf: Die Meldung wird nicht verschickt und ist nach dem Neuladen weg.</p>'+
  '<div class="row"><button class="primary" type="submit">Absenden</button><button type="button" data-prob="zu">Abbrechen</button></div></form>';
 document.body.append(d);const q=s=>d.querySelector(s);
 q('#prob-a').onchange=e=>{const l=[...e.target.files],zu=l.length>2||l.reduce((s,f)=>s+f.size,0)>PROB_MB*1048576;dat=zu?[]:l;if(zu)e.target.value='';q('#prob-af').textContent=zu?'Bitte höchstens 2 Dateien, zusammen bis '+PROB_MB+' MB.':''};
 q('[data-prob="zu"]').onclick=()=>d.close();
 q('form').onsubmit=e=>{e.preventDefault();const t=q('#prob-t').value.trim();if(!t){q('#prob-f').textContent='Bitte kurz schreiben, was passiert ist.';q('#prob-t').focus();return}
  const j=new Date(),z=n=>String(n).padStart(2,'0');PROB.unshift({nr:PROB.length+1,t,erw:q('#prob-e').value.trim(),p:S.me,seite,am:z(j.getDate())+'.'+z(j.getMonth()+1)+'.'+j.getFullYear()+', '+z(j.getHours())+':'+z(j.getMinutes())+' Uhr',gr:innerWidth+' × '+innerHeight,dat:dat.map(f=>({n:f.name,art:f.type,url:URL.createObjectURL(f)})),st:'neu',notiz:''});los=true;d.close()};
 d.onclose=()=>{d.remove();if(los){toast('Danke, Meldung Nr. '+PROB[0].nr+' ist notiert.');if(S.view==='probleme')render()}const k=vor&&vor.isConnected?vor:document.querySelector('.prob-k');if(k)k.focus({preventScroll:true})};
 d.showModal();q('#prob-t').focus()}
const probAnhang=f=>{const n=esc(f.n),b=f.art.startsWith('image/')&&!/hei[cf]/.test(f.art)?'<img src="'+f.url+'" alt="Foto zur Meldung: '+n+'">':f.art.startsWith('video/')?'<video controls src="'+f.url+'"></video>':f.art.startsWith('audio/')?'<audio controls src="'+f.url+'"></audio>':'';return '<div class="prob-b">'+b+'<a href="'+f.url+'" download="'+n+'">'+n+' herunterladen</a></div>'};
function vProbleme(){if(!probDarf()){S.view='start';return vStart()}const zahl=PROB_ST.map(s=>[s,PROB.filter(x=>x.st===s).length]).filter(x=>x[1]);
 return '<div class="wrap"><h1>Gemeldete Probleme</h1><p class="sub">Neue Meldungen stehen oben. Wer sichtet, ändert den Stand und schreibt dazu, wie man den Fehler nachstellt.</p>'+
 (zahl.length?'<p class="row prob-z">'+zahl.map(x=>'<span class="chip '+PROB_F[x[0]]+'">'+x[1]+' '+x[0]+'</span>').join('')+'</p>':'<p class="box">Noch keine Meldung. Der Knopf mit dem Warndreieck steht auf jeder Seite unten rechts.</p>')+
 PROB.map(x=>'<section class="panel prob-x" aria-labelledby="prob-n'+x.nr+'"><div class="row prob-o"><h2 id="prob-n'+x.nr+'"><span class="muted">Nr. '+x.nr+'</span> '+esc(x.t)+'</h2><span class="chip '+PROB_F[x.st]+'">'+x.st+'</span></div>'+
  '<p class="muted">'+esc(pn(x.p))+' · '+esc(x.seite)+' · '+x.am+' · Bildschirm '+x.gr+'</p>'+(x.erw?'<p><strong>Erwartet:</strong> '+esc(x.erw)+'</p>':'')+(x.dat.length?'<div class="row">'+x.dat.map(probAnhang).join('')+'</div>':'')+
  '<div class="prob-s"><label>Stand<select data-probst="'+x.nr+'">'+PROB_ST.map(s=>'<option'+(s===x.st?' selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Notiz, zum Beispiel Schritte zum Nachstellen<textarea rows="2" data-probno="'+x.nr+'">'+esc(x.notiz)+'</textarea></label></div></section>').join('')+'</div>'}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-prob="auf"]'))probFenster()});
document.addEventListener('input',e=>{const n=e.target.dataset&&e.target.dataset.probno,x=n&&PROB.find(y=>y.nr===+n);if(x)x.notiz=e.target.value});
document.addEventListener('change',e=>{const n=e.target.dataset&&e.target.dataset.probst,x=n&&PROB.find(y=>y.nr===+n);if(!x||!probDarf())return;x.st=e.target.value;render();toast('Meldung Nr. '+x.nr+': '+x.st+'.');const s=document.querySelector('[data-probst="'+n+'"]');if(s)s.focus({preventScroll:true})});
