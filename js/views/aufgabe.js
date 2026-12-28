// Ansicht: aufgabe
// Abgeben: eine Aufgabe (oder alle eigenen in einem Vorgang) wieder frei machen, ohne den Bereich zu verlassen
const meineHier=par=>[par].concat(A.filter(x=>x.parent===par.id)).filter(x=>x.p===S.me&&open(x));
function abgebenHtml(f,liste){const n=liste.length,nah=liste.some(x=>x.frist&&(Date.parse(x.frist)-Date.parse(HEUTE))/864e5<=3);
 return '<div class="box" style="margin-top:10px"><p><strong>'+(n>1?n+' Aufgaben abgeben?':'Aufgabe abgeben?')+'</strong></p>'+
 '<p>Du bleibst im Bereich. '+(n>1?'Deine offenen Aufgaben in diesem Vorgang werden wieder frei und erscheinen':'Die Aufgabe wird wieder frei und erscheint')+' in der Runde unter „Noch frei“, damit jemand anderes „Ich mach das“ drückt.</p>'+
 (nah?'<p><span class="chip warn">Frist nah</span> Frag lieber zusätzlich gezielt jemanden mit „Hilfe anfordern“, damit nichts liegen bleibt.</p>':'')+
 '<form class="inline" data-form="'+f+'"><label class="grow">Grund (freiwillig, erscheint in der Runde)<select id="ag-g"><option value="">– ohne Grund –</option><option>Schaffe es zeitlich nicht</option><option>Gerade zu viel</option><option>Kenne mich damit nicht aus</option></select></label><button class="primary">Abgeben</button><button type="button" data-act="form" data-f="'+f+'">Abbrechen</button></form></div>'}
// Grund beim Abgeben: feste Auswahl statt freiem Text, damit nichts Privates in der Runde landet (Entscheidung Oezkan 08.12.2026)
function gebAb(liste){const g=(document.getElementById('ag-g')||{}).value||'',gr=g.trim();
 const sts=liste.map(aStand);liste.forEach(x=>{x.p='';x.z='';x.abg={von:S.me,grund:gr};logA(x,'Abgegeben'+(gr?': '+gr:''))});
 merke(liste.length>1?liste.length+' Aufgaben abgegeben':'Abgegeben: „'+liste[0].t+'“',()=>liste.forEach((x,i)=>aZurueck(x,sts[i],'wieder bei '+pn(sts[i].p))),()=>liste.map(x=>aZust(x)()).join('#'));
 S.form='';toastUndo(liste.length>1?liste.length+' Aufgaben abgegeben. Sie stehen jetzt in der Runde unter „Noch frei“.':'Abgegeben. Die Aufgabe steht jetzt in der Runde unter „Noch frei“.');render()}
// Seite des Abends: Kasten "Auf einen Blick" (Termin, Raum, Webseite, Deal, Einsaetze, Aufgaben, Belege)
function blickHtml(a){const e=E[a.ev];if(!e)return '';
 const kids=A.filter(x=>x.parent===a.id&&x.fs!=='abgesagt'),ein=kids.filter(isEinsatz),auf=kids.filter(x=>!isEinsatz(x)&&open(x)),
  dl=canDeal(e),d=DEAL[e.i],va=e.cal==='va',g=va?VD[vaId(e)]:null,
  kf=e.von?konflikte().filter(p=>p.some(x=>x.o===e.o&&ueberlapp(x,e))):[];
 let c='';
 if(va)c+=webChip(e);
 if(dl)c+=!d?'<span class="chip warn">Deal fehlt</span>':'<span class="chip'+(d.vstat==='unterschrieben'?' ok':' warn')+'">Vertrag: '+VSTAT[d.vstat]+'</span>'+vtAendChip(e,d);
 if(g&&g.gema)c+='<span class="chip'+(g.setlist==='eingereicht'?' ok':' warn')+'">Setlist: '+SETL[g.setlist]+'</span>';
 if(kf.length)c+='<span class="chip warn">Raum doppelt belegt</span>';
 const li=(k,v)=>'<li><span class="muted">'+k+':</span> '+v+'</li>';
 let r=li('Termin','<strong>'+fd(e.d)+'</strong>'+(e.von?', '+e.von+(e.bis?'–'+e.bis:'')+' Uhr':''))+li('Raum',e.o?esc(e.o)+(kf.length?ausnHtml(kf[0]):''):'noch kein Raum eingetragen');
 const mitP=ein.filter(x=>!ohneP(x)&&x.z==='zugesagt').length,ang=ein.filter(x=>x.p&&x.z==='angefragt').length,off=ein.filter(x=>ohneP(x)||x.z==='abgesagt').length;
 r+=li('Einsätze',ein.length?ein.length+' geplant: '+mitP+' zugesagt'+(ang?', '+ang+' angefragt':'')+(off?', <strong>'+off+' noch frei</strong>':''):'keine Einsätze eingeplant');
 const oP=auf.filter(ohneP).length,bl=auf.filter(x=>x.blk).length;
 r+=li('Aufgaben (ohne Einsätze)',auf.length?auf.length+' offen'+(oP?', <strong>'+oP+' frei</strong>':'')+(bl?', '+bl+' blockiert':''):'alles erledigt');
 if(dl&&va){const bel=BEL.filter(b=>b.st!=='ersetzt'&&b.teile.some(t=>t.va===vaId(e))),zp=bel.filter(belOffen).length;
  r+=li('Belege',bel.length?bel.length+(bel.length===1?' Beleg':' Belege')+(zp?', '+zp+' noch offen':', alle geprüft'):'noch keine Belege')}
 return '<section class="panel" style="margin-bottom:14px"><h2 style="margin-top:0">Auf einen Blick</h2>'+(c?'<div class="chips" style="margin-bottom:8px">'+c+'</div>':'')+'<ul style="margin:0;padding-left:18px;line-height:1.7">'+r+'</ul>'+(va?webForm(e):'')+'</section>'}
