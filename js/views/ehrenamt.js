// Ehrenamtliche verwalten und anfragen (Özkan 27.12.2026): Das Team fragt an, die Person sagt selbst zu oder ab.
// Zu sehen im Reiter „Ehrenamtliche“ im Bereich Personal und auf der Seite „Externe und Ehrenamtliche“ (ganzes Team, mit Telefon und E-Mail).
// Schlüssel: 'p:sam' = Person mit Zugang zur App, 'x:4' = Person ohne Zugang (Liste EX, ehr:true). x.aus = ausgetragen, Kontakt gelöscht.
const isEhr=x=>!!x.ehr&&!x.aus,exAktiv=x=>!x.aus;
const ehrAlle=()=>P.filter(p=>p.anst==='ehr'&&planbar(p.id)).map(p=>ehrVon('p:'+p.id)).concat(EX.filter(isEhr).map(x=>ehrVon('x:'+x.id))).sort((a,b)=>a.n.localeCompare(b.n));
function ehrVon(k){const app=(k||'')[0]==='p',x=app?P.find(p=>p.id===k.slice(2)):EX.find(e=>'x:'+e.id===k);if(!x||(app?x.anst!=='ehr':!isEhr(x)))return null;return {k,app,x,n:app?x.name:x.n}}
const ehrDran=(h,t)=>h.app?t.p===h.x.id:t.ext===h.x.id,ehrWann=t=>isEinsatz(t)?fd(t.datum)+', '+t.von+'–'+t.bis:t.frist?'Aufgabe, bis '+fd(t.frist):'Aufgabe, ohne Frist';
// Wer die Anfrage nicht selbst in der App sieht, antwortet am Telefon: Dann trägt das Team die Antwort ein
const ehrSelbst=(h,t)=>h.app&&(isEinsatz(t)||zg(h.x.id)==='team');
const ehrTasks=h=>A.filter(t=>ehrDran(h,t)&&canSee(t.b)&&t.fs!=='abgesagt').sort((a,b)=>(a.datum||a.frist||'9').localeCompare(b.datum||b.frist||'9'));
const ehrStand=t=>t.fs==='erledigt'?['erledigt','']:t.z==='angefragt'?['angefragt',' warn']:t.z==='abgesagt'?['abgesagt',' crit']:[t.z==='zugesagt'||t.anf?'zugesagt':'übernommen',' ok'];
function ehrZeile(h,t){const [s,c]=ehrStand(t);return '<li class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div class="main"><button class="go" data-act="aufgabe" data-id="'+t.id+'">'+esc(t.t)+'</button><div class="muted" style="font-size:.8125rem">'+esc(ehrWann(t))+'</div></div><span class="chip'+c+'">'+s+'</span>'+
 (t.z==='angefragt'&&!ehrSelbst(h,t)?'<div class="row" style="width:100%;gap:8px"><button class="small" data-act="ehrz" data-k="'+h.k+'" data-id="'+t.id+'" data-z="zugesagt">Zugesagt</button><button class="small" data-act="ehrz" data-k="'+h.k+'" data-id="'+t.id+'" data-z="abgesagt">Abgesagt</button><span class="muted" style="font-size:.8125rem">Antwort am Telefon? Hier eintragen.</span></div>':'')+'</li>'}
