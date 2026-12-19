// Ansicht: einsaetze
// Stempeln (Arbeitszeit): freiwillig, am Tag des Einsatzes; die App merkt die echte Uhrzeit. Wer nicht stempelt, traegt die Zeit spaeter im Monatszettel ein.
// Stempeln (auch fuer „Ich bin fertig“ am Tag danach mit nachgetragener Zeit)
function stempeln(a,w,t,nach){a.stz=a.stz||{};a.stz[w]=t;
  logA(a,(w==='an'?'Angefangen':'Fertig')+' um '+t+' Uhr '+(nach?'(am Tag danach nachgetragen)':'(gestempelt)'));merke((w==='an'?'Angefangen gestempelt: ':'Fertig gestempelt: ')+a.t,()=>{delete a.stz[w];if(w==='ab'&&a.barAus&&!a.barAus.drin)delete a.barAus;return true},()=>JSON.stringify(a.stz));
  let bt='';if(w==='ab'&&auswA(a)==='bar'){const l=pp(a.p).lohn;if(l==null||l==='')bt=' Kein Stundenlohn hinterlegt: Bar geht heute nicht, bitte Personal fragen.';else{let m=zMin(a.stz.ab)-zMin(a.stz.an);if(m<0)m+=1440;const c=Math.round(m/60*l*100),va=einsVa(a);a.barAus={c,am:now(),va,kasse:einsKasse(a)};bt=' Bitte '+eur(c/100)+' bar aus der '+KS2[a.barAus.kasse]+' geben lassen und quittieren.'+(va?'':' Keine Veranstaltung gefunden: Ausgabe bitte von Hand in die Kasse eintragen.')}}
  toast(w==='an'?'Gestempelt: angefangen um '+t+' Uhr.':(nach?'Eingetragen: fertig um ':'Gestempelt: fertig um ')+t+' Uhr.'+(bt||' Danke!'));render()}
function stempelBtn(a){const z=a.stz||{},ab='<button class="small" data-act="zusage" data-id="'+a.id+'" data-z="abgesagt">Doch absagen</button>';
 // Abend ueber Mitternacht (Wunsch Oezkan 07.12.2026): am Tag danach noch „Ich bin fertig“ und Foto, aber kein neues Anfangen
 const gestern=a.datum===dPlus(HEUTE,-1);if(a.datum!==HEUTE&&!gestern)return ab;if(gestern&&!z.an)return '<span class="chip">gestern</span>';
 const wahl='<label style="flex-direction:row;align-items:center;gap:6px;font-size:.8125rem">'+(gestern?'Lohn für gestern':'Lohn heute')+'<select data-ausw-heute="'+a.id+'"><option value="ueb"'+(auswA(a)==='ueb'?' selected':'')+'>überweisen</option><option value="bar"'+(auswA(a)==='bar'?' selected':'')+'>bar am Abend</option></select></label>';
 if(!z.an)return wahl+'<button class="small primary" data-act="stempel" data-id="'+a.id+'" data-w="an">Ich fange an</button>'+ab;
 // Vergessen auszustempeln (Wunsch Oezkan 07.12.2026): am Tag danach ab 6 Uhr nicht die Uhrzeit nehmen, sondern fragen
 if(!z.ab&&gestern&&+now().slice(-5,-3)>=6)return wahl+'<span class="chip warn">Ausstempeln vergessen? Angefangen '+z.an+' Uhr</span><form class="inline" data-form="stzende" data-id="'+a.id+'" style="display:flex;gap:6px;align-items:flex-end"><label style="flex-direction:row;align-items:center;gap:6px;font-size:.8125rem">Wann warst du fertig?<input type="time" id="se-'+a.id+'" value="'+a.bis+'" required></label><button class="small primary">Ich bin fertig</button></form>';
 if(!z.ab)return wahl+(gestern?'<span class="chip warn">Ausstempeln vergessen? Angefangen '+z.an+' Uhr</span>':'<span class="chip">Angefangen '+z.an+' Uhr</span>')+'<button class="small primary" data-act="stempel" data-id="'+a.id+'" data-w="ab">Ich bin fertig</button>';
 return '<span class="chip ok">Gestempelt '+z.an+'–'+z.ab+' Uhr</span>'+(a.barAus?'<span class="chip warn">Bar: '+eur(a.barAus.c/100)+' aus der '+KS2[a.barAus.kasse]+', bitte quittieren</span>':'')}