// Seite des Abends: Teilaufgaben nach vorher / am Abend / danach, jeweils zum Aufklappen (offen, solange etwas offen ist)
function phasenHtml(kids,d){const of=k=>{const t=k.datum||k.frist;return !t||t<d?'vorher':t===d?'abend':'danach'},dt=k=>k.datum||k.frist||'';
 return [['vorher','Vorher','bis zum Tag davor'],['abend','Am Abend',fd(d)],['danach','Danach','Nacharbeit, z. B. Abrechnung und Setlist']].map(([id,n,h])=>{
  const l=kids.filter(k=>of(k)===id).sort((p,q)=>dt(p).localeCompare(dt(q)));if(!l.length)return '';const o=l.filter(open).length;
  return '<details'+(o?' open':'')+' style="margin:4px 0"><summary style="cursor:pointer;padding:6px 0"><strong>'+n+'</strong> <span class="muted">· '+(o?o+' offen von '+l.length:'alles erledigt')+' · '+h+'</span></summary><ul class="list">'+l.map(aItemHub).join('')+'</ul></details>'}).join('')}
// Seite des Abends: Abschnitte "Abendzettel und Kasse" und "Einkauf und Belege" zum Aufklappen
function abendExtraHtml(a){const e=E[a.ev],v=vaId(e),kids=A.filter(x=>x.parent===a.id),ids=new Set([a.id,...kids.map(x=>x.id)]),
  kt=A.find(x=>x.kasse&&x.kasse.va===v),k=KASSE[v],dl=canDeal(e),
  ek=EK.filter(x=>ids.has(x.aufgabe)||x.va===v),bel=BEL.filter(x=>x.st!=='ersetzt'&&(ids.has(x.aufgabe)||(dl&&x.teile.some(t=>t.va===v))));
 const sum=(t,z)=>'<summary style="cursor:pointer;padding:6px 0"><strong>'+t+'</strong> <span class="muted">· '+z+'</span></summary>';
 let st,ko=false;
 if(KKEINE[v])st='<span class="chip ok">Keine Kasse</span> <span class="muted">vermerkt von '+esc(pn(KKEINE[v].von))+', '+esc(KKEINE[v].am)+'</span>';
 else if(k&&k.fertig)st='<span class="chip ok">Kasse abgerechnet</span> <span class="muted">von '+esc(pn(k.fertig.von))+', '+esc(k.fertig.am)+'</span>';
 else if(kt&&open(kt)){ko=true;st='<span class="chip warn">Kasse noch nicht abgerechnet</span> <button class="small" data-act="aufgabe" data-id="'+kt.id+'">Zur Aufgabe „Kasse abrechnen“</button>'}
 else st='<span class="muted">Nach dem Abend legt die App bei Finanzen von selbst die Aufgabe „Kasse abrechnen“ an.</span>';
 let h='<h2>Rund um den Abend</h2><section class="panel">';
 h+='<details'+(ko||S.kvAuf===v?' open':'')+' style="margin:4px 0">'+sum('Abendzettel und Kasse',k&&k.fertig?'abgerechnet':ko?'Abrechnung offen':'Zählprotokoll und Strichliste für den Abend')+
  '<p style="margin:4px 0 8px">'+st+'</p>'+kVorherHtml(v)+'<p style="margin:0 0 8px"><button data-act="zettel" data-ev="'+e.i+'">Abendzettel öffnen und drucken</button></p></details>';
 h+='<details'+(ek.length?' open':'')+' style="margin:4px 0">'+sum('Einkauf und Belege',(ek.length?ek.length+' auf der Einkaufsliste':'nichts auf der Einkaufsliste')+', '+(bel.length?bel.length+(bel.length===1?' Beleg':' Belege'):'keine Belege'))+
  (ek.length?'<p style="margin:6px 0 2px"><strong>Noch zu kaufen</strong></p><ul class="list">'+ek.map(x=>'<li><div class="main">'+esc(x.n)+' · '+x.m+' Stück<div class="muted" style="font-size:.8125rem">'+esc(x.grund||'')+'</div></div><button class="small" data-act="nav" data-v="einkauf">Zur Einkaufsliste</button></li>').join('')+'</ul>':'')+
  (bel.length?'<p style="margin:6px 0 2px"><strong>Gekauft und bei Finanzen</strong></p><ul class="list">'+bel.map(x=>'<li><div class="main">'+esc(x.n)+' · '+eur(x.betrag)+'<div class="muted" style="font-size:.8125rem">von '+esc(pn(x.von))+', '+esc(x.am)+'</div></div><span class="chip'+(x.st==='geprüft'?' ok':' warn')+'">'+(x.st==='geprüft'?'bei Finanzen übernommen':'Finanzen prüft')+'</span></li>').join('')+'</ul>':'')+
  (!ek.length&&!bel.length?'<p class="muted" style="margin:4px 0 8px">Noch nichts. Wer für diesen Abend etwas braucht, drückt in der passenden Teilaufgabe auf „Einkaufen“.</p>':'')+'</details>';
 // Equipment direkt für den Abend reservieren (Rückmeldung Team 08.12.2026); landet in der Reservierung im Inventar
 const eq=INV.filter(x=>x.res.some(z=>z.d===e.d&&z.z===v)),am=x=>x.res.filter(z=>z.d===e.d&&z.z!==v);
 if(invAn())h+='<details'+(eq.length?' open':'')+' style="margin:4px 0">'+sum('Equipment für den Abend',eq.length?eq.length+' reserviert':'noch nichts reserviert')+
  (eq.length?'<ul class="list">'+eq.map(x=>'<li><div class="main">'+esc(x.n)+'<div class="muted" style="font-size:.8125rem">'+esc(x.o||'')+'</div></div><button class="small" data-act="evresweg" data-x="'+x.id+'" data-ev="'+e.i+'">Nicht mehr nötig</button></li>').join('')+'</ul>':'')+
  '<form class="inline" data-form="evres" data-ev="'+e.i+'" style="margin:6px 0 8px"><label class="grow">Was braucht ihr?<select id="er-x">'+INV.filter(x=>!eq.includes(x)).map(x=>'<option value="'+x.id+'">'+esc(x.n)+(x.st==='reparatur'?' (in Reparatur)':am(x).length?' (schon reserviert: '+esc(am(x)[0].z)+')':'')+'</option>').join('')+'</select></label><button>Reservieren</button></form></details>';
 return h+'</section>'}