const ehrLink=x=>[x.tel?'<a style="color:inherit" href="tel:'+esc(x.tel.replace(/[^\d+]/g,''))+'">'+esc(x.tel)+'</a>':'',x.mail?'<a style="color:inherit" href="mailto:'+esc(x.mail)+'">'+esc(x.mail)+'</a>':''].filter(Boolean).join(' · ')||'<span class="muted">noch nicht eingetragen</span>';
function ehrKarte(h){const x=h.x,L=ehrTasks(h),off=L.filter(t=>open(t)&&!(t.datum&&t.datum<HEUTE)),alt=L.filter(t=>!off.includes(t)).slice(-3).reverse(),z=(l,v)=>'<p style="margin:2px 0;overflow-wrap:anywhere"><span class="muted">'+l+':</span> '+v+'</p>';
 return '<section class="panel" style="margin-bottom:12px" data-sk="'+(h.app?'ehrp':'ex')+esc(String(x.id))+'"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+esc(h.n)+'</h3><span class="chip">'+(h.app?'nutzt die App':'ohne App')+'</span></div>'+
 z('Macht gern',x.gern?esc(x.gern):'–')+z('Hat Zeit',x.zeit?esc(x.zeit):'nach Absprache')+z('Kontakt',ehrLink(x))+(x.notiz?z('Notiz',esc(x.notiz)):'')+
 (off.length?'<ul class="list" style="margin-top:8px">'+off.map(t=>ehrZeile(h,t)).join('')+'</ul>':'<p class="muted" style="font-size:.8125rem">Gerade keine Aufgaben.</p>')+
 (alt.length?'<details><summary class="muted" style="font-size:.875rem;padding:6px 0">Zuletzt</summary><ul class="list">'+alt.map(t=>ehrZeile(h,t)).join('')+'</ul></details>':'')+
 (!h.app&&darfIn('fi')?'<details><summary class="muted" style="font-size:.875rem;padding:6px 0">Ehrenamtspauschale (nur Finanzen)</summary>'+eapBoxen('ex',x.id,x)+'</details>':'')+
 '<div class="row" style="margin-top:10px"><button class="primary" data-act="ehrauf" data-s="frag" data-k="'+h.k+'">Anfragen</button><button data-act="ehrauf" data-s="person" data-k="'+h.k+'">Bearbeiten</button></div></section>'}
const ehrZur='<p class="row"><button data-act="ehrauf" data-s="" data-k="">← Zurück</button></p>';
function ehrPersonHtml(h){const x=h?h.x:{};return ehrZur+'<section class="panel"><h2 style="margin-top:0">'+(h?esc(h.n)+' bearbeiten':'Person anlegen')+'</h2><form class="inline" data-form="ehrp" data-k="'+(h?h.k:'')+'" style="flex-direction:column;align-items:stretch">'+
 (h&&h.app?'':'<label>Name<input id="eh-n" value="'+esc(h?h.n:'')+'" required maxlength="80"></label>')+
 '<label>Telefon<input id="eh-t" type="tel" value="'+esc(x.tel||'')+'" maxlength="40"></label><label>E-Mail<input id="eh-m" type="email" value="'+esc(x.mail||'')+'" maxlength="120"></label>'+
 '<label>Macht gern<input id="eh-g" value="'+esc(x.gern||'')+'" placeholder="z. B. Theke, Kochen, Plakate" maxlength="120"></label><label>Hat Zeit<input id="eh-z" value="'+esc(x.zeit||'')+'" placeholder="z. B. samstags abends" maxlength="120"></label><label>Notiz (sieht das ganze Team)<input id="eh-o" value="'+esc(x.notiz||'')+'" maxlength="200"></label>'+
 (x.ok?'':'<label style="flex-direction:row;align-items:center;gap:8px;color:var(--fg)"><input type="checkbox" id="eh-ok"> Die Person ist einverstanden, dass das Team ihren Kontakt hier sieht.</label>')+
 '<button class="primary">Speichern</button></form>'+(h&&!h.app?'<p style="margin:16px 0 0"><button data-act="ehrweg" data-k="'+h.k+'">Person austragen</button></p>':'')+
 (h?'':'<p class="muted" style="font-size:.8125rem">Neue Leute stehen hier ohne eigenen Zugang zur App. Einen Zugang richten Admins ein.</p>')+'</section>'}
