// Ansicht: bereich

// Veranstaltungen, Reiter „Termine“: die Veranstaltungen aus dem Kalender mit kurzem Stand und Weg zu Deal und Vertrag
// Veranstaltungsliste: Filter Alle / Oeffentlich / Privat (Oezkan 11.12.2026, Weg A: privat = eigene private Termine UND Vermietungen).
// Privat = Raumbelegung ohne die Raumreservierung einer oeffentlichen Veranstaltung (gleicher Tag, gleicher Raum) und ohne Sperrungen, dazu private Termine ohne Raum mit Vorgang.
const vaPriv=e=>!!e&&!!e.t&&((e.cal==='rb'&&e.st!=='gesperrt'&&!(!e.miete&&E.some(v=>v&&v.cal==='va'&&v.d===e.d&&(!v.o||!e.o||v.o===e.o))))||(e.cal==='te'&&!!vorgangEv(e)));
const vaFilt=e=>{const f=S.vaF||'pub';return !!e&&!!e.t&&((f!=='priv'&&e.cal==='va')||(f!=='pub'&&vaPriv(e)))};
function vaFiltHtml(){const f=S.vaF||'pub',b=(k,t)=>'<button type="button" class="small'+(f===k?' primary':'')+'" data-act="vafilt" data-v="'+k+'" aria-pressed="'+(f===k)+'">'+t+'</button>';
 return '<div class="row" style="gap:6px;margin:4px 0 6px" role="group" aria-label="Welche Veranstaltungen zeigen">'+b('alle','Alle')+b('pub','Öffentlich')+b('priv','Privat')+'</div><p class="muted" style="font-size:.8125rem;margin:0 0 8px">Gezeigt: '+{pub:'öffentliche Veranstaltungen (Kalender „Veranstaltungen“, mit Webseite).',priv:'private Termine und Vermietungen (Kalender „Raumbelegung“ und private Termine ohne Raum). Raumreservierungen der öffentlichen Veranstaltungen und Sperrungen stehen nicht doppelt drin.',alle:'alle Veranstaltungen, öffentliche und private, mit Vermietungen.'}[f]+'</p>'}
function vaPrivZeile(e){const c=CAL.find(x=>x.id===e.cal)||{c:'var(--line)'},vo=vorgangEv(e),dl=canDeal(e),n='<strong>'+esc(e.t)+'</strong>';
 const x='<span class="chip">privat</span>'+(e.miete?'<span class="chip">Vermietung</span>':e.b&&e.b!=='va'&&!modAus(e.b)?'<span class="chip">'+esc(bb(e.b).name)+'</span>':'')+(e.st&&e.st!=='fest'&&ST[e.st]?'<span class="chip warn">'+ST[e.st]+'</span>':'');
 return '<div class="ev" style="--c:'+c.c+'"><time>'+fd(e.d)+(e.von?' '+e.von:'')+'</time><span class="main" style="min-width:0;flex:1">'+(vo?'<button class="go" data-act="aufgabe" data-id="'+vo.id+'">'+n+'</button>':dl?'<button class="go" data-act="deal" data-ev="'+e.i+'">'+n+'</button>':n)+(e.cal==='te'&&e.o?' <span class="muted">· '+esc(e.o)+'</span>':'')+'</span>'+x+'</div>'}
function vaTermineHtml(){const c=CAL.find(x=>x.id==='va'),alle=E.filter(vaFilt).sort((p,q)=>(p.d+(p.von||'')).localeCompare(q.d+(q.von||''))),
 kommt=alle.filter(evKommt),vorbei=alle.filter(evVorbei).reverse();
 const zeile=e=>{if(e.cal!=='va')return vaPrivZeile(e);let x='';const dl=canDeal(e),d=DEAL[e.i],g=VD[vaId(e)],vo=vorgangEv(e);
  x+=webChip(e);
  if(dl)x+=!d?'<span class="chip warn">Deal fehlt</span>':'<span class="chip'+(d.vstat==='unterschrieben'?' ok':' warn')+'">Vertrag: '+VSTAT[d.vstat]+'</span>'+vtAendChip(e,d);
  if(g&&g.gema)x+='<span class="chip'+(g.setlist==='eingereicht'?' ok':' warn')+'">Setlist: '+SETL[g.setlist]+'</span>';
  return '<div class="ev" style="--c:'+c.c+'"><time>'+fd(e.d)+(e.von?' '+e.von:'')+'</time><span class="main" style="min-width:0;flex:1">'+(vo?'<button class="go" data-act="aufgabe" data-id="'+vo.id+'"><strong>'+esc(e.t)+'</strong></button>':dl?'<button class="go" data-act="deal" data-ev="'+e.i+'"><strong>'+esc(e.t)+'</strong></button>':evModAus(e)?'<strong>'+esc(e.t)+'</strong>':'<button class="go" data-act="vgneu" data-ev="'+e.i+'">'+'<strong>'+esc(e.t)+'</strong></button>')+(e.o?' <span class="muted">· '+esc(e.o)+'</span>':'')+'</span>'+x+'</div>'+webForm(e)};
 let h='<div class="row" style="margin-bottom:6px"><span class="muted" style="flex:1">Die Veranstaltungen aus dem Kalender. Eine neue legst du mit „+ Neue Veranstaltung“ an, die App trägt sie in den Kalender ein.</span>'+(S.me?'<button class="small primary" data-act="neu" data-b="va">+ Neue Veranstaltung</button>':'')+'<button class="small" data-act="nav" data-v="kalender">Zum Kalender</button></div>';
 h+=vaFiltHtml();
 h+=kommt.length?kommt.map(zeile).join(''):'<p class="muted">'+((S.vaF||'pub')==='priv'?'Gerade ist kein privater Termin geplant.':'Gerade ist keine Veranstaltung geplant.')+'</p>';
 if(vorbei.length)h+='<details style="margin-top:14px"><summary style="cursor:pointer"><strong>Vorbei ('+vorbei.length+')</strong> <span class="muted">– zum Nacharbeiten, z. B. Setlist oder Abrechnung</span></summary>'+vorbei.map(zeile).join('')+'</details>';
 return h}