// Termin verschieben: offene Fristen und Einsätze wandern im gleichen Abstand mit (Rückmeldung Team 08.12.2026).
// Zugesagte Einsätze werden wieder zu Anfragen, weil die Person am neuen Tag vielleicht nicht kann.
function vschKids(a){return A.filter(x=>x.parent===a.id&&open(x))}
function vschFt(a){return E.filter(x=>x.b==='ft'&&x.anf===a.id&&!x.weg&&x.st!=='abgesagt')}
// F-04, CL-001: Verschieben (auch zurück) auf den Tag einer gleichnamigen Veranstaltung ablehnen
function vaVschDoppelt(e,nd){const x=e.cal==='va'&&vaDoppelt(e.t,nd,e);return !!x&&!frag(vaDoppeltFrage(x))}
// F-01 (23.12.2026): Reservierte Geräte (Veranstaltung und Foodtruck), die am neuen Tag nicht mehr frei sind
function vschResKonf(a,nd){if(!invAn())return [];const e=E[a.ev],dd=Math.round((new Date(nd)-new Date(e.d))/864e5),aus=[],eig=[e,...vschFt(a)].map(x=>({v:vaId(x),d:x.d,n:dPlus(x.d,dd)}));
 INV.forEach(o=>eig.forEach(q=>{const n=(o.res||[]).filter(z=>z.z===q.v&&z.d===q.d).length;if(!n)return;
  const and=o.res.filter(z=>z.d===q.n&&!eig.some(y=>y.v===z.z)).length,vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(o,q.n):0,fr=Math.max(0,(+o.m||1)-and-vl);
  if(o.st==='reparatur')aus.push(o.n+' (in Reparatur)');else if(n>fr)aus.push(o.n+' ('+fr+' von '+n+' frei)')}));return aus}
function vschResHtml(a,nd){const k=vschResKonf(a,nd);return k.length?'<p class="chip warn" style="display:block;border-radius:8px">Am '+fd(nd)+' nicht genug frei: '+k.map(esc).join(', ')+'. Die Reservierungen wandern trotzdem mit, bitte danach klären.</p>':''}
function vschHtml(a){const e=E[a.ev],v=S.vsDraft&&S.vsDraft.id===a.id?S.vsDraft:null;
 if(v){const dd=Math.round((new Date(v.nd)-new Date(e.d))/864e5),k=vschKids(a),nf=k.filter(x=>x.frist).length,ne=k.filter(x=>x.datum).length,nz=k.filter(x=>x.datum&&x.z==='zugesagt').length;
  return '<div class="box" style="margin:-2px 0 12px"><p><strong>Termin vom '+fd(e.d)+' auf '+fd(v.nd)+' verschieben ('+(dd>0?'+':'')+dd+' Tage)?</strong></p><p>Mit verschoben werden '+nf+(nf===1?' Frist':' Fristen')+' und '+ne+(ne===1?' Einsatz':' Einsätze')+', im gleichen Abstand zum Termin. Erledigtes bleibt, wie es ist.'+(nz?' '+nz+(nz===1?' Person hatte':' Personen hatten')+' schon zugesagt. Sie werden für den neuen Tag noch einmal gefragt.':'')+vschFt(a).map(x=>x.st==='fest'?' Der Foodtruck war schon fest zugesagt. Das Foodtruck-Team wird für den neuen Tag noch einmal gefragt.':' Die Foodtruck-Anfrage wandert mit.').join('')+(vschFt(a).length?' Speiseplan, Einkauf und Reservierungen bleiben dabei.':'')+'</p>'+vschRbHtml(a,v.nd)+vschResHtml(a,v.nd)+'<div class="row"><button class="primary" data-act="vsok" data-id="'+a.id+'">'+(vschKonf(a,v.nd).length||vschResKonf(a,v.nd).length?'Trotzdem verschieben':'Verschieben')+'</button><button data-act="vsab">Abbrechen</button></div><p class="muted" style="font-size:.8125rem;margin:6px 0 0">In der echten App ändert sich dabei auch der Eintrag im Google-Kalender.</p></div>'}
 return S.form==='versch'?'<form class="inline" data-form="versch" data-id="'+a.id+'" style="margin:-2px 0 12px"><label>Neues Datum<input id="vs-d" type="date" min="'+HEUTE+'" value="'+e.d+'" required></label><button class="primary">Weiter</button><button type="button" data-act="form" data-f="versch">Abbrechen</button></form>':'<p style="margin:-6px 0 12px"><button class="small" data-act="form" data-f="versch">Termin verschieben</button></p>'}
