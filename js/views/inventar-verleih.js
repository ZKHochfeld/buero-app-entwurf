// Inventar Phase 1 und Verleih (11./12.12.2026): Scannen, QR-Etiketten, Fotos, Verleih-Seite, Leihschein, Rechnung.
// Wird NACH js/start.js geladen: erweitert render() und setzt auf die fertigen Inventar-Daten auf (wie früher als eigener Block am Ende).
/* Inventar Phase 1 (11.12.2026): echte Daten, QR-Etiketten, Scannen, Fotos.
   Läuft die Seite als Apps-Script-Web-App, lädt und speichert sie das Inventar über google.script.run
   (Server-Teil: apps-script/Inventar.gs). Im Klick-Entwurf (GitHub Pages) bleibt alles wie bisher:
   Beispieldaten, nichts wird gespeichert, Scannen und Fotos zum Ausprobieren.
   Kamera-Test 11.12.2026: Apps Script zeigt die App in einem Rahmen ohne Kamera-Erlaubnis. Live-Kamera geht dort nicht.
   Darum zwei Wege, die überall gehen: (1) Alte Etiketten (bis 23.12.2026) enthalten einen Link; die normale Handy-Kamera öffnet damit
   den Gegenstand direkt in der App. (2) In der App „Etikett fotografieren“: Foto machen, die App liest den Code daraus. */
const IVP={live:!!(window.google&&google.script&&google.script.run),geladen:false,stand:{},laeuft:false,nochmal:false,fehler:'',zeit:'',url:'',ziel:'',gross:{}};
function ivRun(fn,...args){return new Promise((ok,nein)=>{google.script.run.withSuccessHandler(ok).withFailureHandler(nein)[fn](...args)})}
function ivNorm(x){if(!x.assetId)x.assetId=invNr(x.id);if(!x.res)x.res=[];return x}
const ivMeld=e=>esc(String(e&&e.message||e||'unbekannter Fehler'));

// ---------- Laden und Speichern (nur in der echten App) ----------
async function ivLaden(){
 try{const [r,rv]=await Promise.all([ivRun('inventarLaden'),ivRun('verleihLaden')]);vlUebernehmen(rv.items);INV.length=0;r.items.forEach(x=>INV.push(ivNorm(x)));
  invId=Math.max(1,...INV.map(x=>(+x.id||0)+1));IVP.url=r.url||'';IVP.stand={};INV.forEach(x=>IVP.stand[x.assetId]=JSON.stringify(x));
  IVP.geladen=true;IVP.fehler='';IVP.zeit=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}
 catch(e){IVP.fehler='Inventar konnte nicht geladen werden: '+ivMeld(e)}
 render()}
function ivSync(){if(!IVP.live||!IVP.geladen)return;
 const geaendert=[],da=new Set();INV.forEach(x=>{ivNorm(x);da.add(x.assetId);if(IVP.stand[x.assetId]!==JSON.stringify(x))geaendert.push(x)});
 const weg=Object.keys(IVP.stand).filter(k=>!da.has(k));if(!geaendert.length&&!weg.length)return;
 if(IVP.laeuft){IVP.nochmal=true;return}
 IVP.laeuft=true;ivStatus();
 const snaps=geaendert.map(x=>[x.assetId,JSON.stringify(x)]),senden=geaendert.map(x=>Object.assign({},x,{neu:!(x.assetId in IVP.stand)}));
 ivRun('inventarSpeichern',JSON.stringify(senden),weg).then(r=>{
  snaps.forEach(([k,s])=>IVP.stand[k]=s);weg.forEach(k=>delete IVP.stand[k]);
  (r.umbenannt||[]).forEach(u=>{const x=INV.find(y=>y.assetId===u.alt);delete IVP.stand[u.alt];
   if(x){x.id=u.id;x.assetId=u.assetId;IVP.stand[u.assetId]=JSON.stringify(x)}invId=Math.max(invId,u.id+1);toast('Die Nummer war schon vergeben. Neue Asset-ID: '+u.assetId+'.')});
  IVP.fehler='';IVP.zeit=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if((r.umbenannt||[]).length)render()})
 .catch(e=>{IVP.fehler='Nicht gespeichert: '+ivMeld(e);toast('Inventar nicht gespeichert. Bitte gleich noch einmal versuchen.')})
 .finally(()=>{IVP.laeuft=false;ivStatus();if(IVP.nochmal){IVP.nochmal=false;ivSync()}})}
function ivStatusText(){if(!IVP.live)return 'Klick-Entwurf: Scannen, Etiketten und Fotos zum Ausprobieren, nichts wird gespeichert.';
 const fe=[IVP.fehler,VLP.fehler].filter(Boolean).join(' ');
 if(fe)return '<span style="color:var(--crit,#b00020)">'+fe+'</span> <button type="button" class="small" data-iact="neuladen">Neu laden</button>';
 if(!IVP.geladen)return 'Inventar wird aus der Google-Tabelle geladen …';
 return IVP.laeuft||VLP.laeuft?'Speichert in der Google-Tabelle …':'Gespeichert in der Google-Tabelle'+(IVP.zeit?' (Stand '+IVP.zeit+')':'')+'.'}
function ivStatus(){const el=document.getElementById('iv-status');if(el)el.innerHTML=ivStatusText()}
document.addEventListener('visibilitychange',()=>{if(IVP.live&&IVP.geladen&&!IVP.laeuft&&document.visibilityState==='visible'){
 // nicht neu laden, solange etwas ungespeichert ist oder jemand gerade tippt
 const offen=INV.some(x=>IVP.stand[x.assetId]!==JSON.stringify(x))||VLG.some(v=>VLP.stand[v.nr]!==JSON.stringify(v))||VLP.laeuft,tippt=document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);if(!offen&&!tippt)ivLaden()}});

// ---------- Text im QR-Code (Özkan, 23.12.2026: kein Link, nur Angaben, die sich nie ändern). Alte Etiketten mit Link gehen weiter ----------
function ivCodeText(x){const n=x.n.replace(/\s+/g,' ').trim();return [x.assetId,n.length>60?n.slice(0,59)+'…':n,'Eigentum: SGDV e.V., Duisburg','Gefunden? Bitte melden: '+VEREIN.mail].join('\n')}
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']; // sonst werden Umlaute auf manchen Handys falsch gelesen
function ivQr(text,titel){const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:4,scalable:true,title:titel||''})}

// ---------- Kopf im Inventar: Knöpfe, Speicherstand, ausgewählter Gegenstand ----------
function invKopfHtml(PR){
 let h='<div class="row iv-kopf"><button type="button" class="primary" data-iact="scan">Scannen</button>'+(PR?'':'<button type="button" data-iact="etiketten">Etiketten drucken</button><button type="button" data-iact="verleih">Verleih'+(vlOffen().length?' ('+vlOffen().length+' raus)':'')+'</button>'+(vlUeberfaellig().length?' <span class="chip crit">'+vlUeberfaellig().length+' überfällig</span>':''))+'</div>'+
  '<p id="iv-status" class="muted" style="font-size:.8125rem;margin:6px 0 10px">'+ivStatusText()+'</p>';
 if(IVP.live&&IVP.geladen&&!INV.length)h+='<div class="box"><p style="margin:0">Die Inventar-Tabelle ist noch leer. Trag unten den ersten Gegenstand ein; danach Etikett drucken und aufkleben.</p></div>';
 const x=S.invSel!=null&&INV.find(y=>y.id===S.invSel);if(!x)return h;
 const bild=x.fotoKlein?'<button type="button" class="iv-bildknopf" data-iact="gross" data-x="'+x.id+'" aria-label="Foto groß ansehen"><img class="iv-bild" src="'+esc(x.fotoKlein)+'" alt="Foto von '+esc(x.n)+'"></button>':'<div class="iv-bild iv-leer">Noch kein Foto</div>';
 h+='<section class="panel iv-detail" id="iv-detail" aria-label="Ausgewählter Gegenstand"><div class="iv-dz">'+bild+
  '<div class="iv-dinfo"><h2 style="margin:0 0 4px">'+esc(x.n)+'</h2><p class="muted" style="margin:0 0 8px">'+esc(x.assetId)+' · '+esc(x.k||'ohne Kategorie')+'</p>'+
  '<p style="margin:0 0 4px"><strong>'+x.m+'</strong> Stück · '+esc(x.o||'Standort offen')+'</p><p style="margin:0 0 4px">Zustand: '+esc(x.zustand||'offen')+(x.st==='reparatur'?' · <span class="chip crit">in Reparatur</span>':'')+(x.def?' · <span class="chip crit">'+x.def+' beschädigt</span>':'')+'</p>'+
  (x.code?'<p class="muted" style="margin:0 0 4px">Code: '+esc(x.code)+'</p>':'')+
  (vlRaus(x)?'<p style="margin:0 0 4px">Verliehen: '+vlOffen().filter(v=>v.posten.some(p=>p.aid===x.assetId&&!p.zurueck)).map(v=>(leihFremd(v)?'vergeben':esc(v.an))+' bis '+fd(v.bis)).join(', ')+'</p>':'')+
  (x.res&&x.res.length?'<p style="margin:0 0 4px">Reserviert: '+x.res.slice().sort((a,b)=>a.d.localeCompare(b.d)).map(r=>fd(r.d)+' '+esc(resName(r))).join(', ')+'</p>':vlRaus(x)||x.st==='reparatur'?'':'<p class="muted" style="margin:0 0 4px">Zurzeit '+(x.def?vlFrei(x)+' ':'')+'frei.</p>')+
  '<div class="row" style="margin-top:10px"><label class="btn iv-datei">'+(x.fotoKlein?'Neues Foto':'Foto aufnehmen')+'<input type="file" accept="image/*" capture="environment" data-iinput="foto" data-x="'+x.id+'" class="sr-only"></label>'+
  (PR?'':(x.st!=='reparatur'?'<button type="button" class="primary" data-iact="vlgeben" data-x="'+x.id+'">Verleihen</button>':'')+'<button type="button" data-iact="etikett1" data-x="'+x.id+'">Etikett drucken</button>')+'<button type="button" data-iact="zu">Schließen</button></div></div>'+
  '<div class="iv-qr" title="QR-Code dieses Gegenstands">'+ivQr(ivCodeText(x),x.assetId)+'<span class="muted">'+esc(x.assetId)+'</span></div></div></section>';
 return h}