// Anderer Einsatz dieser externen Person zur gleichen Zeit, auch wenn sie erst angefragt ist
function extKonflikt(id,t){if(!isEinsatz(t)||!t.von)return null;const s=x=>({d:x.datum,von:x.von,bis:x.bis});return A.find(x=>x!==t&&x.ext===id&&isEinsatz(x)&&x.von&&x.fs!=='abgesagt'&&x.z!=='abgesagt'&&ueberlapp(s(x),s(t)))||null}
// Passt der Einsatz zur Person? Bei Leuten mit App zählen Urlaub und Einsätze, bei den anderen nur ihre Einsätze hier
function ehrPasst(h,t){if(!isEinsatz(t))return {ok:true,txt:''};if(h.app){if(urlTag(h.x.id,t))return {ok:false,txt:'abwesend'};const k=einsatzKonflikt(h.x.id,t,true)||mitKonflikt(h.x.id,t);return k?{ok:false,txt:'hat schon '+k.von+'–'+k.bis}:verfuegbar(h.x.id,t).ok?{ok:true,txt:'passt zur eingetragenen Zeit',gut:1}:{ok:true,txt:''}}
 const k=extKonflikt(h.x.id,t);return k?{ok:false,txt:'hat schon '+k.von+'–'+k.bis}:{ok:true,txt:''}}
const ehrFrei=t=>!t.p&&!t.ext&&open(t)&&canSee(t.b)&&!(t.datum&&t.datum<HEUTE)&&!A.some(k=>k.parent===t.id);
function ehrFragHtml(h){const F=A.filter(ehrFrei),wann=(a,b)=>(a.datum||a.frist||'9').localeCompare(b.datum||b.frist||'9'),ein=F.filter(isEinsatz).map(t=>({t,v:ehrPasst(h,t)})).sort((a,b)=>(b.v.ok-a.v.ok)||((b.v.gut||0)-(a.v.gut||0))||wann(a.t,b.t)),auf=F.filter(t=>!isEinsatz(t)).sort(wann).map(t=>({t,v:{ok:true,txt:''}}));
 const li=({t,v})=>'<li class="row" style="justify-content:space-between"><div class="main"><strong>'+esc(t.t)+'</strong><div class="muted" style="font-size:.8125rem">'+esc(ehrWann(t))+' · '+esc(bb(t.b).name)+(v.txt?' · '+esc(v.txt):'')+'</div></div>'+(v.ok?'<button class="small" data-act="ehrfrag" data-k="'+h.k+'" data-id="'+t.id+'" aria-label="'+esc(h.n+' anfragen: '+t.t)+'">Anfragen</button>':'')+'</li>',
 liste=(L,leer)=>L.length?'<ul class="list">'+L.slice(0,5).map(li).join('')+'</ul>'+(L.length>5?'<details><summary>'+(L.length-5)+' weitere</summary><ul class="list">'+L.slice(5).map(li).join('')+'</ul></details>':''):'<p class="muted">'+leer+'</p>';
 return ehrZur+'<section class="panel" style="margin-bottom:12px"><h2 style="margin-top:0">'+esc(h.n)+' anfragen</h2><p class="muted" style="font-size:.8125rem">Macht gern: '+esc(h.x.gern||'–')+'. Hat Zeit: '+esc(h.x.zeit||'nach Absprache')+'.</p><h3>Offene Einsätze</h3>'+liste(ein,'Gerade sind keine Einsätze frei.')+
 '<details style="margin-top:8px"><summary>Offene Aufgaben ('+auf.length+')</summary>'+liste(auf,'Gerade sind keine Aufgaben frei.')+'</details></section>'+
 '<section class="panel"><h3 style="margin-top:0">Oder eine neue Einzelaufgabe</h3><form class="inline" data-form="ehrauf" data-k="'+h.k+'" style="flex-direction:column;align-items:stretch"><label>Was ist zu tun?<input id="ea-t" required maxlength="120"></label><label>Bereich<select id="ea-b">'+B.filter(b=>!b.archiviert&&canSee(b.id)).map(b=>'<option value="'+b.id+'">'+esc(b.name)+'</option>').join('')+'</select></label><label>Bis wann? (freiwillig)<input id="ea-d" type="date" min="'+HEUTE+'"></label><label>Nachricht (freiwillig)<textarea id="ea-n" rows="2" maxlength="300" placeholder="Magst du das übernehmen? Kein Problem, wenn nicht."></textarea></label><button class="primary">Anfrage schicken</button></form></section>'+
 '<p class="muted" style="font-size:.8125rem">'+(h.app&&zg(h.x.id)==='team'?esc(h.n)+' bekommt einen Hinweis und sagt selbst zu oder ab. Absagen geht ohne Begründung.':'Bitte '+esc(h.n)+' anrufen oder schreiben und die Antwort danach in der Liste eintragen.'+(h.app?' Anfragen für Einsätze sieht '+esc(h.n)+' auch in der App.':''))+'</p>'}