function vAufgabe(){const a=A.find(x=>x.id===S.a),b=bb(a.b),me=S.me;if(a.ueb&&a.ueb.von===me)a.ueb.gesehen=true;const par=a.parent&&A.find(x=>x.id===a.parent),kids=A.filter(x=>x.parent===a.id); const isEK=a.art==='Einkauf',isES=a.art==='Einsatz',isAdv=isEK||isES;
 if(modAus(b.id))return vModAufgabe(a);
 if(!canSee(b.id))return '<div class="wrap"><div class="crumb">'+vonCrumb(S.aufVon)+'</div><h1>Kein Zugriff</h1><p>Diese Aufgabe liegt in einem geschützten Bereich, in dem du nicht mitmachst.</p></div>';
 // Brotkrumen nach Herkunft: Kalender, Deal und Vertrag, Bereiche oder Aufgaben (Menuepunkt „Start“ gibt es nicht mehr, Fund Oezkan 07.12.2026)
 let h='<div class="wrap"><div class="crumb">'+vonCrumb(S.aufVon,b.id)+(par?' › <button class="link" data-act="aufgabe" data-id="'+par.id+'">'+esc(par.t)+'</button>':'')+'</div>';
 h+='<h1>'+esc(a.t)+'</h1><div class="chips" style="margin-bottom:12px">'+chipsFor(a)+' <button class="small" data-act="journal" data-id="'+a.id+'">Journal (Drucken / als PDF)</button>'+(a.abs||[]).map(x=>' <button class="small" data-act="journal" data-id="'+a.id+'" data-abs="'+x.nr+'">Abschluss-Journal '+x.nr+'</button>').join('')+'</div>';
 h+=uebBox(a);
 h+=(!a.parent&&a.ev!=null&&(E[a.ev].cal==='va'||E[a.ev].miete)&&canDeal(E[a.ev])?'<p style="margin:-2px 0 12px"><button class="go" data-act="deal" data-ev="'+a.ev+'">Deal und Vertrag · Unterlagen</button></p>':'');
  h+=(!a.parent&&a.ev!=null&&E[a.ev]?blickHtml(a):'')+(a.parent?'':pbHtml(a));
  h+=(!a.parent&&a.ev!=null&&E[a.ev]&&(darfIn(a.b)||wz())?vschHtml(a):'');
 {const zev=a.ev!=null?a.ev:par&&par.ev!=null?par.ev:null;if(zev!=null&&E[zev]&&/^Abendzettel/.test(a.t))h+='<p style="margin:-2px 0 12px"><button class="primary" data-act="zettel" data-ev="'+zev+'">Abendzettel öffnen und drucken</button></p>'}
 const colsAt=h.length;
 h+='<div class="cols"><section class="panel"><div class="grid2"><div class="paf"><div class="pafc"><span class="muted">Person</span><span>'+wer(a)+'</span></div><div class="pafc pafm"><span class="muted">Art</span><span>'+esc(a.art)+'</span></div><div class="pafc pafr"><span class="muted">Frist</span><span>'+fd(a.frist)+(over(a)?' <span class="chip crit">überfällig</span>':'')+'</span></div></div>'+
 (isEinsatz(a)?'<span class="wzline"><span class="muted">Wann</span><span>'+fd(a.datum)+', '+a.von+'–'+a.bis+' Uhr</span></span>':'')+
 (isEK?('<span class="selrow"><label for="ks" class="muted" style="font-size:.9375rem">Kostenstelle</label><select id="ks" data-act="ks">'+KS.filter(k=>!ksZu(k)||a.ks===k).map(k=>'<option'+(a.ks===k||(!a.ks&&k==='–')?' selected':'')+'>'+k+'</option>').join('')+'</select></span>'):'')+
 '<span class="wzline"><span class="muted">Wiedervorlage</span><span class="wz">'+(a.wv?fd(a.wv)+': '+esc(a.wvText)+(a.wv<=HEUTE?' <span class="chip warn">fällig</span>':''):'–')+' <button class="small" data-act="form" data-f="wv">'+(a.wv?'Ändern':'Setzen')+'</button></span></span>'+
 '<span class="wzline"><span class="muted">Erinnerung</span><span class="wz">'+(a.rem?fd(a.rem)+' an '+REMAN[a.remAn]+(a.rem<=HEUTE?' <span class="chip warn">fällig</span>':''):'–')+' <button class="small" data-act="form" data-f="rem">'+(a.rem?'Ändern':'Setzen')+'</button></span></span>'+
 (isES?('<span class="selrow"><label for="erl" class="muted" style="font-size:.9375rem">Wer hakt ab?</label><select id="erl" data-act="erl">'+Object.keys(ERL).map(k=>'<option value="'+k+'"'+(a.erl===k?' selected':'')+'>'+ERL[k]+'</option>').join('')+'</select></span>'):'')+
 (isES?('<span class="wzline"><span class="muted">Weitere Personen</span><span>'+(a.mit.length?a.mit.map(x=>esc(pn(x))).join(', '):'–')+' <select data-act="mitadd" aria-label="Weitere Person dazu"><option value="">+ Person</option>'+P.filter(x=>x.id!==a.p&&!a.mit.includes(x.id)&&planbar(x.id)).map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join('')+'</select></span></span>'):'')+
 '<span class="selrow"><label for="fs" class="muted" style="font-size:.9375rem">Fortschritt</label><select id="fs" data-act="fs">'+['offen','arbeit','erledigt'].map(k=>'<option value="'+k+'"'+(a.fs===k?' selected':'')+'>'+FS[k]+'</option>').join('')+(a.fs==='abgesagt'?'<option selected>Abgesagt</option>':'')+'</select></span>'+
 '</div>'+(a.notiz?'<p>'+esc(a.notiz)+'</p>':'')+(a.erl==='jeder'?'<div class="box" style="margin-top:10px"><p><strong>Jede Person hakt für sich ab:</strong></p>'+[a.p].concat(a.mit).filter(Boolean).map(x=>'<label class="check" style="flex-direction:row;color:var(--fg)"><input type="checkbox" data-act="done" data-p="'+x+'"'+(a.done[x]?' checked':'')+(x!==me?' disabled':'')+'> '+esc(pn(x))+(a.done[x]?' <span class="chip ok">erledigt</span>':'')+'</label>').join('')+'</div>':'')+(a.fs==='abgesagt'?'<div class="box crit"><p><strong>Abgesagt.</strong>'+(a.grund?' Grund: '+esc(a.grund):'')+'</p><p class="muted" style="font-size:.8125rem">Die Absage erscheint in der Übersicht für die Runde.</p></div>':'')+(a.blk&&open(a)?'<div class="box crit" style="margin-top:10px"><p><strong>Blockiert:</strong> '+esc(a.blk.grund)+'</p><p class="muted" style="font-size:.8125rem;margin-bottom:0">Eingetragen von '+esc(pn(a.blk.von))+', '+esc(a.blk.am)+'. Steht in der Büro-Runde unter „Was hängt gerade?“. Ist das Hindernis weg: „Geht wieder weiter“.</p></div>':'')+
 '<div class="row" style="margin-top:12px">'+erlKnopf(a)+(a.p!==me&&open(a)&&!a.ext?(urlaubSperre(a)?URL_CHIP:'<button class="primary" data-act="nehme">Ich mach das</button>'):'')+(a.p===me&&a.z==='angefragt'?(urlaubSperre(a)?URL_CHIP:'<button class="primary" data-act="zusage" data-id="'+a.id+'" data-z="zugesagt">Zusagen</button>')+'<button data-act="zusage" data-id="'+a.id+'" data-z="abgesagt">Absagen</button>':'')+
 (a.p===me&&open(a)&&a.z!=='angefragt'?'<button data-act="form" data-f="abgeben">Abgeben</button>'+(a.blk?'<button class="primary" data-act="blkweg">Geht wieder weiter</button>':'<button data-act="form" data-f="blk">Blockiert</button>'):'')+
 (open(a)&&!a.parent&&darfIn(b.id)?'<button data-act="form" data-f="absage">'+(/anfrage/i.test(a.t)||a.ks==='Vermietung'?'Anfrage absagen':'Aufgabe absagen')+'</button>':'')+(open(a)?'<button data-act="form" data-f="hilfe">Hilfe</button><button data-act="form" data-f="ekauf">Einkaufen</button>':'')+(a.art==='Theke'?'<button data-act="bar">Getränkekarte und Rezepte</button>':'')+vtKnopf(a)+gageKnopf(a)+fpKnopf(a)+(open(a)&&a.b==='pe'&&/^Einsätze im .* abstimmen/.test(a.t)?'<button data-act="nav" data-v="kalender">Zum Kalender</button>':'')+'</div>'+afHtml(a);
 if(a.hilfe.length)h+='<div class="box" style="margin-top:10px"><p><strong>Hilfe angefordert</strong></p><ul class="list">'+a.hilfe.map(x=>'<li><div class="main">'+esc(pn(x.von))+' fragt '+esc(pn(x.an))+': „'+esc(x.t)+'“<div class="muted" style="font-size:.8125rem">'+esc(x.am)+'</div></div><span class="chip'+(x.st==='hilft'?' ok':x.st==='nein'?' warn':'')+'">'+({offen:'wartet auf Antwort',hilft:'hilft',nein:'kann gerade nicht'})[x.st]+'</span></li>').join('')+'</ul></div>';
 if(a.kriterien&&a.kriterien.length)h+='<section class="panel" style="margin-top:12px"><p><strong>Checkliste</strong></p>'+a.kriterien.map((k,i)=>'<label class="check" style="flex-direction:row;color:var(--fg)"><input type="checkbox" data-act="kriterium" data-i="'+i+'"'+(k.ok?' checked':'')+'> '+esc(k.t)+'</label>').join('')+'</section>';
 if(S.form==='vertrag')h+=vtForm(a);
 if(S.form==='blk')h+='<form class="inline" data-form="blk"><label class="grow">Was hält dich auf? (Pflicht)<input id="blk-g" required placeholder="z. B. Warte auf Rückmeldung vom Chor"></label><button class="primary">Als blockiert markieren</button></form><p class="muted" style="font-size:.8125rem">Die Aufgabe bleibt bei dir. Die Büro-Runde sieht, dass sie hängt und warum.</p>';
 if(S.form==='hilfe')h+='<form class="inline" data-form="hilfe"><label>Wen fragst du?<select id="hi-p">'+P.filter(x=>x.id!==me&&zg(x.id)==='team').map(x=>{const z=zeitTag(x.id,HEUTE);return '<option value="'+x.id+'">'+esc(x.name)+(z.ur?' (heute abwesend)':z.ein.length?' (heute im Einsatz)':z.v.some(v=>v.art!=='freiwillig')?' (heute da)':'')+'</option>'}).join('')+'</select></label><button type="button" class="link" data-act="zeitenteam" style="align-self:flex-end">Wer hat wann Zeit?</button><label class="grow">Wobei brauchst du Hilfe?<input id="hi-t" required placeholder="z. B. Ich schaffe die Abrechnung heute nicht allein"></label><button class="primary">Hilfe anfordern</button></form><p class="muted" style="font-size:.8125rem">Die Person bekommt sofort eine Nachricht (in der echten App auch per E-Mail) und sieht die Anfrage bei sich unter „Aufgaben“.</p>';
 if(S.form==='wv')h+='<form class="inline" data-form="wv"><label>Wiedervorlage am<input id="wv-d" type="date" value="'+(a.wv||'2026-11-24')+'" required></label>'+
  // 08.12.2026: schnelle Knöpfe statt Datum tippen
  '<span class="row" role="group" aria-label="Schnell wählen" style="gap:4px;align-self:flex-end">'+[3,7,14].map(n=>'<button type="button" class="small" data-d="'+dPlus(HEUTE,n)+'" onclick="document.getElementById(&quot;wv-d&quot;).value=this.dataset.d">+'+n+' Tage</button>').join('')+'</span>'+'<label class="grow">Woran erinnern?<input id="wv-t" required value="'+esc(a.wvText)+'" placeholder="z. B. Rückruf wegen Gästezahl"></label><button class="primary">Speichern</button></form>';
 if(S.form==='rem')h+='<form class="inline" data-form="rem"><label>Erinnern am<input id="rem-d" type="date" value="'+(a.rem||a.frist||HEUTE)+'" required></label><label>An wen<select id="rem-an">'+Object.keys(REMAN).map(k=>'<option value="'+k+'"'+(a.remAn===k?' selected':'')+'>'+REMAN[k]+'</option>').join('')+'</select></label><button class="primary">Speichern</button></form><p class="muted" style="font-size:.8125rem">In der echten App kommt an dem Tag eine E-Mail. Bei zugesagten Einsätzen erinnert die App von selbst.</p>';
 if(S.form==='abgeben')h+=abgebenHtml('abgeben',[a]);
 if(S.form==='ekauf')h+='<form class="inline" data-form="ekauf"><label class="grow">Was muss gekauft werden?<input id="ka-n" required placeholder="z. B. '+(modAus('kj')?'Saft für die Theke':'Saft für die Kindergruppe')+'"></label><label>Anzahl<input id="ka-m" type="number" min="1" value="1" required style="width:90px"></label><button class="primary">Auf die Einkaufsliste</button></form><p class="muted" style="font-size:.8125rem">Bereich'+(a.ks&&a.ks!=='–'?', Kostenstelle („'+esc(a.ks)+'“)':'')+(vaVon(a)?' und Veranstaltung':'')+' werden übernommen. Beim Kauf fragt die App nach Betrag und Quittung.</p>';
 {const ek=EK.filter(x=>x.aufgabe===a.id),bl=BEL.filter(x=>x.aufgabe===a.id);if(ek.length||bl.length)h+='<div class="box" style="margin-top:10px"><p><strong>Einkäufe für diese Aufgabe</strong></p><ul class="list">'+
  ek.map(x=>'<li><div class="main">'+esc(x.n)+' · '+x.m+' Stück</div><button class="small" data-act="nav" data-v="einkauf">Zur Einkaufsliste</button></li>').join('')+
  bl.map(x=>'<li><div class="main">'+esc(x.n)+' · '+eur(x.betrag)+'<div class="muted" style="font-size:.8125rem">gekauft von '+esc(pn(x.von))+', '+esc(x.am)+'</div></div><span class="chip'+(x.st==='geprüft'?' ok':' warn')+'">'+(x.st==='geprüft'?'bei Finanzen übernommen':'Finanzen prüft')+'</span></li>').join('')+'</ul></div>'}
 if(S.form==='absage')h+='<form class="inline" data-form="absage"><label class="grow">Grund (freiwillig, erscheint in der Runde)<input id="ab-g" placeholder="z. B. Aufwand zu groß, wir brauchen eine Pause"></label>'+absFolgenHtml(a)+'<button class="primary">Absagen</button></form>';
 h+='</section>';
 // rechts: Einsatz-Planung
 h+='<div style="display:flex;flex-direction:column;gap:14px;min-width:0">';
 // Gehoert der Einsatz einer Projekt-Honorarkraft (z. B. Kim), plant das Team ihn nicht: kein „Wer kann?“, sonst wuerde „Anfragen“ die Person ersetzen (Oezkan 20.12.2026)
 const teamPlan=!(a.p&&!planbar(a.p));
 if(isEinsatz(a)&&open(a)&&teamPlan){
  h+='<section class="panel"><h3>Wer kann? ('+fd(a.datum)+', '+a.von+'–'+a.bis+')</h3><p class="muted" style="font-size:.8125rem;margin-top:0">Vorgeschlagen werden nur Leute, deren eingetragene Zeiten und Bereiche passen. Niemand wird ohne eigene Zusage fest eingeplant.</p>'+(()=>{
  // 11.12.2026 (Oezkan, Weg A): sortiert nach eingetragenen Zeiten: zuerst wer diesen Bereich gewaehlt hat, dann wer allgemein kann; wer nicht passt, steht zugeklappt darunter
  const L=P.filter(p=>planbar(p.id)).map((p,i)=>({p,i,v:verfuegbar(p.id,a)})),oben=L.filter(x=>x.v.ok||a.p===x.p.id).sort((x,y)=>(a.p===x.p.id?-1:x.v.rang)-(a.p===y.p.id?-1:y.v.rang)||x.i-y.i),unten=L.filter(x=>!x.v.ok&&a.p!==x.p.id);
  const gest=!!(a.p&&a.stz&&a.stz.an),anfKn=a.z==='zugesagt'&&a.p?'Statt '+esc(pn(a.p))+' anfragen':'Anfragen'; // Nr. 06
  const li=({p,v})=>'<li><div class="main">'+esc(p.name)+' <span class="chip'+(v.ok?' ok':'')+'">'+v.txt+'</span></div>'+(v.ok&&a.p!==p.id&&!gest?'<button class="small" data-act="anfragen" data-p="'+p.id+'">'+anfKn+'</button>':a.p===p.id?'<span class="chip warn">'+(a.z==='zugesagt'?'hat zugesagt':'angefragt')+'</span>':'')+'</li>';
  return (gest?'<p class="muted" style="font-size:.8125rem">'+esc(pn(a.p))+' hat schon gestempelt. Austauschen geht nicht mehr.</p>':'')+(oben.length?'<ul class="list">'+oben.map(li).join('')+'</ul>':'<p class="muted">Gerade passt niemand: Keine eingetragene Zeit deckt diesen Einsatz ab.</p>')+(unten.length?'<details style="margin-top:8px"><summary style="cursor:pointer">Passt gerade nicht ('+unten.length+')</summary><ul class="list">'+unten.map(li).join('')+'</ul></details>':'')})()+'</section>';
 }
 if(isEinsatz(a)&&open(a)&&teamPlan)h+=extHtml(a);

 h+='</div></div>';
 // 13.12.2026 (Oezkan): rechte Spalte leer (alles ausser Einsaetzen) -> linke Spalte bekommt die volle Breite
 {const leer='<div style="display:flex;flex-direction:column;gap:14px;min-width:0"></div></div>';if(h.endsWith(leer)){const c=colsAt;h=h.slice(0,c)+'<div class="cols" style="grid-template-columns:1fr">'+h.slice(c+18,h.length-leer.length)+'</div>'}}
 if(a.rider)h+='<div style="margin-top:14px">'+riderHtml(a)+'</div>';
 if(a.rechnung)h+='<div style="margin-top:14px">'+rechnungHtml(a)+'</div>';
 // 13.12.2026 (Oezkan): Kasse steht nur noch im Arbeitsfeld (AF „Kasse abrechnen“), der alte Block hier zeigte sie doppelt mit gleichen Feld-ids
 if(a.kasse&&!/^Kasse abrechnen: /.test(a.t))h+='<div style="margin-top:14px">'+kasseHtml(a.kasse.va)+'</div>';
 if(a.pflicht&&a.pflicht.ziel&&open(a))h+='<p style="margin-top:14px"><button class="primary" data-act="pfgo" data-ziel="'+esc(JSON.stringify(a.pflicht.ziel))+'">Dorthin, wo es erledigt wird</button></p>';
 if(!a.parent){const meine=meineHier(a),frei=kids.filter(k=>open(k)&&!k.p&&!k.ext);
  h+=(kids.length?'<h2>Teilaufgaben ('+kids.filter(open).length+' offen von '+kids.length+(kids.some(isEinsatz)&&!kids.every(isEinsatz)?': '+kids.filter(k=>!isEinsatz(k)).length+' Aufgaben + '+kids.filter(isEinsatz).length+' Einsätze':'')+')</h2>':'<h2>Teilaufgaben</h2><p class="muted" style="margin-top:0">Keine Teilaufgaben.</p>')+(kids.length?'<section class="panel">'+(frei.length?'<div class="row" style="margin-bottom:8px"><button class="primary" data-act="nehmealle" data-id="'+a.id+'">Alle freien Teilaufgaben übernehmen ('+frei.length+')</button></div>':'')+(a.ev!=null&&E[a.ev]?phasenHtml(kids,E[a.ev].d):'<ul class="list">'+kids.map(aItemHub).join('')+'</ul>')+'</section>':'')+
  (meine.some(x=>x!==a)?'<div style="margin-top:10px">'+(S.form==='abgebenalle'?abgebenHtml('abgebenalle',meine):'<button data-act="form" data-f="abgebenalle">Meine Aufgaben hier abgeben ('+meine.length+')</button>')+'</div>':'')+
  '<div class="row" style="margin-top:10px">'+(S.form==='teil'?formNeueAufgabe(b.id,a.id):S.form==='bst'?bstForm(a):bstPasst(a)?'<button class="primary" data-act="form" data-f="bst">Bausteine hinzufügen</button><button data-act="form" data-f="teil">Einzelne Teilaufgabe hinzufügen</button>':'<button class="primary" data-act="form" data-f="teil">Teilaufgabe hinzufügen</button>')+'</div>';
 }
 if(!a.parent&&a.ev!=null&&E[a.ev]&&E[a.ev].cal==='va')h+=abendExtraHtml(a);
 if(a.pack){h+='<h2>Packliste</h2><section class="panel">'+a.pack.map((x,i)=>'<label class="check" style="color:var(--fg);font-size:.9375rem;flex-direction:row"><input type="checkbox" data-act="pack" data-i="'+i+'"'+(x.ok?' checked':'')+'><span class="'+(x.ok?'done':'')+'">'+esc(x.t)+'</span></label>').join('')+
  (()=>{const v=a.vl&&VL.find(y=>y.id===a.vl);return '<form class="inline" data-form="packneu"><label style="flex:1 1 220px">Fehlt etwas?<input id="pk-t" required placeholder="z. B. Verlängerungskabel; Gaffa-Tape; 2 Tischdecken" autocomplete="off" aria-describedby="pk-hilfe"><span id="pk-hilfe" class="muted" style="font-size:.8125rem">Mehrere Sachen mit ; trennen</span></label>'+
  (v?'<label class="check" style="flex-direction:row;color:var(--fg);font-size:.875rem"><input type="checkbox" id="pk-v" checked> Auch in den Ablauf „'+esc(v.name)+'“ (für die nächsten Male)</label>':'')+
  '<button class="primary">Hinzufügen</button></form>'})()+'</section>'}
 h+='<h2>Kommentare ('+a.k.length+')</h2><section class="panel">'+(a.k.length?'<ul class="list">'+a.k.map(k=>'<li><div class="main"><strong>'+esc(pn(k.p))+'</strong> <span class="muted" style="font-size:.8125rem">'+esc(k.am)+'</span><div>'+esc(k.t)+'</div></div></li>').join('')+'</ul>':'<p class="muted">Noch keine Kommentare.</p>')+
 '<form class="inline" data-form="kommentar"><label class="grow">Kommentar<input id="km" required placeholder="Rückfrage oder Notiz für die Übergabe"></label><button>Senden</button></form></section>';
 h+='<h2>Verlauf</h2><section class="panel">'+(a.log.length?'<ul class="list">'+a.log.map(l=>'<li><div class="main"><span class="muted" style="font-size:.8125rem">'+esc(l.am)+' · '+esc(pn(l.p))+'</span><div>'+esc(l.t)+'</div></div></li>').join('')+'</ul>':'<p class="muted">Noch keine Einträge.</p>')+'<p class="muted" style="font-size:.8125rem">Die App schreibt hier von selbst mit, wer was geändert hat. Das hilft bei der Übergabe.</p></section>';
 return h+'</div>'}