// ---------- Etiketten ----------
function vEtiketten(){const IGRx=typeof IGR!=='undefined'?IGR:[];
 const w=S.etikWahl||'alle',alle=INV.slice().sort((p,q)=>p.assetId.localeCompare(q.assetId));
 let L=alle;if(w.startsWith('id:'))L=alle.filter(x=>String(x.id)===w.slice(3));else if(w.startsWith('gr:')){const g=IGRx.find(([n])=>n===w.slice(3));L=g?alle.filter(x=>g[1].includes(x.k)):alle}else if(w==='ohnefoto')L=alle.filter(x=>!x.fotoKlein);
 let h='<div class="wrap zettel"><div class="noprint" style="margin-bottom:12px"><h1>Etiketten drucken</h1><p class="sub">Ausdrucken, ausschneiden und gut sichtbar aufkleben. Am besten auf Etikettenpapier oder mit Klarsichtklebeband überkleben. Zum Öffnen in der App „'+esc(VEREIN.app)+'“ im Inventar scannen. Die normale Handy-Kamera zeigt Nummer, Name, Verein und die E-Mail-Adresse für Finder*innen.</p>'+
  '<div class="row"><label>Welche?<select data-iinput="etikwahl"><option value="alle"'+(w==='alle'?' selected':'')+'>Alle ('+alle.length+')</option>'+IGRx.map(([g])=>'<option value="gr:'+esc(g)+'"'+(w==='gr:'+g?' selected':'')+'>'+esc(g)+'</option>').join('')+
  (w.startsWith('id:')?'<option value="'+esc(w)+'" selected>Nur '+esc((L[0]||{}).n||'')+'</option>':'')+'</select></label><button class="primary" onclick="window.print()">Drucken</button><button data-act="nav" data-v="inventar">Zurück</button></div></div>';
 h+=L.length?'<div class="iv-etik">'+L.map(x=>'<div class="iv-et">'+ivQr(ivCodeText(x),x.assetId)+'<div><strong>'+esc(x.assetId)+'</strong><div class="iv-etn">'+esc(x.n)+'</div><div class="iv-ete">Eigentum des Vereins · Bitte zurückgeben</div></div></div>').join('')+'</div>':'<p class="muted">Keine Gegenstände in dieser Auswahl.</p>';
 return h+'</div>'}

// ---------- Scannen ----------
function ivDlg(){let d=document.getElementById('ivscan');if(d)return d;
 d=document.createElement('dialog');d.id='ivscan';d.className='frag iv-scan';d.setAttribute('aria-label','Scannen');
 d.innerHTML='<h2 style="margin:0 0 8px">Scannen</h2><video playsinline muted hidden></video><p class="iv-st" role="status" aria-live="polite"></p><div class="iv-wahl"></div>'+
  '<div class="row" style="margin-top:8px"><label class="btn primary iv-datei">Etikett fotografieren<input type="file" accept="image/*" capture="environment" data-iinput="scanfoto" class="sr-only"></label></div>'+
  '<form class="inline" data-iform="code" style="margin-top:10px"><label class="grow">Oder Code eintippen<input name="c" placeholder="z. B. INV-000012" autocomplete="off"></label><button>Suchen</button></form>'+
  '<div class="row" style="margin-top:10px"><button type="button" data-iact="scanzu">Schließen</button></div>';
 d.addEventListener('close',ivKameraAus);document.body.appendChild(d);return d}
function ivKameraErlaubt(){try{const fp=document.permissionsPolicy||document.featurePolicy;return !fp||fp.allowsFeature('camera')}catch(e){return true}}
async function ivScanStart(){const d=ivDlg(),st=d.querySelector('.iv-st'),v=d.querySelector('video');d.querySelector('.iv-wahl').innerHTML='';
 try{d.showModal()}catch(e){d.setAttribute('open','')}
 st.textContent='Etikett fotografieren: Den QR-Code groß und scharf ins Bild nehmen.';
 // Live-Kamera nur, wo der Browser sie hier erlaubt (im Klick-Entwurf ja, in der Apps-Script-App nein)
 if(IVP.live||!ivKameraErlaubt()||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
 try{IVP.strom=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}catch(e){return}
 v.srcObject=IVP.strom;v.hidden=false;try{await v.play()}catch(e){}
 st.textContent='Kamera auf den QR-Code halten …';
 const schleife=async()=>{if(!IVP.strom||!d.open)return;if(v.videoWidth){const t=await ivLies(v,v.videoWidth,v.videoHeight,600);if(t){ivTreffer(t);return}}IVP.tick=setTimeout(schleife,250)};schleife()}
function ivKameraAus(){clearTimeout(IVP.tick);if(IVP.strom){IVP.strom.getTracks().forEach(t=>t.stop());IVP.strom=null}const d=document.getElementById('ivscan');if(d){const v=d.querySelector('video');v.srcObject=null;v.hidden=true}}
function ivScanZu(){const d=document.getElementById('ivscan');ivKameraAus();if(d&&d.open)d.close()}
async function ivLies(src,w,h,max){
 if('BarcodeDetector' in window){try{IVP.bd=IVP.bd||new BarcodeDetector();const r=await IVP.bd.detect(src);if(r.length)return r[0].rawValue}catch(e){}}
 const c=IVP.cv||(IVP.cv=document.createElement('canvas')),s=Math.min(1,max/Math.max(w,h));c.width=Math.round(w*s);c.height=Math.round(h*s);
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,c.width,c.height);const im=g.getImageData(0,0,c.width,c.height);
 const q=jsQR(im.data,c.width,c.height,{inversionAttempts:'attemptBoth'});return q&&q.data}
async function ivBild(file){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){}
 return await new Promise((ok,nein)=>{const i=new Image(),u=URL.createObjectURL(file);i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>nein(new Error('Bild nicht lesbar'));i.src=u})}
async function ivScanFoto(file){const d=ivDlg(),st=d.querySelector('.iv-st');st.textContent='Lese den Code …';
 try{const b=await ivBild(file),w=b.width||b.naturalWidth,h=b.height||b.naturalHeight;let t=null;
  for(const m of [1000,1600,700,2400]){t=await ivLies(b,w,h,m);if(t)break}
  if(t)ivTreffer(t);else st.textContent='Kein Code erkannt. Bitte näher ran, gerade halten, auf gutes Licht achten und noch einmal fotografieren.'}
 catch(e){st.textContent='Das Foto ließ sich nicht lesen. Bitte noch einmal versuchen.'}}
function ivTreffer(text){const t=String(text||'').trim(),m=t.match(/INV-\d+/i);
 let x=invFinden(t);
 if(!x)x=INV.find(y=>(y.code&&y.code===t)||(y.serie&&y.serie===t));
 if(x){ivScanZu();if(S.view==='verleih'&&S.vlNeu){vlAbgabe(x);toast(x.n+' dazugenommen.')}else ivOeffne(x);return}
 ivKameraAus();const d=ivDlg();d.querySelector('.iv-st').textContent='Diesen Code kennt die App noch nicht: '+t;
 d.querySelector('.iv-wahl').innerHTML=m?'':'<div class="row" style="margin:6px 0"><button type="button" class="primary" data-iact="neumitcode" data-c="'+esc(t)+'">Als neuen Gegenstand anlegen</button></div>'+
  '<form class="inline" data-iform="zuordnen" data-c="'+esc(t)+'"><label class="grow">Oder einem Gegenstand zuordnen<select name="x">'+INV.slice().sort((p,q)=>p.n.localeCompare(q.n)).map(y=>'<option value="'+y.id+'">'+esc(y.n)+' ('+esc(y.assetId)+')</option>').join('')+'</select></label><button>Zuordnen</button></form>'}
