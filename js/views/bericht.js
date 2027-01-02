// Ansicht: bericht
// Zeitleiste, Termin kopieren / Serie, Berichte je Empfänger
const iso=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const tMin=u=>{if(!u)return 9999;const [h,m]=u.split(':').map(Number);return (h<6?h+24:h)*60+m};
// Zwei Termine am selben Tag (Befunde 55, 77; 31.12.2026): Eine Aufgabe zählt nur zu ihrem eigenen Termin. Ohne Verknüpfung zählt sie nur, wenn es an dem Tag die einzige Veranstaltung ist oder ihr Name im Titel steht
const evAllein=e=>!E.some(x=>x!==e&&x.cal==='va'&&!x.weg&&x.st!=='abgesagt'&&x.d===e.d),evImText=(e,t)=>(t||'').includes(e.t.replace(/^Saal: /,''));
function evAufg(e){const allein=evAllein(e);return evAufgTag(e).filter(a=>{const z=evTermin(a);return z?z===e||(z.cal!=='va'&&rbVon(e)===z):allein||evImText(e,a.t)})}
// Geräte fürs Technikblatt (Befund 17): nur, was für diesen Termin reserviert ist, ohne Küche, Geschirr, Fahrzeuge und die Ausstattung des Foodtrucks
function evTechnik(e){const v=vaId(e),rb=rbVon(e),k=FTK[v],ft=k?ftInv(k).map(o=>o.x):[],T=evAufg(e).map(a=>a.t),allein=evAllein(e);
 return INV.filter(i=>!['Küche','Geschirr und Gläser','Fahrzeug'].includes(i.k)&&!(ft.includes(i)&&!/technik$/.test(i.k||''))&&(i.res||[]).some(r=>r.d===e.d&&(r.rb!=null?E[r.rb]===e||!!rb&&E[r.rb]===rb:VA_NR[r.z]?r.z===v:T.includes(r.z)||evImText(e,r.z)&&!/Foodtruck/.test(r.z)||allein&&!/Foodtruck|Verliehen/.test(r.z))))}
function evAufgTag(e){const tag=e.d.slice(8)+'.'+e.d.slice(5,7)+'.',k=e.t.replace(/^Saal: /,'').split(/[: ]/)[0];return A.filter(a=>einsatzAm(a,e)||(a.t.indexOf(k)===0&&a.t.indexOf(tag)>=0))}
function zeitleiste(e,d,intern){const r=[{u:d.zl.aufbau,t:'Aufbau'},{u:d.eintr,t:d.art==='band'?'Band ist da':'Eintreffen'},{u:d.zl.soundcheck,t:'Soundcheck'},{u:d.einlass,t:'Einlass'},{u:e.von,t:'Beginn'},{u:d.ende||e.bis,t:'Ende'},{u:d.zl.abbau,t:'Abbau bis'}].concat(d.zx.map((x,k)=>({u:x.u,t:x.t,k})));
 if(intern)evAufg(e).filter(a=>a.art==='Einsatz'&&a.von&&einsatzAm(a,e)&&open(a)).forEach(a=>r.push({u:a.von,t:'Einsatz: '+a.t.replace(/^.*?: /,'')+' bis '+a.bis+' ('+(a.ext?exN(a.ext)+', extern':a.p?pn(a.p):'noch niemand')+')',ein:1}));
 return r.filter(x=>x.u).sort((p,q)=>tMin(p.u)-tMin(q.u))}
