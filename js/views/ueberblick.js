// Ansicht: Überblick (Dashboard, Özkan 28.12.2026). Rechner: eigene Seite im Menü. Handy: Reiter auf der Startseite.
// Zeigt nur, was zu tun ist oder fehlt. Keine Zähler ohne Folge, keine Geldbeträge aus der Kasse, kein Urlaub anderer.
const UEB_TAGE=21;
// Reine Mitteilungen gehören in „Nachrichten“, nicht in „Jetzt zu tun“
const UEB_INFO=/hat deine Aufgabe übernommen|hat statt dir|hilft dir: |kann gerade nicht helfen|hat deine Teilaufgabe entfernt|ist ausgezahlt|Dein Stundenzettel wartet|Personal hat deinen Stundenzettel .* bestätigt|ist erstattet|ist bezahlt|hat den Foodtruck/;
// Reihenfolge: erst wo jemand auf Antwort wartet, dann Überfälliges, Geld und Fristen, zuletzt Erinnerungen
const UEB_RANG=[[/braucht Hilfe: |^Neue Einsatzanfrage|^Neue Anfrage|^Beitrittsanfrage/,0],[/^Ersatz gesucht|hat abgesagt: |zurückgegeben|Ausstempeln vergessen|abgelaufen/,2],[/Kasse abrechnen|überweisen: |erstatten: |zur Auszahlung|^Neuer Stundenzettel|Verbrauchsrechnung/,3],[/Übergabe|in deinem Urlaub|in deinen Urlaub/,4],[/^Frist naht|^Bald dein/,5]];
function uebJetzt(){const me=S.me,ges=new Set(),L=[],off='<button class="small" data-act="';
 M.filter(m=>m.p===me&&m.status==='gefragt').forEach(m=>L.push({r:0,go:'data-act="bereich" data-b="'+m.b+'"',t:'Vertretung für '+bb(m.b).name,u:'Neue Anfrage',k:'<button class="small primary" data-act="vzusage" data-b="'+m.b+'" data-z="ja">Zusagen</button>'+off+'vzusage" data-b="'+m.b+'" data-z="nein">Absagen</button>'}));
 A.filter(a=>a.p===me&&over(a)&&a.z!=='angefragt').forEach(a=>{ges.add(a.id);L.push({r:1,f:a.frist,go:'data-act="aufgabe" data-id="'+a.id+'"',t:a.t,u:'<strong class="ueb-rot">überfällig seit '+fd(a.frist)+'</strong>',k:erlKnopf(a,true)})});
 hinweise().filter(x=>hOk(x.a)&&!UEB_INFO.test(x.t)).map(x=>({x,r:(UEB_RANG.find(y=>y[0].test(x.t))||[0,6])[1]})).sort((p,q)=>p.r-q.r).forEach(({x,r})=>{const id=x.a.id,echt=typeof id==='number';
  // je Aufgabe nur eine Zeile; Meldungen mit eigenem Ziel (z. B. Stundenzettel) zählen einzeln
  const key=x.ziel?x.k:id;if(ges.has(key))return;ges.add(key);
  const i=x.t.indexOf(': '),kopf=i>0?x.t.slice(0,i):'',t=(i>0?x.t.slice(i+2):x.t).replace(/ – (bitte abgeben|abgeben\?)$/,''),go='data-act="hinweis" data-id="'+id+'" data-k="'+esc(x.k)+'"'+(x.ziel?' data-ziel="'+esc(JSON.stringify(x.ziel))+'"':'');
  let k='<button class="small" '+go+' aria-label="Öffnen: '+esc(t)+'">Öffnen</button>';const hi=echt?x.a.hilfe.findIndex(y=>y.an===me&&y.st==='offen'):-1;
  if(/braucht Hilfe: /.test(x.t)&&hi>=0)k='<button class="small primary" data-act="hilfe" data-id="'+id+'" data-i="'+hi+'" data-z="hilft">Ich helfe</button>'+off+'hilfe" data-id="'+id+'" data-i="'+hi+'" data-z="nein">Kann gerade nicht</button>';
  else if(echt&&!x.ziel&&x.a.p===me&&x.a.z==='angefragt')k='<button class="small primary" data-act="zusage" data-id="'+id+'" data-z="zugesagt">Zusagen</button>'+off+'zusage" data-id="'+id+'" data-z="abgesagt">Absagen</button>';
  else if(/^Frist naht/.test(x.t))k=erlKnopf(x.a,true)||k;
  L.push({r,f:x.a.frist||'9',go,t,u:esc(kopf),k})});
 return L.sort((p,q)=>p.r-q.r||String(p.f||'').localeCompare(String(q.f||'')))}