function ivOeffne(x){if(!invAn()){toast('Das Modul „Inventar und Verleih“ ist ausgeschaltet.');return}S.view='inventar';S.invSel=x.id;render();const el=document.getElementById('iv-detail');if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}

// ---------- Foto am Gegenstand ----------
function ivJpeg(b,max,q){const w=b.width||b.naturalWidth,h=b.height||b.naturalHeight,s=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');
 c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
async function ivFoto(file,x){let b;try{b=await ivBild(file)}catch(e){toast('Das Foto ließ sich nicht lesen.');return}
 const gross=ivJpeg(b,1280,.8),klein=ivJpeg(b,240,.7);
 if(!IVP.live){x.fotoKlein=klein;IVP.gross[x.id]=gross;toast('Foto übernommen (im Entwurf nur bis zum Neuladen).');render();return}
 toast('Foto wird hochgeladen …');
 try{const r=await ivRun('inventarFoto',x.assetId,x.n,gross);x.fotoId=r.fotoId;x.fotoKlein=klein;IVP.gross[x.id]=gross;toast('Foto gespeichert.');render()}
 catch(e){toast('Foto nicht gespeichert: '+String(e&&e.message||e))}}
async function ivGross(x){let src=IVP.gross[x.id];
 if(!src&&IVP.live&&x.fotoId){toast('Foto wird geladen …');try{src=await ivRun('inventarFotoGross',x.fotoId);IVP.gross[x.id]=src}catch(e){toast('Foto nicht geladen: '+String(e&&e.message||e));return}}
 if(!src)src=x.fotoKlein;
 let d=document.getElementById('ivfoto');if(!d){d=document.createElement('dialog');d.id='ivfoto';d.className='frag iv-fotodlg';document.body.appendChild(d)}
 d.setAttribute('aria-label','Foto von '+x.n);d.innerHTML='<img src="'+esc(src)+'" alt="Foto von '+esc(x.n)+'"><div class="row" style="margin-top:8px"><button type="button" class="primary" data-iact="fotozu">Schließen</button></div>';
 try{d.showModal()}catch(e){d.setAttribute('open','')}}

// ---------- Bedienung ----------
document.addEventListener('click',e=>{const el=e.target.closest('[data-iact]');if(!el)return;const a=el.dataset.iact,x=el.dataset.x!=null?INV.find(y=>y.id===+el.dataset.x):null;
 if(a==='scan')ivScanStart();
 else if(a==='scanzu')ivScanZu();
 else if(a==='sel'&&x){S.invSel=S.invSel===x.id?null:x.id;render();if(S.invSel!=null){const d=document.getElementById('iv-detail');if(d)d.scrollIntoView({block:'nearest'})}}
 else if(a==='zu'){S.invSel=null;render()}
 else if(a==='etiketten'){S.etikWahl='alle';S.view='etiketten';render()}
 else if(a==='etikett1'&&x){S.etikWahl='id:'+x.id;S.view='etiketten';render()}
 else if(a==='gross'&&x)ivGross(x);
 else if(a==='fotozu'){const d=document.getElementById('ivfoto');if(d)d.close()}
 else if(a==='neuladen'){IVP.fehler='';ivStatus();ivLaden()}
 else if(a==='neumitcode'){ivScanZu();S.invNeuCode=el.dataset.c||'';S.invSel=null;S.view='inventar';render();const f=document.getElementById('in-n');if(f){f.scrollIntoView({block:'center'});f.focus()}}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||!el.dataset.iinput)return;const k=el.dataset.iinput;
 if(k==='etikwahl'){S.etikWahl=el.value;render();return}
 const f=el.files&&el.files[0];if(!f)return;
 if(k==='scanfoto')ivScanFoto(f);
 else if(k==='foto'){const x=INV.find(y=>y.id===+el.dataset.x);if(x)ivFoto(f,x)}
 el.value=''});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset||!['code','zuordnen'].includes(f.dataset.iform))return;e.preventDefault();e.stopImmediatePropagation();
 if(f.dataset.iform==='code'){const c=f.elements.c.value.trim();if(c)ivTreffer(c)}
 else if(f.dataset.iform==='zuordnen'){const x=INV.find(y=>y.id===+f.elements.x.value);if(x){x.code=f.dataset.c;ivScanZu();toast('Code bei „'+x.n+'“ gespeichert.');ivOeffne(x)}}},true);

// ================= Verleih (Phase 2, 11.12.2026) =================
// Regeln (Entscheidung Özkan 11.12.2026): Verleih an alle, die etwas brauchen (auch Externe), kein Pfand,
// Gebühr nur wenn eingetragen (sonst kostenlos, Betrag geht als Aufgabe an Finanzen),
// alle Mitarbeitenden dürfen Ausgabe und Rückgabe bestätigen.
const VLG=[];let vlId=1;
const VLP={stand:{},laeuft:false,nochmal:false,fehler:'',geladen:false};
const vlPad=n=>'VL-'+String(n).padStart(4,'0');
const vlDing=p=>INV.find(x=>x.assetId===p.aid);
// Was ist JETZT draußen? Nur Verleihe, die schon begonnen haben (eine Vormerkung für später zählt hier nicht)
function vlRaus(x,ohne){return VLG.reduce((s,v)=>v===ohne||v.ab>HEUTE?s:s+v.posten.filter(p=>p.aid===x.assetId&&!p.zurueck).reduce((t,p)=>t+(+p.m||1),0),0)}
function vlFrei(x){return x.st==='reparatur'?0:Math.max(0,invDa(x)-vlRaus(x))}
// Belegung im Zeitraum (Prüfung Özkan 11.12.2026: erst Sachen wählen, dann Datum ändern – die Warnung muss mitgehen).
// Verliehen zählt, wenn sich die Zeiträume überschneiden. Was überfällig und noch nicht zurück ist, gilt als weiter belegt.
// Reservierungen (z. B. für eine Veranstaltung) belegen an ihrem Tag 1 Stück.
function vlZeitraum(){const F=S.vlF||{},ok=d=>/^(19|20)\d\d-\d\d-\d\d$/.test(d||''),ab=ok(F.ab)?F.ab:HEUTE,bis=ok(F.bis)&&F.bis>=ab?F.bis:ab;return [ab,bis]}
// Tag für Tag: an jedem Tag zählen alle Verleihe, die an dem Tag laufen, plus Reservierungen (je Reservierung 1 Stück,
// wie beim Knopf „Reservieren“). Frei ist, was am vollsten Tag noch übrig ist. Nicht zurückgegebene, überfällige Sachen
// gelten als weiter draußen. Durchgeklickt und korrigiert am 12.12.2026 (Wunsch Özkan).
function vlTage2(ab,bis){const L=[];let d=new Date(ab+'T12:00');const e=new Date(bis+'T12:00');for(let i=0;d<=e&&i<400;i++){L.push(d.toISOString().slice(0,10));d.setDate(d.getDate()+1)}return L}
function vlLeihAmTag(x,tag,ohne){let n=0;VLG.forEach(v=>{if(v===ohne)return;const ende=v.bis<HEUTE?'9999-12-31':v.bis;if(v.ab>tag||ende<tag)return;
  v.posten.forEach(p=>{if(p.aid===x.assetId&&!p.zurueck)n+=(+p.m||1)})});return n}
function vlBelegung(x,ab,bis){const L=[];VLG.forEach(v=>{const ende=v.bis<HEUTE?'9999-12-31':v.bis;if(v.ab>bis||ende<ab)return;
  v.posten.forEach(p=>{if(p.aid===x.assetId&&!p.zurueck)L.push({v,m:+p.m||1,ueber:v.bis<HEUTE})})});
 const res=(x.res||[]).filter(r=>r.d>=ab&&r.d<=bis);let max=0;
 vlTage2(ab,bis).forEach(t=>{max=Math.max(max,vlLeihAmTag(x,t)+res.filter(r=>r.d===t).length)});
 return {verl:L,res,frei:x.st==='reparatur'?0:Math.max(0,invDa(x)-max)}}