// An die Haustechnik melden (Oezkan 13.12.2026): alle mit Zugang (Team, Einsatz, Projekt) schreiben formlos, was kaputt ist oder fehlt.
// Daraus wird eine Aufgabe ohne feste Person bei Haus und Technik; wer gemeldet hat, sieht den Stand seiner Meldungen (ohne Link, Einsatz/Projekt sehen keine Aufgaben).
function htMeldHtml(){const me=S.me,L=A.filter(a=>a.htm&&a.ersteller===me).sort((x,y)=>y.id-x.id).slice(0,5),
  st=a=>!open(a)?'<span class="chip'+(a.fs==='erledigt'?' ok">erledigt':'">abgesagt')+'</span>':a.p?'<span class="chip">übernommen</span>':'<span class="chip warn">offen</span>';
 return '<section class="panel" style="margin:12px 0"><h3 style="margin-top:0">Etwas kaputt oder fehlt? An die Haustechnik melden</h3><form class="inline" data-form="htmeld" style="flex-wrap:wrap;align-items:flex-end"><label class="grow">Was ist los?<input id="htm-t" required maxlength="200" placeholder="z. B. Licht auf der Toilette geht nicht"></label><button class="primary">Melden</button></form>'+
  (L.length?'<p class="muted" style="font-size:.8125rem;margin:8px 0 2px">Deine Meldungen:</p><ul class="list">'+L.map(a=>'<li><div class="main">'+esc(a.htm)+' <span class="muted" style="font-size:.8125rem">· '+fd(a.seit)+'</span></div>'+st(a)+'</li>').join('')+'</ul>':'')+'</section>'}