const uebZeile=x=>'<li><div class="ueb-tx"><button class="go" '+x.go+'>'+esc(x.t)+'</button>'+(x.u?'<span class="ueb-u">'+x.u+'</span>':'')+'</div><div class="ueb-kn">'+x.k+'</div></li>';
// Je Bereich nur Auffälliges: [Text, Reiter, rot?]
function uebBereich(b){const F=[],bis=dPlus(HEUTE,14),L=A.filter(a=>a.b===b&&open(a)),z=(n,eins,viele,tab,rot)=>{if(n)F.push([n+' '+(n===1?eins:viele),tab,rot])},H=f=>hinweise().filter(x=>f.test(x.t)).length;
 z(L.filter(over).length,'Aufgabe überfällig','Aufgaben überfällig','aufgaben',1);
 z(L.filter(a=>isEinsatz(a)&&ohneP(a)&&a.datum>=HEUTE&&a.datum<=bis).length,'Schicht frei','Schichten frei','aufgaben');
 z(L.filter(a=>!isEinsatz(a)&&!a.kasse&&!a.rechnung&&ohneP(a)&&a.frist>=HEUTE&&a.frist<=dPlus(HEUTE,7)).length,'Aufgabe ohne Person','Aufgaben ohne Person','aufgaben');
 if(b==='vm'){const R=E.filter(e=>e.cal==='rb'&&!e.weg&&evKommt(e));z(R.filter(e=>e.st==='angefragt'||e.st==='optioniert').length,'Belegung nicht bestätigt','Belegungen nicht bestätigt','belegung');
  z(R.filter(e=>e.miete&&e.st!=='abgesagt'&&(DEAL[e.i]||{}).vstat!=='unterschrieben').length,'Mietvertrag nicht unterschrieben','Mietverträge nicht unterschrieben','belegung')}
 if(b==='fi'){z(L.filter(a=>a.kasse).length,'Kasse abrechnen','Kassen abrechnen','aufgaben');z(BEL.filter(belOffen).length,'Beleg zu prüfen','Belege zu prüfen','geld');z(H(/^Rechnung überweisen/),'Rechnung überweisen','Rechnungen überweisen','geld');z(H(/^Auslage erstatten/),'Auslage erstatten','Auslagen erstatten','geld');z(H(/zur Auszahlung/),'Stundenzettel auszahlen','Stundenzettel auszahlen','geld')}
 if(b==='fm')L.filter(a=>a.fproj&&!(FP[a.fproj]||{}).ab&&a.frist>=HEUTE&&a.frist<=dPlus(HEUTE,28)).forEach(a=>F.push(['Nachweis „'+fpKurz(a.fproj)+'“ bis '+fd(a.frist),'fp']));
 if(b==='pe'){z(H(/^Neuer Stundenzettel/),'Stundenzettel zu bestätigen','Stundenzettel zu bestätigen','stz');z(H(/^Belehrung im Verein/),'Belehrung auffrischen','Belehrungen auffrischen','nw');z(H(/^Führungszeugnis-Eintrag/),'Führungszeugnis-Eintrag löschen','Führungszeugnis-Einträge löschen','fz')}
 if(b==='ht'){const Q=INV.filter(x=>x.pr).concat(PRFH);z(Q.filter(x=>x.pr<HEUTE).length,'Prüfung überfällig','Prüfungen überfällig','prf',1);z(Q.filter(x=>x.pr>=HEUTE&&x.pr<=dPlus(HEUTE,30)).length,'Prüfung bald fällig','Prüfungen bald fällig','prf')}
 if(b==='ft')z(E.filter(e=>e.b==='ft'&&e.anf!=null&&e.st==='angefragt'&&!e.weg&&evKommt(e)).length,'Anfrage offen','Anfragen offen','aufgaben');
 return F}
// Was fehlt bis zum Termin? Nur für Bereiche, die mit Veranstaltungen zu tun haben
const uebVaDarf=()=>['va','bg','ft','oe'].some(b=>!modAus(b)&&isMem(b,S.me));
function uebFehlt(e){const allein=E.filter(x=>x.cal==='va'&&!x.weg&&x.d===e.d).length===1,tag=e.d.slice(8)+'.'+e.d.slice(5,7)+'.',K=evAufg(e).filter(a=>open(a)&&canSee(a.b)&&(allein||a.t.indexOf(tag)>=0)),F=[];
 const s=K.filter(k=>isEinsatz(k)&&ohneP(k)),auf=a=>'data-act="aufgabe" data-id="'+a.id+'"',such=(r,t)=>{const a=K.find(k=>r.test(k.t));if(a)F.push([t,auf(a)])},deal=canDeal(e)?'data-act="deal" data-ev="'+e.i+'"':'';
 if(s.length)F.push([s.length===1?'1 Schicht frei':s.length+' Schichten frei',auf(s.length>1&&A.find(x=>x.id===s[0].parent)||s[0])]);
 if(deal&&['entwurf','verschickt'].includes((DEAL[e.i]||{}).vstat))F.push(['Vertrag nicht unterschrieben',deal]);
 if(!e.web)F.push(['nicht auf der Webseite',deal]);else if(webFehlt(e).length)F.push(['Webseite unvollständig',deal]);
 such(/Plakat/,'Plakat');such(/GEMA anmelden/,'GEMA-Anmeldung');such(/Tech-Rider/,'Tech-Rider');return F}