function ehrHtml(){if(!rTeam())return '';const f=S.ehrF||{},h=f.k?ehrVon(f.k):null;if(f.s==='person'&&(h||!f.k))return ehrPersonHtml(h);if(f.s==='frag'&&h)return ehrFragHtml(h);
 const L=ehrAlle();return '<p class="sub">Menschen, die ehrenamtlich mithelfen. Ihr fragt an, sie entscheiden selbst.</p><p class="row" style="margin-bottom:12px"><button class="primary" data-act="ehrauf" data-s="person" data-k="">+ Person anlegen</button></p>'+(L.length?L.map(ehrKarte).join(''):'<p class="muted">Noch niemand eingetragen.</p>')+'<p class="muted" style="font-size:.8125rem">Die Liste sieht das ganze Team. Bitte nur Leute eintragen, die einverstanden sind.</p>'}
// Anfragen: Einsatz oder Aufgabe t an h. false = geht nicht oder erst nach Rückfrage
function ehrAnfragen(h,t,text,neu){if(!neu){if(!ehrFrei(t)){toast('Das ist nicht mehr frei. Bitte die Liste neu ansehen.');render();return false}const v=ehrPasst(h,t);if(!v.ok){toast(h.n+': '+v.txt+'. Bitte etwas anderes aussuchen.');return false}}
 const st=aStand(t);t.ext=h.app?null:h.x.id;t.p=h.app?h.x.id:'';t.z='angefragt';t.abg=null;t.nein=null;t.anf={von:S.me,text:text||'',am:now()};logA(t,h.n+' angefragt');
 merke(h.n+' angefragt: „'+t.t+'“',()=>{if(neu){const i=A.indexOf(t);if(i>=0)A.splice(i,1);return true}return aZurueck(t,st,'Anfrage an '+h.n+' zurückgenommen')},aZust(t));
 S.ehrF=null;toastUndo(ehrSelbst(h,t)?h.n+' wurde angefragt und bekommt einen Hinweis.':'Anfrage an '+h.n+' notiert. Bitte anrufen oder schreiben und die Antwort eintragen.');render();return true}
// Antwort auf eine Anfrage: selbst (Einzelaufgabe, Startseite) oder vom Team eingetragen. Wer gefragt hat, erfährt eine Absage
function ehrAntwort(t,z,n,selbst){const st=aStand(t),ja=z==='zugesagt';if(ja){t.z=t.ext||isEinsatz(t)?'zugesagt':'';if(t.fs==='offen')t.fs='arbeit'}else{t.nein={n,von:(t.anf||{}).von||'',am:now()};t.p='';t.ext=null;t.z=''}
 logA(t,(ja?'Zusage':'Absage')+(selbst?'':' von '+n+' eingetragen'));merke((ja?'Zusage':'Absage')+': „'+t.t+'“',()=>aZurueck(t,st,(ja?'Zusage':'Absage')+' zurückgenommen'),aZust(t));
 toastUndo(selbst?(ja?'Zugesagt. Danke!':'Abgesagt. Das ist in Ordnung, danke für die Antwort.'):(ja?'Zusage':'Absage')+' von '+n+' eingetragen.'+(ja?'':' Die Aufgabe ist wieder frei.'));render()}
