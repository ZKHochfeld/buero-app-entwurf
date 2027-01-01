// Ansicht: nachrichten
// Nachrichten: lesen, schreiben, wer hat gelesen (Entscheidung Oezkan 08.12.2026). Privat: nur Empfangende und wer geschrieben hat, auch Finanzen sieht fremde Nachrichten nicht.
function naFormHtml(){const pers=P.filter(x=>x.id!==S.me);
 return '<section class="panel" style="margin:10px 0"><form data-form="naschreiben"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><h2 style="margin:0">Nachricht schreiben</h2><button type="button" class="small" data-naact="privinfo" aria-haspopup="dialog">🔒 Privatsphäre</button></div>'+
  // 19.12.2026 (Özkan, Weg B): erst „Alle / Bereiche / Personen“ wählen, dann nur die passende Liste als Knöpfe zum Antippen.
  // Die Kästchen bleiben (unsichtbar) drin, damit das Absenden unverändert funktioniert; Auswahl in Bereichen UND Personen geht weiter.
  '<fieldset class="na-an"><legend><strong>An wen?</strong></legend>'+
  '<div class="na-art" role="radiogroup" aria-label="An wen?">'+
   '<label class="na-knopf"><input type="radio" name="na-art" value="alle" id="na-alle" class="sr-only">Alle</label>'+
   '<label class="na-knopf"><input type="radio" name="na-art" value="b" class="sr-only">Bereiche</label>'+
   '<label class="na-knopf"><input type="radio" name="na-art" value="p" class="sr-only">Personen</label></div>'+
  '<div class="na-liste na-liste-b" role="group" aria-label="Bereiche"><p class="muted na-tipp">Geht an alle, die dort mitmachen. Bei Bar und Gastronomie auch an die Thekenkräfte.</p>'+bDa().map(b=>'<label class="na-knopf"><input type="checkbox" name="na-b" value="'+b.id+'" class="sr-only">'+esc(b.name)+'</label>').join('')+'</div>'+
  '<div class="na-liste na-liste-p" role="group" aria-label="Personen">'+pers.map(x=>'<label class="na-knopf"><input type="checkbox" name="na-p" value="'+x.id+'" class="sr-only">'+esc(x.name)+'</label>').join('')+'</div>'+
  '<p class="na-geht muted" aria-live="polite">Noch niemand ausgewählt.</p></fieldset>'+
  '<label>Betreff<input id="na-t" required placeholder="z. B. Neue Hygieneregeln an der Theke"></label>'+
  '<label>Text<textarea id="na-text" rows="7" required placeholder="Was sollen die anderen wissen?"></textarea></label>'+
  '<label>Datei anhängen (freiwillig)<input id="na-datei" type="file"></label>'+
  '<div class="row" style="gap:14px;align-items:flex-end;margin:8px 0"><label class="row" style="flex-direction:row;align-items:center;gap:8px;min-height:44px;font-size:.9375rem;color:var(--fg);cursor:pointer"><input type="checkbox" id="na-best" style="width:20px;height:20px;margin:0"> Lesen bestätigen lassen</label><label>Bis wann?<input id="na-frist" type="date" value="'+dPlus(HEUTE,7)+'" min="'+HEUTE+'"></label></div>'+
  '<p class="muted" style="font-size:.8125rem">Mit „Lesen bestätigen lassen“ steht die Nachricht bei allen oben unter „Aufgaben“, bis sie „Gelesen“ geklickt haben. Kurz vor der Frist erinnert die App. Du siehst, wer schon gelesen hat.</p>'+
  '<div class="row"><button class="primary">Schicken</button><button type="button" data-act="form" data-f="naschreiben">Abbrechen</button></div></form></section>'}
function naZeile(n,mitLese){const e=naEmpf(n),g=e.filter(x=>n.gel[x]).length,neu=naFuer(n)&&!(n.ges||{})[S.me];
 return '<li><button class="go" data-act="na" data-id="'+n.id+'">'+(neu?'<strong>':'')+esc(n.t)+(neu?'</strong>':'')+'</button><div class="muted" style="font-size:.8125rem">'+fd(n.am)+' · von '+esc(pn(n.von))+' an '+esc(naAnTxt(n))+
  (neu?' <span class="chip warn">neu</span>':'')+(naOffen(n)?' <span class="chip warn">bitte bestätigen'+(n.frist?' bis '+fd(n.frist):'')+'</span>':'')+(mitLese&&n.best?' · '+g+' von '+e.length+' gelesen':'')+'</div></li>'}
function vNachrichten(){const an=NA.filter(naFuer),von=NA.filter(n=>n.von===S.me);
 let h='<div class="wrap"><h1>Nachrichten</h1><p class="sub">Hier schreibst du an alle, an einen oder mehrere Bereiche oder an einzelne Personen. In der echten App kommt jede Nachricht zusätzlich per Teams oder E-Mail.</p>';
 h+=S.form==='naschreiben'?naFormHtml():'<p><button class="primary" data-act="form" data-f="naschreiben">Nachricht schreiben</button></p>';
 h+='<section class="panel"><h2 style="margin-top:0">An dich</h2>'+(an.length?'<ul class="list">'+an.map(n=>naZeile(n,false)).join('')+'</ul>':'<p class="muted">Noch keine Nachrichten.</p>')+'</section>';
 if(von.length)h+='<section class="panel"><h2 style="margin-top:0">Von dir geschrieben</h2><ul class="list">'+von.map(n=>naZeile(n,true)).join('')+'</ul></section>';
 return h+'</div>'}
