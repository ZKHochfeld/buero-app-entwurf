// Ansicht: aufgabe-extras
// ---- Erinnerungen und wer abhakt ----
const ERL={einer:'Eine Person hakt für alle ab',jeder:'Jede Person hakt für sich ab',autor:'Nur wer die Aufgabe angelegt hat'};
const REMAN={zust:'die zuständige Person',alle:'alle Beteiligten',bereich:'alle im Bereich'};
// ---- Inventar: Prüftermine, Reparatur, Zumieten ----
const VERL=['Technikverleih','Zeltverleih','Getränkehandel'];
const ZM=[];
// Hygiene-Protokolle (Oezkan 13.12.2026): Kuehlschrank pruefen und Kueche Grundreinigung schreiben in HYGIENE (Bar › Betrieb & Hygiene).
// Eintragen kann, wer die Aufgabe uebernommen hat; die Aufgabe hakt sich ab. Ab 7,1 °C Warnung (Hygieneregeln Theke: hoechstens 7 °C).
const HY_P={kuehl:['Offenes ist abgedeckt und mit Datum beschriftet','Abgelaufenes ist entsorgt','Innen sauber'],rein:['Arbeitsflächen','Herd und Ofen','Kühlschrank innen','Spüle und Spülmaschine','Boden','Müll']};
function hyFeld(a,typ){const alt=a.hy!=null?HYGIENE.find(x=>x.id===a.hy):null;let h='<section class="panel"><h3>'+(typ==='kuehl'?'Kühlschrank an der Theke prüfen':'Küche: Grundreinigung')+'</h3>';
 if(typ==='kuehl'){const abg=LAG.filter(x=>x.mhd&&x.mhd<HEUTE),bald=LAG.filter(x=>x.mhd&&x.mhd>=HEUTE&&x.mhd<=dPlus(HEUTE,14));
  h+=abg.length||bald.length?'<div class="box" style="margin:0 0 8px">'+(abg.length?'<p style="margin:0"><strong>Abgelaufen:</strong> '+abg.map(x=>esc(x.n)+' ('+fdJ(x.mhd)+')').join(', ')+'</p>':'')+(bald.length?'<p style="margin:'+(abg.length?'4px':'0')+' 0 0"><strong>Läuft in 14 Tagen ab:</strong> '+bald.map(x=>esc(x.n)+' ('+fdJ(x.mhd)+')').join(', ')+'</p>':'')+'</div>':'<p class="muted" style="margin:0 0 6px;font-size:.875rem">Im Lager läuft in den nächsten 14 Tagen nichts ab.</p>'}
 if(alt)return h+'<p style="margin:0">Eingetragen am '+fdJ(alt.datum)+' von '+esc(alt.person)+': <strong>'+esc(alt.ergebnis)+'</strong></p><p class="muted" style="margin:4px 0 0;font-size:.875rem">'+esc(alt.punkte)+'</p></section>';
 return h+'<form data-form="hy" data-typ="'+typ+'">'+(typ==='kuehl'?'<label>Temperatur (°C)<input name="hy-t" inputmode="decimal" style="width:110px" placeholder="z. B. 5,2" required></label>':'')+
  '<fieldset style="border:0;padding:0;margin:8px 0"><legend class="muted" style="font-size:.875rem">'+(typ==='kuehl'?'Abhaken, was stimmt':'Was ist sauber?')+'</legend>'+HY_P[typ].map((t,i)=>'<label class="check" style="flex-direction:row;align-items:center;gap:8px;padding:3px 0"><input type="checkbox" name="hy-c" value="'+i+'"> '+esc(t)+'</label>').join('')+'</fieldset>'+
  '<label class="grow">Bemerkung (freiwillig)<input name="hy-b" placeholder="'+(typ==='kuehl'?'z. B. Dichtung locker':'z. B. Putzmittel fast leer')+'"></label><p class="row"><button class="primary">Protokoll speichern</button></p></form></section>'}