function zlTab(z){return z.length?'<table><tr><th>Uhr</th><th>Was</th></tr>'+z.map(x=>'<tr><td>'+esc(x.u)+'</td><td>'+esc(x.t)+'</td></tr>').join('')+'</table>':'<p class="muted">Noch keine Zeiten.</p>'}
function zeitHtml(e,d){const i=e.i,z=zeitleiste(e,d,true);
 return '<section class="panel"><h3>Zeitleiste</h3><div class="row" style="align-items:flex-end">'+['aufbau','soundcheck','abbau'].map(k=>'<label>'+({aufbau:'Aufbau ab',soundcheck:'Soundcheck',abbau:'Abbau bis'})[k]+'<input type="time" data-zl="'+k+'" data-ev="'+i+'" value="'+esc(d.zl[k])+'"></label>').join('')+(d.art==='band'?'':dInp(i,'abend','Ansprechperson am Abend','placeholder="Name, Handy"','grow'))+'</div>'+
  '<div class="scroll" style="margin-top:8px"><table><tr><th>Uhr</th><th>Was</th><td></td></tr>'+z.map(x=>'<tr><td>'+esc(x.u)+'</td><td>'+esc(x.t)+'</td><td>'+(x.k!==undefined?'<button class="small" data-act="zxdel" data-ev="'+i+'" data-k="'+x.k+'">Entfernen</button>':x.ein?'<span class="chip">aus Aufgaben</span>':'')+'</td></tr>').join('')+'</table></div>'+
  '<form class="inline" data-form="zx" data-ev="'+i+'"><label>Uhr<input id="zx-u" type="time" required></label><label class="grow">Was<input id="zx-t" required placeholder="z. B. Pause, Zugabe"></label><button>Zur Zeitleiste</button></form>'+
  '<p class="muted" style="font-size:.8125rem">Einlass, Beginn und Ende kommen aus „Termin“, Einsätze aus den Aufgaben. Die Zeitleiste steht auf dem Abendzettel und in den Berichten.</p></section>'}
function serie(start,art,n){const d=dt(start),nth=Math.ceil(d.getDate()/7),wd=d.getDay(),r=[];
 for(let k=0;k<n;k++){let x;
  if(art==='monat'){const m=new Date(d.getFullYear(),d.getMonth()+k,1),off=(wd-m.getDay()+7)%7;x=new Date(m.getFullYear(),m.getMonth(),1+off+7*(nth-1));if(x.getMonth()!==m.getMonth())x=new Date(m.getFullYear(),m.getMonth(),1+off+7*(nth-2))}
  else x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(art==='2wochen'?14:7)*k);r.push(iso(x))}return r}
function vorgangAus(v,titel,dd){const par=T({ersteller:S.me,t:titel+': '+v.name,b:v.b,p:S.me,frist:dd,notiz:'Von selbst angelegt beim Kopieren des Termins (Ablauf „'+v.name+'“).',pack:v.items.filter(i=>i.typ==='Packliste').map(i=>({t:i.t,ok:false})),vl:v.id});
 if(!par.pack.length)par.pack=null;logA(par,'Beim Kopieren des Termins angelegt');
 v.items.filter(i=>i.typ==='Schritt'||i.typ==='Anforderung').forEach(i=>T({t:(i.typ==='Anforderung'?'Klären: ':'')+i.t,b:v.b,parent:par.id,frist:vlFrist(i,dd)}));
 v.items.filter(i=>i.typ==='Einsatz').forEach(i=>T({t:i.t,b:v.b,parent:par.id,art:'Einsatz',datum:dd,von:'14:00',bis:'18:00',frist:dd}));return par}
function kopiere(e,dates,mitRaum,vl){let n=0;
 dates.forEach(dd=>{if(e.cal!=='va'&&E.some(x=>x.cal===e.cal&&x.d===dd&&x.t===e.t))return;const ne=Object.assign({},e,{d:dd,web:false,vid:'',i:E.length});if(e.cal==='rb')ne.st='angefragt';else if(ne.st)ne.st='optioniert';if(e.ende)ne.ende=dPlus(e.ende,Math.round((new Date(dd)-new Date(e.d))/864e5));E.push(ne);n++;
  const nd=JSON.parse(JSON.stringify(dl(e)));const ab=Math.round((new Date(dd)-new Date(e.d))/864e5),rb=nd.riderBis?dPlus(nd.riderBis,ab):'';
  // Gehört zum alten Abend und kommt nicht mit: unterschriebene Fassungen, Rechnung, gezahlter Vorschuss, bezahlte Gage, Setlist (01.01.2027)
  delete nd.fass;Object.assign(nd,{vstat:'keiner',vnr:'',vdat:'',hin:{},rdat:'',vsdat:'',riderBis:rb<HEUTE?'':rb});if(e.wb)ne.wb=Object.assign({},e.wb);DEAL[ne.i]=nd;
  if(e.cal==='va'){const v=vaId(ne),x=VD[vaId(e)];VA_E[v]=ne;if(!VERANST.includes(v)){VERANST.splice(VERANST.length-1,0,v);FIN[v]=[];VD[v]=Object.assign({},x||{},{gaeste:'',setlist:x&&x.gema?'offen':'nicht',setl:null,setlE:null,gbez:'',gbezAuto:false,gage:nd.dtyp==='fest'?nd.gage:nd.dtyp==='garantie'?nd.sockel:''})}
   if(mitRaum&&e.o)E.push({cal:'rb',d:dd,von:e.von,bis:e.bis,t:e.o+': '+e.t,o:e.o,st:'optioniert',va:ne.i,i:E.length})}
  if(vl)vorgangAus(vl,e.t+' '+dd.slice(8)+'.'+dd.slice(5,7)+'.',dd)});return n}