// Nr. 19 (R2-VA-03, Özkan 20.12.2026, F7 b): eigene Raumbelegung wandert mit und fällt auf „optioniert“; Belegung am neuen Tag wird angezeigt
function vschRb(a){const r=rbVon(E[a.ev]);return r?[r]:[]}
function vschKonf(a,nd){const e=E[a.ev],eig=vschRb(a);if(!e.o||!e.von)return [];return nvKonflikt({o:e.o,d:nd,von:e.von,bis:e.bis}).filter(x=>x!==e&&!eig.includes(x)&&!x.weg&&x.st!=='abgesagt')}
function vschRbHtml(a,nd){const rb=vschRb(a),k=vschKonf(a,nd);return (rb.length?'<p>Die Raumbelegung ('+rb.map(x=>esc(x.o)).join(', ')+') wandert mit und steht danach auf „optioniert“, bis '+raumWer()+' sie für den neuen Tag bestätigt.</p>':'')+
 (k.length?'<div class="box crit" style="margin:6px 0"><strong>Achtung, am '+fd(nd)+' ist '+esc(E[a.ev].o)+' schon belegt:</strong> '+k.map(x=>esc(x.t)+' ('+esc(x.von)+'–'+esc(x.bis||'')+')').join('; ')+'. Bitte mit '+raumWer()+' klären.</div>':'')}