// Vermietung, Reiter „Belegungen“: alle Raumbelegungen aus dem Kalender, Vermietungen markiert, mit Stand und Knöpfen
function vmBelegHtml(){const c=CAL.find(x=>x.id==='rb'),alle=E.filter(e=>e.cal==='rb').sort((p,q)=>(p.d+(p.von||'')).localeCompare(q.d+(q.von||''))),
 kommt=alle.filter(evKommt),vorbei=alle.filter(evVorbei).reverse(),k=konflikte().filter(p=>p.some(evKommt));
 const zeile=e=>{let x='<span class="chip'+(e.st==='fest'?' ok':e.st==='gesperrt'?' crit':' warn')+'">'+ST[e.st]+'</span>';
  if(e.miete)x+='<span class="chip">Vermietung</span>';else if(e.b&&e.b!=='vm'&&!modAus(e.b))x+='<span class="chip">'+esc(bb(e.b).name)+'</span>';
  const dl=e.miete&&canDeal(e),d=DEAL[e.i],vo=vorgangEv(e);
  if(dl)x+=!d?'<span class="chip warn">Deal fehlt</span>':'<span class="chip'+(d.vstat==='unterschrieben'?' ok':' warn')+'">Mietvertrag: '+VSTAT[d.vstat]+'</span>'+vtAendChip(e,d);
  if(evKommt(e)&&(e.st==='optioniert'||e.st==='angefragt')&&raumDarf())x+='<button class="small" data-act="fest" data-i="'+e.i+'">Fest buchen</button>';
  return '<div class="ev" style="--c:'+c.c+'"><time>'+fd(e.d)+(e.von?' '+zeitE(e):'')+'</time><span class="main" style="min-width:0;flex:1">'+evNameLink(e,'<strong>'+esc(ohneRaum(e))+'</strong>')+(e.o?' <span class="muted">· '+esc(e.o)+'</span>':'')+'</span>'+x+'</div>'};
 let h='';
 if(k.length)h+='<div class="box crit" style="margin-bottom:10px">'+k.map(p=>'<p><strong>Mögliche Doppelbelegung:</strong> '+fd(p[0].d)+', '+esc(p[0].o)+': „'+esc(ohneRaum(p[0]))+'“ ('+p[0].von+'–'+p[0].bis+') und „'+esc(ohneRaum(p[1]))+'“ ('+p[1].von+'–'+p[1].bis+')'+ausnHtml(p)+'</p>').join('')+'</div>';
 h+='<div class="row" style="margin-bottom:6px"><button class="'+(S.form==='raum'?'':'primary')+'" data-act="form" data-f="raum">'+(S.form==='raum'?'Schließen':'Raum belegen')+'</button><span class="muted" style="flex:1 1 220px">Alle Räume aus dem Kalender „Raumbelegung“, auch interne Nutzung und Sperrungen. Nichts davon kommt auf die Webseite.</span></div>'+(S.form==='raum'?raumFormHtml():'');
 h+=kommt.length?kommt.map(zeile).join(''):'<p class="muted">Gerade ist kein Raum belegt.</p>';
 if(vorbei.length)h+='<details style="margin-top:14px"><summary style="cursor:pointer"><strong>Vorbei ('+vorbei.length+')</strong> <span class="muted">– zum Nacharbeiten, z. B. Abrechnung der Miete</span></summary>'+vorbei.map(zeile).join('')+'</details>';
 return h}