const uebTag=d=>'<strong>'+(d===HEUTE?'Heute':fd(d).split(' ')[0])+'</strong> <span class="ueb-nr">'+fd(d).split(' ').pop()+'</span>';
function uebHtml(){const J=uebJetzt(),me=S.me,ber=B.filter(b=>isMem(b.id,me)&&!modAus(b.id)).map(b=>({b,F:uebBereich(b.id)})),laut=ber.filter(x=>x.F.length),ruhig=ber.filter(x=>!x.F.length);
 const va=uebVaDarf()?E.filter(e=>e.cal==='va'&&!e.weg&&e.st!=='abgesagt'&&evKommt(e)&&e.d<=dPlus(HEUTE,UEB_TAGE)).sort((x,y)=>(x.d+(x.von||'')).localeCompare(y.d+(y.von||''))):null;
 let h='<div class="ueb"><div class="ueb-zwei"><section class="panel"><h2>Jetzt zu tun</h2>'+(J.length?'<ul class="ueb-li">'+J.slice(0,5).map(uebZeile).join('')+'</ul>'+(J.length>5?'<details class="ueb-mehr"><summary>'+(J.length-5)+(J.length===6?' weiterer Punkt':' weitere Punkte')+'</summary><ul class="ueb-li">'+J.slice(5).map(uebZeile).join('')+'</ul></details>':''):'<p class="muted" style="margin:0">Gerade ist nichts dringend.</p>')+'</section>';
 h+='<section class="panel"><h2>Meine Bereiche</h2>'+(laut.length?'<ul class="ueb-li">'+laut.map(({b,F})=>'<li><div class="ueb-tx"><button class="go" data-act="bereich" data-b="'+b.id+'">'+esc(b.name)+'</button><span class="ueb-pk">'+F.map(f=>'<button class="link'+(f[2]?' ueb-rot':'')+'" data-act="bereich" data-b="'+b.id+'" data-t="'+f[1]+'">'+esc(f[0])+'</button>').join('')+'</span></div></li>').join('')+'</ul>':'')+
  (ruhig.length?'<p class="ueb-u" style="margin:'+(laut.length?'8px':'0')+' 0 0">Alles ruhig: '+ruhig.map(x=>'<button class="link" data-act="bereich" data-b="'+x.b.id+'">'+esc(x.b.name)+'</button>').join(', ')+'</p>':'')+(ber.length?'':'<p class="muted" style="margin:0">Du bist noch in keinem Bereich. Unter „Bereiche“ kannst du einen öffnen und beitreten.</p>')+'</section></div>';
 if(va)h+='<section class="panel"><h2>Was fehlt noch bis zum Termin?</h2>'+(va.length?'<ul class="ueb-li">'+va.map(e=>{const F=uebFehlt(e);return '<li class="ueb-v"><span>'+uebTag(e.d)+'</span><span class="ueb-n">'+(canDeal(e)?'<button class="go" data-act="deal" data-ev="'+e.i+'">'+esc(e.t)+'</button>':'<strong>'+esc(e.t)+'</strong>')+'</span><span class="ueb-ch">'+(F.length?F.map(f=>f[1]?'<button class="chip warn" '+f[1]+' aria-label="'+esc(f[0]+': '+e.t)+'">'+f[0]+'</button>':'<span class="chip warn">'+f[0]+'</span>').join(''):'<span class="chip ok">alles bereit</span>')+'</span></li>'}).join('')+'</ul>':'<p class="muted" style="margin:0">In den nächsten drei Wochen steht keine Veranstaltung an.</p>')+'</section>';
 // Saal-Belegung und Veranstaltung zum selben Anlass nur einmal zeigen
 const kurz=t=>t.replace(/^[^:]*: /,'').replace(/ \(.*\)$/,''),tag=d=>E.filter(e=>!['ur','th'].includes(e.cal)&&!e.weg&&e.st!=='abgesagt'&&eAn(e,d)).sort((x,y)=>(x.von||'').localeCompare(y.von||'')).filter((e,i,L)=>e.cal!=='rb'||!L.some(q=>q.cal==='va'&&(e.va===q.i||kurz(e.t).split(/[: ]/)[0]===q.t.split(/[: ]/)[0])));
 h+='<section class="panel"><h2>Nächste 7 Tage</h2><div class="ueb-tage">'+[0,1,2,3,4,5,6].map(n=>{const d=dPlus(HEUTE,n),T=tag(d);return '<div class="ueb-tag'+(n?'':' ueb-heute')+(T.length?'':' ueb-leer')+'"><div class="ueb-d">'+uebTag(d)+'</div>'+(T.length?T.map(e=>'<div class="ueb-e"><span class="ueb-zeit">'+(e.von&&e.d===d?e.von:'ganztags')+'</span> '+evTitel(e)+'</div>').join(''):'<div class="ueb-u">nichts</div>')+'</div>'}).join('')+'</div></section>';
 return h+'</div>'}
function vUeberblick(){return zg()!=='team'?vStart():'<div class="wrap"><p class="sub" style="margin:0">'+fd(HEUTE)+HEUTE.slice(0,4)+'</p><h1>Überblick</h1>'+uebHtml()+'</div>'}
