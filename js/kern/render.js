// Zeichnen der Seite (render), Fokus, Rückfrage-Fenster
function render(){let v;render.n=(render.n||0)+1;if($('#toast').hidden)document.documentElement.style.removeProperty('--meldung');pflichtAufgaben();modRaeumen();if(S.me)modWaechter();
 // Fokus merken, damit er nach dem Neuaufbau wieder auf demselben Bedienelement liegt (Tastatur, Vorlese-Programme)
 const ae=document.activeElement,merk=ae&&ae!==document.body&&$('#app').contains(ae)?elMerk(ae):null;
 if(!S.me)v='<main id="inhalt" tabindex="-1">'+vLogin()+'</main>';
 else{const z=zg();if(z!=='team'){const ok=z==='einsatz'?['einsaetze','zeiten','hilfe','rueck','zdruck','zettel','nachrichten','nachricht'].concat(barTheke()?['bar','bardruck','bereich','aufgabe','journal']:[]):['projekt','einkauf','ekdruck','hilfe','aufgabe','journal','rueck','suche','nachrichten','nachricht'].concat(['inventar']);const aa=A.find(x=>x.id===S.a);
  // Thekenkräfte: nur der Bereich Bar und Gastronomie und dessen Aufgaben
  if(!ok.includes(S.view)||((S.view==='aufgabe'||S.view==='journal')&&!(z==='einsatz'?!!aa&&aa.b==='bg':ownTask(aa)))||(z==='einsatz'&&S.view==='bereich'&&S.b!=='bg'))S.view=ok[0]}
 // Kopf (mit Leiste, Mehr, Nachrichten) vor dem Inhalt; Inhalt in <main>, davor ein Sprunglink für die Tastatur
 v='<a class="skip" href="#inhalt">Zum Inhalt springen</a>'+header()+'<main id="inhalt" tabindex="-1">'+(S.vgFrage!=null?vgFrageHtml():'')+({start:vStart,bereich:vBereich,aufgabe:vAufgabe,neu:vNeu,kalender:vKalender,inventar:vInventar,etiketten:()=>vEtiketten(),verleih:()=>vVerleih(),vldruck:()=>vVlDruck(),redruck:()=>vReDruck(),kassenbuch:()=>vKassenbuch(),kbdruck:()=>vKbDruck(),einkauf:vEinkauf,zettel:vZettel,journal:vJournal,deal:vDeal,evteil:()=>vEvTeil(),vertrag:vVertrag,bericht:vBericht,externe:vExterne,zeiten:vZeiten,uebergabe:vUebergabe,runde:vRunde,kiprot:vKiProt,hilfe:vHilfe,foodtruck:vFoodtruck,gerichte:vGerichte,bereiche:vBereiche,einstellungen:()=>vEinstellungen(),probleme:()=>vProbleme(),dokumente:vDokumente,cockpit:vCockpit,bar:vBar,bardruck:vBarDruck,ekdruck:vEkDruck,eapq:vEapQ,bandq:()=>vBandQ(),beidruck:()=>vBeiDruck(),satzung:()=>vSatzung(),protokolle:()=>vProtokolle(),protokoll:()=>vProtokoll(),protdruck:()=>vProtDruck(),fpdruck:vFpDruck,fpbel:vFpBel,fpue:vFpUe,zdruck:vZDruck,einsaetze:vEinsaetze,projekt:vProjekt,rueck:vRueck,suche:vSuche,nachrichten:vNachrichten,nachricht:vNachricht}[S.view]||vStart)().replace(['einsaetze','projekt'].includes(S.view)?'</h1>':'\u0000','</h1>'+naBox())+'</main>'+(S.view==='kalender'&&S.zFenster?zFensterHtml():S.view==='kalender'&&S.tagFenster?tagFensterHtml():'')+probKnopf()}
 const zfTop=($('.zfenster')||{}).scrollTop||0;const eing=eingMerken();{const t=$('#toast');if($('#app').contains(t))document.body.appendChild(t)}$('#app').innerHTML=v;fussStil();eingZurueck(eing);const zfd=$('dialog.zfenster');if(zfd){try{zfd.showModal()}catch(e){}zfd.scrollTop=zfTop}if(!$('#toast').hidden)toastOben($('#toast'))
 // 10.12.2026: Seitentitel im Browser-Tab nennt die Seite (Screenreader sagen ihn an)
 {const h=(zfd&&zfd.querySelector('h1'))||$('#inhalt h1');document.title=(h&&S.me?h.textContent.trim()+' – ':'')+VEREIN.app+' Kulturzentrum'}
 reiterTastatur();renderZeit=Date.now();kopfAbstand();if(S.view==='bereich'&&S.b==='va'&&S.tab==='presse')spDraw();
 ueberschriften();scrollBereiche();fokusNachRender(merk);eingWeiter();
 // Aufklapp-Menüs am PC im Bild halten (rechts nicht über den Rand)
 document.querySelectorAll('.anker>.pop').forEach(p=>{if(getComputedStyle(p).position!=='absolute')return;const r=p.getBoundingClientRect(),zuweit=r.right-(document.documentElement.clientWidth-8);if(zuweit>0)p.style.left=(-zuweit)+'px'})}