// Leiste „Deine Bereiche“: direkt zwischen den eigenen Bereichen wechseln (ab zwei Bereichen)
function bLeiste(id){const mine=B.filter(x=>isMem(x.id,S.me));if(mine.length<2)return '';return '<nav class="row" aria-label="Deine Bereiche" style="margin:-4px 0 12px;gap:6px;flex-wrap:wrap"><span class="muted" style="font-size:.8125rem">Deine Bereiche:</span>'+mine.map(x=>x.id===id?'<span class="chip ok" aria-current="page">'+esc(x.name)+'</span>':'<button class="chip" data-act="bereich" data-b="'+x.id+'">'+esc(x.name)+'</button>').join('')+'</nav>'}
function vBereich(){const b=bb(S.b),me=S.me,mem=M.filter(m=>m.b===b.id);
 let h='<div class="wrap">'+(zg()==='einsatz'?'':'<div class="crumb">'+(S.berVon&&(VON_N[S.berVon.v]||S.berVon.v==='aufgabe'||S.berVon.v==='deal')&&S.berVon.v!=='bereiche'?vonCrumb(S.berVon):'<button class="link" data-act="nav" data-v="bereiche">Bereiche</button>')+' › '+esc(b.name)+'</div>')+'<h1>'+esc(b.name)+'</h1>'+bLeiste(b.id)+(b.id==='ft'&&canFt()?'<p><button class="primary" data-act="ftopen">Einsätze: Speisekarte, Einkauf, Kasse</button></p>':'')+(b.id==='bg'?'<p><button class="primary" data-act="bar">Getränke: Karte, Rezepte, Lager</button></p>':'');
 const pending=mem.find(m=>m.p===me&&m.status==='angefragt');
 if(!canSee(b.id)){
  return h+'<div class="box"><p><strong>Diesen Bereich sehen nur Mitglieder und Admins.</strong> Die Aufgaben liegen in einem eigenen, geschützten Bereich.</p>'+
  (pending?'<p>Deine Anfrage ist gestellt. Ein Admin bestätigt sie und gibt dir den Zugang.</p>':'<p>Du kannst beitreten. Weil der Bereich sensibel ist, bestätigt ein Admin den Beitritt.</p><div class="row"><button class="primary" data-act="join" data-b="'+b.id+'">Beitritt anfragen</button><button data-act="join" data-b="'+b.id+'" data-r="Vertretung">Als Vertretung anfragen</button></div>')+'</div></div>';}
 const z=mem.filter(m=>m.status==='aktiv'),fin=b.id==='fi';let k='';
 k+='<div class="row"><span class="muted">Zuständig:</span>'+(z.filter(m=>m.r==='zuständig').map(m=>'<span class="chip">'+esc(pn(m.p))+'</span>').join('')||'<span class="chip crit">niemand</span>')+
 '<span class="muted">Vertretung:</span>'+(z.filter(m=>m.r==='Vertretung').map(m=>'<span class="chip">'+esc(pn(m.p))+'</span>').join('')||'<span class="chip warn">fehlt</span>')+
 mem.filter(m=>m.status==='gefragt').map(m=>'<span class="chip">'+esc(pn(m.p))+' gefragt</span>').join('')+
 (isMem(b.id,me)?'<span class="chip ok">Du bist dabei'+(mem.some(m=>m.p===me&&m.status==='aktiv'&&m.r==='Vertretung')?' (Vertretung)':'')+'</span><button class="small" data-act="form" data-f="vertr">Vertretung anfragen</button><button class="small" data-act="form" data-f="verlassen">Bereich verlassen</button>':'<button class="primary small" data-act="join" data-b="'+b.id+'">Beitreten</button><button class="small" data-act="join" data-b="'+b.id+'" data-r="Vertretung">Als Vertretung beitreten</button>')+'</div>'+(isMem(b.id,me)?'':'<p class="muted" style="font-size:.8125rem;margin:6px 0 0"><strong>Beitreten:</strong> Du machst im Bereich mit und kümmerst dich um seine Aufgaben. <strong>Als Vertretung:</strong> Du springst ein, wenn die Zuständigen nicht da sind.'+(b.s?' Bei diesem Bereich bestätigt ein Admin den Beitritt noch.':'')+'</p>');
 if(S.form==='vertr'&&isMem(b.id,me)){const frei=P.filter(p=>!mem.some(m=>m.p===p.id)&&zg(p.id)==='team');
  k+='<div class="box" style="margin-top:10px">'+(frei.length?'<form class="inline" data-form="vfrag" data-b="'+b.id+'"><label>Wen fragst du?<select id="vf-p">'+frei.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select></label><button class="primary">Anfragen</button></form><p class="muted" style="font-size:.8125rem">Die Person sieht die Anfrage bei sich unter „Aufgaben“ und sagt zu oder ab. Wer zusagt, ist Vertretung.</p>':'<p>Alle im Team sind schon in diesem Bereich.</p>')+'</div>';}
 if(S.form==='verlassen'){const rest=M.filter(m=>m.b===b.id&&m.p!==me&&m.status==='aktiv'&&m.r==='zuständig'),offen=A.filter(a=>a.b===b.id&&a.p===me&&open(a));
  k+='<div class="box" style="margin-top:10px"><p><strong>Bereich „'+esc(b.name)+'“ wirklich verlassen?</strong></p>'+
  (rest.length?'':'<p>Danach ist <strong>niemand mehr zuständig</strong>. Das erscheint in der Übersicht für die Runde.</p>')+
  (offen.length?'<p>Deine <strong>'+offen.length+' offenen Aufgaben</strong> hier werden frei. Sie erscheinen in der Runde unter „Noch frei“, damit jemand anderes sie übernimmt.</p>':'')+
  (b.s?'<p>Ein Admin entfernt danach deinen Zugang zur geschützten Seite.</p>':'')+
  '<div class="row"><button class="primary" data-act="leave" data-b="'+b.id+'">Ja, verlassen</button><button data-act="form" data-f="verlassen">Abbrechen</button></div></div>';}
 // Finanzen, Veranstaltungen und Vermietung: Arbeit zuerst, Team hinten (Handy: kein langer Kopf über jedem Reiter)
 const vaB=b.id==='va',vmB=b.id==='vm',az=fin||vaB||vmB;
 if(fin)h+='<div class="box '+(z.some(m=>m.r==='Vertretung')?'':'crit')+'" style="margin:10px 0"><strong>Finanzen: Admin und Mitglied sind getrennt.</strong><br><span class="muted">Aktive Finanzmitglieder erhalten automatisch Adminrechte. Alex ist unabhängig davon Admin.</span>'+(!z.some(m=>m.r==='Vertretung')?'<br><strong>Risiko: Für Finanzen fehlt eine Vertretung.</strong>':'')+'</div>';
 if(!az)h+=k;
 h+='<div class="tabs" role="tablist">'+(fin?[['cockpit','Cockpit'],['geld','Geld'],['rechnungen','Rechnungen']].concat(modAus('fm')?[]:[['fp','Förderprojekte']]).concat([['aufgaben','Aufgaben im Bereich'],['ablaeufe','Abläufe'],['gema','GEMA & KSK'],['leute','Team']]):vaB?[['termine','Termine']].concat(modAus('vm')?[['belegung','Belegungen']]:[]).concat([['aufgaben','Aufgaben im Bereich'],['ablaeufe','Abläufe']]).concat(darfIn('va')||darfIn('fi')?[['gema','GEMA & KSK']]:[]).concat(wz()&&!modAus('oe')?[['presse','Sharepics']]:[]).concat([['leute','Team']]):vmB?[['belegung','Belegungen'],['aufgaben','Aufgaben im Bereich'],['ablaeufe','Abläufe'],['leute','Team']]:[['aufgaben','Aufgaben im Bereich']].concat(b.id==='fm'&&fpDarf()?[['fp','Projekte & Budget']]:[]).concat(b.id==='mi'?[['verein','Vereinsmitglieder']].concat(wz()?[['foerder','Fördermitglieder']]:[]):b.id==='pe'?(wz()?[['nw','Nachweise'],['fz','Führungszeugnisse']]:[]).concat(zg()==='team'?[['ehr','Ehrenamtliche']]:[]).concat([['stz','Stundenzettel']]).concat(isAdm(S.me)?[['zugang','Zugänge']]:[]):b.id==='kj'&&wz()?[['anw','Anwesenheit']]:b.id==='ht'?[['prf','Prüfungen']]:[]).concat([['ablaeufe','Abläufe und Checklisten'],['leute','Mitwirkende']])).map((t,_,TL)=>'<button role="tab" aria-selected="'+(t[0]===(TL.some(x=>x[0]===S.tab)?S.tab:TL[TL.length-1][0]))+'" data-act="tab" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
 if(fin&&S.tab==='cockpit'){h+=vFinanzCockpit();
 }else if(fin&&S.tab==='geld'){h+=finHtml();
 }else if(fin&&S.tab==='rechnungen'){h+=rechnungenHtml();
 }else if(vaB&&S.tab==='termine'){h+=vaTermineHtml();
 }else if((vmB||(vaB&&modAus('vm')))&&S.tab==='belegung'){h+=vmBelegHtml();
 }else if((fin||vaB)&&S.tab==='gema'){h+=gemaHtml();
 }else if(b.id==='pe'&&S.tab==='nw'){h+=nwHtml();
 }else if(b.id==='pe'&&S.tab==='ehr'){h+=ehrHtml();
 }else if(b.id==='pe'&&S.tab==='zugang'&&isAdm(S.me)){h+=zugangHtml();
 }else if(vaB&&S.tab==='presse'&&wz()&&!modAus('oe')){h+=presseHtml();
 }else if((b.id==='fm'||fin)&&S.tab==='fp'&&fpDarf()){h+=fpHtml();
 }else if(b.id==='ht'&&S.tab==='prf'){h+=prfListeHtml();
 }else if(S.tab==='aufgaben'){
  const top=A.filter(a=>a.b===b.id&&!a.parent),op=top.filter(open).sort((x,y)=>(x.frist||'9').localeCompare(y.frist||'9')),zu=top.filter(a=>!open(a)),teil=A.filter(a=>a.b===b.id&&a.parent&&open(a)).sort((x,y)=>(x.frist||x.datum||'9').localeCompare(y.frist||y.datum||'9'));
  h+='<div class="row" style="margin-bottom:10px"><button class="primary" data-act="neu" data-b="'+b.id+'">'+(NV_VA(b.id)?'+ Neue Veranstaltung':'Neuer Vorgang aus Ablauf')+'</button><button data-act="form" data-f="neueAufgabe">Einzelne Aufgabe anlegen</button></div>';
  if(S.form==='neueAufgabe')h+=formNeueAufgabe(b.id,null);
  if(b.id==='ht')h+=htMeldHtml();
  h+='<section class="panel"><h3>Offen ('+op.length+')</h3>'+(op.length?'<ul class="list">'+op.map(a=>aItem(a)).join('')+'</ul>':'<p class="muted">'+(teil.length?'Keine einzelnen Aufgaben offen.':'Nichts offen.')+'</p>')+
   (teil.length?'<details style="margin-top:8px"'+(op.length?'':' open')+'><summary style="cursor:pointer;padding:8px 0"><strong>Dazu '+teil.length+(teil.length===1?' offene Teilaufgabe':' offene Teilaufgaben')+'</strong> aus Veranstaltungen und Vorgängen</summary><ul class="list">'+teil.map(a=>aItem(a,true)).join('')+'</ul></details>':'')+'</section>';
  if(zu.length)h+='<section class="panel" style="margin-top:12px"><h3>Erledigt und abgesagt ('+zu.length+')</h3><ul class="list">'+zu.map(a=>aItem(a)).join('')+'</ul></section>';
 }else if(S.tab==='ablaeufe'){
  const vs=VL.filter(v=>v.b===b.id);
  h+='<p class="sub">Jede Person im Team darf die Abläufe ergänzen. Neue Vorgänge übernehmen die Schritte, Einsätze und die Packliste von selbst.</p>';
  if(!vs.length)h+='<div class="box"><p>Für diesen Bereich gibt es noch keinen Ablauf. Leg einen an. Die erste Fassung kann die KI aus euren Erfahrungen entwerfen.</p><button data-act="neueVorlage" data-b="'+b.id+'">Ablauf anlegen</button></div>';
  vs.forEach(v=>{h+='<section class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+esc(v.name)+'</h3><button class="small primary" data-act="neu" data-b="'+b.id+'" data-v="'+v.id+'">Vorgang daraus starten</button></div>';
   ['Schritt','Einsatz','Anforderung','Packliste','Tipp'].forEach(typ=>{const it=v.items.filter(i=>i.typ===typ);if(!it.length)return;
    h+='<h3 style="margin-top:12px">'+({Schritt:'Schritte',Einsatz:'Einsätze vor Ort',Anforderung:'Vorher klären',Packliste:'Packliste',Tipp:'Tipps und Fallstricke'})[typ]+'</h3>'+
    (typ==='Schritt'?'<ol style="margin:0;padding-left:20px">':'<ul style="margin:0;padding-left:20px">')+it.map(i=>'<li>'+esc(i.t)+' <span class="muted" style="font-size:.75rem">('+(typeof i.tg==='number'?(i.tg<0?-i.tg+(i.tg===-1?' Tag vorher':' Tage vorher'):i.tg===0?'am Tag':i.tg+(i.tg===1?' Tag danach':' Tage danach'))+', ':'')+'ergänzt von '+esc(pn(i.von))+')</span></li>').join('')+(typ==='Schritt'?'</ol>':'</ul>')});
   h+='<form class="inline" data-form="punkt" data-v="'+v.id+'"><label>Art<select id="pt-typ-'+v.id+'"><option>Schritt</option><option>Einsatz</option><option>Anforderung</option><option>Packliste</option><option>Tipp</option></select></label><label class="grow">Neuer Punkt<input id="pt-text-'+v.id+'" required placeholder="z. B. Verlängerungskabel"></label><button>Ergänzen</button></form></section>'});
 }else if(b.id==='mi'&&(S.tab==='verein'||S.tab==='foerder')){h+=mgHtml(S.tab);
 }else if(b.id==='pe'&&S.tab==='fz'){h+=fzHtml();
 }else if(b.id==='pe'&&S.tab==='stz'){h+=stzHtml();
 }else if(b.id==='kj'&&S.tab==='anw'){h+=anwHtml();
 }else{
  if(az)h+=k.replace('<div class="row">','<div class="row" style="margin-bottom:12px">');
  h+='<div class="panel scroll"><table><thead><tr><th>Person</th><th>Rolle</th><th>Seit</th><th>Stand</th></tr></thead><tbody>'+
  mem.map(m=>'<tr><td>'+esc(pn(m.p))+'</td><td>'+m.r+'</td><td>'+fd(m.seit)+'</td><td>'+(m.status==='aktiv'?'aktiv':'<span class="chip warn">'+(m.status==='gefragt'?'gefragt, wartet auf Zusage':'wartet auf Bestätigung')+'</span>'+(m.status==='angefragt'?(isAdm(S.me)?' <button class="small primary" data-act="bestaetigen" data-b="'+m.b+'" data-p="'+m.p+'">Bestätigen</button>':' <span class="muted" style="font-size:.8125rem">Admin bestätigt</span>'):''))+'</td></tr>').join('')+'</tbody></table>'+
  '<p class="muted" style="font-size:.8125rem">Bereiche behält man dauerhaft, bis man selbst wechseln will. Wer beitritt, ist zuständig. Bei Finanzen, Personal und Mitglieder bestätigt ein Admin den Beitritt.</p></div>';
 }
 return h+'</div>'}
// Kinder und Jugend: Anwesenheit nur als Zahlen je Termin (Stufe 2 – erst klären). Namen, Notfallkontakte, Einverständnisse bleiben auf Papier.
function anwHtml(){const ts=E.filter(e=>e.b==='kj'&&e.cal==='rb').sort((x,y)=>y.d.localeCompare(x.d)),da=ts.filter(e=>e.anw),sk=da.reduce((s,e)=>s+e.anw.k,0);
 let h='<div class="row" style="margin-bottom:10px"><button class="'+(S.form==='raum'?'':'primary')+'" data-act="form" data-f="raum">'+(S.form==='raum'?'Schließen':'Raum anfragen')+'</button></div>'+(S.form==='raum'?raumFormHtml():'');
 h+='<div class="box" style="margin-bottom:12px"><p style="margin:0;font-size:.8125rem"><strong>Nur Zahlen.</strong> Je Termin steht hier nur, wie viele Kinder und Jugendliche und wie viele Betreuende da waren. Namen, Notfallkontakte und Einverständnisse der Eltern bleiben auf Papier.</p></div>';
 h+='<section class="panel"><h3>Termine ('+ts.length+')</h3>'+(ts.length?'<ul class="list">'+ts.map(e=>{const a=e.anw,vor=e.d<=HEUTE;
  return '<li><div class="main"><strong>'+fd(e.d)+' · '+esc(e.t.replace(/^[^:]*:\s*/,''))+'</strong><div class="muted" style="font-size:.8125rem">'+(a?a.k+' Kinder und Jugendliche · '+a.bt+' Betreuende · eingetragen von '+esc(pn(a.von)):vor?'noch nicht eingetragen':'nach dem Termin eintragen')+'</div>'+
  (vor?'<form class="inline" data-form="anw" data-i="'+e.i+'" style="margin-top:6px"><label>Kinder<input id="anw-k-'+e.i+'" type="number" min="0" required style="width:80px" value="'+(a?a.k:'')+'"></label><label>Betreuende<input id="anw-b-'+e.i+'" type="number" min="0" required style="width:80px" value="'+(a?a.bt:'')+'"></label><button class="small">Speichern</button></form>':'')+'</div></li>'}).join('')+'</ul>':'<p class="muted">Keine Termine. Termine kommen aus der Raumbelegung mit Bereich Kinder und Jugend.</p>')+
  '<p style="margin:10px 0 0"><strong>Zusammen: '+sk+' Kinder und Jugendliche an '+da.length+' Termin'+(da.length===1?'':'en')+'</strong></p></section>';
 return h}
// § 72a SGB VIII: Eintrag bleibt nach Ende der Taetigkeit bei Personal, spaetestens 3 Monate danach loeschen (Probelauf Lena 05.12.2026)
const fzLoesch=e=>{const x=new Date(e+'T12:00:00');x.setMonth(x.getMonth()+3);return x.toISOString().slice(0,10)},fzD=x=>fd(x)+x.slice(0,4);
function fzHtml(){const akt=FZ.filter(f=>!f.ende),alt=FZ.filter(f=>f.ende),frei=P.filter(p=>!akt.some(f=>f.p===p.id));
 let h='<div class="box" style="margin-bottom:12px"><p style="margin:0;font-size:.8125rem"><strong>Nur „eingesehen am“.</strong> Wer mit Kindern und Jugendlichen arbeitet, zeigt ein erweitertes Führungszeugnis (§ 72a SGB VIII). Die App speichert nur, wer es wann eingesehen hat. Kein Zeugnis, keine Kopie, kein Inhalt: Die Person behält ihr Zeugnis.</p></div>';
 h+='<section class="panel"><h3>Arbeit mit Kindern und Jugendlichen ('+akt.length+')</h3>'+(akt.length?'<ul class="list">'+akt.map(f=>'<li><div class="main"><strong>'+esc(pn(f.p))+'</strong><div class="muted" style="font-size:.8125rem">'+(f.am?'eingesehen am '+fd(f.am)+f.am.slice(0,4)+' von '+esc(pn(f.von)):'noch nicht eingesehen')+'</div></div><div class="row">'+(f.am?'<span class="chip ok">eingesehen</span>':'<span class="chip crit">fehlt</span>')+'<button class="small" data-act="fzok" data-p="'+f.p+'">Heute eingesehen</button><button class="small" data-act="fzende" data-p="'+f.p+'">Tätigkeit beendet</button></div></li>').join('')+'</ul>':'<p class="muted">Niemand eingetragen.</p>');
 if(frei.length)h+='<form class="inline" data-form="fzneu" style="margin-top:8px"><label>Person dazunehmen<select id="fz-p">'+frei.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select></label><button>Dazunehmen</button></form>';
 h+='<p class="muted" style="font-size:.8125rem;margin:8px 0 0">„Tätigkeit beendet“ drücken, wenn die Person nicht mehr mit Kindern arbeitet. Der Eintrag bleibt bei Personal erhalten.</p></section>';
 if(alt.length)h+='<section class="panel" style="margin-top:12px"><h3>Tätigkeit beendet ('+alt.length+')</h3><p class="muted" style="font-size:.8125rem;margin-top:0">Nach § 72a SGB VIII muss der Eintrag spätestens 3 Monate nach dem Ende der Tätigkeit gelöscht werden. Die App erinnert daran.</p><ul class="list">'+alt.map(f=>{const lo=fzLoesch(f.ende),faellig=lo<=HEUTE;return '<li><div class="main"><strong>'+esc(pn(f.p))+'</strong><div class="muted" style="font-size:.8125rem">'+(f.am?'eingesehen am '+fzD(f.am)+' von '+esc(pn(f.von)):'nicht eingesehen')+' · Tätigkeit beendet am '+fzD(f.ende)+' · löschen bis '+fzD(lo)+'</div></div><div class="row">'+(faellig?'<span class="chip crit">jetzt löschen</span>':'<span class="chip">aufbewahren</span>')+'<button class="small" data-act="fzweg" data-p="'+f.p+'">Löschen</button></div></li>'}).join('')+'</ul></section>';
 return h}
// Austritt: wer ausgetreten ist, zaehlt nicht mehr mit, bleibt aber unter „Ehemalige“ nachvollziehbar (Probelauf Lena 05.12.2026)
function mgHtml(g){const F=g==='foerder',L=MG.filter(m=>m.g===g&&!(m.aus&&m.aus<=HEUTE)),EX=MG.filter(m=>m.g===g&&m.aus&&m.aus<=HEUTE),e=S.form==='mg'?(MG.find(m=>m.id===S.mgEdit)||{g}):null;
 let h='<p class="sub">'+(F?'Fördermitglieder unterstützen den Verein mit Geld. Sie haben kein Stimmrecht und kein Mitspracherecht. Einmal im Jahr bekommen sie ein Dankesschreiben mit Einladung zu einer Feier.':'Vereinsmitglieder haben Stimmrecht und nehmen an der Mitgliederversammlung teil.')+'</p>';
 h+='<div class="box" style="margin-bottom:12px"><p style="margin:0;font-size:.8125rem"><strong>Geschützte Daten.</strong> In der echten App liegt diese Liste in einer geschützten Tabelle. Nur wer im Bereich Mitglieder zuständig ist, sieht sie. Die Büro-KI öffnet sie nicht. <span class="nurentw">Nur im Entwurf</span> Hier stehen nur erfundene Beispiele.</p></div>';
 h+='<div class="row" style="margin-bottom:10px"><button class="primary" data-act="mgEdit" data-id="0">'+(F?'Fördermitglied':'Vereinsmitglied')+' anlegen</button></div>';
 if(e)h+='<form class="inline panel" data-form="mg" data-g="'+g+'" style="margin-bottom:12px"><strong style="flex-basis:100%">'+(e.id?'Bearbeiten: '+esc(e.name):'Neu')+'</strong>'+
  '<label class="grow">Name<input id="mg-name" required value="'+esc(e.name||'')+'"></label><label class="grow">Anschrift<input id="mg-adr" value="'+esc(e.adr||'')+'"></label>'+
  '<label>E-Mail<input id="mg-mail" type="email" value="'+esc(e.mail||'')+'"></label><label>Telefon (freiwillig)<input id="mg-tel" value="'+esc(e.tel||'')+'"></label><label>Mitglied seit<input id="mg-seit" type="date" value="'+(e.seit||HEUTE)+'"></label>'+(e.id?'<label>Ausgetreten am (leer = noch Mitglied)<input id="mg-aus" type="date" value="'+(e.aus||'')+'"></label>':'')+
  (F?'<label>Fördersumme (€)<input id="mg-summe" type="number" min="0" step="0.01" required value="'+(e.summe||'')+'"></label><label>Intervall<select id="mg-iv">'+Object.keys(IV).map(k=>'<option'+(e.iv===k?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'+(e.id?'<label>Neuer Betrag gilt ab (nur bei Änderung)<input id="mg-ab" type="date" value="'+HEUTE+'"></label>':'')
   :'<label>Position<select id="mg-pos">'+POS.map(p=>'<option'+(e.pos===p?' selected':'')+'>'+p+'</option>').join('')+'</select></label>')+
  '<button class="primary">Speichern</button><button type="button" data-act="mgEdit" data-id="-1">Abbrechen</button></form>';
 const jahr=L.reduce((s,m)=>s+(m.summe||0)*(IV[m.iv]||0),0);
 h+='<div class="panel scroll"><table><thead><tr><th>Name</th><th>Anschrift</th><th>E-Mail</th><th>Telefon</th><th>Seit</th>'+(F?'<th>Fördersumme</th><th>Intervall</th><th>Im Jahr</th>':'<th>Position</th>')+'<td></td></tr></thead><tbody>'+
 L.map(m=>'<tr><td>'+esc(m.name)+(m.aus?' <span class="chip warn">tritt aus am '+dLang(m.aus)+'</span>':'')+'</td><td>'+esc(m.adr||'–')+'</td><td>'+esc(m.mail||'–')+'</td><td>'+esc(m.tel||'–')+'</td><td>'+dLang(m.seit)+'</td>'+
  (F?'<td>'+eur(m.summe)+'</td><td>'+m.iv+'</td><td>'+eur(m.summe*IV[m.iv])+'</td>':'<td>'+esc(m.pos)+'</td>')+
  '<td><button class="small" data-act="mgEdit" data-id="'+m.id+'">Bearbeiten</button></td></tr>').join('')+'</tbody></table>'+
 '<p class="muted" style="font-size:.8125rem">'+L.length+' '+(F?(L.length===1?'Fördermitglied':'Fördermitglieder')+' · zusammen '+eur(jahr)+' im Jahr':(L.length===1?'Vereinsmitglied':'Vereinsmitglieder')+' mit Stimmrecht')+'</p></div>';
 if(F)h+=beiHtml();
 if(EX.length)h+='<details class="panel" style="margin-top:12px"><summary>Ehemalige ('+EX.length+')</summary><div class="scroll"><table><thead><tr><th>Name</th><th>Seit</th><th>Ausgetreten</th><td></td></tr></thead><tbody>'+EX.map(m=>'<tr><td>'+esc(m.name)+'</td><td>'+dLang(m.seit)+'</td><td>'+dLang(m.aus)+'</td><td><button class="small" data-act="mgEdit" data-id="'+m.id+'">Bearbeiten</button></td></tr>').join('')+'</tbody></table></div><p class="muted" style="font-size:.8125rem">Zählen nicht mehr mit. Wie lange die Daten aufbewahrt werden, legt die Runde fest.</p></details>';
 return h}
// Nr. 41 (R2-VA-10): Datum wie der Vorgang, wenn der noch kommt, sonst in einer Woche
function formNeueAufgabe(b,parent){const pa=parent&&A.find(x=>x.id===+parent),pd=pa?(pa.ev!=null&&E[pa.ev]?E[pa.ev].d:pa.frist)||'':'',dv=pd>=HEUTE?pd:dPlus(HEUTE,7);return '<form class="inline panel" data-form="aufgabe" data-b="'+b+'" data-parent="'+(parent||'')+'" style="margin-bottom:12px">'+
 '<label class="grow">Was ist zu tun?<input id="na-t" required></label><label>Art<select id="na-art">'+ARTEN.map(x=>'<option>'+x+'</option>').join('')+'</select></label><label class="grow">Checkliste (optional)<input id="na-k" placeholder="Punkte mit ; trennen, z. B. Lampe; Schalter"></label>'+
 '<label>Bis wann / am<input id="na-d" type="date" value="'+dv+'"></label><label class="check"><input id="na-of" type="checkbox" onchange="document.getElementById(\'na-d\').disabled=this.checked"> ohne Frist</label><div style="display:flex;gap:8px;align-items:flex-end;min-width:0"><label style="flex:1;min-width:0">Von<input id="na-von" type="time" value="14:00"></label><label style="flex:1;min-width:0">Bis<input id="na-bis" type="time" value="16:00"></label></div>'+
 '<button class="primary">Anlegen</button><span class="muted" style="font-size:.75rem;flex-basis:100%">Von und Bis gelten nur für Einsätze und Theke.</span></form>'}