// Nr. 22 (R2-VA-06, Özkan 20.12.2026, F6 b): beim Absagen Liste zum Abhaken – was soll mit abgesagt werden?
// Reservierungen im Inventar, die zu dieser Aufgabe gehören (Punkt 18, Özkan 27.12.2026): für den Abend, für die Raumbelegung und für die Teilaufgaben
function absInv(a){const e=!a.parent&&a.ev!=null?E[a.ev]:null,rb=e&&rbVon(e),v=e&&vaId(e),T=[a].concat(A.filter(x=>x.parent===a.id&&open(x))).filter(x=>x.datum);
 return INV.flatMap(x=>(x.res||[]).filter(z=>(e&&z.d===e.d&&(z.z===v||(z.rb!=null&&(E[z.rb]===e||(rb&&E[z.rb]===rb)))))||T.some(t=>z.d===t.datum&&z.z===t.t)).map(z=>({x,z})))}
// PT-05: Was ist für die Veranstaltung schon gebucht oder unterschrieben? Dafür legt die Absage eine Aufgabe bei Finanzen an
function absGeld(a){const e=!a.parent&&a.ev!=null?E[a.ev]:null;if(!e||e.cal!=='va')return '';const L=(FIN[vaId(e)]||[]).filter(x=>!finPlan(x)&&!x.sto&&!x.stoZu),su=art=>L.filter(x=>x.art===art).reduce((s,x)=>s+(+x.b||0),0),au=su('Ausgabe'),ei=su('Einnahme'),r=[];
 if(au)r.push('Ausgaben '+eur(au));if(ei)r.push('Einnahmen '+eur(ei));if((DEAL[a.ev]||{}).vstat==='unterschrieben')r.push('Vertrag ist unterschrieben');return r.join(', ')}