function vlBelegtText(x,ab,bis){const b=vlBelegung(x,ab,bis),t=[];
 if(x.st==='reparatur')t.push('in Reparatur');if(x.def)t.push(x.def+' beschädigt');
 b.verl.forEach(o=>t.push((o.m>1||x.m>1?o.m+' verliehen':'verliehen')+' an '+o.v.an+' bis '+fd(o.v.bis)+(o.ueber?' (überfällig, noch nicht zurück)':'')));
 b.res.forEach(r=>t.push('reserviert am '+fd(r.d)+(resFremd(r)?'':' für '+vaT(r.z))));return t}
function vlStatus(v){const z=v.posten.filter(p=>p.zurueck).length;return z===0?'verliehen':z<v.posten.length?'teilweise zurück':'zurück'}
function vlTage(bis){return Math.round((new Date(bis+'T12:00')-new Date(HEUTE+'T12:00'))/864e5)}
function vlFristChip(v){if(v.status==='zurück')return '<span class="chip ok">zurück</span>';if(v.ab>HEUTE)return '<span class="chip">ab '+fd(v.ab)+' bis '+fd(v.bis)+'</span>';const t=vlTage(v.bis);
 return t<0?'<span class="chip crit">'+(-t)+(t===-1?' Tag':' Tage')+' überfällig</span>':t===0?'<span class="chip warn">heute zurück</span>':t<=2?'<span class="chip warn">in '+t+(t===1?' Tag':' Tagen')+' zurück</span>':'<span class="chip">bis '+fd(v.bis)+'</span>'}
function vlOffen(){return VLG.filter(v=>v.status!=='zurück')}
function vlUeberfaellig(){return vlOffen().filter(v=>vlTage(v.bis)<0)}
// Kleiner Hinweis in der Inventarliste
function vlChip(x){const r=vlRaus(x);if(!r){const f=vlOffen().filter(v=>v.ab>HEUTE&&v.posten.some(p=>p.aid===x.assetId&&!p.zurueck)).sort((a,b)=>a.ab.localeCompare(b.ab))[0];return f?' <span class="chip mini">vorgemerkt ab '+fd(f.ab)+'</span>':''}
 const v=vlOffen().filter(v=>v.ab<=HEUTE&&v.posten.some(p=>p.aid===x.assetId&&!p.zurueck)).sort((a,b)=>a.bis.localeCompare(b.bis))[0];
 return ' <span class="chip mini'+(v&&vlTage(v.bis)<0?' crit':'')+'">'+(x.m>1?r+' von '+x.m+' ':'')+'verliehen'+(v?' bis '+fd(v.bis):'')+'</span>'}

// ---------- Speichern (nur echte App) ----------
function vlSync(){if(!IVP.live||!VLP.geladen)return;
 const geaendert=VLG.filter(v=>VLP.stand[v.nr]!==JSON.stringify(v));if(!geaendert.length)return;
 if(VLP.laeuft){VLP.nochmal=true;return}VLP.laeuft=true;ivStatus();
 const snaps=geaendert.map(v=>[v.nr,JSON.stringify(v)]),senden=geaendert.map(v=>Object.assign({},v,{neu:!(v.nr in VLP.stand)}));
 ivRun('verleihSpeichern',JSON.stringify(senden)).then(r=>{snaps.forEach(([k,s])=>VLP.stand[k]=s);
  (r.umbenannt||[]).forEach(u=>{const v=VLG.find(y=>y.nr===u.alt);delete VLP.stand[u.alt];if(v){v.nr=u.nr;v.id=u.id;VLP.stand[u.nr]=JSON.stringify(v)}vlId=Math.max(vlId,u.id+1);toast('Die Verleih-Nummer war schon vergeben. Neu: '+u.nr+'.')});
  VLP.fehler='';IVP.zeit=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if((r.umbenannt||[]).length)render()})
 .catch(e=>{VLP.fehler='Verleih nicht gespeichert: '+ivMeld(e);toast('Verleih nicht gespeichert. Bitte gleich noch einmal versuchen.')})
 .finally(()=>{VLP.laeuft=false;ivStatus();if(VLP.nochmal){VLP.nochmal=false;vlSync()}})}
function vlUebernehmen(items){VLG.length=0;(items||[]).forEach(v=>VLG.push(v));vlId=Math.max(1,...VLG.map(v=>(+v.id||0)+1));VLP.stand={};VLG.forEach(v=>VLP.stand[v.nr]=JSON.stringify(v));VLP.geladen=true;VLP.fehler=''}

// ---------- Seite „Verleih“ ----------
function vVerleih(){const F=S.vlF||{},offen=vlOffen().sort((a,b)=>a.bis.localeCompare(b.bis)),zu=VLG.filter(v=>v.status==='zurück').sort((a,b)=>(b.zurueckAm||'').localeCompare(a.zurueckAm||'')).slice(0,30),ue=vlUeberfaellig();
 let h='<div class="wrap"><h1>Verleih</h1><p class="sub">Ausgeben, zurücknehmen und Fristen im Blick. Wir verleihen an alle, die etwas brauchen. Kein Pfand; eine Gebühr nur, wenn ihr eine eintragt.</p>'+
  '<div class="row iv-kopf"><button type="button" class="primary" data-iact="vlneu" aria-expanded="'+!!S.vlNeu+'">'+(S.vlNeu?'Ausgabe abbrechen':'Neue Ausgabe')+'</button><button type="button" data-iact="scan">Scannen</button><button type="button" data-act="nav" data-v="inventar">Zum Inventar</button></div>'+
  '<p id="iv-status" class="muted" style="font-size:.8125rem;margin:6px 0 10px">'+ivStatusText()+'</p>';
 if(ue.length)h+='<div class="box crit"><p style="margin:0"><strong>'+ue.length+(ue.length===1?' Verleih ist':' Verleihe sind')+' überfällig.</strong> Unten bei „Erinnern“ gibt es einen fertigen Text.</p></div>';
 if(S.vlNeu){const korb=S.vlKorb||[],[zab,zbis]=vlZeitraum(),wahl=INV.filter(x=>vlBelegung(x,zab,zbis).frei-korb.filter(k=>k.aid===x.assetId).reduce((s,k)=>s+k.m,0)>0).sort((p,q)=>p.n.localeCompare(q.n));
  h+='<section class="panel" id="vl-form"><h2 style="margin-top:0">Neue Ausgabe</h2><form data-iform="vlaus" class="vl-grid">'+
   '<label>An wen? (Name)<input id="vl-an" data-vlf="an" required value="'+esc(F.an||'')+'" placeholder="z. B. Ayse Demir"></label>'+
   '<label>Verein oder Gruppe (wenn extern)<input id="vl-org" data-vlf="org" value="'+esc(F.org||'')+'" placeholder="z. B. Kulturverein Hochfeld"></label>'+
   '<label>Telefon oder E-Mail<input id="vl-kontakt" data-vlf="kontakt" value="'+esc(F.kontakt||'')+'" placeholder="für die Erinnerung"></label>'+
   '<label>Wofür?<input id="vl-zweck" data-vlf="zweck" value="'+esc(F.zweck||'')+'" placeholder="z. B. Straßenfest am Samstag"></label>'+
   '<label>Ab<input id="vl-ab" data-vlf="ab" type="date" required value="'+esc(F.ab||HEUTE)+'"></label>'+
   '<label>Zurück bis<input id="vl-bis" data-vlf="bis" type="date" required value="'+esc(F.bis||'')+'"></label>'+
   '<label>Gebühr in € (leer = kostenlos)<input id="vl-geb" data-vlf="geb" type="number" min="0" step="0.01" value="'+esc(F.geb||'')+'" placeholder="kostenlos"></label>'+
   '<label class="vl-breit">Anschrift (nur nötig für eine Rechnung)<textarea id="vl-adr" data-vlf="adresse" rows="2" placeholder="Straße, PLZ Ort">'+esc(F.adresse||'')+'</textarea></label>'+
   '<label class="vl-breit">Notiz<input id="vl-notiz" data-vlf="notiz" value="'+esc(F.notiz||'')+'" placeholder="z. B. Kabel liegen in der Kiste"></label>'+
   '<fieldset class="vl-breit vl-korb"><legend>Was wird ausgeliehen?</legend>'+
   (korb.length?'<ul class="list">'+korb.map((k,i)=>{const x=INV.find(y=>y.assetId===k.aid);if(!x)return '';const b=vlBelegung(x,zab,zbis),zuviel=k.m>b.frei,hinw=vlBelegtText(x,zab,zbis);
     return '<li class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span><strong>'+(k.m>1?k.m+' × ':'')+esc(x.n)+'</strong> <span class="muted">'+esc(x.assetId)+'</span>'+
      (zuviel?'<br><span class="chip crit">Im Zeitraum '+(b.frei?'nur '+b.frei+' frei':'nicht frei')+'</span>':'')+(hinw.length?'<br><span class="'+(zuviel?'':'chip warn')+'" style="font-size:.8125rem">'+esc(hinw.join(' · '))+'</span>':'')+'</span>'+
     '<span class="row" style="gap:6px"><label class="vl-inl">Zustand<select data-vlk="z" data-i="'+i+'">'+['gut','gebraucht','beschädigt, aber nutzbar'].map(z=>'<option'+(k.z===z?' selected':'')+'>'+z+'</option>').join('')+'</select></label><button type="button" class="small" data-iact="vlweg" data-i="'+i+'">Entfernen</button></span></li>'}).join('')+'</ul>':'<p class="muted" style="margin:4px 0">Noch nichts. Unten auswählen oder ein Etikett scannen.</p>')+
   (wahl.length?'<p class="muted" style="font-size:.8125rem;margin:6px 0">Frei im Zeitraum '+fd(zab)+(zbis!==zab?' bis '+fd(zbis):'')+' – ändert ihr das Datum, prüft die App alles neu.</p><div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap"><label class="grow">Gegenstand<select id="vl-x">'+wahl.map(x=>{const b=vlBelegung(x,zab,zbis);return '<option value="'+esc(x.assetId)+'">'+esc(x.n)+' ('+b.frei+' frei'+(b.res.length?', reserviert am '+b.res.map(r=>fd(r.d)).join(', '):'')+')</option>'}).join('')+'</select></label><label>Anzahl<input id="vl-m" type="number" min="1" value="1" style="width:80px"></label><button type="button" data-iact="vladd">Dazu</button></div>':'<p class="muted">Gerade ist nichts frei.</p>')+
   '</fieldset><div class="vl-breit row"><button class="primary">Ausgabe bestätigen</button><span class="muted" style="font-size:.8125rem">Bestätigt von '+esc(pn(S.me))+'. Alle im Team dürfen das.</span></div></form></section>'}
 // 12.12.2026: Verleihe, die erst später beginnen, stehen getrennt als „Vorgemerkt“
 const jetzt=offen.filter(v=>v.ab<=HEUTE),spaeter=offen.filter(v=>v.ab>HEUTE).sort((a,b)=>a.ab.localeCompare(b.ab));
 h+='<h2>Zurzeit verliehen'+(jetzt.length?' ('+jetzt.length+')':'')+'</h2>';
 h+=jetzt.length?jetzt.map(vlKarte).join(''):'<section class="panel"><p class="muted" style="margin:0">Gerade ist nichts verliehen.</p></section>';
 if(spaeter.length)h+='<h2>Vorgemerkt, noch nicht abgeholt ('+spaeter.length+')</h2>'+spaeter.map(vlKarte).join('');
 if(zu.length)h+='<details class="inv-gr"><summary><strong>Zurückgegeben</strong> <span class="muted">· '+zu.length+'</span></summary><ul class="list">'+zu.map(v=>'<li><strong>'+esc(v.nr)+'</strong> · '+esc(v.an)+(v.org?' ('+esc(v.org)+')':'')+' · '+v.posten.map(p=>(p.m>1?p.m+' × ':'')+esc(p.n)+(p.zZur&&p.zZur!=='in Ordnung'?' <span class="chip crit">'+esc(p.zZur)+'</span>':'')).join(', ')+' <span class="muted">· '+fd(v.ab)+' bis '+fd(v.zurueckAm||v.bis)+'</span><div class="row" style="gap:6px;margin-top:4px"><button type="button" class="small" data-iact="vlrueckdruck" data-nr="'+esc(v.nr)+'">Rückgabe-Bestätigung</button><button type="button" class="small" data-iact="vlschein" data-nr="'+esc(v.nr)+'">Leihschein</button>'+(+v.gebuehr>0?'<button type="button" class="small" data-iact="vlrechnung" data-nr="'+esc(v.nr)+'">Rechnung'+(v.rechnung&&v.rechnung.bezahlt?' (bezahlt)':' (offen)')+'</button>':'')+'</div></li>').join('')+'</ul></details>';
 return h+'</div>'}
