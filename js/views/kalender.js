// Ansicht: kalender
// Thekenschichten: kommen von selbst aus den Einsätzen mit Art „Theke“ – kein eigener Google-Kalender nötig
function thekeEv(){return A.filter(a=>a.art==='Theke'&&a.datum&&a.fs!=='abgesagt').map(a=>{const wer=[a.p].concat(a.mit||[]).filter(Boolean).map(pn).join(', ');
 return {cal:'th',d:a.datum,von:a.von,bis:a.bis,aid:a.id,t:'Theke: '+(wer?wer+(a.z==='angefragt'?' (angefragt)':''):a.ext?exN(a.ext)+' (extern)':'noch offen')}})}
// Fristen: eigene offene Aufgaben und freie Aufgaben aus den eigenen Bereichen, ganztägig (Rückmeldung Team 08.12.2026)
function fristEv(){const me=S.me;return A.filter(a=>open(a)&&a.frist&&!isEinsatz(a)&&canSee(a.b)&&(a.p===me||(ohneP(a)&&isMem(a.b,me)))).map(a=>({cal:'fr',d:a.frist,aid:a.id,t:'Frist: '+a.t+(a.p===me?'':' (noch frei)')}))}
const kalE=()=>E.filter(e=>!e.weg).concat(thekeEv(),fristEv());
function evTitel(e){if(e.aid)return '<button class="evlink" data-act="aufgabe" data-id="'+e.aid+'">'+esc(e.t)+' ›</button>';if(e.nav)return '<button class="evlink" data-act="nav" data-v="'+e.nav+'">'+esc(e.t)+' ›</button>';const vo=vorgangEv(e);if(vo)return '<button class="evlink" data-act="aufgabe" data-id="'+vo.id+'">'+esc(e.t)+' ›</button>';if((e.cal==='va'||(e.cal==='rb'&&e.miete))&&canDeal(e))return '<button class="evlink" data-act="deal" data-ev="'+e.i+'">'+esc(e.t)+' ›</button>';if(e.cal==='rb'){const m=(e.va!=null&&E[e.va])||E.find(x=>x.cal==='va'&&x.d===e.d);if(m){const mv=vorgangEv(m);if(mv)return '<button class="evlink" data-act="aufgabe" data-id="'+mv.id+'">'+esc(e.t)+' ›</button>';if(canDeal(m))return '<button class="evlink" data-act="deal" data-ev="'+m.i+'">'+esc(e.t)+' ›</button>'}}if(evModAus(e))return esc(e.t);if((e.cal==='va'||e.cal==='rb')&&S.me)return '<button class="evlink" data-act="vgneu" data-ev="'+e.i+'">'+esc(e.t)+' ›</button>';const vt=S.me&&evVorgangTitel(e);if(vt)return '<button class="evlink" data-act="aufgabe" data-id="'+vt.id+'">'+esc(e.t)+' ›</button>';const b=evZiel(e);if(!b||!S.me)return esc(e.t);return '<button class="evlink" data-act="bereich" data-b="'+b+'" aria-label="'+esc(e.t)+': zum Bereich '+esc(bb(b).name)+'">'+esc(e.t)+' ›</button>'}
function evHtml(e){const c=CAL.find(x=>x.id===e.cal);let x='';
 if(e.st)x+='<span class="chip'+(e.st==='fest'?' ok':e.st==='gesperrt'||e.st==='abgesagt'?' crit':' warn')+'">'+ST[e.st]+'</span>'+((e.st==='optioniert'||e.st==='angefragt')&&S.me&&raumDarf()?'<button class="small" data-act="fest" data-i="'+e.i+'">Fest buchen</button>':'')+(e.cal==='rb'&&e.st!=='abgesagt'&&S.me&&raumDarf()&&!evVorbei(e)?'<button class="small" data-act="rbab" data-i="'+e.i+'">Absagen</button>':'');
 if(c.pub)x+=webChip(e);
 if(S.me&&isDealEv(e)&&canDeal(e))x+='<button class="small" data-act="deal" data-ev="'+e.i+'">Deal und Vertrag</button>';
 return '<div class="ev" style="--c:'+c.c+'"><time>'+(e.von?zeitE(e):e.ende?'bis '+fd(e.ende):'ganztägig')+'</time><span class="main" style="min-width:0;flex:1">'+evTitel(e)+(e.o?' <span class="muted">· '+esc(e.o)+'</span>':'')+'</span><span class="chip">'+esc(c.name)+'</span>'+x+'</div>'+(c.pub?webForm(e):'')}