// Tabellen, die seitlich scrollen und nichts Bedienbares enthalten, mit der Tastatur erreichbar machen
function scrollBereiche(){document.querySelectorAll('#inhalt .scroll').forEach(el=>{const sc=el.scrollWidth>el.clientWidth+1,tb=el.querySelector('table:not(.stapel)'),z1=tb&&tb.querySelector('thead th'),fok=el.querySelector('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])');
 // Nr. 58 (R6-BED-08): breite Tabelle am Handy – die erste Spalte (Name) bleibt stehen
 if(z1&&(sc||tb.classList.contains('fest1')))tb.classList.toggle('fest1',sc&&z1.offsetWidth<el.clientWidth*.5);
 if(sc&&!fok){el.tabIndex=0;el.setAttribute('role','region');const sec=el.closest('section'),h=(sec&&sec.querySelector('h2,h3'))||(sec&&sec.previousElementSibling&&/^H[23]$/.test(sec.previousElementSibling.tagName)?sec.previousElementSibling:null);
  let name='Tabelle'+(h?': '+h.textContent.trim():''),i=2;while([...document.querySelectorAll('#inhalt [role="region"]')].some(x=>x!==el&&x.getAttribute('aria-label')===name))name=name.replace(/ \(\d+\)$/,'')+' ('+(i++)+')';el.setAttribute('aria-label',name)}else if(el.getAttribute('role')==='region'&&!sc){el.removeAttribute('tabindex');el.removeAttribute('role');el.removeAttribute('aria-label')}})}
// Überschriften ohne Sprünge (h1 → h3 wird für Vorlese-Programme zu Ebene 2); Aussehen bleibt gleich
function ueberschriften(){const st=[];document.querySelectorAll('#inhalt h1,#inhalt h2,#inhalt h3,#inhalt h4').forEach(h=>{const l=+h.tagName[1];while(st.length&&st[st.length-1][0]>=l)st.pop();const e=st.length?st[st.length-1][1]+1:1;if(e!==l)h.setAttribute('aria-level',e);st.push([l,e])})}
// Nach Seitenwechsel Fokus auf die Überschrift, sonst zurück auf das zuletzt bediente Element
// Reiter (10.12.2026, Folie „Zwei Muster im Vergleich“): ein Tabstopp je Leiste, Pfeiltasten wechseln, Pos1/Ende springen an die Ränder
function reiterTastatur(){document.querySelectorAll('[role="tablist"]').forEach(l=>{const t=[...l.querySelectorAll('[role="tab"]')],sel=t.find(x=>x.getAttribute('aria-selected')==='true')||t[0];t.forEach(x=>x.tabIndex=x===sel?0:-1)})}
function fokusNachRender(merk){const fx=el=>{try{el.focus({preventScroll:true})}catch(e){}};
 if(S._fokus==='h1'){S._fokus=null;const h=document.querySelector('#inhalt h1');if(h){h.setAttribute('tabindex','-1');fx(h)}else{const m=$('#inhalt');if(m)fx(m)}return}
 if(!merk)return;
 const el=elFinde(merk);
 if(el)fx(el);else{const m=$('#inhalt');if(m)fx(m)}}