function vlKarte(v){const kontakt=v.kontakt||'',mail=/@/.test(kontakt),offenP=v.posten.filter(p=>!p.zurueck);
 let h='<section class="panel vl-karte" id="vl-'+esc(v.nr)+'"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div><strong>'+esc(v.an)+'</strong>'+(v.org?' · '+esc(v.org):'')+' <span class="muted">'+esc(v.nr)+'</span></div>'+vlFristChip(v)+'</div>'+
  '<p class="muted" style="margin:4px 0 8px;font-size:.875rem">'+fd(v.ab)+' bis '+fd(v.bis)+(v.zweck?' · '+esc(v.zweck):'')+(kontakt?' · '+esc(kontakt):'')+(+v.gebuehr?' · Gebühr '+eur(+v.gebuehr):' · kostenlos')+' · ausgegeben von '+esc(v.vonName||pn(v.von))+(v.notiz?'<br>'+esc(v.notiz):'')+'</p>'+
  '<form data-iform="vlrueck" data-nr="'+esc(v.nr)+'"><ul class="list vl-posten">'+v.posten.map((p,i)=>p.zurueck?'<li class="muted">✓ '+(p.m>1?p.m+' × ':'')+esc(p.n)+' · zurück am '+fd(p.rueckAm)+(p.zZur&&p.zZur!=='in Ordnung'?' <span class="chip crit">'+esc(p.zZur)+'</span>':'')+'</li>':
   '<li class="row" style="gap:10px;flex-wrap:wrap;justify-content:space-between"><label class="vl-check"><input type="checkbox" name="p'+i+'"><span>'+(p.m>1?p.m+' × ':'')+'<strong>'+esc(p.n)+'</strong> <span class="muted">'+esc(p.aid)+' · raus: '+esc(p.zAus||'gut')+'</span></span></label>'+
   '<label class="vl-inl">Wie zurück?<select name="z'+i+'"><option>in Ordnung</option><option>beschädigt</option><option>fehlt</option></select></label></li>').join('')+'</ul>'+
  (offenP.length?'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="primary">Rückgabe bestätigen</button><button type="button" data-iact="vlalle" data-nr="'+esc(v.nr)+'">Alles abhaken</button>'+
   '<button type="button" data-iact="vlschein" data-nr="'+esc(v.nr)+'">Leihschein drucken</button>'+(+v.gebuehr>0?'<button type="button" data-iact="vlrechnung" data-nr="'+esc(v.nr)+'">Rechnung'+(v.rechnung&&v.rechnung.bezahlt?' (bezahlt)':'')+'</button>':'')+(v.posten.some(p=>p.zurueck)?'<button type="button" data-iact="vlrueckdruck" data-nr="'+esc(v.nr)+'">Rückgabe-Bestätigung</button>':'')+
   '<button type="button" data-iact="vlerinn" data-nr="'+esc(v.nr)+'" aria-expanded="'+(S.vlErinn===v.nr)+'">Erinnern</button><button type="button" data-iact="vlverl" data-nr="'+esc(v.nr)+'" aria-expanded="'+(S.vlVerl===v.nr)+'">Verlängern</button></div>':'')+'</form>';
 if(S.vlVerl===v.nr)h+='<form class="inline" data-iform="vlverl" data-nr="'+esc(v.nr)+'" style="margin-top:8px"><label>Neu zurück bis<input name="bis" type="date" required min="'+esc(v.ab)+'" value="'+esc(v.bis)+'"></label><button class="primary">Verlängern</button></form>';
 if(S.vlErinn===v.nr){const t=vlErinnText(v);h+='<div class="box" style="margin-top:8px"><p style="margin:0 0 6px;white-space:pre-wrap">'+esc(t)+'</p><div class="row" style="gap:8px">'+
  (mail?'<a class="btn primary" target="_blank" rel="noopener" href="mailto:'+encodeURIComponent(kontakt.trim())+'?subject='+encodeURIComponent('Rückgabe Verleih '+v.nr)+'&body='+encodeURIComponent(t)+'">Als E-Mail öffnen</a>':'')+
  '<button type="button" data-iact="vlkopie" data-nr="'+esc(v.nr)+'">Text kopieren</button>'+(kontakt&&!mail?'<span class="muted" style="font-size:.8125rem">Zum Beispiel per WhatsApp oder SMS an '+esc(kontakt)+'.</span>':'')+'</div></div>'}
 return h+'</section>'}
function vlErinnText(v){const t=vlTage(v.bis),was=v.posten.filter(p=>!p.zurueck).map(p=>'- '+(p.m>1?p.m+' × ':'')+p.n).join('\n');
 return 'Hallo '+v.an+',\n\n'+(t<0?'die Leihfrist ist seit dem '+fd(v.bis).replace(/^\S+ /,'')+' vorbei.':'bitte denk daran: Die Leihfrist endet am '+fd(v.bis).replace(/^\S+ /,'')+'.')+' Es geht um:\n'+was+'\n\nBitte bring die Sachen zurück oder melde dich, wenn du sie länger brauchst.\n\nVielen Dank und viele Grüße\n'+pn(S.me)}