// Werbung je Veranstaltung (Oezkan 13.12.2026): Plakat, Druck, Instagram. Einmal gespeichert in WB[key], jede Aufgabe zeigt ihren Teil.
// Alle sehen es; eintragen kann, wer eine passende Aufgabe uebernommen hat (oder wz). Der Sharepic-Generator bleibt Sonderwerkzeug.
const WB={};
function wbKey(a){if(a.wbVa)return a.wbVa;const e=afEv(a);if(e&&e.cal==='va')return vaId(e);return afVa(a,null)||('a'+(a.parent||a.id))}
function wbObj(k){return WB[k]||(WB[k]={plakat:{},druck:{},insta:{}})}
function wbDarf(k){return wz()||A.some(t=>open(t)&&t.p===S.me&&wbKey(t)===k)}
function wbBild(o,alt){return o&&o.url?(/^data:image\//.test(o.url)?'<img src="'+o.url+'" alt="'+esc(alt)+'" style="max-width:220px;max-height:300px;border:1px solid var(--line);border-radius:6px;display:block;margin:6px 0">':'<p style="margin:6px 0">📄 '+esc(o.name||'Datei')+'</p>'):''}
function wbFeld(a,teil){const k=wbKey(a),w=wbObj(k),q=s=>' data-wb="'+teil+'" data-wk="'+esc(k)+'"',
  inp=(f,l,t,ph,wd)=>'<label'+(wd?'':' class="grow"')+'>'+l+'<input'+q()+' data-wf="'+f+'" value="'+esc(w[teil][f]||'')+'"'+(t?' type="'+t+'"':'')+(ph?' placeholder="'+esc(ph)+'"':'')+(wd?' style="width:'+wd+'px"':'')+'></label>',
  row=c=>'<div class="row" style="align-items:flex-end;flex-wrap:wrap">'+c+'</div>',datei=(l,acc)=>'<label>'+l+'<input type="file" accept="'+acc+'"'+q()+' data-wbfile="1"></label>',ti='<p class="muted" style="margin:0 0 6px;font-size:.875rem">Werbung für: '+esc(k.charAt(0)==='a'&&/^a\d+$/.test(k)?a.t:vaT(k))+'</p>';
 if(teil==='plakat'){const x=w.plakat;return '<section class="panel"><h3>Plakat</h3>'+ti+wbBild(x,'Plakat')+row(datei(x.url?'Plakat ersetzen (PDF oder Bild)':'Plakat hochladen (PDF oder Bild)','application/pdf,image/*'))+
  row(inp('gegen','Text gegengelesen von (freiwillig)','','z. B. Deniz')+'<label>Stand<select'+q()+' data-wf="st"><option value="">Entwurf</option><option value="fertig"'+(x.st==='fertig'?' selected':'')+'>fertig</option></select></label>')+'</section>'}
 if(teil==='druck'){const x=w.druck,pl=w.plakat;return '<section class="panel"><h3>Druck</h3>'+ti+(pl.url?'<p class="muted" style="margin:0">Plakat'+(pl.st==='fertig'?' (fertig)':' (Entwurf)')+':</p>'+wbBild(pl,'Plakat'):'<p class="muted">Noch kein Plakat hochgeladen.</p>')+
  row(inp('plakate','Wie viele Plakate?','number','',110)+inp('flyer','Wie viele Flyer?','number','',110)+inp('druckerei','Druckerei')+inp('am','Bestellt am','date','',150))+
  '<p class="muted" style="font-size:.8125rem">Die Rechnung der Druckerei bitte als Beleg einreichen. <button class="link" data-act="nav" data-v="einkauf">Zu „Beleg einreichen“</button></p></section>'}
 const x=w.insta,pl=w.plakat,e=afEv(a),web=e&&e.wb&&e.wb.txt?e.wb.txt:'';if(x.text==null&&web)x.text=web;
 return '<section class="panel"><h3>Instagram</h3>'+ti+'<label class="grow">Text für den Beitrag<textarea'+q()+' data-wf="text" rows="4" placeholder="'+(web?'':'Noch kein Ankündigungstext auf der Webseite. Hier schreiben.')+'">'+esc(x.text||'')+'</textarea></label>'+
  '<label>Bild<select'+q()+' data-wf="bild"><option value="">das Plakat</option><option value="eigen"'+(x.bild==='eigen'?' selected':'')+'>ein eigenes Bild</option></select></label>'+
  (x.bild==='eigen'?wbBild(x,'Bild für Instagram')+row(datei(x.url?'Bild ersetzen':'Bild hochladen','image/*')):pl.url?wbBild(pl,'Plakat'):'<p class="muted">Noch kein Plakat hochgeladen.</p>')+
  row(inp('am','Gepostet am','date','',150)+inp('link','Link zum Beitrag','url','https://www.instagram.com/p/…'))+'</section>'}
