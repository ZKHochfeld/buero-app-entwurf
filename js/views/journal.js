// Ansicht: journal
// Journal einer Aufgabe (Wunsch Özkan 10.12.2026): was erledigt ist, was offen ist, Einsätze, Verlauf und Kommentare auf einer Seite, druckbar als PDF.
// Keine privaten Nachrichten und keine Geldangaben (Privatsphäre zuerst; Geld steht auf Deal und Finanzen).
function jSort(am){const m=String(am||'').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})?,?\s*(\d{1,2}:\d{2})?/);return m?(m[3]||HEUTE.slice(0,4))+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')+' '+(m[4]||'00:00').padStart(5,'0'):'0'}
// Aufgaben, die zum selben Termin gehören, aber nicht als Teilaufgabe am Vorgang hängen (z. B. „Gage überweisen“ in Finanzen, „Kasse abrechnen“)
function jPre(a){return a&&a.ev!=null&&a.t.indexOf(':')>0?a.t.split(':')[0]+':':null}
function jVorgang(x){const ev=x.ev!=null?x.ev:x.kasse&&VA_E[x.kasse.va]?VA_E[x.kasse.va].i:null;
 if(ev!=null&&E[ev]){const v=A.find(a=>!a.parent&&a.ev===ev&&A.some(k=>k.parent===a.id))||vorgangEv(E[ev]);return v&&v!==x?v:null}
 const p=x.t.indexOf(':')>0?x.t.split(':')[0]+':':null;return p?A.find(a=>!a.parent&&a!==x&&a.ev!=null&&jPre(a)===p&&A.some(k=>k.parent===a.id))||null:null}
function jWeitere(a){if(a.parent||a.ev==null||!E[a.ev])return [];const v=vaId(E[a.ev]),p=jPre(a);
 return A.filter(y=>!y.parent&&y!==a&&canSee(y.b)&&(y.ev===a.ev||(y.kasse&&y.kasse.va===v)||(p&&y.ev==null&&y.t.startsWith(p))))}