// ---------- Bedienung Verleih ----------
function vlAbgabe(x){S.view='verleih';S.vlNeu=true;S.vlKorb=S.vlKorb||[];if(x&&!S.vlKorb.some(k=>k.aid===x.assetId)){if(x.st!=='reparatur')S.vlKorb.push({aid:x.assetId,m:1,z:x.zustand&&x.zustand!=='in Reparatur'?x.zustand:'gut'});else toast(x.n+' ist gerade nicht frei.')}
 render();const f=document.getElementById('vl-form');if(f)f.scrollIntoView({block:'start'})}
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.vlf){S.vlF=S.vlF||{};S.vlF[el.dataset.vlf]=el.value}});
// Datum geändert: Belegung sofort neu prüfen und anzeigen
document.addEventListener('change',e=>{const el=e.target;if(el.id!=='vl-ab'&&el.id!=='vl-bis')return;S.vlF=S.vlF||{};S.vlF[el.dataset.vlf]=el.value;
 // beim Eintippen der Jahreszahl entstehen Zwischenwerte wie 0002: erst bei einem vollständigen Datum neu zeichnen
 clearTimeout(vlNeuZeichnen.h);if(/^(19|20)\d\d-/.test(el.value)||!el.value)vlNeuZeichnen.h=setTimeout(vlNeuZeichnen,500)});
function vlNeuZeichnen(){if(S.view==='verleih'&&S.vlNeu)render()}
document.addEventListener('change',e=>{const el=e.target;if(el.dataset&&el.dataset.vlk==='z'){const k=(S.vlKorb||[])[+el.dataset.i];if(k)k.z=el.value}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-iact]');if(!el)return;const a=el.dataset.iact,v=el.dataset.nr?VLG.find(y=>y.nr===el.dataset.nr):null;
 if(a==='verleih'){S.view='verleih';render()}
 else if(a==='vlneu'){S.vlNeu=!S.vlNeu;render()}
 else if(a==='vlgeben'){const x=INV.find(y=>y.id===+el.dataset.x);vlAbgabe(x)}
 else if(a==='vladd'){const aid=(document.getElementById('vl-x')||{}).value,m=Math.max(1,+(document.getElementById('vl-m')||{}).value||1),x=INV.find(y=>y.assetId===aid);if(!x)return;
  S.vlKorb=S.vlKorb||[];const schon=S.vlKorb.filter(k=>k.aid===aid).reduce((s,k)=>s+k.m,0),[ab,bis]=vlZeitraum(),fr=vlBelegung(x,ab,bis).frei;if(m+schon>fr){toast('Im Zeitraum nur '+Math.max(0,fr-schon)+' frei.');return}
  const k=S.vlKorb.find(k=>k.aid===aid);if(k)k.m+=m;else S.vlKorb.push({aid,m,z:x.zustand&&x.zustand!=='in Reparatur'?x.zustand:'gut'});render()}
 else if(a==='vlweg'){(S.vlKorb||[]).splice(+el.dataset.i,1);render()}
 else if(a==='vlalle'&&v){const f=el.closest('form');f.querySelectorAll('input[type=checkbox]').forEach(c=>c.checked=true)}
 else if(a==='vlerinn'&&v){S.vlErinn=S.vlErinn===v.nr?null:v.nr;render()}
 else if(a==='vlverl'&&v){S.vlVerl=S.vlVerl===v.nr?null:v.nr;render()}
 else if(a==='vlkopie'&&v){const t=vlErinnText(v);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Text kopiert.'),()=>toast('Kopieren ging nicht. Bitte den Text markieren und kopieren.'))}});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset||!/^vl/.test(f.dataset.iform||''))return;e.preventDefault();e.stopImmediatePropagation();const art=f.dataset.iform,v=f.dataset.nr?VLG.find(y=>y.nr===f.dataset.nr):null;
 if(art==='vlaus'){const F=S.vlF||{},korb=S.vlKorb||[],an=(F.an||'').trim(),ab=F.ab||HEUTE,bis=F.bis||'';
  if(!an){toast('Bitte eintragen, an wen.');return}if(!bis){toast('Bitte eintragen, bis wann.');return}if(bis<ab){toast('„Zurück bis“ liegt vor „Ab“.');return}if(!korb.length){toast('Bitte mindestens einen Gegenstand dazunehmen.');return}
  for(const k of korb){const x=INV.find(y=>y.assetId===k.aid);const b=x&&vlBelegung(x,ab,bis);if(!x||k.m>b.frei){toast((x?x.n:k.aid)+' ist von '+fd(ab)+' bis '+fd(bis)+' '+(b&&b.frei?'nur '+b.frei+' mal':'nicht')+' frei: '+(x?vlBelegtText(x,ab,bis).join(', '):'').replace(/\.$/,'')+'. Bitte Datum oder Menge ändern.');return}}

  const id=vlId++,geb=Math.max(0,+String(F.geb||'').replace(',','.')||0);
  const neu={id,nr:vlPad(id),an,org:(F.org||'').trim(),kontakt:(F.kontakt||'').trim(),zweck:(F.zweck||'').trim(),ab,bis,gebuehr:geb,adresse:(F.adresse||'').trim(),notiz:(F.notiz||'').trim(),von:S.me,vonName:pn(S.me),am:HEUTE,
   posten:korb.map(k=>{const x=INV.find(y=>y.assetId===k.aid);return {aid:x.assetId,n:x.n,m:k.m,zAus:k.z||'gut',zurueck:false,zZur:'',rueckAm:'',rueckVon:''}}),status:'verliehen'};
  VLG.push(neu);
  if(geb>0){const t=T({t:'Verleihgebühr '+eur(geb)+' einnehmen: '+neu.nr+' · '+an,b:'fi',frist:bis,ks:'Verein allgemein',notiz:'Verleih '+neu.nr+' an '+an+(neu.org?' ('+neu.org+')':'')+', '+fd(ab)+' bis '+fd(bis)+'. Ausgegeben von '+pn(S.me)+'.'});logA(t,'Aus dem Verleih angelegt von '+pn(S.me))}
  vlRechnungAnlegen(neu);
  // gleich weiter zum Leihschein mit Packliste: ausdrucken, abhaken, unterschreiben lassen
  S.vlNeu=false;S.vlKorb=[];S.vlF={};S.vlDruck={nr:neu.nr,art:'schein'};S.view='vldruck';toast('Ausgegeben: '+neu.nr+' an '+an+(geb>0?'. Rechnung und Aufgabe für Finanzen sind angelegt.':'.')+' Jetzt den Leihschein drucken.');render();scrollTo(0,0)}
 else if(art==='vlrueck'&&v){let n=0;const melde=[];
  v.posten.forEach((p,i)=>{const c=f.elements['p'+i];if(!c||!c.checked||p.zurueck)return;const z=(f.elements['z'+i]||{}).value||'in Ordnung';
   Object.assign(p,{zurueck:true,zZur:z,rueckAm:HEUTE,rueckVon:S.me});n++;const x=vlDing(p);if(!x)return;
   if(z==='beschädigt'){const m=+p.m||1,alle=m+(+x.def||0)>=(+x.m||1);invDef(x,m);if(alle){x.st='reparatur';x.zustand='beschädigt'}(x.wartung=x.wartung||[]).push({d:HEUTE,t:m+' beschädigt zurück aus Verleih '+v.nr+' ('+v.an+')',p:S.me});
    // wie „Melden“: eine Aufgabe für die Haustechnik, damit sich jemand kümmert
    const t=T({t:'Beschädigt aus dem Verleih: '+(m>1?m+' × ':'')+x.n,b:'ht',p:(typeof WZ!=='undefined'&&WZ[0])||'',frist:HEUTE,inv:x.id,notiz:'Zurückgegeben von '+v.an+(v.org?' ('+v.org+')':'')+', Verleih '+v.nr+'. Angenommen von '+pn(S.me)+'. Bitte ansehen und reparieren lassen oder ausbuchen. Bis dahin '+(m>1?'sind sie':'ist es')+' gesperrt. Danach im Inventar unter „Melden“: „Wieder da“ oder „Kaputt oder weg“.'});logA(t,'Aus dem Verleih angelegt von '+pn(S.me));
    melde.push(alle?x.n+' ist jetzt „in Reparatur“, die Haustechnik hat eine Aufgabe':m+' × '+x.n+' beschädigt und gesperrt: die Haustechnik hat eine Aufgabe')}
   else if(z==='fehlt'){const m=+p.m||1;x.m=Math.max(0,(+x.m||0)-m);invDef(x,0);(x.korrekturen=x.korrekturen||[]).push({d:HEUTE,t:m+' fehlt nach Verleih '+v.nr+' ('+v.an+')',p:S.me});
    EK.push({id:ekId++,n:x.n,m,grund:'fehlt nach Verleih '+v.nr,quelle:'Inventar',o:x.o,von:S.me,am:HEUTE.slice(8,10)+'.'+HEUTE.slice(5,7)+'.'});melde.push(x.n+' fehlt: steht auf der Einkaufsliste')}});
  if(!n){toast('Bitte abhaken, was zurück ist.');return}
  v.status=vlStatus(v);if(v.status==='zurück')v.zurueckAm=HEUTE;
  const fm=!v.finGemeldet;vlFinanzMeldung(v);if(fm&&v.finGemeldet)melde.push('Finanzen hat eine Meldung');
  // weiter zur Rückgabe-Bestätigung für den Leiher (drucken oder als E-Mail)
  S.vlDruck={nr:v.nr,art:'rueck'};S.view='vldruck';toast(n+(n===1?' Gegenstand':' Gegenstände')+' zurück'+(melde.length?'. '+melde.join('. '):'')+'.');render();scrollTo(0,0)}
 else if(art==='vladr'&&v){v.adresse=(f.elements.adr.value||'').trim();toast('Anschrift gespeichert.');render()}
 else if(art==='vlverl'&&v){const b=f.elements.bis.value;if(b&&b>=v.ab){
   // Nr. 36 (R5-VL-01): für die zusätzlichen Tage prüfen, ob die Stücke schon vergeben oder reserviert sind
   const ab=v.bis<HEUTE?HEUTE:dPlus(v.bis,1),zu=[];if(b>=ab)v.posten.forEach(p=>{if(p.zurueck)return;const x=INV.find(y=>y.assetId===p.aid);if(!x)return;let max=0;
    vlTage2(ab,b).forEach(t=>{max=Math.max(max,vlLeihAmTag(x,t,v)+(x.res||[]).filter(r=>r.d===t).length)});if((+p.m||1)>Math.max(0,invDa(x)-max))zu.push(x.n+' ('+vlBelegtText(x,ab,b).join(', ').replace(/\.$/,'')+')')});
   if(zu.length)fragForm=f;if(zu.length&&!frag('Nicht frei bis '+fd(b)+': '+zu.join('; ')+'. Trotzdem verlängern? Dann bitte mit den anderen absprechen.'))return;
   const alt=v.bis;v.bis=b;S.vlVerl=null;merke('Verleih verlängert bis '+fd(b),()=>{v.bis=alt;return true});toastUndo('Verlängert bis '+fd(b));render()}}},true);