function vEinsaetze(){const me=S.me,fa=pp().fach||'',byD=(x,y)=>(x.datum+x.von).localeCompare(y.datum+y.von);
 const ein=A.filter(a=>isEinsatz(a)&&open(a)),passt=a=>!!fa&&(a.fach===fa||(fa==='Theke'&&a.art==='Theke'));
 const anfr=ein.filter(a=>a.p===me&&a.z==='angefragt').sort(byD).concat(ein.filter(a=>(a.p===me&&a.z==='abgesagt'||meineAbs(a,me))&&a.datum>=HEUTE).sort(byD)),zu=ein.filter(a=>a.p===me&&a.z==='zugesagt'&&a.datum>=dPlus(HEUTE,-1)).sort(byD),frei=ein.filter(a=>!a.p&&!a.ext&&a.datum>=HEUTE&&passt(a)&&!meineAbs(a,me)).sort(byD);
 const par=a=>a.parent&&A.find(x=>x.id===a.parent);
 const mit=a=>[...new Set(A.filter(x=>x!==a&&isEinsatz(x)&&x.datum===a.datum&&x.z==='zugesagt'&&x.p&&x.p!==me).map(x=>pn(x.p)).concat(A.filter(x=>isEinsatz(x)&&x.datum===a.datum&&x.ext).map(x=>exN(x.ext)+' (extern)')))];
 const card=(a,btn)=>{const v=par(a),m=mit(a),ve=v&&v.ev!=null?E[v.ev]:null,ort=a.o||(ve&&ve.o)||'',an=v&&v.p?pn(v.p):'',teams=v&&v.p?' <button class="link" data-act="teams" data-p="'+v.p+'">Im Teams-Chat schreiben</button>':'';return '<li><div class="main"><strong>'+esc(a.t)+'</strong><div class="muted" style="font-size:.8125rem">'+fd(a.datum)+', '+a.von+'–'+a.bis+' Uhr'+(ort?' · <strong>'+esc(ort)+'</strong>':'')+(v?' · '+esc(v.t):'')+'</div>'+(a.notiz?'<div class="muted" style="font-size:.8125rem">'+esc(a.notiz)+'</div>':'')+
  (m.length?'<div class="muted" style="font-size:.8125rem">Am selben Tag dabei: '+m.map(esc).join(', ')+'</div>':'')+(an?'<div class="muted" style="font-size:.8125rem">Fragen an: '+esc(an)+teams+'</div>':'')+'</div><div class="row">'+btn+'</div></li>'};
 // Abschnitte farbig unterscheidbar: Anfrage gelb, Zugesagt grün, Offen gestrichelt (Rückmeldung Thekenkraft 08.12.2026)
 const sec=(t,l,f,leer,k)=>'<section class="panel einsec k-'+k+'" style="margin-bottom:12px"><h3 style="margin-top:0">'+t+' ('+l.length+')</h3>'+(l.length?'<ul class="list">'+l.map(f).join('')+'</ul>':'<p class="muted">'+leer+'</p>')+'</section>';
 let h='<div class="wrap"><h1>Meine Einsätze</h1><p class="sub">'+(fa?'Dein Einsatzbereich: '+esc(fa)+'. ':'')+'Du wirst nur mit deiner Zusage eingeplant.</p>';
 // Abgesagte Anfrage bleibt stehen (blass, Schild „Abgesagt“), bis jemand anderes angefragt wird; „Doch zusagen“ holt sie zurueck (Wunsch Oezkan 07.12.2026)
 const kA=a=>a.z==='abgesagt'||meineAbs(a,me)?card(a,'<span class="chip crit">Abgesagt</span>'+(urlaubSperre(a)?URL_CHIP:'<button class="small" data-act="zusage" data-id="'+a.id+'" data-z="zugesagt">Doch zusagen</button>')).replace('<div class="main">','<div class="main" style="opacity:.6">'):card(a,(urlaubSperre(a)?URL_CHIP:'<button class="small primary" data-act="zusage" data-id="'+a.id+'" data-z="zugesagt">Zusagen</button>')+'<button class="small" data-act="zusage" data-id="'+a.id+'" data-z="abgesagt">Absagen</button>'),
  kZ=a=>card(a,stempelBtn(a)+azBtn(a)),kF=a=>card(a,urlaubSperre(a)?URL_CHIP:'<button class="small primary" data-act="einNehme" data-id="'+a.id+'">Ich mach das</button>');
 const ans=S.einV||'liste';
 h+='<div class="tabs" role="tablist" aria-label="Ansicht" style="margin:4px 0 12px">'+[['liste','Liste'],['kal','Kalender']].map(([v,t])=>'<button role="tab" aria-selected="'+(ans===v)+'" data-act="einV" data-v="'+v+'">'+t+'</button>').join('')+'</div>';
 if(ans==='kal'){const M0=S.einM||{y:+HEUTE.slice(0,4),m:+HEUTE.slice(5,7)-1},first=new Date(M0.y,M0.m,1),lead=(first.getDay()+6)%7,nd=new Date(M0.y,M0.m+1,0).getDate(),iso=d=>M0.y+'-'+String(M0.m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const MN=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
  let g='<section class="panel"><div class="row" style="align-items:center;gap:8px;margin-bottom:8px"><button class="small" data-act="einM" data-n="-1" aria-label="Voriger Monat">‹</button><strong style="min-width:9em;text-align:center">'+MN[M0.m]+' '+M0.y+'</strong><button class="small" data-act="einM" data-n="1" aria-label="Nächster Monat">›</button></div><div class="einkal">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map(t=>'<div class="ekh">'+t+'</div>').join('')+'<div></div>'.repeat(lead);
  for(let d=1;d<=nd;d++){const ds=iso(d),z=zu.filter(a=>a.datum===ds),q=anfr.filter(a=>a.datum===ds&&a.z==='angefragt'),f=frei.filter(a=>a.datum===ds);
   g+='<button class="ekd'+(ds===HEUTE?' heute':'')+(S.einTag===ds?' sel':'')+'" data-act="einTag" data-d="'+ds+'" aria-label="'+fd(ds)+(z.length?', du arbeitest':'')+(q.length?', Anfrage':'')+(f.length?', '+f.length+' frei':'')+'"><span>'+d+'</span>'+(z.length?'<i class="ek-z">'+z[0].von+'</i>':'')+(q.length?'<i class="ek-q">'+q[0].von+'</i>':'')+(f.length?'<i class="ek-f">'+f[0].von+(f.length>1?' +'+(f.length-1):'')+'</i>':'')+'</button>'}
  g+='</div><p class="muted" style="font-size:.8125rem;margin:8px 0 0"><i class="ek-z">18:00</i> grün: du arbeitest · <i class="ek-q">18:00</i> gelb: du bist gefragt · <i class="ek-f">18:00</i> gestrichelt: Schicht noch frei. Tipp auf einen Tag, dann kannst du zusagen oder die Schicht nehmen.</p></section>';
  h+=g;const td=S.einTag;
  if(td){const l=anfr.filter(a=>a.datum===td).map(kA).concat(zu.filter(a=>a.datum===td).map(kZ),frei.filter(a=>a.datum===td).map(kF));
   h+='<section class="panel" style="margin-top:12px"><h3 style="margin-top:0">'+fd(td)+'</h3>'+(l.length?'<ul class="list">'+l.join('')+'</ul>':'<p class="muted">An diesem Tag ist für dich nichts geplant und keine Schicht offen.</p>')+'</section>'}
  return h+htMeldHtml()+'</div>'}
 h+=sec('Anfragen an dich',anfr,kA,'Keine offenen Anfragen.','q');
 h+=sec('Zugesagt',zu,kZ,'Noch keine Einsätze.','z');
 h+='<p class="muted" style="font-size:.8125rem;margin-top:-4px">Am Tag des Einsatzes kannst du mit „Ich fange an“ und „Ich bin fertig“ deine Zeit stempeln. Das ist freiwillig.</p>';
 h+=sec('Offen'+(fa?' für '+esc(fa):''),frei,kF,'Gerade fehlt niemand.','f');
 h+=htMeldHtml();
 return h+'<p class="muted" style="font-size:.8125rem">Aufgaben, Finanzen und Kontaktdaten bleiben beim Team. Telefonnummern stehen hier nicht.</p></div>'}