function jTeamInhalt(a){
 const kids=A.filter(x=>x.parent===a.id),auf=kids.filter(x=>!isEinsatz(x)),ein=kids.filter(isEinsatz),e=a.ev!=null?E[a.ev]:null,
  erl=x=>(x.log||[]).find(l=>/^Erledigt/.test(l.t)),dn=auf.filter(x=>x.fs==='erledigt'),op=auf.filter(open),ab=auf.filter(x=>x.fs==='abgesagt'),wt=jWeitere(a);
 const td=t=>'<td>'+t+'</td>',tab=(kopf,zeilen)=>'<div class="scroll"><table><thead><tr>'+kopf.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+zeilen.join('')+'</tbody></table></div>';
 let h='<h1>Team-Journal: '+esc(a.t)+'</h1><p class="muted" style="margin:0 0 10px">Stand '+esc(now())+' · erstellt von '+esc(pn(S.me))+'</p>'+
  tab(['Bereich','Person','Art','Frist','Status'],['<tr>'+td(esc(bb(a.b).name))+td(wer(a))+td(esc(a.art||''))+td(a.frist?fd(a.frist)+(over(a)?' (überfällig)':''):'–')+td(esc(FS[a.fs]||a.fs))+'</tr>'])+
  (e?'<p style="margin:6px 0"><strong>Termin:</strong> '+fd(e.d)+(e.von?', '+zeitE(e):'')+(e.o?' · '+esc(e.o):'')+'</p>':'')+(a.notiz?'<p style="margin:6px 0"><strong>Notiz:</strong> '+esc(a.notiz)+'</p>':'');
 if(auf.length){h+='<h2>Teilaufgaben: '+dn.length+' von '+(auf.length-ab.length)+' erledigt</h2>';
  if(dn.length)h+='<h3>Erledigt</h3>'+tab(['Was','Von','Wann'],dn.map(x=>{const l=erl(x);return '<tr>'+td(esc(x.t))+td(esc(pn(l?l.p:x.p)||'–'))+td(esc(l?l.am:'–'))+'</tr>'}));
  if(op.length)h+='<h3>Noch offen</h3>'+tab(['Was','Wer','Frist','Stand'],op.map(x=>'<tr>'+td(esc(x.t))+td(x.p||x.ext?wer(x):'frei')+td(x.frist?fd(x.frist)+(over(x)?' <strong>(überfällig)</strong>':''):'–')+td(esc(FS[x.fs]||''))+'</tr>'));
  if(ab.length)h+='<p class="muted" style="font-size:.8125rem">Abgesagt: '+ab.map(x=>esc(x.t)).join(', ')+'</p>'}
 if(wt.length){const wd=wt.filter(x=>x.fs==='erledigt'),wo=wt.filter(open);h+='<h2>Weitere Aufgaben zu diesem Termin: '+wd.length+' von '+wt.filter(x=>x.fs!=='abgesagt').length+' erledigt</h2>'+
  tab(['Was','Bereich','Wer','Frist / erledigt','Stand'],wo.concat(wd).map(x=>{const l=erl(x);return '<tr>'+td(esc(x.t))+td(esc(bb(x.b).name))+td(x.p||x.ext?wer(x):'frei')+td(x.fs==='erledigt'?(l?'erledigt '+esc(l.am):'erledigt'):x.frist?fd(x.frist)+(over(x)?' <strong>(überfällig)</strong>':''):'–')+td(esc(FS[x.fs]||''))+'</tr>'}))}
 if(ein.length)h+='<h2>Einsätze</h2>'+tab(['Wann','Was','Person','Stand'],ein.slice().sort((x,y)=>(x.datum+x.von).localeCompare(y.datum+y.von)).map(x=>'<tr>'+td(fd(x.datum)+', '+x.von+'–'+x.bis)+td(esc(x.t))+td(x.p||x.ext?wer(x):'frei')+td(x.fs==='abgesagt'||x.z==='abgesagt'?'abgesagt':x.fs==='erledigt'?'erledigt':!x.p&&!x.ext?'noch frei':x.z==='angefragt'?'angefragt':'zugesagt')+'</tr>'));
 if(a.pack&&a.pack.length)h+='<h2>Packliste: '+a.pack.filter(x=>x.ok).length+' von '+a.pack.length+' eingepackt</h2><p>'+a.pack.map(x=>(x.ok?'☑ ':'☐ ')+esc(x.t)).join('<br>')+'</p>';
 if(a.hilfe&&a.hilfe.length)h+='<h2>Hilfe angefragt</h2><p>'+a.hilfe.map(x=>esc(pn(x.an))+': '+(x.st==='hilft'?'hilft':x.st==='offen'?'noch keine Antwort':'kann gerade nicht')).join('<br>')+'</p>';
 const lg=[a].concat(kids,wt).flatMap(x=>(x.log||[]).map(l=>({l,x}))).sort((p,q)=>jSort(p.l.am).localeCompare(jSort(q.l.am)));
 h+='<h2>Verlauf ('+lg.length+')</h2>'+(lg.length?tab(['Wann','Wer','Was'],lg.map(o=>'<tr>'+td(esc(o.l.am))+td(esc(pn(o.l.p)||(o.l.p==='auto'?'App':'–')))+td((o.x!==a?'<span class="muted">'+esc(o.x.t)+':</span> ':'')+esc(o.l.t))+'</tr>')):'<p class="muted">Noch keine Einträge.</p>');
 h+='<h2>Kommentare ('+a.k.length+')</h2>'+(a.k.length?tab(['Wann','Wer','Kommentar'],a.k.map(k=>'<tr>'+td(esc(k.am))+td(esc(pn(k.p)))+td(esc(k.t))+'</tr>')):'<p class="muted">Keine.</p>');
 return h}