// ---------- Verleih: Ausdrucke und Meldungen (11.12.2026, Wunsch Özkan) ----------
// Leihschein mit Packliste, Rechnung bei Gebühr, Meldung an Finanzen bei Rückgabe, Rückgabe-Bestätigung für den Leiher.
// Steuer-Hinweis auf der Rechnung: legt Finanzen fest (z. B. Hinweis zur Umsatzsteuer). Leer = kein Hinweis.
const VL_STEUERHINWEIS='';
const vlDatum=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const vlPlus=(s,t)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+t);return d.toISOString().slice(0,10)};
const vlLaufend=()=>VERANST.find(v=>/laufender/.test(v))||VERANST[VERANST.length-1];
function vlRechnungAnlegen(v){if(!(+v.gebuehr>0)||v.rechnung)return;
 v.rechnung={nr:v.nr.replace(/^VL/,'RE-VL'),am:HEUTE,betrag:+v.gebuehr,bezahlt:''};
 const va=vlLaufend();if(FIN[va])FIN[va].push({art:'Einnahme',p:'Verleihgebühr '+v.nr+' ('+v.an+(v.org?', '+v.org:'')+')',b:+v.gebuehr,q:'Rechnung '+v.rechnung.nr+', noch offen'})}
const vlFin=v=>Object.values(FIN).flat().filter(x=>!x.stoZu&&x.p&&x.p.indexOf('Verleihgebühr '+v.nr+' ')===0);
// Meldung an Finanzen, wenn alles zurück ist – nur bei Gebühr oder Schaden/Verlust
function vlFinanzMeldung(v){if(v.finGemeldet||v.status!=='zurück')return;
 const schad=v.posten.filter(p=>p.zZur==='beschädigt'||p.zZur==='fehlt');if(!(+v.gebuehr>0)&&!schad.length)return;
 v.finGemeldet=HEUTE;
 const geb=+v.gebuehr>0?'Gebühr '+eur(+v.gebuehr)+' (Rechnung '+(v.rechnung?v.rechnung.nr:'–')+'): '+(v.rechnung&&v.rechnung.bezahlt?'bezahlt am '+vlDatum(v.rechnung.bezahlt):'noch offen')+'. ':'Ohne Gebühr. ';
 const t=T({t:'Verleih zurück: '+v.nr+' · '+v.an,b:'fi',frist:HEUTE,ks:'Verein allgemein',notiz:'Alles zurück am '+vlDatum(HEUTE)+', angenommen von '+pn(S.me)+'. '+geb+(schad.length?'Schaden oder Verlust: '+schad.map(p=>(p.m>1?p.m+' × ':'')+p.n+' ('+p.zZur+')').join(', ')+'. Bitte klären, ob etwas ersetzt oder berechnet wird.':'Nichts beschädigt.')});
 logA(t,'Aus dem Verleih angelegt von '+pn(S.me))}

function vlKopf(v){v=v||VEREIN;return '<div class="vl-bk"><img src="'+SGDV_LOGO+'" alt="SGDV"><div><b>'+esc(v.name.replace(/ \(SGDV\)$/,''))+'</b><br>'+esc(v.haus)+' · '+esc(v.anschrift)+'<br>'+esc(v.mail)+' · '+esc(v.tel)+'</div></div>'}
function vlAn(v){return '<div class="vl-an">'+esc(v.an)+(v.org?'<br>'+esc(v.org):'')+(v.adresse?'<br>'+esc(v.adresse).replace(/\n/g,'<br>'):'')+'</div>'}
function vlErgText(v){const zur=v.posten.filter(p=>p.zurueck),offen=v.posten.filter(p=>!p.zurueck),probl=zur.filter(p=>p.zZur==='beschädigt'||p.zZur==='fehlt'),
  tag=zur.map(p=>p.rueckAm).sort().pop()||HEUTE;
 let t='Hallo '+v.an+',\n\nwir bestätigen, dass du am '+vlDatum(tag)+' Folgendes zurückgegeben hast (Verleih '+v.nr+'):\n'+zur.filter(p=>p.zZur!=='fehlt').map(p=>'- '+(p.m>1?p.m+' × ':'')+p.n+(p.zZur&&p.zZur!=='in Ordnung'?' ('+p.zZur+')':'')).join('\n');
 if(probl.length)t+='\n\nDabei ist uns aufgefallen:\n'+probl.map(p=>'- '+(p.m>1?p.m+' × ':'')+p.n+': '+p.zZur).join('\n')+'\nWir melden uns dazu bei dir.';
 if(offen.length)t+='\n\nNoch nicht zurück:\n'+offen.map(p=>'- '+(p.m>1?p.m+' × ':'')+p.n).join('\n')+(v.bis<HEUTE?'\nDie Leihfrist ist seit dem '+vlDatum(v.bis)+' vorbei. Bitte bring das möglichst bald vorbei.':'\nBitte bring das bis '+vlDatum(v.bis)+' vorbei.');
 if(+v.gebuehr>0)t+='\n\nDie Gebühr von '+eur(+v.gebuehr)+(v.rechnung&&v.rechnung.bezahlt?' ist bezahlt.':' ist noch offen'+(v.rechnung?' (Rechnung '+v.rechnung.nr+')':'')+'.');
 return t+'\n\nDanke, dass du die Sachen zurückgebracht hast!\n\nViele Grüße\n'+pn(S.me)+'\n'+VEREIN.name.replace(/ \(SGDV\)$/,'')}