function kopHtml(e){const vls=VL.filter(v=>v.b===(e.cal==='va'?'va':'vm')&&!modAus(v.b));
 return '<section class="panel"><h3>Termin kopieren oder als Serie anlegen</h3><form class="inline" data-form="kopie" data-ev="'+e.i+'"><label>Wie oft<select id="ko-a"><option value="einmal">einmal</option><option value="woche">jede Woche</option><option value="2wochen">alle 2 Wochen</option><option value="monat">jeden Monat, gleicher Wochentag</option></select></label>'+
  '<label>Erster neuer Termin<input id="ko-d" type="date" required></label><label>Anzahl<input id="ko-n" type="number" min="1" max="12" value="1" style="width:80px"></label>'+
  '<label>Aufgaben aus Ablauf<select id="ko-v"><option value="">keine</option>'+vls.map(v=>'<option value="'+v.id+'">'+esc(v.name)+'</option>').join('')+'</select></label>'+
  (e.cal==='va'&&e.o?'<label style="flex-direction:row;gap:6px;align-items:center;color:var(--fg)"><input id="ko-r" type="checkbox" checked> Raum vormerken</label>':'')+'<button>Kopieren</button></form>'+
  '<p class="muted" style="font-size:.8125rem">Mit kommen: Deal, Zeitleiste, Freifelder und Kalkulation (Plan). Neu beginnen: Vertrag, Webseiten-Freigabe, Gäste, Kasse. Jeder Termin steht einzeln im Kalender, so liest ihn auch die Webseite ein.</p></section>'}
// Berichte
const BT={technik:'Technik-Blatt',info:'Infoblatt Band / Veranstalter',nach:'Nachbericht'};
function berHtml(e){return '<section class="panel"><h3>Berichte</h3><div class="row">'+Object.keys(BT).map(b=>'<button data-act="bericht" data-ev="'+e.i+'" data-bt="'+b+'">'+BT[b]+'</button>').join('')+'</div><p class="muted" style="font-size:.8125rem">Jeder Bericht zeigt nur, was der Empfänger braucht. Das Technik-Blatt und das Infoblatt enthalten keine Beträge der Kalkulation.</p></section>'}
function salden(e){const d=dl(e),v=vaId(e),isVa=e.cal==='va'&&FIN[v],s=(art,f)=>posFuer(d,art,isVa&&v).reduce((t,p)=>t+f(p),0);
 return {pE:s('Einnahme',p=>planW(d,p)),pA:s('Ausgabe',p=>planW(d,p)),iE:isVa?s('Einnahme',p=>istW(v,p)):0,iA:isVa?s('Ausgabe',p=>istW(v,p)):0}}