function hilfe(id,inner){return '<div class="hbox"><input type="checkbox" id="hb-'+id+'" class="hbt"><label for="hb-'+id+'" class="hbs">Infos</label><div class="hbc">'+inner+'</div></div>'}
// Seit 07.12.2026 (Wunsch Team): Kalenderblatt startet auf „Monat“, Hilfe darunter. Die Knöpfe stehen seit 01.01.2027 oben unter der Überschrift (Özkan).
function vKalender(){const k=konflikte();let h='<div class="wrap"><h1>Kalender</h1><p class="sub">Die Kalender des SGDV aus Google in einer Ansicht. Die Thekenschichten zeigt die App von selbst. Ein- und ausblenden mit den Schaltern.</p>';
 if(S.me)h+='<div class="row" style="margin-top:10px"><button class="primary" data-act="neu">+ Neue Veranstaltung</button><button data-act="form" data-f="raum">'+(S.form==='raum'?'Schließen':'Raum belegen')+'</button><button data-act="zfauf">Meine Zeiten</button><button data-act="form" data-f="urlaub">'+(S.form==='urlaub'?'Schließen':'Urlaub eintragen')+'</button></div>'+(S.form==='raum'?raumFormHtml():'')+(S.form==='urlaub'?urlaubFormHtml():'');
 // Am Handy stecken Schalter und Auswahlfelder im aufklappbaren „Filter“, damit der Kalender sofort zu sehen ist (Özkan 01.01.2027). S.kalAuf: aufgeklappt
 const schmal=matchMedia('(max-width:699.98px)').matches,ansicht='<div class="row" role="group" aria-label="Ansicht">'+[['liste','Liste'],['woche','Woche'],['monat','Monat']].map(([v,l])=>'<button class="small'+(S.calView===v?' primary':'')+'" data-act="calview" data-v="'+v+'" aria-pressed="'+(S.calView===v)+'">'+l+'</button>').join('')+'<button class="small" data-act="calheute">Heute</button></div>',
  felder='<div class="kf2"><label>Raum / Ort<select data-cf="raum"><option value="">alle</option>'+[...new Set(E.map(e=>e.o).filter(Boolean))].map(o=>'<option'+(S.cf.raum===o?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>'+
 '<label>Status<select data-cf="st"><option value="">alle</option>'+Object.keys(ST).map(x=>'<option value="'+x+'"'+(S.cf.st===x?' selected':'')+'>'+ST[x]+'</option>').join('')+'<option value="ohne"'+(S.cf.st==='ohne'?' selected':'')+'>ohne Status</option></select></label>'+
  // 08.12.2026: „Was fehlt noch?“ filtern, ohne Personen
  '<label>Was fehlt noch?<select data-cf="fehlt"><option value="">nichts filtern</option>'+EVFEHLT.filter(x=>x[0]!=='vertrag'||darfIn('va')||darfIn('fi')||darfIn('vm')).map(x=>'<option value="'+x[0]+'"'+(S.cf.fehlt===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label></div>',
 // Kalenderauswahl ueber dem Kalenderblatt (Wunsch Oezkan 07.12.2026)
 schalter=CAL.map(c=>'<label class="'+(schmal?'check':'chip')+'" style="--c:'+c.c+';cursor:pointer;flex-direction:row;color:var(--fg)"><input type="checkbox" data-act="cal" data-c="'+c.id+'"'+(S.cals[c.id]?' checked':'')+'> <span class="dot"></span> '+esc(c.name)+'</label>').join('');
 if(schmal){const f=S.cf,an=[f.raum,f.st==='ohne'?'ohne Status':ST[f.st],(EVFEHLT.find(x=>x[0]===f.fehlt)||[])[1]].filter(Boolean);
  h+='<div class="kalv">'+ansicht+'</div><details class="kalf" data-kalauf'+(S.kalAuf?' open':'')+'><summary><strong>Filter</strong><span>'+CAL.filter(c=>S.cals[c.id]).length+' von '+CAL.length+' Kalendern sichtbar'+(an.length?' · gefiltert: '+esc(an.join(', ')):'')+'</span></summary>'+schalter+felder+'</details>'}
 else h+='<div class="row" style="margin-top:12px;align-items:flex-end">'+ansicht+felder+'</div><div class="row" style="margin-top:12px">'+schalter+'</div>';
 h+=kalAnsichtHtml();
 if(k.length)h+='<div class="box crit" style="margin-top:10px">'+k.map(p=>'<p><strong>Mögliche Doppelbelegung:</strong> '+fd(p[0].d)+', '+esc(p[0].o)+': „'+esc(ohneRaum(p[0]))+'“ ('+p[0].von+'–'+p[0].bis+') und „'+esc(ohneRaum(p[1]))+'“ ('+p[1].von+'–'+p[1].bis+')'+ausnHtml(p)+'</p>').join('')+'<p class="muted" style="font-size:.8125rem">Hier stehen die Hinweise für alle Monate, nicht nur für den gezeigten.</p></div>';
 h+=hilfe('kal','<div class="box" style="margin-top:12px"><p><strong>Öffentlich</strong> (Konzert, Vortrag, Fest) → Kalender „Veranstaltungen“. Auf die Webseite kommt ein Termin erst nach „Für Webseite freigeben“.</p><p><strong>Nur ein Raum</strong> ('+(modAus('vm')?'':'Vermietung, ')+'Probe, interne Nutzung, Sperrung) → „Raumbelegung“, mit Status angefragt, optioniert, fest oder gesperrt.</p><p><strong>Alles andere</strong> (Gedenken, Treffen mit Initiativen und Personen, Presse, Handwerker) → „Allgemein“. <strong>Urlaub</strong> → Google-Kalender „SGDV Urlaub“. Die <strong>Thekenschichten</strong> kommen von selbst aus den Einsätzen.</p><p class="muted" style="font-size:.8125rem">Für die Freigabe zur Webseite braucht das Webseiten-Plugin eine kleine Änderung.</p></div>');
 return h+'<p class="muted" style="font-size:.8125rem;margin-top:16px">Im Urlaubskalender steht nur „abwesend“, nie ein Grund.</p></div>'}
function urlaubHtml(p){const u=E.filter(e=>e.cal==='ur'&&!e.weg&&e.p===p&&(e.ende||e.d)>=HEUTE).sort((a,b)=>a.d.localeCompare(b.d));
 return '<section class="panel" style="margin-bottom:12px"><h2 style="margin-top:0">Abwesend (Urlaub)</h2>'+(u.length?'<ul class="list">'+u.map(e=>'<li><span class="main">'+(e.ende&&e.ende!==e.d?fd(e.d)+' bis '+fd(e.ende):fd(e.d))+'</span>'+(p===S.me&&zg()==='team'?(A.some(a=>a.uebg&&a.uebg.von===p&&a.uebg.d===e.d)?'<span class="chip ok">Übergabe geschickt</span>':'')+'<button class="small" data-act="uebauf" data-ev="'+E.indexOf(e)+'">'+(A.some(a=>a.uebg&&a.uebg.von===p&&a.uebg.d===e.d)?'Übergabe ansehen':'Übergabe vorbereiten')+'</button>':'')+(p===S.me?'<button class="small" data-act="urweg" data-ev="'+E.indexOf(e)+'" aria-label="Urlaub entfernen">Entfernen</button>':'')+'</li>').join('')+'</ul>':'<p class="muted">Kein Urlaub eingetragen.</p>')+
 (p===S.me?'<p style="margin:8px 0"><button data-act="form" data-f="urlaub">'+(S.form==='urlaub'?'Schließen':'Urlaub eintragen')+'</button></p>'+(S.form==='urlaub'&&S.view!=='kalender'?urlaubFormHtml():''):'')+
 '<p class="muted" style="font-size:.8125rem;margin-bottom:0">Das steht im Google-Kalender „SGDV Urlaub“. Eintragen hier oder im Kalender mit „Urlaub eintragen“ (oder direkt in Google: ganztägig, Titel „Name – abwesend“, ohne Grund). Urlaub muss niemand genehmigen. An diesen Tagen kannst du keine Einsätze übernehmen, und niemand kann dich dafür einplanen. <span class="nurentw">Nur im Entwurf</span> Die Einträge sind erfunden und stehen nur hier in der App.</p></section>'}
// Urlaub direkt in der App eintragen: schreibt in den Google-Kalender „SGDV Urlaub“, ganztaegig, „Name – abwesend“, nie ein Grund (Wunsch Oezkan 07.12.2026)
function urlaubFormHtml(){const d=S.calTag&&S.calTag>=HEUTE?S.calTag:HEUTE;
 return '<section class="panel" style="margin-top:10px"><form data-form="urlaub"><h3 style="margin-top:0">Urlaub eintragen</h3>'+
  '<div class="row" style="gap:12px"><label style="flex:1">Von<input id="ur-von" type="date" value="'+d+'" min="'+HEUTE+'" required></label><label style="flex:1">Bis (letzter Tag)<input id="ur-bis" type="date" value="'+d+'" min="'+HEUTE+'" required></label></div>'+
  '<p class="muted" style="font-size:.8125rem">Die App trägt dich im Google-Kalender „SGDV Urlaub“ ein: ganztägig, als „'+esc(pn(S.me))+' – abwesend“, ohne Grund. An diesen Tagen kannst du keine Einsätze übernehmen. <span class="nurentw">Nur im Entwurf</span> Dein Urlaub steht nur hier in der App.</p>'+
  '<button class="primary">Eintragen</button></form></section>'}
// ---- Kalender: Monatsansicht und Filter ----
function evFilter(e){const f=S.cf||{};return S.cals[e.cal]&&!(e.cal==='ur'&&e.weg)&&(!f.raum||e.o===f.raum||e.cal==='th')&&(!f.st||(f.st==='ohne'?!e.st:e.st===f.st))&&(!f.fehlt||evFehlt(e,f.fehlt))}
// 08.12.2026: „Was fehlt noch?“ zeigt Termine mit Lücken (keine Personen-Auswertung)
const EVFEHLT=[['einsatz','Einsätze noch frei'],['web','Noch nicht auf der Webseite'],['gema','GEMA-Setlist noch offen'],['vertrag','Vertrag noch nicht unterschrieben']];
function evFehlt(e,k){if(e.cal==='th')return false;
 if(k==='einsatz'){const vo=vorgangEv(e);return !!vo&&evKommt(e)&&A.some(x=>x.parent===vo.id&&isEinsatz(x)&&ohneP(x)&&x.fs!=='abgesagt')}
 if(k==='web')return e.cal==='va'&&evKommt(e)&&!e.web&&!webAbg(e);
 if(k==='gema'){const g=e.cal==='va'&&VD[vaId(e)];return !!g&&!!g.gema&&g.setlist!=='eingereicht'}
 if(k==='vertrag'){if(!canDeal(e)||!(e.cal==='va'||e.cal==='rb')||!evKommt(e))return false;const d=DEAL[e.i];return !d||d.vstat!=='unterschrieben'}
 return true}
// Handy (Özkan 23.12.2026): im Tagesfeld steht der Titel als Text (.mk) statt nur ein Farbstrich; ab vier Terminen zwei und „+ n“
function monatHtml(){const y=S.calM.y,m=S.calM.m,erster=new Date(y,m,1),off=(erster.getDay()+6)%7,tage=new Date(y,m+1,0).getDate();
 let h='<div class="mon">'+
 TAGE.map(t=>'<div class="kopf">'+t+'</div>').join('')+'<div class="leer"></div>'.repeat(off);
 for(let d=1;d<=tage;d++){const iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),ev=kalE().filter(e=>eAn(e,iso)&&evFilter(e)).sort((a,b)=>(a.von||'').localeCompare(b.von||''));
  h+='<div class="tag'+(iso===HEUTE?' heute':'')+(iso===S.monTag?' sel':'')+'"><button type="button" class="nr" data-act="montag" data-d="'+iso+'" aria-label="'+d+'. '+MONATE[m]+', '+(ev.length?ev.length+' Termin'+(ev.length>1?'e':''):'kein Termin')+'">'+d+'</button>'+ev.map((e,n)=>{const c=CAL.find(x=>x.id===e.cal);return '<div class="mev'+(ev.length===1?' solo':ev.length>3&&n>1?' mweg':'')+'" style="--c:'+c.c+'" title="'+esc((e.von?e.von+' ':'')+e.t)+'">'+(e.von?'<span class="mz">'+esc(e.von)+'</span> ':'')+'<span class="mt">'+evTitel(e)+'</span><span class="mk" aria-hidden="true">'+esc(e.cal==='rb'?ohneRaum(e):e.t)+'</span></div>'}).join('')+(ev.length>3?'<div class="mplus" aria-hidden="true">+ '+(ev.length-2)+'</div>':'')+'</div>'}
 h+='</div>';
 // Klick auf einen Tag öffnet das Tagesfenster (tagFensterHtml, Özkan 23.12.2026). Die Liste unter dem Blatt zeigt nur noch der Knopf „Heute“
 const sel=S.monTag&&S.monTag.slice(0,7)===y+'-'+String(m+1).padStart(2,'0')?S.monTag:null;
 if(!sel)return h+'<p class="muted mon-hint">Klick oder tippe auf einen Tag, um seine Termine zu sehen.</p>';
 return h+'<div class="day mon-tag"><h3>'+fd(sel)+sel.slice(0,4)+(sel===HEUTE?' · heute':'')+'</h3>'+tagListe(sel)+'</div>'}
function tagListe(d){const evs=kalE().filter(e=>eAn(e,d)&&evFilter(e)).sort((a,b)=>(a.von||'').localeCompare(b.von||''));
 return evs.length?evs.map(evHtml).join(''):'<p class="muted">An diesem Tag steht nichts in den eingeblendeten Kalendern.</p>'}
// Fenster mit den Terminen eines Tages, am PC und am Handy. Schließen: Knopf, Klick daneben, Escape, Zurück-Taste (zfSchliessen)
function tagFensterHtml(){const d=S.tagFenster;return '<dialog class="zfenster tagf" aria-labelledby="tagf-t"><div class="tagf-kopf"><h2 id="tagf-t">'+fd(d)+d.slice(0,4)+(d===HEUTE?' · heute':'')+'</h2><button class="small zf-x" data-act="zfzu" aria-label="Tag schließen">× Schließen</button></div>'+tagListe(d)+'</dialog>'}
// Kompakter Monatskalender (Tagesbericht und Kalender): ‹ Monatsauswahl ›, Tage mit Punkt, Zahl bei mehreren an einem Tag
const MONATE=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function miniCalHtml(y,m,sel,act,mact,msel,liste,wort){const erster=new Date(y,m,1),off=(erster.getDay()+6)%7,tage=new Date(y,m+1,0).getDate();
 let opts='';for(let yy=Math.max(2027,y);yy>=Math.min(2024,y);yy--)for(let mm=11;mm>=0;mm--)opts+='<option value="'+yy+'-'+mm+'"'+(yy===y&&mm===m?' selected':'')+'>'+MONATE[mm]+' '+yy+'</option>';
 let h='<div class="row" style="gap:6px;margin-bottom:6px;flex-wrap:nowrap"><button class="small" data-act="'+mact+'" data-d="-1" aria-label="Vormonat">‹</button><select data-act="'+msel+'" aria-label="Monat wählen" style="flex:1;min-width:0">'+opts+'</select><button class="small" data-act="'+mact+'" data-d="1" aria-label="Nächster Monat">›</button></div>'+
 '<div class="minical">'+TAGE.map(x=>'<div class="kopf">'+x+'</div>').join('')+'<div></div>'.repeat(off);
 for(let d=1;d<=tage;d++){const iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),vs=liste(iso);
  h+='<button type="button" class="'+(vs.length?'va':'')+(iso===HEUTE?' heute':'')+(iso===sel?' sel':'')+'" data-act="'+act+'" data-d="'+iso+'" title="'+esc(vs.join(', '))+'">'+d+'<span class="sr-only">. '+MONATE[m]+(vs.length===1?', 1 '+wort[0]:'')+'</span>'+(vs.length>1?'<b><span class="sr-only">, </span>'+vs.length+'<span class="sr-only"> '+wort[1]+'</span></b>':'')+'</button>'}
 return h+'</div>'}
// Kalender, Ansicht „Kalender“: links Mini-Kalender, rechts Termine für Heute/Tag, Woche, Monat (Standard) oder Jahr
const isoD=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
function kalBereich(r,t,y,m){if(r==='tag')return [t,t,fd(t)+t.slice(0,4)+(t===HEUTE?' · heute':'')];
 if(r==='woche'){const d=new Date(t+'T12:00');d.setDate(d.getDate()-(d.getDay()+6)%7);const von=isoD(d);d.setDate(d.getDate()+6);const bis=isoD(d);return [von,bis,'Woche '+fd(von)+' – '+fd(bis)+bis.slice(0,4)]}
 if(r==='jahr')return [y+'-01-01',y+'-12-31','Jahr '+y];
 return [isoD(new Date(y,m,1)),isoD(new Date(y,m+1,0)),MONATE[m]+' '+y]}
// Kalender: ein Umschalter (Liste · Woche · Monat), eine Zeile zum Blättern ‹ ›. Liste = Termine des Monats nach Tagen, Woche = 7 Tage, Monat = Monatsblatt.
function kalAnsichtHtml(){const a=['liste','woche','monat'].includes(S.calView)?S.calView:'monat',t=S.calTag||HEUTE,y=S.calM.y,m=S.calM.m,
  [von,bis,titel]=a==='woche'?kalBereich('woche',t):kalBereich('monat',t,y,m),
  ev=kalE().filter(e=>(e.ende||e.d)>=von&&e.d<=bis&&evFilter(e)).sort((p,q)=>p.d.localeCompare(q.d)||(p.von||'').localeCompare(q.von||''));
 let h='<div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:center;margin:14px 0 6px"><button class="small" data-act="calsh" data-d="-1" aria-label="'+(a==='woche'?'Vorwoche':'Vormonat')+'">&#8249;</button>'+
  '<h3 style="margin:0;text-align:center">'+titel+' · '+(ev.length?ev.length+' Termin'+(ev.length>1?'e':''):'kein Termin')+'</h3><button class="small" data-act="calsh" data-d="1" aria-label="'+(a==='woche'?'Nächste Woche':'Nächster Monat')+'">&#8250;</button></div>';
 if(a==='monat')return h+monatHtml();
 if(!ev.length)return h+'<p class="muted">In diesem Zeitraum steht nichts in den eingeblendeten Kalendern.</p>';
 [...new Set(ev.map(e=>e.d<von?von:e.d))].forEach(d=>{h+='<div class="day" data-tag="'+d+'"><h3>'+fd(d)+(d===HEUTE?' · heute':'')+'</h3>'+ev.filter(e=>(e.d<von?von:e.d)===d).map(evHtml).join('')+'</div>'});
 return h}
// Kalender: „Raum belegen“ – direkt in den Kalender „Raumbelegung“, mit Prüfung auf Doppelbelegung
// va: auch als Ort für Veranstaltungen wählbar; aus: nicht mehr wählbar. Änderbar unter Einstellungen › Räume
const RAEUME=[{n:'Saal',va:true},{n:'Gruppenraum',va:true},{n:'Hof',va:true},{n:'Küche'},{n:'Büro'}],raumAn=()=>RAEUME.filter(r=>!r.aus).map(r=>r.n),raumStd=n=>raumAn().includes(n)?n:raumAn()[0],
 raumIn=t=>RAEUME.map(r=>r.n).sort((a,b)=>b.length-a.length).find(n=>t.includes(n));
// Nr. 21/24 (R2-VA-05/-08): Prüfung nimmt auch Veranstaltungen mit Raum ohne eigene Raumbelegung mit; Abgesagtes zählt nicht
const rbAktiv=e=>!e.weg&&e.st!=='abgesagt';
function rbVon(v){return v.cal==='va'&&v.o?E.find(r=>r.cal==='rb'&&rbAktiv(r)&&r.o===v.o&&r.d===v.d&&(r.va===v.i||(r.t===v.o+': '+v.t&&(ueberlapp(r,v)||!vaDoppelt(v.t,v.d,v)))||(r.t.indexOf(v.o+': '+v.t.split(':')[0].trim())===0&&ueberlapp(r,v)))):null} // auch „Saal: Lesung (Aufbau …)“ zu „Lesung: …“
// Raumzeit mit Auf- und Abbau aus der Zeitleiste des Deals, auch für die Raumbuchung zu einer Veranstaltung (Befund 01, 31.12.2026)
const raumZl=e=>{const v=e.cal==='va'?e:E.find(x=>x.cal==='va'&&rbVon(x)===e),d=v&&DEAL[v.i];return d&&d.zl||{}};
function raumSpan(e){const z=raumZl(e),s=evSpan(e),t=s[0]-tMin(e.von),an=[z.aufbau,z.soundcheck].filter(Boolean).map(u=>t+tMin(u)),ab=z.abbau?t+tMin(z.abbau)+(tMin(z.abbau)<=tMin(e.von)?1440:0):0;return [Math.min(s[0],...an),Math.max(s[1],ab)]}
const raumTrifft=(a,b)=>{if(!a.von||!b.von)return false;const p=raumSpan(a),q=raumSpan(b);return p[0]<q[1]&&q[0]<p[1]};
const raumZeit=e=>{const z=raumZl(e);return zeitE(e)+(z.aufbau||z.soundcheck||z.abbau?' (mit Auf- und Abbau '+([z.aufbau,z.soundcheck,e.von].filter(Boolean).sort((a,b)=>tMin(a)-tMin(b))[0])+'–'+(z.abbau||e.bis||'')+')':'')};
const rbVerkn=(a,b)=>(a.cal==='rb'&&b.cal==='va'&&rbVon(b)===a)||(b.cal==='rb'&&a.cal==='va'&&rbVon(a)===b);
const rbKonflikt=x=>E.filter(e=>e!==x&&rbAktiv(e)&&e.o&&e.o===x.o&&(e.cal==='rb'||(e.cal==='va'&&!rbVon(e)))&&!rbVerkn(e,x)&&raumTrifft(e,x));
// Regel „Räume nie doppelt belegen“: an heißt, es gibt kein „Trotzdem“. Sperren geht immer, z. B. bei einem Wasserschaden
const raumZu=(k,x)=>k.some(e=>e.st==='gesperrt')||k.length>0&&regel('raum')&&!(x&&x.st==='gesperrt'),RAUM_NIE='Räume doppelt zu belegen ist in den Regeln des Vereins ausgeschaltet.',
 raumStopp=(k,o)=>{if(!regel('raum')||!k.length)return false;toast(o+' ist schon belegt: '+k.map(e=>fd(e.d)+' '+raumZeit(e)+' '+e.t).join('; ')+'. '+RAUM_NIE);return true};
const rbProj=()=>S.view==='projekt'||(S.view==='bereich'&&S.b==='kj');
function raumFormHtml(){const x=S.rbDraft||{o:raumStd(rbProj()?'Gruppenraum':'Saal'),d:S.calTag||HEUTE,von:'18:00',bis:'22:00',t:'',st:'angefragt'},vm=raumDarf(),
  sts=['angefragt'].concat(vm?['optioniert']:[],raumDarf()?['fest']:[],vm||darfIn('ht')?['gesperrt']:[]),k=S.rbWarn?rbKonflikt(x):[],gesp=k.some(e=>e.st==='gesperrt'),zu=raumZu(k,x);
 let h='<section class="panel" style="margin-top:10px"><h3 style="margin-top:0">'+(rbProj()?'Raum anfragen':'Raum belegen')+'</h3><p class="muted" style="font-size:.8125rem;margin-top:0">Für '+(modAus('vm')?'':'Vermietung, ')+'Probe, interne Nutzung oder Sperrung. Der Eintrag kommt in den Kalender „Raumbelegung“, nie auf die Webseite. Öffentliche Veranstaltungen gehören in „Veranstaltungen“.</p>';
 if(k.length)h+='<div id="rb-warn" class="box crit" style="margin-bottom:10px"><p><strong>'+(gesp?'Der Raum ist zu der Zeit gesperrt.':'Der Raum ist zu der Zeit schon belegt:')+'</strong></p>'+k.map(e=>'<p>'+fd(e.d)+' '+raumZeit(e)+' · '+esc(e.t)+' · '+(e.cal==='va'?'Veranstaltung':ST[e.st])+'</p>').join('')+
  (zu?gesp?'':'<p>'+RAUM_NIE+'</p>':'<label style="display:block;margin:8px 0">Warum trotzdem? <span class="muted">(Pflicht. Steht danach im Kalender und in der Büro-Runde.)</span><input id="rb-grund" style="width:100%" placeholder="z. B. Mit dem Chor abgesprochen, sie brauchen nur die Bühne"></label>')+
  '<div class="row"><button class="primary" data-act="rbaendern">Zeit oder Raum ändern</button>'+(zu?'':'<button data-act="rbok">Trotzdem eintragen</button>')+'</div></div>';
 h+='<form class="inline" data-form="raum"><label>Raum<select id="rb-o">'+[...new Set(raumAn().concat(x.o))].map(r=>'<option'+(r===x.o?' selected':'')+'>'+esc(r)+'</option>').join('')+'</select></label>'+
  '<label>Datum<input id="rb-d" type="date" value="'+x.d+'" required></label><label>Von<input id="rb-von" type="time" value="'+x.von+'" required></label><label>Bis<input id="rb-bis" type="time" value="'+x.bis+'" required><span id="rb-nacht" class="muted" style="font-size:.75rem" aria-live="polite">'+nachtTxt(x)+'</span></label>'+
  '<label class="grow">Wofür?<input id="rb-t" value="'+esc(x.t)+'" placeholder="z. B. Chorprobe'+(modAus('vm')?'':', Vermietung Geburtstag')+'" required>'+(S.view==='projekt'?'</label><label class="check" style="flex-direction:row;color:var(--fg);align-self:flex-end"><input id="rb-pub" type="checkbox"'+(x.pub?' checked':'')+'> Öffentlich: soll auf die Webseite':'')+(rbProj()?'':'</label><label>Gehört zu Veranstaltung (freiwillig)<select id="rb-va"><option value="">– keine –</option>'+E.filter(e=>e.cal==='va'&&!e.weg&&(e.ende||e.d)>=HEUTE).sort((a,b)=>a.d.localeCompare(b.d)).map(e=>'<option value="'+e.i+'"'+(x.va!==''&&x.va!=null&&+x.va===e.i?' selected':'')+'>'+fd(e.d)+' · '+esc(e.t)+'</option>').join('')+'</select>')+'</label>'+
  '<label>Status<select id="rb-st">'+sts.map(s=>'<option value="'+s+'"'+(s===x.st?' selected':'')+'>'+ST[s]+'</option>').join('')+'</select></label><button class="primary">Eintragen</button></form>'+
  '<p class="muted" style="font-size:.8125rem;margin-bottom:0">'+(raumDarf()?'Du darfst auch „fest gebucht“ eintragen.':'Du trägst „angefragt“ ein. Fest bucht, wer in '+raumWer()+' mitmacht.')+'</p>';
 return h+'</section>'}
// Nr. 43 (R2-VA-12): Wer nach der Warnung etwas ändert, bekommt die Warnung weg und trägt neu ein (wird dann neu geprüft); gespeichert wird immer der sichtbare Stand
document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('form[data-form="raum"]');if(!f||!S.rbWarn||!S.rbDraft)return;S.rbWarn=false;
 const w=n=>(document.getElementById('rb-'+n)||{}).value;['o','d','von','bis','t','st'].forEach(n=>{if(w(n)!==undefined)S.rbDraft[n]=w(n)});if(w('va')!==undefined)S.rbDraft.va=w('va');S.rbDraft.pub=!!(document.getElementById('rb-pub')||{}).checked;
 const k=document.getElementById('rb-warn');if(k)k.remove()});