function vVlDruck(){const d=S.vlDruck||{},v=VLG.find(y=>y.nr===d.nr);if(!v)return '<div class="wrap"><p>Verleih nicht gefunden.</p><button data-iact="verleih">Zurück</button></div>';
 const zurueck='<button type="button" data-iact="verleih">Zurück zum Verleih</button>';
 let h='<div class="wrap zettel"><div class="row noprint" style="margin-bottom:12px;gap:8px;flex-wrap:wrap"><button class="primary" onclick="window.print()">Drucken / als PDF</button>'+zurueck;
 if(d.art==='rueck'){const t=vlErgText(v),mail=/@/.test(v.kontakt||'');
  h+=(mail?'<a class="btn" target="_blank" rel="noopener" href="mailto:'+encodeURIComponent(v.kontakt.trim())+'?subject='+encodeURIComponent('Rückgabe-Bestätigung '+v.nr)+'&body='+encodeURIComponent(t)+'">Als E-Mail öffnen</a>':'')+'<button type="button" data-iact="vlkopie2" data-nr="'+esc(v.nr)+'">Text kopieren</button></div>'+
   '<div class="vl-brief">'+vlKopf()+vlAn(v)+'<p class="vl-ort">Duisburg, '+vlDatum(HEUTE)+'</p><h1>Rückgabe-Bestätigung '+esc(v.nr)+'</h1><p style="white-space:pre-wrap">'+esc(t)+'</p>'+
   '<div class="vl-unt"><div><span></span>Für den Verein</div></div></div></div>';return h}
 if(d.art==='rechnung'){vlRechnungAnlegen(v);const r=v.rechnung;if(!r)return h+'</div><p>Für diesen Verleih ist keine Gebühr eingetragen.</p></div>';
  h+=zahlChip(r,vlFin(v))+(!zahlKnopf(r,vlFin(v))?'':'<button type="button" data-iact="vlbezahlt" data-nr="'+esc(v.nr)+'">Bar bezahlt / Geld ist da</button>')+'</div>'+
   (VL_STEUERHINWEIS?'':'<div class="box noprint"><p style="margin:0">Für Finanzen: Bitte einmal festlegen, ob ein Steuer-Hinweis auf die Rechnung muss. Bis dahin steht keiner drauf.</p></div>')+
   (v.adresse?'':'<form class="box warn noprint inline" data-iform="vladr" data-nr="'+esc(v.nr)+'"><label class="grow">Es fehlt die Anschrift des Leihers. Hier nachtragen:<textarea name="adr" rows="2" placeholder="Straße, PLZ Ort"></textarea></label><button>Speichern</button></form>')+
   '<div class="vl-brief">'+vlKopf()+vlAn(v)+'<p class="vl-ort">Duisburg, '+vlDatum(r.am)+'</p><h1>Rechnung '+esc(r.nr)+'</h1>'+
   '<p>Leistung: Verleih von Ausstattung laut Leihschein '+esc(v.nr)+'<br>Zeitraum: '+vlDatum(v.ab)+' bis '+vlDatum(v.bis)+(v.zweck?'<br>Anlass: '+esc(v.zweck):'')+'</p>'+
   '<table class="vl-tab"><thead><tr><th>Anzahl</th><th>Gegenstand</th></tr></thead><tbody>'+v.posten.map(p=>'<tr><td>'+(p.m||1)+'</td><td>'+esc(p.n)+'</td></tr>').join('')+'</tbody></table>'+
   '<table class="vl-tab vl-summe"><tbody><tr><td>Verleihgebühr pauschal</td><td>'+eur(r.betrag)+'</td></tr><tr><th>Gesamtbetrag</th><th>'+eur(r.betrag)+'</th></tr></tbody></table>'+
   (VL_STEUERHINWEIS?'<p>'+esc(VL_STEUERHINWEIS)+'</p>':'')+
   (r.bezahlt?'<p>Der Betrag wurde am '+vlDatum(r.bezahlt)+' bezahlt. Vielen Dank!</p>':'<p>Bitte überweise den Betrag bis '+vlDatum(vlPlus(r.am,14))+' auf das Konto des Vereins:<br>'+esc(VEREIN.konto)+'<br>Verwendungszweck: '+esc(r.nr)+'</p>')+
   '<p>Vielen Dank, dass du unsere Sachen nutzt!</p><div class="vl-unt"><div><span></span>Für den Verein</div></div></div></div>';return h}
 // Leihschein mit Packliste
 h+='</div><div class="vl-brief">'+vlKopf()+'<h1>Leihschein '+esc(v.nr)+'</h1>'+
  '<table class="vl-info"><tbody><tr><th>Ausgeliehen an</th><td>'+esc(v.an)+(v.org?', '+esc(v.org):'')+(v.adresse?'<br>'+esc(v.adresse).replace(/\n/g,', '):'')+'</td></tr>'+(v.kontakt?'<tr><th>Kontakt</th><td>'+esc(v.kontakt)+'</td></tr>':'')+
  (v.zweck?'<tr><th>Wofür</th><td>'+esc(v.zweck)+'</td></tr>':'')+'<tr><th>Zeitraum</th><td>'+vlDatum(v.ab)+' bis <strong>'+vlDatum(v.bis)+'</strong> (Rückgabe)</td></tr>'+
  '<tr><th>Gebühr</th><td>'+(+v.gebuehr>0?eur(+v.gebuehr)+(v.rechnung?' (Rechnung '+esc(v.rechnung.nr)+')':''):'kostenlos')+' · kein Pfand</td></tr><tr><th>Ausgegeben von</th><td>'+esc(v.vonName||pn(v.von))+' am '+vlDatum(v.am||v.ab)+'</td></tr></tbody></table>'+
  (v.notiz?'<p>Notiz: '+esc(v.notiz)+'</p>':'')+
  '<h2>Packliste</h2><table class="vl-tab"><thead><tr><th>Raus</th><th>Zurück</th><th>Anzahl</th><th>Gegenstand</th><th>Nr.</th><th>Zustand bei Ausgabe</th><th>Bemerkung</th></tr></thead><tbody>'+
  v.posten.map(p=>'<tr><td class="vl-box">☐</td><td class="vl-box">'+(p.zurueck?'☑':'☐')+'</td><td>'+(p.m||1)+'</td><td>'+esc(p.n)+'</td><td>'+esc(p.aid)+'</td><td>'+esc(p.zAus||'gut')+'</td><td>'+(p.zurueck&&p.zZur&&p.zZur!=='in Ordnung'?esc(p.zZur):'')+'</td></tr>').join('')+'</tbody></table>'+
  '<p class="vl-klein">Bitte geh sorgsam mit den Sachen um und bring sie bis zum Rückgabetag vollständig zurück. Wenn etwas kaputtgeht oder fehlt, sag uns bitte gleich Bescheid; wir klären das dann gemeinsam. Brauchst du die Sachen länger, melde dich vorher.</p>'+
  '<h2>Ausgabe</h2><div class="vl-unt"><div><span></span>Datum, für den Verein</div><div><span></span>Datum, Leiher*in</div></div>'+
  '<h2>Rückgabe</h2><div class="vl-unt"><div><span></span>Datum, für den Verein</div><div><span></span>Datum, Leiher*in</div></div></div></div>';
 return h}
document.addEventListener('click',e=>{const el=e.target.closest('[data-iact]');if(!el)return;const a=el.dataset.iact,v=el.dataset.nr?VLG.find(y=>y.nr===el.dataset.nr):null;
 if((a==='vlschein'||a==='vlrechnung'||a==='vlrueckdruck')&&v){S.vlDruck={nr:v.nr,art:a==='vlschein'?'schein':a==='vlrechnung'?'rechnung':'rueck'};S.view='vldruck';render();scrollTo(0,0)}
 else if(a==='vlbezahlt'&&v&&v.rechnung){if(zg()!=='team'){toast('Das kann nur das Team vermerken.');return}zahlDa(v.rechnung,vlFin(v));render()}
 else if(a==='vlkopie2'&&v){const t=vlErgText(v);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Text kopiert.'),()=>toast('Kopieren ging nicht. Bitte den Text markieren und kopieren.'))}});

// Beispiel-Verleihe nur im Klick-Entwurf (Datei js/data/beispiel/verleih.js)
if(!IVP.live&&typeof beispielVerleih==='function')beispielVerleih();

// ---------- Start ----------
{const r0=render;render=function(){r0.apply(this,arguments);ivSync();vlSync();if(IVP.ziel&&S.me&&(IVP.geladen||!IVP.live)){const z=IVP.ziel;IVP.ziel='';const x=invFinden(z);if(x)setTimeout(()=>ivOeffne(x));else toast('Gegenstand '+z+' nicht gefunden.')}}}
if(IVP.live){
 const hin=document.querySelector('aside.demo .lang');if(hin)hin.textContent='Inventar wird in der Google-Tabelle gespeichert · alles andere sind noch Beispieldaten';
 INV.length=0;Object.keys(PREIS).forEach(k=>delete PREIS[k]); // Beispielpreise gehören nicht zu echten Gegenständen
 try{google.script.url.getLocation(l=>{const z=l&&l.parameter&&l.parameter.inv;if(z){IVP.ziel=String(z);render()}})}catch(e){}
 render();ivLaden()}
else{const z=new URLSearchParams(location.search).get('inv');if(z){IVP.ziel=z;render()}}