function vBericht(){const bt=S.bt;
 if(bt==='monat')return vMonat();
 const e=E[S.ev];if(!e||!canDeal(e))return vStart();const d=dl(e),v=e.cal==='va'?vaId(e):e.t,x=VD[v]||{},adr=VEREIN.haus+(VEREIN.anschrift?', '+VEREIN.anschrift:' (Anschrift fehlt noch: Einstellungen › Verein)'),hin=d.hin[bt]||'';
 let h='<div class="wrap zettel"><div class="noprint"><div class="crumb">'+vtVonCrumb(e)+' › '+BT[bt]+'</div>'+
  '<div class="row" style="margin-bottom:10px"><button class="primary" onclick="window.print()">Drucken / als PDF</button><button data-act="bmail" data-ev="'+e.i+'">Per Mail senden</button></div>'+
  '<label class="grow" style="margin-bottom:10px">Hinweis für diesen Empfänger'+(bt==='nach'?' (Was lief gut, was nicht?)':'')+'<textarea data-berhin="'+bt+'" data-ev="'+e.i+'" rows="2" placeholder="'+(bt==='technik'?'z. B. Bühne erst ab 16 Uhr frei':bt==='info'?'z. B. Die Kasse ist 30 Minuten vor Beginn besetzt':'z. B. Einlass war zu knapp, nächstes Mal früher')+'">'+esc(hin)+'</textarea></label></div>';
 h+='<h1>'+BT[bt]+': '+esc(e.t.replace(/^Saal: /,''))+'</h1><p class="k">'+fd(e.d)+e.d.slice(0,4)+' · '+esc(e.o||'')+' · '+esc(adr)+(d.abend?' · Ansprechperson am Abend: '+esc(d.abend):'')+'</p>'+(e.st==='abgesagt'?'<div class="box crit"><p><strong>ABGESAGT.</strong> Diese Veranstaltung findet nicht statt.</p></div>':'');
 if(bt==='technik'){const rid=evAufg(e).filter(a=>a.rider),inv=evTechnik(e),tech=evAufg(e).filter(a=>a.art==='Einsatz'&&einsatzAm(a,e)&&(a.fach||/Ton|Licht|Technik/.test(a.t)));
  h+='<h2>Zeitleiste</h2>'+zlTab(zeitleiste(e,d,false))+
   '<h2>Auf der Bühne</h2><p>'+esc(d.partner||'–')+(d.vtyp?' · '+esc(d.vtyp):'')+(d.genre?' · '+esc(d.genre):'')+(d.ff.Zuschauererwartung?' · erwartet: '+esc(d.ff.Zuschauererwartung):d.erw?' · erwartet: '+esc(d.erw)+' Gäste':'')+'</p>'+
   '<h2>Technik und Tech-Rider</h2>'+(d.technik&&d.technik.trim()?'<p style="white-space:pre-line">'+esc(d.technik.trim())+'</p>':'')+(rid.length?'<ul>'+rid.map(a=>'<li>'+esc(a.rider.datei)+' – '+(a.rider.ok?'geprüft':'noch nicht geprüft')+'</li>').join('')+'</ul>':(d.technik&&d.technik.trim()?'':'<p>Noch nichts eingetragen und kein Tech-Rider in der App.</p>'))+
   (!invAn()?'':'<h2>Technik vom Haus (reserviert)</h2>'+(inv.length?'<ul>'+inv.map(i=>'<li>'+esc(i.n)+(n=>+i.m>1&&n?' · '+n+' Stück':'')(i.res.filter(r=>r.d===e.d&&r.z===v).length)+'</li>').join('')+'</ul>':'<p>Nichts reserviert.</p>'))+
   (tech.length?'<h2>Technik-Einsätze</h2><ul>'+tech.map(a=>'<li>'+esc(a.von)+'–'+esc(a.bis)+': '+esc(a.t.replace(/^.*?: /,''))+' ('+(a.ext?esc(exN(a.ext)):a.p?esc(pn(a.p)):'noch offen')+')</li>').join('')+'</ul>':'')}
 else if(bt==='info'){h+='<h2>Ablauf</h2>'+zlTab(zeitleiste(e,d,false))+
   '<h2>Eintritt</h2><p>Abendkasse '+(+d.preis?eur(+d.preis):'frei')+(+d.erm?', ermäßigt '+eur(+d.erm):'')+(d.vvk?', Vorverkauf '+eur(+d.vvkPreis||0):'')+'</p>'+
   '<h2>Für euch</h2><p>Übernachtung: '+esc(UNTERK[d.unterk])+(d.unterk!=='keine'&&d.unterkBem?' ('+esc(d.unterkBem)+')':'')+'<br>Catering: '+esc(CATB[d.cat])+(d.cat==='wir'&&d.essen?', '+esc(d.essen):'')+'</p>'+
   (x.gema?'<h2>GEMA</h2><p>Wir melden die Veranstaltung bei der GEMA an. Bitte schickt uns spätestens 7 Tage nach dem Auftritt eure vollständige Setlist (Vorlage bekommt ihr von uns).</p>':'')+
   (d.vereinb?'<h2>Vereinbarungen</h2><p>'+esc(d.vereinb)+'</p>':'')+(d.vnr?'<p class="k">Vertrag Nr. '+esc(d.vnr)+' ('+VSTAT[d.vstat]+')</p>':'')}
 else{const s=salden(e),k=KASSE[v],off=evAufg(e).filter(a=>open(a)&&!(einsVorbei(a)&&a.z==='zugesagt'));
  h+='<h2>Zahlen</h2><table><tr><td></td><th>Plan</th><th>Ist</th></tr><tr><td>Zahlende Gäste</td><td>'+esc(d.erw||'–')+'</td><td>'+esc(x.gaeste||'–')+'</td></tr><tr><td>Einnahmen</td><td>'+eur(s.pE)+'</td><td>'+eur(s.iE)+'</td></tr><tr><td>Ausgaben</td><td>'+eur(s.pA)+'</td><td>'+eur(s.iA)+'</td></tr><tr><th>Ergebnis</th><th>'+eur(s.pE-s.pA)+'</th><th>'+eur(s.iE-s.iA)+'</th></tr></table>'+
   '<h2>Stand</h2><p>Kasse: '+(k&&k.fertig?'abgerechnet von '+esc(pn(k.fertig.von)):'noch nicht abgerechnet')+'<br>GEMA: '+(x.gema?'Setlist '+esc(SETL[x.setlist]):'nicht nötig')+'<br>Vertrag: '+VSTAT[d.vstat]+'</p>'+
   '<h2>Noch offen ('+off.length+')</h2>'+(off.length?'<ul>'+off.map(a=>'<li>'+esc(a.t)+' – '+(a.p?esc(pn(a.p)):'noch niemand')+'</li>').join('')+'</ul>':'<p>Nichts offen.</p>')}
 if(hin)h+='<h2>'+(bt==='nach'?'Was lief gut, was nicht?':'Hinweis')+'</h2><p>'+esc(hin)+'</p>';
 return h+'</div>'}