function absFolgen(a){const r=[],e=a.ev!=null?E[a.ev]:null;
 if(e&&e.st!=='abgesagt')r.push({k:'ev',t:'Termin „'+e.t+'“ am '+fd(e.d)+' im Kalender als abgesagt markieren'+(e.web?' (auch auf der Webseite)':'')});
 const rb=e&&rbVon(e);if(rb)r.push({k:'rb',t:'Raumbelegung '+rb.o+' am '+fd(rb.d)+' freigeben'});
 const k=A.filter(x=>x.parent===a.id&&open(x)),ez=k.filter(x=>x.datum&&(x.p||(x.mit||[]).length));
 if(k.length)r.push({k:'kids',t:k.length+(k.length===1?' offene Teilaufgabe':' offene Teilaufgaben')+' mit absagen'+(ez.length?', '+ez.length+(ez.length===1?' Person bekommt':' Personen bekommen')+' eine Nachricht':'')});
 const ft=E.filter(x=>x.b==='ft'&&x.anf===a.id&&!x.weg&&x.st!=='abgesagt');if(ft.length)r.push({k:'ft',t:'Foodtruck-Anfrage zurückziehen'});
 const iv=invAn()?absInv(a):[];if(iv.length)r.push({k:'inv',t:iv.length+(iv.length===1?' Reservierung':' Reservierungen')+' im Inventar freigeben: '+[...new Set(iv.map(o=>o.x.n))].join(', ')});
 const ge=absGeld(a);if(ge)r.push({k:'geld',t:'Aufgabe bei Finanzen anlegen: schon Gebuchtes und Vertrag klären ('+ge+')'});
 return r}
function absFolgenHtml(a){const r=absFolgen(a);return r.length?'<fieldset style="flex-basis:100%;margin:6px 0"><legend>Was soll mit abgesagt werden?</legend>'+r.map(x=>'<label class="check"><input type="checkbox" class="ab-x" value="'+x.k+'" checked> '+esc(x.t)+'</label>').join('')+'</fieldset>':''}
