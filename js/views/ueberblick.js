// Startseite „Aufgaben“, unterer Teil: „Was fehlt noch bis zum Termin?“, „Meine Bereiche“ und „Heute“ (Özkan 28.12.2026)
// Zeigt nur, was zu tun ist oder fehlt. Keine Geldbeträge, kein Urlaub anderer.
const UEB_TAGE=21;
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
 such(/Plakat/,'Plakat');such(/GEMA anmelden/,'GEMA-Anmeldung');such(/Tech-Rider/,'Tech-Rider');
 // Webseite zurückhaltend und immer zuletzt (Özkan 28.12.2026)
 const web=deal&&'data-act="leiste" data-ev="'+e.i+'" data-z="web"';if(!e.web)F.push(['nicht auf der Webseite',web,1]);else if(webFehlt(e).length)F.push(['Webseite unvollständig',web,1]);return F}
const uebTag=d=>'<strong>'+(d===HEUTE?'Heute':fd(d).split(' ')[0])+'</strong> <span class="ueb-nr">'+fd(d).split(' ').pop()+'</span>';
function meineBereicheHtml(){const ber=B.filter(b=>isMem(b.id,S.me)&&!modAus(b.id)).map(b=>({b,F:uebBereich(b.id)})),laut=ber.filter(x=>x.F.length),ruhig=ber.filter(x=>!x.F.length);
 return '<section class="panel ueb-ber" data-st="fuer"><h2>Meine Bereiche</h2>'+(laut.length?'<ul class="ueb-li">'+laut.map(({b,F})=>'<li><div class="ueb-tx"><button class="go" data-act="bereich" data-b="'+b.id+'">'+esc(b.name)+'</button><span class="ueb-pk">'+F.map(f=>'<button class="link'+(f[2]?' ueb-rot':'')+'" data-act="bereich" data-b="'+b.id+'" data-t="'+f[1]+'">'+esc(f[0])+'</button>').join('')+'</span></div></li>').join('')+'</ul>':'')+
  (ruhig.length?'<p class="ueb-u" style="margin:'+(laut.length?'8px':'0')+' 0 0">Alles ruhig: '+ruhig.map(x=>'<button class="link" data-act="bereich" data-b="'+x.b.id+'">'+esc(x.b.name)+'</button>').join(', ')+'</p>':'')+(ber.length?'':'<p class="muted" style="margin:0">Noch keiner. Unter „Bereiche“ kannst du einen öffnen und beitreten.</p>')+'</section>'}
function terminFehltHtml(){if(!uebVaDarf())return '';const va=E.filter(e=>e.cal==='va'&&!e.weg&&e.st!=='abgesagt'&&evKommt(e)&&e.d<=dPlus(HEUTE,UEB_TAGE)).sort((x,y)=>(x.d+(x.von||'')).localeCompare(y.d+(y.von||'')));
 return '<section class="panel ueb-va" data-st="heute"><h2>Was fehlt noch bis zum Termin?</h2>'+(va.length?'<ul class="ueb-li">'+va.map(e=>{const F=uebFehlt(e);return '<li class="ueb-v"><span>'+uebTag(e.d)+'</span><span class="ueb-n">'+(canDeal(e)?'<button class="go" data-act="deal" data-ev="'+e.i+'">'+esc(e.t)+'</button>':'<strong>'+esc(e.t)+'</strong>')+'</span><span class="ueb-ch">'+(F.length?F.map(f=>f[1]?'<button class="chip '+(f[2]?'leise':'warn')+'" '+f[1]+' aria-label="'+esc(f[0]+': '+e.t)+'">'+f[0]+'</button>':'<span class="chip '+(f[2]?'leise':'warn')+'">'+f[0]+'</span>').join(''):'<span class="chip ok">alles bereit</span>')+'</span></li>'}).join('')+'</ul>':'<p class="muted" style="margin:0">In den nächsten drei Wochen steht keine Veranstaltung an.</p>')+'</section>'}
// Heute: schlichte Zeilen nach Uhrzeit, Knöpfe dazu stehen beim Termin selbst
function heuteHtml(){const T=E.filter(e=>!e.weg&&eAn(e,HEUTE)).sort((x,y)=>(x.von||'').localeCompare(y.von||''));
 return '<section class="panel ueb-heute" data-st="heute"><h2>Heute</h2>'+(T.length?'<ul class="ueb-li">'+T.map(e=>'<li><strong class="ueb-zeit">'+(e.von&&e.d===HEUTE?e.von:'ganztags')+'</strong><span>'+evTitel(e)+(e.o?' <span class="muted">· '+esc(e.o)+'</span>':'')+(e.st==='abgesagt'?' <span class="chip crit">'+ST[e.st]+'</span>':'')+'</span></li>').join('')+'</ul>':'<p class="muted" style="margin:0">Keine Termine.</p>')+'</section>'}