function vMonat(){if(!(darfIn('va')||darfIn('fi')))return '<div class="wrap"><h1>Monatsübersicht</h1><div class="box"><p>Diese Seite sehen Veranstaltungen und Finanzen.</p></div></div>';
 const m=S.bm||'2026-11',evs=E.filter(e=>isDealEv(e)&&e.d.slice(0,7)===m).sort((p,q)=>p.d.localeCompare(q.d)),ms=[...new Set(E.filter(isDealEv).map(e=>e.d.slice(0,7)))].sort();let su={pE:0,pA:0,iE:0,iA:0,g:0};
 const rows=evs.map(e=>{const s=salden(e),d=dl(e),x=VD[vaId(e)]||{};Object.keys(s).forEach(k=>su[k]+=s[k]);su.g+=+x.gaeste||0;
  return '<tr><td>'+fd(e.d)+'</td><td>'+esc(e.t.replace(/^Saal: /,''))+(e.cal==='rb'?' <span class="chip">Vermietung</span>':'')+(e.st==='abgesagt'?' <span class="chip crit">abgesagt</span>':'')+'</td><td>'+esc(x.gaeste||'–')+'</td><td>'+eur(s.pE-s.pA)+'</td><td>'+(s.iE||s.iA?eur(s.iE-s.iA):'–')+(e.cal==='va'&&e.st!=='abgesagt'&&(s.iE||s.iA)&&finPl(vaId(e),'Ausgabe')>0?'<br><span class="muted" style="font-size:.8125rem">noch offen: −'+eur(finPl(vaId(e),'Ausgabe'))+'</span>':'')+'</td><td>'+(x.gema&&e.st!=='abgesagt'?SETL[x.setlist]:'–')+'</td><td>'+VSTAT[d.vstat]+'</td></tr>'}).join('');
 return '<div class="wrap zettel"><div class="noprint row" style="margin-bottom:10px;align-items:flex-end"><label>Monat<select data-bm="1">'+ms.map(x=>'<option value="'+x+'"'+(x===m?' selected':'')+'>'+x.slice(5)+'/'+x.slice(0,4)+'</option>').join('')+'</select></label><button class="primary" onclick="window.print()">Drucken / als PDF</button><button data-act="nav" data-v="finanzen">Zurück</button></div>'+
  '<h1>Monatsübersicht '+m.slice(5)+'/'+m.slice(0,4)+'</h1><p class="k">Für die Büro-Runde. Ergebnis = Einnahmen minus Ausgaben, Ist aus Finanzen und Kasse.</p>'+
  '<div class="scroll"><table><tr><th>Datum</th><th>Termin</th><th>Gäste</th><th>Ergebnis Plan</th><th>Ergebnis Ist</th><th>GEMA-Setlist</th><th>Vertrag</th></tr>'+rows+'<tr><th colspan="2">Summe ('+evs.length+' Termine)</th><th>'+su.g+'</th><th>'+eur(su.pE-su.pA)+'</th><th>'+eur(su.iE-su.iA)+'</th><td></td><td></td></tr></table></div></div>'}