function vNachricht(){const n=NA.find(x=>x.id===S.na),cr='<div class="crumb">'+vonCrumb(S.naVon||{v:'nachrichten'})+(n?' › '+esc(n.t):'')+'</div>';
 if(!n||!(naFuer(n)||n.von===S.me))return '<div class="wrap">'+cr+'<h1>Kein Zugriff</h1><p>Diese Nachricht ist nicht an dich.</p></div>';
 const e=naEmpf(n),ja=e.filter(x=>n.gel[x]),nein=e.filter(x=>!n.gel[x]);
 let h='<div class="wrap">'+cr+'<h1>'+esc(n.t)+'</h1><p class="sub">Von '+esc(pn(n.von))+' an '+esc(naAnTxt(n))+', '+fd(n.am)+n.am.slice(0,4)+(n.best?' · <span class="chip warn">lesen und bestätigen'+(n.frist?' bis '+fd(n.frist):'')+'</span>':'')+'</p>';
 h+='<section class="panel" style="white-space:pre-line">'+esc(n.text)+'</section>';
 if(n.datei)h+='<p><button data-act="nadatei" data-id="'+n.id+'">📎 '+esc(n.datei)+'</button></p>';
 if(n.best&&naFuer(n))h+=n.gel[S.me]?'<p class="ok">✓ Du hast am '+fd(n.gel[S.me])+' bestätigt, dass du es gelesen hast.</p>':'<p><button class="primary" data-act="nagel" data-id="'+n.id+'">Gelesen</button></p>';
 if(n.von===S.me)h+='<section class="panel"><h2 style="margin-top:0">'+(n.best?'Wer hat bestätigt?':'Wer hat es geöffnet?')+'</h2>'+
  '<p><strong>'+(n.best?'Gelesen':'Geöffnet')+' ('+ja.length+'):</strong> '+(ja.length?ja.map(x=>esc(pn(x))+' <span class="muted">'+fd(n.gel[x])+'</span>').join(', '):'noch niemand')+'</p>'+
  '<p><strong>Noch nicht ('+nein.length+'):</strong> '+(nein.length?nein.map(x=>esc(pn(x))).join(', '):'alle haben gelesen')+'</p></section>';
 return h+'</div>'}
// 19.12.2026 (Özkan): Knopf „🔒 Privatsphäre“ im Formular „Nachricht schreiben“ öffnet dieses Fenster.
// Ehrlich sagen: Admins könnten in Google technisch mitlesen – das darf niemand. Keine Klient*innen-Daten in Nachrichten.
function naPrivInfo(){let d=document.getElementById('naprivinfo');
 if(!d){d=document.createElement('dialog');d.id='naprivinfo';d.className='frag';d.setAttribute('aria-labelledby','naprivinfo-t');
  d.innerHTML='<button type="button" class="small" data-naact="privzu" aria-label="Schließen" style="float:right">✕</button>'+
   '<h2 id="naprivinfo-t" style="margin:0 0 10px">🔒 Deine Nachrichten sind vertraulich.</h2>'+
   '<p>In der App sieht eine Nachricht nur, wer sie geschrieben hat, und wer sie bekommt. Das gilt für alle, auch für Admins und Finanzen.</p>'+
   '<p>Gespeichert werden die Nachrichten in den Google-Daten des Vereins. Je nach Einstellung kommt außerdem eine Kopie per Teams oder E-Mail bei den Empfangenden an. Wer Zugriff auf diese Daten hat, könnte Nachrichten technisch auslesen. <strong>Das darf niemand.</strong> Fremde Nachrichten zu lesen ist ein Bruch unserer Vereinbarung und kann rechtliche Folgen haben.</p>'+
   '<p><strong>Bitte keine Daten von Klient*innen</strong> (zum Beispiel aus der Sozialberatung) in Nachrichten schreiben. Dafür ist diese Funktion nicht gedacht.</p>'+
   '<div class="row" style="margin-top:12px"><button type="button" class="primary" data-naact="privzu">Verstanden</button></div>';
  document.body.appendChild(d)}
 try{d.showModal()}catch(e){d.setAttribute('open','')}
 const b=d.querySelector('.primary');if(b)b.focus()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-naact]');if(!el)return;const a=el.dataset.naact;
 if(a==='privinfo'){e.preventDefault();naPrivInfo()}
 else if(a==='privzu'){const d=document.getElementById('naprivinfo');if(d){try{d.close()}catch(_){d.removeAttribute('open')}}}});
// Zeile „Geht an: …“ unter der Auswahl, damit man sieht, was in Bereichen UND Personen gewählt ist.
function naGehtUpd(f){const z=f.querySelector('.na-geht');if(!z)return;
 const alle=(f.querySelector('#na-alle')||{}).checked,bs=[...f.querySelectorAll('[name=na-b]:checked')].map(x=>bb(x.value).name),ps=[...f.querySelectorAll('[name=na-p]:checked')].map(x=>pn(x.value));
 z.innerHTML=alle?'<strong>Geht an:</strong> alle im Team':(bs.length||ps.length)?'<strong>Geht an:</strong> '+esc(bs.concat(ps).join(', ')):'Noch niemand ausgewählt.'}
document.addEventListener('change',e=>{const f=e.target.closest&&e.target.closest('form[data-form="naschreiben"]');if(f&&/^na-(art|b|p)$/.test(e.target.name||''))naGehtUpd(f)});