// Finanz-Journal (Wunsch Özkan 10.12.2026): nur Finanzen und Sonderwerkzeuge. Nachweis-Mappe für Steuerberatung und Finanzamt, keine Buchhaltung.
const canFinJ=()=>darfIn('fi')||wz();
function jFinRelevant(a){const e=a.ev!=null?E[a.ev]:null;return !!(e&&(e.cal==='va'||DEAL[e.i]))}
function jFinInhalt(a){const e=a.ev!=null?E[a.ev]:null,v=e&&e.cal==='va'?vaId(e):null,kids=A.filter(x=>x.parent===a.id);
 const td=t=>'<td>'+t+'</td>',tab=(kopf,zeilen)=>'<div class="scroll"><table><thead><tr>'+kopf.map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+zeilen.join('')+'</tbody></table></div>';
 let h='<h1>Finanz-Journal: '+esc(a.t)+'</h1><p class="muted" style="margin:0 0 10px">Stand '+esc(now())+' · erstellt von '+esc(pn(S.me))+' · nur für Finanzen. Nachweis-Mappe für Steuerberatung und Finanzamt, keine Buchhaltung.</p>'+
  (e?'<p style="margin:6px 0"><strong>Termin:</strong> '+fd(e.d)+e.d.slice(0,4)+(e.von?', '+zeitE(e):'')+(e.o?' · '+esc(e.o):'')+'</p>':'');
 const d=e&&DEAL[e.i];
 if(d&&d.vstat&&d.vstat!=='keiner'){const F=vtFass(e,d),L=F[F.length-1];h+='<h2>Vertrag</h2>'+tab(['Vertrag','Partner','Gage-Art','Gage','Stand'],['<tr>'+td(d.vnr?'Nr. '+esc(d.vnr):'–')+td(esc(d.partner||'–'))+td(esc(DTYP[d.dtyp]||'–'))+td(d.gage?eur(+d.gage):'–')+td(esc(VSTAT[d.vstat]||'')+(L?', Fassung '+L.nr+' vom '+fd(L.am)+String(L.am).slice(0,4):'')+(vtAendChip(e,d)?' · <strong>geändert seit Unterschrift</strong>':''))+'</tr>'])}
 const f=v&&FIN[v]||[];
 if(f.length){const sm=k=>f.filter(x=>x.art===k&&!finPlan(x)).reduce((s2,x)=>s2+(+x.b||0),0),si=sm('Einnahme'),sa=sm('Ausgabe');
  h+='<h2>Einnahmen und Ausgaben</h2>'+tab(['Art','Posten','Betrag','MwSt','Kategorie','Nachweis'],f.map(x=>'<tr>'+td(esc(x.art)+(finPlan(x)?' (geplant)':''))+td(esc(x.p))+td(eur(+x.b||0))+td(esc(x.mw||''))+td(esc(x.kat||''))+td(esc(x.q||''))+'</tr>'))+
  '<p><strong>Einnahmen '+eur(si)+' · Ausgaben '+eur(sa)+' · Ergebnis '+eur(si-sa)+'</strong>'+(f.some(finPlan)?' <span class="muted">(ohne Geplantes: '+f.filter(finPlan).map(x=>esc(x.p)+' '+eur(+x.b||0)).join(', ')+')</span>':'')+'</p>'}
 if(v){const k=KASSE[v];if(k&&k.fertig){const rr=kAlle(k);h+='<h2>Kasse</h2><p style="margin:4px 0">Kassenbericht Nr. '+esc(k.nr||'–')+' · gezählt von '+esc(pn(k.fertig.von))+(k.fertig.um?' um '+esc(k.fertig.um):'')+' · abgeschlossen '+esc(k.fertig.am)+'</p>'+
   tab(['Kasse','bar','Karte','Barausgaben','gesamt'],kAktiv(k).map(s2=>'<tr>'+td(POS2[s2])+td(cent(rr[s2].ein))+td(cent(rr[s2].karte))+td(cent(rr[s2].aus))+td(cent(rr[s2].ges))+'</tr>'))}
  else h+='<h2>Kasse</h2><p class="muted">'+(KKEINE[v]?'Keine Kasse (vermerkt von '+esc(pn(KKEINE[v].von))+', '+esc(KKEINE[v].am)+').':'Noch nicht abgerechnet.')+'</p>'}
 const bel=v?BEL.filter(b=>b.st!=='ersetzt'&&b.teile.some(t=>t.va===v)):[];
 h+='<h2>Belege ('+bel.length+')</h2>'+(bel.length?tab(['Nr.','Datum','Beleg','Betrag','Zahlung','Datei','Von','Stand'],bel.map(b=>'<tr>'+td(String(b.id))+td(esc(b.am||''))+td(esc(b.n)+(b.teile.length>1?' <span class="muted">('+b.teile.length+' Teile)</span>':''))+td(eur(b.betrag))+td(esc(b.bez||''))+td(b.datei?esc(b.datei):'<strong>fehlt</strong>')+td(esc(pn(b.von)))+td(esc(b.st||'')+(b.prVon?', geprüft von '+esc(pn(b.prVon))+' am '+esc(b.prAm):'')+(b.bezahlt||b.erst?', überwiesen am '+esc((b.bezahlt||b.erst).am)+' von '+esc(pn((b.bezahlt||b.erst).von)):'')+(belDoppel(b)?' <strong>('+DOPPEL_B+')</strong>':''))+'</tr>')):'<p class="muted">Keine.</p>');
 const g=v&&VD[v];if(g)h+='<h2>GEMA und Künstlersozialabgabe</h2><p style="margin:4px 0">GEMA: '+(g.gema?'ja, Setlist '+esc(SETL[g.setlist]||g.setlist||'–'):'nein')+' · Künstlersozialabgabe: '+(g.ksk?'ja, Gage '+(g.gage?eur(+g.gage):'–')+(g.kuenstler?' an '+esc(g.kuenstler):''):'nein')+'</p>';
 const zt=kids.concat(jWeitere(a)).filter(x=>x.b==='fi');
 if(zt.length)h+='<h2>Aufgaben bei Finanzen</h2>'+tab(['Was','Wer','Stand','Erledigt'],zt.map(x=>{const l=(x.log||[]).find(l2=>/^Erledigt/.test(l2.t));return '<tr>'+td(esc(x.t))+td(x.p?esc(pn(x.p)):'frei')+td(esc(FS[x.fs]||''))+td(l?esc(pn(l.p))+', '+esc(l.am):'–')+'</tr>'}));
 return h+'<p class="muted" style="font-size:.75rem;margin-top:10px">Was steuerlich wie zugeordnet wird (z. B. Gastronomie oder übriger Verein) und wie lange aufbewahrt wird, klärt die Steuerberatung.</p>'}