function rbSpeichern(x){const n={cal:'rb',d:x.d,von:x.von,bis:x.bis,t:x.o+': '+x.t,o:x.o,st:x.st,i:E.length,wer:S.me};
 if(S.view==='bereich'&&S.b==='kj')n.b='kj';if(S.view==='bereich'&&S.b==='vm'&&x.st!=='gesperrt')n.b='vm';if(S.view==='projekt')n.proj=(pp().proj||[])[0];if(x.ausn)n.ausn=x.ausn;if(x.va!==''&&x.va!=null&&E[+x.va]){n.va=+x.va;if(!n.b)n.b=E[+x.va].b}E.push(n);
 // 10.12.2026 (Rückmeldung Projektkraft): Öffentliche Projekttermine landen als Aufgabe bei „Veranstaltungen“ unter „Mitmachen“; das Team legt die Veranstaltung an und gibt sie für die Webseite frei
 let pubT=null;if(x.pub&&S.view==='projekt'){n.pub=true;const f=dPlus(x.d,-14);pubT=T({t:'Öffentlich machen: '+x.t+' ('+fd(x.d)+')',b:'va',frist:f<HEUTE?HEUTE:f,notiz:'Raumanfrage von '+pn(S.me)+' (Projekt '+(n.proj||'–')+'): '+x.o+', '+fd(x.d)+' '+x.von+'–'+x.bis+' Uhr. Soll als öffentliche Veranstaltung auf die Webseite. Bitte unter „Neue Veranstaltung“ anlegen und für die Webseite freigeben; Bild, Infotext, Eintritt und Barrierefreiheit bei der Person erfragen.'});pubT.ersteller=S.me;n.pubT=pubT.id}
 Object.assign(S,{form:'',rbDraft:null,rbWarn:false,calView:'woche',calTag:x.d,calM:{y:+x.d.slice(0,4),m:+x.d.slice(5,7)-1}});S.cals.rb=1;
 toast('Eingetragen in „Raumbelegung“: '+ST[x.st]+'.'+(pubT?' Das Team bekommt die Aufgabe, daraus eine öffentliche Veranstaltung zu machen.':''));render()}