function ehrKlick(act,d){if(!rTeam())return;const h=d.k?ehrVon(d.k):null;
 if(act==='ehrauf'){S.ehrF=d.s?{s:d.s,k:d.k}:null;render();scrollTo(0,0);return}
 if(!h)return;const t=d.id&&A.find(x=>x.id===+d.id);
 if(act==='ehrfrag'){if(t)ehrAnfragen(h,t,'')}
 else if(act==='ehrz'){if(!t||!canSee(t.b)||t.z!=='angefragt'||!ehrDran(h,t)||ehrSelbst(h,t))return;ehrAntwort(t,d.z,h.n,false)}
 else if(act==='ehrweg'){if(h.app)return;const off=A.filter(x=>x.ext===h.x.id&&open(x)&&!(x.datum&&x.datum<HEUTE));if(off.length){toast(h.n+' hat noch '+(off.length===1?'eine offene Aufgabe':off.length+' offene Aufgaben')+'. Bitte zuerst klären.');return}
  if(h.x.eap){toast(h.n+' bekommt die Ehrenamtspauschale. Bitte zuerst mit Finanzen klären.');return}
  if(!frag(h.n+' austragen? Telefon, E-Mail, Notiz und eingetragene Nachweise werden gelöscht. Der Name bleibt nur bei alten Aufgaben stehen.'))return;
  delete NW['x:'+h.x.id];Object.assign(h.x,{aus:HEUTE,k:'',tel:'',mail:'',gern:'',zeit:'',notiz:'',ok:null});S.ehrF=null;toast(h.n+' ist ausgetragen, der Kontakt ist gelöscht.');render()}}
function ehrSubmit(d,val){if(!rTeam())return;const h=d.k?ehrVon(d.k):null,g=id=>(val(id)||'').trim();
 if(d.form==='ehrauf'){const t=g('ea-t'),b=val('ea-b'),fr=val('ea-d')||'';if(!h||!t)return;if(!bb(b)||!canSee(b)){toast('Bitte einen Bereich wählen.');return}if(fr&&fr<HEUTE){toast('Das Datum liegt in der Vergangenheit.');return}
  const x=T({t,b,frist:fr,ersteller:S.me,notiz:g('ea-n')});ehrAnfragen(h,x,g('ea-n'),true);return}
 if(d.k&&!h)return;const n=h&&h.app?h.n:g('eh-n'),tel=g('eh-t'),mail=g('eh-m'),ok=document.getElementById('eh-ok');
 if(!n){toast('Bitte einen Namen eintragen.');return}if(!tel&&!mail){toast('Bitte Telefon oder E-Mail eintragen, sonst kann niemand anfragen.');return}
 if(tel&&!/^[\d\s+()\/-]{5,}$/.test(tel)){toast('Bitte die Telefonnummer prüfen, nur Ziffern, Leerzeichen und +.');return}if(mail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){toast('Bitte die E-Mail-Adresse prüfen.');return}
 if(ok&&!ok.checked){toast('Bitte erst fragen, ob die Person einverstanden ist, und dann das Häkchen setzen.');return}
 if(!h&&ehrAlle().some(e=>e.n.toLowerCase()===n.toLowerCase())&&!frag(n+' steht schon in der Liste. Trotzdem noch einmal anlegen?'))return;
 const x=h?h.x:{id:Math.max(0,...EX.map(e=>e.id))+1,ehr:true,f:'Helfen',kond:'ehrenamtlich'};if(!h)EX.push(x);if(!(h&&h.app)){x.n=n;x.k=[tel,mail].filter(Boolean).join(' · ')}
 Object.assign(x,{tel,mail,gern:g('eh-g'),zeit:g('eh-z'),notiz:g('eh-o')});if(ok)x.ok={von:S.me,am:now()};S.ehrF=null;toast(n+(h?' gespeichert.':' ist angelegt.'));render()}