// Abschluss-Journale: beim Erledigen eines Vorgangs eingefroren (Team und, wo es Geld betrifft, Finanzen). In echt zusätzlich als PDF in Google Drive.
function jAbschluss(a){a.abs=a.abs||[];const n=a.abs.length+1;a.abs.push({nr:n,am:now(),von:S.me,team:jTeamInhalt(a),fin:jFinRelevant(a)?jFinInhalt(a):null,nach:[]});logA(a,'Abschluss-Journal '+n+' angelegt')}
function vJournal(){const a=A.find(x=>x.id===S.a);if(!a||!canSee(a.b))return vStart();
 const hatFin=canFinJ()&&(jFinRelevant(a)||(a.abs||[]).some(x=>x.fin)),fin=S.jArt==='fin'&&hatFin,fz=S.jAbs&&(a.abs||[]).find(x=>x.nr===S.jAbs),btn=(on,act,attr,t)=>'<button class="small'+(on?' primary':'')+'" data-act="'+act+'"'+attr+' aria-pressed="'+on+'">'+t+'</button>';
 let h='<div class="wrap zettel"><div class="noprint" style="margin-bottom:12px"><div class="row" style="margin-bottom:8px"><button class="primary" onclick="window.print()">Drucken / als PDF</button><button data-act="jzurueck">Zurück zur Aufgabe</button><span class="muted" style="font-size:.8125rem">Im Druckfenster „Als PDF speichern“ wählen, dann ist es eine PDF-Datei.</span></div>'+
  (hatFin?'<div class="row" style="gap:6px;margin-bottom:6px">'+btn(!fin,'jart',' data-v="team"','Team-Journal')+btn(fin,'jart',' data-v="fin"','Finanz-Journal')+'</div>':'')+
  ((a.abs||[]).length?'<div class="row" style="gap:6px">'+btn(!fz,'jabs',' data-n="0"','Aktueller Stand')+a.abs.map(x=>btn(fz===x,'jabs',' data-n="'+x.nr+'"','Abschluss '+x.nr+' vom '+esc(x.am.split(',')[0]))).join('')+'</div>':'')+'</div>';
 if(fz){h+='<div class="box" style="margin-bottom:10px"><p style="margin:0"><strong>Abschluss-Journal '+fz.nr+'</strong> · abgeschlossen am '+esc(fz.am)+' von '+esc(pn(fz.von))+' · eingefroren, wird nicht mehr verändert.</p></div>';
  if(fin){h+=fz.fin||'<p class="muted">Bei diesem Abschluss gab es nichts für Finanzen.</p>';
   h+='<h2>Nachträge ('+fz.nach.length+')</h2>'+(fz.nach.length?tab2(fz.nach):'<p class="muted">Keine. Korrekturen kommen hier dazu, das Eingefrorene bleibt unverändert.</p>')+
   '<form class="inline noprint" data-form="jnach" data-n="'+fz.nr+'"><label class="grow">Nachtrag (z. B. Korrektur, späte Rechnung)<input id="jn-t" required></label><button>Nachtrag speichern</button></form>'}
  else h+=fz.team}
 else h+=fin?jFinInhalt(a):jTeamInhalt(a);
 return h+'</div>'}