// Aufgeklapptes Menü: Fokus auf den ersten Eintrag (Tastatur)
function fokusIn(sel){const p=document.querySelector(sel);const b=p&&[...p.querySelectorAll('button,a[href]')].find(x=>x.offsetWidth>0);if(b)b.focus({preventScroll:true})}
// Rückfrage im eigenen Fenster statt Browser-„confirm“ (das hält die ganze Seite an und sieht je Browser anders aus).
// Ablauf: frag() zeigt die Frage und bricht die Aktion erst einmal ab. Bei „Ja“ läuft derselbe Klick noch einmal, jetzt ist die Frage beantwortet.
const JA=new Set();let fragOffen=null,fragNochmal=false,fragQuelle=null,fragForm=null;
// fragGrund: wie frag, aber „Ja“ geht nur mit kurzer Begründung; gibt den Text zurück oder ''
const GRUND=new Map();function fragGrund(msg){return frag(msg,true)?GRUND.get(msg)||'':''}
function frag(msg,grund){if(JA.has(msg))return true;if(fragOffen)return false;
 fragOffen={msg,grund:!!grund,ds:fragQuelle,form:fragQuelle?null:fragForm};document.getElementById('frag-g').hidden=!grund;document.getElementById('frag-gt').value='';document.getElementById('frag-gf').textContent='';const dlg=document.getElementById('frag');document.getElementById('frag-t').textContent=msg;
 dlg.showModal();(grund?document.getElementById('frag-gt'):dlg.querySelector('[data-act="fragnein"]')).focus();return false}
// Zwei Wege statt „Ja“ und „Abbrechen“ (z. B. Vertrag mit fehlenden Angaben, 01.01.2027). Escape ändert nichts.
function fragWahl(msg,ja,nein,f,g){if(fragOffen)return;frag(msg);if(!fragOffen)return;Object.assign(fragOffen,{wahl:[f,g]});fragKnopf(ja,nein);document.querySelector('#frag [data-act="fragja"]').focus()}
function fragKnopf(ja,nein){document.querySelector('#frag [data-act="fragja"]').textContent=ja;document.querySelector('#frag [data-act="fragnein"]').textContent=nein}
function fragZu(ok){const f=fragOffen,dlg=document.getElementById('frag');if(f&&f.wahl){fragOffen=null;fragKnopf('Ja','Abbrechen');if(dlg.open)dlg.close();if(ok!=null)f.wahl[ok?0:1]();return}if(ok&&f&&f.grund){const g=document.getElementById('frag-gt'),t=g.value.trim();if(t.length<5){document.getElementById('frag-gf').textContent='Bitte kurz schreiben, warum.';g.focus();return}GRUND.set(f.msg,t)}fragOffen=null;if(dlg.open)dlg.close();if(!ok||!f)return;JA.add(f.msg);
 if(f.form){if(f.form.isConnected)f.form.requestSubmit();return}if(!f.ds){toast('Bitte noch einmal klicken.');return}
 fragWeiter(f.ds)}
// Denselben Klick nach einer Antwort noch einmal auslösen, ohne schon beantwortete Fragen zu wiederholen
function fragWeiter(ds){const b=document.createElement('button');b.type='button';b.hidden=true;Object.assign(b.dataset,ds);document.body.appendChild(b);
 fragNochmal=true;try{b.click()}finally{fragNochmal=false;b.remove()}}