function tab2(n){return '<div class="scroll"><table><thead><tr><th>Wann</th><th>Wer</th><th>Nachtrag</th></tr></thead><tbody>'+n.map(x=>'<tr><td>'+esc(x.am)+'</td><td>'+esc(pn(x.von))+'</td><td>'+esc(x.t)+'</td></tr>').join('')+'</tbody></table></div>'}
function abendzettel(v){S.zettel=v;S.zurueck=S.view;go('zettel')}
function vZettel(){const v=S.zettel,e=VA_E[v]||{},x=VD[v]||{};if(!v)return zg()==='einsatz'?vEinsaetze():vStart();
 const leer='<td class="zl"></td>',kz=KASSE[v],hat=s=>kz&&kz[s]&&kSum(kz[s].a)>0&&kAktiv(kz).includes(s),vor=(s,c)=>hat(s)?'<td class="zl"><strong>'+(kz[s].a[c]||0)+'</strong></td>':leer,vsum=s=>hat(s)?'<td class="zl"><strong>'+cent(kSum(kz[s].a))+'</strong></td>':leer,
  rows=STUECK.map(c=>'<tr><td>'+stLbl(c)+'</td>'+vor('abend',c)+leer+vor('theke',c)+leer+'</tr>').join('');
 const strich=Array.from({length:12},()=>'<span class="sb"></span>').join('');
 return '<div class="wrap zettel"><div class="row noprint" style="margin-bottom:12px"><button class="primary" onclick="window.print()">Drucken</button><button data-act="nav" data-v="'+(S.zurueck||'start')+'">Zurück</button><span class="muted" style="font-size:.8125rem">'+(zg()==='einsatz'?'Auf Papier für den Abend. Am Ende ausgefüllt fotografieren und das Foto unter „Meine Einsätze“ hochladen.':'Auf Papier für den Abend. Danach in der App unter Finanzen › Kasse abrechnen eintragen.')+'</span></div>'+
  '<h1>Abendzettel: '+esc(vaT(v))+'</h1><p class="k">ZK Hochfeld · SGDV e.V. · Ort: '+esc(e.o||'')+' · Eintritt: '+(x.preis&&+x.preis?esc(x.preis)+' €':'frei / ohne')+' · GEMA: '+(x.gema?'ja':'nein')+'</p>'+
  '<h2>Ablauf</h2><table><tr><th>Aufbau</th><th>Soundcheck</th><th>Einlass</th><th>Beginn</th><th>Ende</th><th>Abbau bis</th></tr><tr>'+(()=>{const dz=dealVon(v)||{zl:{}},zc=u=>u?'<td>'+esc(u)+'</td>':leer;return zc(dz.zl.aufbau)+zc(dz.zl.soundcheck)+zc(dz.einlass)+zc(e.von)+zc(dz.ende||e.bis)+zc(dz.zl.abbau)})()+'</tr></table>'+
  // 08.12.2026: was im Deal schon steht, auch auf den Abendzettel – ohne Geldbeträge
  (()=>{const dz=dealVon(v)||{},z=[];if((dz.zx||[]).length)z.push('<strong>Weitere Zeiten:</strong> '+dz.zx.slice().sort((p,q)=>(p.u||'').localeCompare(q.u||'')).map(x=>esc(x.u)+' '+esc(x.t)).join(' · '));
   if((dz.technik||'').trim())z.push('<strong>Technik:</strong> '+esc(dz.technik.trim()));if(dz.cat&&dz.cat!=='nein'&&CATB[dz.cat])z.push('<strong>Catering:</strong> '+esc(CATB[dz.cat]));
   return z.length?'<p style="margin:6px 0 0;font-size:.8125rem">'+z.join('<br>')+'</p>':''})()+
  '<h2>Zahlende Gäste (Strichliste, je Kästchen 5 Striche)</h2><div>'+strich+'</div><p>Summe zahlende Gäste: ________ (für die GEMA)</p>'+
  '<div class="zpk"><h2>Zählprotokoll</h2><div class="scroll"><p class="k">In die Kästchen die <strong>Anzahl</strong> (Stück) eintragen. Die Beträge rechnet die App aus.</p><table><tr><th>Schein / Münze</th><th>Abendkasse vorher (Anzahl)</th><th>Abendkasse nachher (Anzahl)</th><th>Thekenkasse vorher (Anzahl)</th><th>Thekenkasse nachher (Anzahl)</th></tr>'+rows+'<tr><th>Summe (€)</th>'+vsum('abend')+leer+vsum('theke')+leer+'</tr></table></div>'+(hat('abend')||hat('theke')?'<p class="k">„Vorher“ wurde vor dem Abend in der App gezählt: '+kVorWer(kz)+'</p>':'')+
  '<h2>Wechselgeld übergeben (vor dem Abend)</h2><table><tr><th>Kasse</th><th>Betrag (€)</th><th>Datum, Uhrzeit</th><th>Übergeben von (Unterschrift)</th><th>Erhalten von (Unterschrift)</th></tr>'+(kz?kAktiv(kz):ftVa(v)?['ft']:['abend','theke']).map(s=>{const u=kz&&kz[s].ueb;return '<tr style="height:40px"><td>'+KS2[s]+'</td>'+(u?'<td><strong>'+cent(u.c)+'</strong></td><td>'+fdJ(u.am)+', '+esc(u.um)+'</td><td class="zl">'+esc(pn(u.von))+':</td><td class="zl">'+esc(pn(u.an))+':</td>':leer+leer+leer+leer)+'</tr>'}).join('')+'</table>'+
  '<p>Karte laut PayPal POS: Abendkasse ________ €   Thekenkasse ________ €</p>'+
  '<h2>Geld rein oder raus während des Abends</h2><table><tr><th>Uhrzeit</th><th>Kasse</th><th>Nachgelegt (€)</th><th>Herausgenommen (€)</th><th>Wofür (z. B. Wechselgeld, Tresor)</th></tr><tr>'+leer+leer+leer+leer+leer+'</tr><tr>'+leer+leer+leer+leer+leer+'</tr></table>'+
  '<h2>Gezählt</h2><table><tr><th>Name</th><th>Uhrzeit</th><th>Unterschrift</th></tr><tr>'+leer+leer+leer+'</tr></table></div>'+
  '<h2>Pfand und Schwund</h2><table><tr><th>Pfand übrig, nicht zurückgeholt (€)</th><th>Schwund: Was ist kaputt oder verdorben?</th></tr><tr>'+leer+leer+'</tr></table>'+
  '<h2>Barausgaben aus der Kasse (Beleg in die Kasse)</h2><table><tr><th>Wofür</th><th>Betrag</th><th>Beleg-Nr.</th></tr><tr>'+leer+leer+leer+'</tr><tr>'+leer+leer+leer+'</tr></table>'+
  (x.gtyp==='eintritt'?'<p><strong>Eintritt geht an die Band:</strong> erst zählen, dann gegen Quittung auszahlen.</p>':'')+
  '<h2>Besondere Vorkommnisse</h2><div class="l"></div><div class="l"></div>'+
  '<p class="k">Die Barkasse geht ins Büro.</p></div>'}
function finCsv(){const rows=[['Veranstaltung','Datum','Art','Posten','MwSt','Betrag (EUR)','Sphäre','Sphäre: Stand','Herkunft','PayPal-Auszahlung']];
 VERANST.forEach(v=>FIN[v].forEach(x=>rows.push([vaT(v),fd(vaDatum(v)),x.art+(finPlan(x)?' (geplant)':''),x.p,x.mw||'',(x.art==='Ausgabe'?'-':'')+zahl(x.b),sphVon(x),sphStand(x),x.q,x.pp==='offen'?'offen':x.pp==='da'?'angekommen':''])));
 csvDl('Einnahmen_Ausgaben_je_Veranstaltung.csv',rows)}
