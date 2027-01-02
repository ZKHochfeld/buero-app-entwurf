// Module (23.12.2026): Teile der App, die Admins ein- und ausschalten (Liste in MODULE).
// Ausschalten löscht nichts: Alles aus dem Bereich wird beiseitegelegt (MODBEI) und kommt beim Einschalten an die alte Stelle zurück.
// Nicht verwechseln mit Einstellungen › Bereiche › Archivieren (b.archiviert). Im Entwurf gilt der Schalter bis zum Neuladen.
const MODULE=[{id:'ft',n:'Foodtruck',an:true,views:['foodtruck','gerichte'],
 was:'Einsätze, Speisekarte und Gerichte, Einkaufsliste und Anfragen aus Veranstaltungen.',weg:'Der Bereich, seine Seiten und die offenen Aufgaben sind',bleibt:'gestempelte Zeiten und öffentliche Veranstaltungen'},
 // Kein eigener Bereich: Gegenstände, Reservierungen und Verleihe bleiben in INV und VLG stehen, nur die Wege dorthin verschwinden (invAn)
 {id:'inv',n:'Inventar und Verleih',an:true,views:['inventar','etiketten','verleih','vldruck'],bericht:()=>modInvBericht(),
 was:'Gegenstände, Reservierungen, Verleih, Etiketten zum Scannen und das Fahrtenbuch.',weg:'Gegenstände, Reservierungen, Verleih und Fahrtenbuch sind',bleibt:'Prüftermine und Aufgaben für Reparaturen'},
 // Eigener Bereich wie Foodtruck, aber ohne eigene Seiten. Die Zahlen der Anwesenheit (e.anw) hängen am Kalendertermin und bleiben dort stehen
 {id:'kj',n:'Kinder und Jugend',an:true,views:[],bericht:()=>modBerBericht('kj'),
  was:'Aufgaben, Abläufe mit Kinder-Checkliste und Anwesenheit (nur Zahlen).',weg:'Der Bereich mit seinen Aufgaben, Abläufen und der Anwesenheit ist',bleibt:'gestempelte Zeiten, Fördermittel, Führungszeugnisse bei Personal, Raumbelegungen und öffentliche Veranstaltungen'},
 // Raumbelegungen und Mietverträge hängen am Kalendertermin und bleiben. Räume bestätigt dann Veranstaltungen (raumDarf), dort steht auch der Reiter „Belegungen“
 {id:'vm',n:'Vermietung',an:true,views:[],bericht:()=>modBerBericht('vm',modVmExtra),
  was:'Raumanfragen, Vermietungen mit ihren Aufgaben und Abläufen. Räume fest buchen geht ohne das Modul bei Veranstaltungen.',weg:'Der Bereich mit seinen Aufgaben und Abläufen ist',bleibt:'gestempelte Zeiten, Raumbelegungen und Mietverträge (Räume bestätigt jetzt Veranstaltungen)'},
 // Die Freigabe für die Webseite gehört zu Veranstaltungen und bleibt
 {id:'oe',n:'Öffentlichkeitsarbeit',an:true,views:[],bericht:()=>modBerBericht('oe'),
  was:'Aufgaben für Plakat, Flyer und Instagram, Pressematerial und der Sharepic-Generator.',weg:'Der Bereich mit seinen Aufgaben und Abläufen und die Sharepics sind',bleibt:'gestempelte Zeiten, öffentliche Veranstaltungen und ihre Freigabe für die Webseite'},
 // MG und die gebuchten Beiträge in FIN werden nicht angefasst
 {id:'mi',n:'Mitglieder',an:true,views:['beidruck'],bericht:()=>modBerBericht('mi',modMiExtra),
  was:'Listen der Vereinsmitglieder und Fördermitglieder, Beiträge und Aufnahme neuer Mitglieder.',weg:'Der Bereich mit Mitgliederlisten, Beitragsliste und Aufgaben ist',bleibt:'gestempelte Zeiten, Satzung und Beitragsordnung'},
 // Özkan 23.12.2026: Offene Rechnungen gehen an Finanzen, andere Aufgaben und Zugänge der Honorarkräfte bleiben. FP bleibt stehen, weil Finanzen die Belege weiter auf den Topf bucht
 {id:'fm',n:'Förderprojekte',an:true,views:['fpdruck','fpbel','fpue'],bericht:()=>modFmBericht(),an2:'fi',an2n:'Finanzen',
  was:'Förderprojekte mit Budget, Mitteln vom Geldgeber, Verwendungsnachweis und Honorarverträgen.',weg:'Der Bereich, die Projektbudgets und die Aufgaben der Förderprojekte sind',bleibt:'gestempelte Zeiten, Raumbelegungen, Rechnungen und Verträge der Honorarkräfte und ihre Aufgaben in anderen Bereichen'},
 // Özkan 02.01.2027: am Anfang aus. leise: schaltet ohne Rückfrage und ohne Nachricht an alle, es hängt nichts daran
 {id:'prob',n:'Problem melden',an:false,leise:true,views:['probleme'],
  was:'Kleiner Knopf auf jeder Seite, mit dem alle einen Fehler melden können. Admins sehen die Liste unter „Mehr“.',weg:'Der Knopf und die Liste sind',bleibt:'alles andere'}];
const modAus=b=>MODULE.some(m=>m.id===b&&!m.an),modAlleAn=()=>MODULE.every(m=>m.an),invAn=()=>!modAus('inv');
// Räume bestätigen, fest buchen, absagen: Vermietung. Ist das Modul aus, übernimmt Veranstaltungen, sonst könnte es niemand mehr
const raumDarf=()=>darfIn('vm')||(modAus('vm')&&darfIn('va')),raumWer=()=>modAus('vm')?'Veranstaltungen':'Vermietung';
// Schalten dürfen nur eingetragene Admins (nicht isAdm, sonst auch alle aus Finanzen)
const modDarf=()=>festAdm();
const MODBEI={A:[],EK:[],DA:[],B:[],M:[]}; // je Eintrag {x, vor: Nachbar davor, i: alte Stelle}
const modListen=()=>({A,EK,DA,B,M}),modBei=k=>MODBEI[k].map(o=>o.x);
// Bereich oder Aufgabe auch dann finden, wenn sie gerade beiseiteliegen
const modFinde=(k,id)=>modBei(k).find(x=>x.id===id);
// Gearbeitete Zeiten, Kasse und Rechnungen bleiben immer in der App, sonst fehlen sie im Stundenzettel oder in den Finanzen
const modBleibt=a=>!!(a.stz||a.stk||a.barAus||a.rechnung||a.kasse||(isEinsatz(a)&&a.z==='zugesagt'&&a.datum<HEUTE));
function modTrifft(k,x){if(k==='A')return modAus(x.b)&&!modBleibt(x);if(k==='B')return modAus(x.id);
 if(k==='EK')return modAus(x.b)||(x.quelle==='Foodtruck'&&modAus('ft'))||(x.quelle==='Inventar'&&!invAn())||(x.aufgabe!=null&&!!modFinde('A',x.aufgabe));return modAus(x.b)}
// Beiseitelegen. Läuft bei jedem Zeichnen, damit auch neu Entstandenes oder Zurückgeholtes nicht auftaucht.
// Termine (E) bleiben an ihrer Stelle, weil sie über die Position angesprochen werden: Anfragen und private Einsätze werden nur ausgeblendet.
function modRaeumen(){if(modAlleAn())return;const L=modListen();
 Object.keys(MODBEI).forEach(k=>{const l=L[k],w=[];l.forEach((x,i)=>{if(modTrifft(k,x))w.push({x,vor:l[i-1]||null,i})});w.forEach(o=>{l.splice(l.indexOf(o.x),1);MODBEI[k].push(o)})});
 E.forEach(e=>{if(e.cal==='te'&&!e.weg&&modAus(e.b)){e.weg=true;e.modAus=true}})}
// Alles zurücklegen. Auch vor Aktionen, die Beiseitegelegtes mitändern müssen (Rückgängig, Verschieben, Absagen); das nächste Zeichnen räumt wieder auf.
function modHolen(){const L=modListen();
 Object.keys(MODBEI).forEach(k=>{const l=L[k];MODBEI[k].splice(0).forEach(o=>{if(l.includes(o.x))return;const j=o.vor?l.indexOf(o.vor):-1;l.splice(!o.vor?0:j>=0?j+1:Math.min(o.i,l.length),0,o.x)})});
 E.forEach(e=>{if(e.modAus){delete e.modAus;delete e.weg}})}
function modMitAllem(f){modHolen();try{return f()}finally{modRaeumen()}}
// Termin, dessen Vorgang gerade beiseiteliegt: keinen zweiten Vorgang anbieten. Ebenso Raumbelegungen eines ausgeschalteten Bereichs, sonst landet ihr Vorgang bei Vermietung
function evModAus(e){if(modAlleAn()||!e)return false;if(e.cal==='rb'&&(modAus(e.b)||(e.miete&&modAus('vm'))))return true;const t=x=>!!x&&modBei('A').some(a=>!a.parent&&a.ev===x.i);
 return t(e)||(e.cal==='rb'&&t((e.va!=null&&E[e.va])||E.find(x=>x.cal==='va'&&x.d===e.d)))}
// Kein Weg zu ausgeschalteten Seiten, auch nicht über die Zurück-Taste
function modWaechter(){
 if(S.view==='bereich'&&S.b==='va'&&((S.tab==='presse'&&modAus('oe'))||(S.tab==='belegung'&&!modAus('vm'))))S.tab='termine';
 if(S.view==='bereich'&&S.b==='fi'&&S.tab==='fp'&&modAus('fm'))S.tab='cockpit';
 if(modAlleAn())return;
 if(MODULE.some(m=>!m.an&&m.views.includes(S.view))||(['bereich','neu'].includes(S.view)&&modAus(S.b))||(['aufgabe','journal'].includes(S.view)&&modFinde('A',S.a))||(S.view==='deal'&&E[S.ev]&&E[S.ev].modAus)){S.view='start';if(modAus(S.b))S.b=null}}
// Zugesagte, noch offene Einsätze je Person (ohne die Person, die gerade schaltet): Diese Leute bekommen beim Ausschalten eine Nachricht
function modZusagen(m){const r={};A.forEach(a=>{if(a.b===m.id&&open(a)&&!modBleibt(a)&&isEinsatz(a)&&a.z==='zugesagt')new Set([a.p].concat(a.mit||[])).forEach(p=>{if(p&&p!==S.me)(r[p]=r[p]||[]).push(a)})});return r}
function modMelden(m,zus){Object.keys(zus).forEach(p=>{const l=zus[p].slice().sort((a,b)=>(a.datum+(a.von||'')).localeCompare(b.datum+(b.von||''))),eins=l.length===1;
 NA.unshift({id:++naNr,von:S.me,an:{alle:false,b:[],p:[p]},t:'Modul „'+m.n+'“ ausgeschaltet: '+(eins?'dein Einsatz':'deine Einsätze'),
  text:'Das Modul „'+m.n+'“ ist gerade ausgeschaltet. Deshalb siehst du '+(eins?'diesen zugesagten Einsatz':'diese zugesagten Einsätze')+' nicht mehr in der App:\n\n'+l.map(a=>'- '+a.t+', '+fd(a.datum)+(a.von?', '+a.von+(a.bis?' bis '+a.bis:'')+' Uhr':'')).join('\n')+'\n\n'+(eins?'Der Einsatz ist':'Die Einsätze sind')+' damit nicht automatisch abgesagt. Frag bitte bei '+pn(S.me)+' nach, ob du kommen sollst. Wird das Modul wieder eingeschaltet, '+(eins?'steht der Einsatz':'stehen die Einsätze')+' wieder in deiner App.',
  am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})})}
// Rundnachricht an alle (Özkan 23.12.2026). Keine Namen von Leuten, die etwas ausgeliehen haben: die stehen nur im Bericht an Haus und Technik
function modRund(m){NA.unshift({id:++naNr,von:S.me,an:{alle:true,b:[],p:[]},t:'Modul „'+m.n+'“ ist ausgeschaltet',
 text:'Das Modul „'+m.n+'“ ist ab heute ausgeschaltet. '+m.weg+' deshalb nicht mehr zu sehen.\n\nGelöscht ist nichts: Wird das Modul wieder eingeschaltet, ist alles wieder da. Weiter sichtbar bleiben gebuchte Beträge, '+m.bleibt+'.\n\nFragen dazu bitte an '+pn(S.me)+'.',am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})}
// Was im Inventar noch offen ist: kurz für die Rückfrage, ausführlich (mit Kontakt) für Haus und Technik
function modInvBericht(){const vl=vlOffen().slice().sort((a,b)=>a.bis.localeCompare(b.bis)),ue=vlUeberfaellig().length,
  dinge=v=>v.posten.filter(p=>!p.zurueck).map(p=>(p.m||1)+' × '+p.n).join(', '),wer=v=>v.an+(v.org?' ('+v.org+')':''),bis=v=>(v.ab>HEUTE?'ab '+fd(v.ab)+' ':'')+'bis '+fd(v.bis)+(v.bis<HEUTE?', überfällig':''),
  res=INV.flatMap(x=>(x.res||[]).filter(r=>r.d>=HEUTE).map(r=>({d:r.d,t:fd(r.d)+': '+x.n+' für „'+vaT(r.z)+'“'}))).sort((a,b)=>a.d.localeCompare(b.d)),
  vb=new Set(VB.filter(b=>!b.gemeldet).map(b=>b.va)).size,ek=EK.filter(x=>x.quelle==='Inventar').length,kurz=[],lang=[];
 if(vl.length){kurz.push((vl.length===1?'1 Verleih':vl.length+' Verleihe')+' offen'+(ue?', '+ue+' davon überfällig':'')+':\n'+vl.slice(0,6).map(v=>'– '+wer(v)+', '+bis(v)).join('\n')+(vl.length>6?'\n– und '+(vl.length-6)+' weitere':''));
  lang.push('Offene Verleihe:\n'+vl.map(v=>'- '+v.nr+', '+wer(v)+(v.kontakt?', Kontakt: '+v.kontakt:'')+', '+bis(v)+': '+dinge(v)).join('\n'))}
 if(res.length){kurz.push(res.length+(res.length===1?' Reservierung':' Reservierungen')+' ab heute');lang.push('Reservierungen ab heute:\n'+res.map(r=>'- '+r.t).join('\n'))}
 if(vb)kurz.push('Verbrauch von '+vb+(vb===1?' Veranstaltung':' Veranstaltungen')+' noch nicht an Finanzen gemeldet');
 if(ek)kurz.push(ek+' Posten auf der Einkaufsliste');
 return {kurz,lang}}
// Module mit eigenem Bereich: offene Aufgaben und kommende Termine, dazu extra(kurz) je Modul, nur für die Rückfrage (lang bleibt leer, Haus und Technik bekommt nichts)
function modBerBericht(id,extra){const kurz=[],liste=(l,f)=>l.slice(0,6).map(x=>'– '+f(x)).join('\n')+(l.length>6?'\n– und '+(l.length-6)+' weitere':''),
  auf=A.filter(a=>a.b===id&&open(a)&&!modBleibt(a)).sort((a,b)=>(a.frist||'9').localeCompare(b.frist||'9')),
  // Raumbelegung zu einer Veranstaltung nicht doppelt nennen
  te=E.filter(e=>e.b===id&&!e.weg&&e.st!=='abgesagt'&&evKommt(e)&&!(e.cal==='rb'&&e.va!=null&&E[e.va]&&E[e.va].b===id)).sort((a,b)=>(a.d+(a.von||'')).localeCompare(b.d+(b.von||''))),
  im=te.filter(e=>e.cal!=='te'),priv=te.filter(e=>e.cal==='te'),ek=EK.filter(x=>x.b===id||(x.aufgabe!=null&&auf.some(a=>a.id===x.aufgabe))).length,zeile=e=>fd(e.d)+(e.von?', '+e.von+' Uhr':'')+': '+e.t;
 if(auf.length)kurz.push(auf.length+(auf.length===1?' offene Aufgabe':' offene Aufgaben')+':\n'+liste(auf,a=>a.t+(a.p?', '+pn(a.p):'')+(a.frist?', bis '+fd(a.frist):'')));
 if(im.length)kurz.push(im.length+(im.length===1?' kommender Termin, bleibt':' kommende Termine, bleiben')+' im Kalender:\n'+liste(im,zeile));
 if(priv.length)kurz.push(priv.length+(priv.length===1?' privater Termin ohne Raum, wird':' private Termine ohne Raum, werden')+' ausgeblendet:\n'+liste(priv,zeile));
 if(ek)kurz.push(ek+' Posten auf der Einkaufsliste');
 if(extra)extra(kurz);
 return {kurz,lang:[]}}
// Förderprojekte: offene Honorarrechnungen und Fristen gehen als Liste an Finanzen, damit niemand auf Geld wartet und kein Nachweis vergessen wird
function modFmBericht(){const b=modBerBericht('fm'),re=BEL.filter(x=>x.hon&&(belOffen(x)||(x.st==='geprüft'&&!x.bezahlt))),fr=A.filter(a=>a.b==='fm'&&a.fproj&&open(a)&&a.frist).sort((x,y)=>x.frist.localeCompare(y.frist));
 if(re.length){b.kurz.push(re.length+(re.length===1?' offene Rechnung':' offene Rechnungen')+' von Honorarkräften für Finanzen');
  b.lang.push('Offene Rechnungen von Honorarkräften:\n'+re.map(x=>'- '+x.n+', '+eur(x.betrag)+(x.hon.proj?', '+fpKurz(x.hon.proj):'')+', '+(x.st==='geprüft'?'geprüft, noch nicht überwiesen':x.st)).join('\n'))}
 if(fr.length)b.lang.push('Fristen, die weiter gelten:\n'+fr.map(a=>'- '+a.t+', bis '+fd(a.frist)).join('\n'));
 return b}
function modVmExtra(kurz){const n=E.filter(e=>e.cal==='rb'&&e.miete&&!e.weg&&e.st!=='abgesagt'&&evKommt(e)&&(DEAL[e.i]||{}).vstat!=='unterschrieben').length;
 if(n)kurz.push(n+(n===1?' kommende Vermietung':' kommende Vermietungen')+' ohne unterschriebenen Mietvertrag. Darum kümmern sich dann Veranstaltungen und Finanzen')}
function modMiExtra(kurz){const j=HEUTE.slice(0,4),L=beiListe(j),off=beiSum(L,'off'),n=L.filter(x=>x.s.off).length;
 if(n)kurz.push(eur(off)+' Förderbeiträge aus '+j+' sind fällig und noch nicht erfasst ('+n+(n===1?' Fördermitglied)':' Fördermitglieder)'))}
// Liste an den Bereich, der sich weiter kümmert: Haus und Technik, sonst m.an2
function modInvMelden(m,b){if(b.lang.length)NA.unshift({id:++naNr,von:S.me,an:{alle:false,b:[m.an2||'ht'],p:[]},t:'Modul „'+m.n+'“ ausgeschaltet: was noch offen ist',
 text:'Das Modul „'+m.n+'“ ist ausgeschaltet. '+(m.id==='inv'&&vlOffen().length?'Bitte kümmert euch darum, dass Verliehenes zurückkommt. ':'')+(m.id==='fm'?'Offene Rechnungen prüft und bezahlt ihr wie bisher unter Finanzen. ':'')+'In der App ist die Liste gerade nicht zu sehen, hier steht der Stand vom '+fd(HEUTE)+':\n\n'+b.lang.join('\n\n'),am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})}
function modFrage(m){const nz=Object.keys(modZusagen(m)).length,nzT=nz?(nz===1?'Eine Person mit zugesagtem Einsatz bekommt':nz+' Personen mit zugesagtem Einsatz bekommen')+' eine persönliche Nachricht. ':'';
 if(m.bericht){const b=m.bericht();return 'Modul „'+m.n+'“ für alle ausschalten?\n\n'+(b.kurz.length?'Noch offen:\n'+b.kurz.map(x=>'• '+x).join('\n'):'Es ist nichts mehr offen.')+
  '\n\n'+nzT+'Alle bekommen eine Rundnachricht'+(b.lang.length?', '+(m.an2n||'Haus und Technik')+' zusätzlich die Liste, was noch offen ist':'')+'. Gelöscht wird nichts: Beim Einschalten ist alles wieder da. Gebuchte Beträge, '+m.bleibt+' bleiben sichtbar.'}
 const auf=A.filter(a=>a.b===m.id&&open(a)&&!modBleibt(a)),zu=auf.filter(a=>isEinsatz(a)&&a.z==='zugesagt').length,ek=EK.filter(x=>x.b===m.id||x.quelle===m.n).length,te=E.filter(e=>e.cal==='te'&&e.b===m.id&&!e.weg).length;
 const z=[auf.length+(auf.length===1?' offene Aufgabe':' offene Aufgaben')+(zu?' (davon '+zu+(zu===1?' Einsatz':' Einsätze')+' mit Zusage)':'')];if(ek)z.push(ek+' Posten auf der Einkaufsliste');if(te)z.push(te+(te===1?' Anfrage oder privater Einsatz':' Anfragen oder private Einsätze'));
 return 'Modul „'+m.n+'“ für alle ausschalten? Dann verschwinden der Bereich, seine Seiten und Knöpfe und '+z.join(', ')+'. '+nzT+'Alle bekommen eine Rundnachricht. Gelöscht wird nichts: Beim Einschalten ist alles wieder da. Gebuchte Beträge, Kassen, gestempelte Zeiten und öffentliche Veranstaltungen bleiben sichtbar.'}
function modSchalten(id){let zus={},ber=null;const m=MODULE.find(x=>x.id===id);if(!m||!modDarf())return;
 if(m.leise){m.an=!m.an;toast('Modul „'+m.n+'“ ist jetzt '+(m.an?'eingeschaltet.':'ausgeschaltet.'));render();return}
 if(m.an){const l=A.find(a=>a.b===m.id&&a.stz&&a.stz.an&&!a.stz.ab);if(l){toast('Das geht gerade nicht: '+pn(l.p)+' ist bei „'+l.t+'“ noch eingestempelt.');return}if(!frag(modFrage(m)))return;zus=modZusagen(m);if(m.bericht)ber=m.bericht()}
 KIPL();modHolen();m.an=!m.an;if(!m.an){modMelden(m,zus);if(ber)modInvMelden(m,ber);modRund(m)}S.form='';S.bel=null;S.ekSel=[];S.vsDraft=null;S.areaEdit=null;if(S.b===m.id)S.b=null;['cock','mf','kpf'].forEach(k=>{const f=S[k];if(f){if(f.b===m.id)f.b='';if(f.bereich===m.id)f.bereich='';if(k==='cock')f.event=''}});
 toast('Modul „'+m.n+'“ ist jetzt '+(m.an?'eingeschaltet. Alles ist wieder da.':'ausgeschaltet. Alle haben eine Rundnachricht bekommen.'));render()}
function modHtml(){return '<h2>Module</h2><p class="sub">Module sind Teile der App, die ihr an- und ausschalten könnt. Der Schalter gilt für alle. Beim Ausschalten wird nichts gelöscht.</p>'+(modDarf()?'':'<p class="box">Schalten kann hier nur: '+esc(festWer())+'.</p>')+
 MODULE.map(m=>'<section class="panel modul"><div class="main"><h3 id="mod-'+m.id+'">'+esc(m.n)+'</h3><p id="modw-'+m.id+'">'+esc(m.was)+'</p></div><button type="button" class="schalter" role="switch" aria-checked="'+m.an+'" aria-labelledby="mod-'+m.id+'" aria-describedby="modw-'+m.id+'" data-act="modul" data-id="'+m.id+'"'+(modDarf()?'':' disabled')+'><span class="sch-b" aria-hidden="true"></span><span aria-hidden="true">'+(m.an?'An':'Aus')+'</span></button></section>').join('')+
 '<section class="panel"><h3 style="margin-top:0">Gut zu wissen</h3><ul><li><strong>Ausgeschaltet</strong> verschwinden Seiten, Knöpfe und Aufgaben des Moduls bei allen.</li><li><strong>Immer sichtbar</strong> bleiben gebuchte Beträge, Kassen, gestempelte Zeiten, öffentliche Veranstaltungen, Raumbelegungen, Mietverträge, offene Rechnungen, Führungszeugnisse, Prüftermine und Aufgaben für Reparaturen.</li><li><strong>Beim Ausschalten</strong> bekommen alle eine Rundnachricht, nur bei „Problem melden“ nicht.</li><li><strong>Immer an</strong> sind Aufgaben, Kalender, Veranstaltungen, Personal, Finanzen und Nachrichten.</li></ul><p class="muted" style="font-size:.8125rem;margin-bottom:0">Im Entwurf ist nach dem Neuladen wieder alles eingeschaltet, nur „Problem melden“ ist dann aus.</p></section>'}
// Gearbeiteter Einsatz aus einem ausgeschalteten Modul: kurze Auskunft statt „Kein Zugriff“
function vModAufgabe(a){const b=bb(a.b);return '<div class="wrap"><div class="crumb">'+vonCrumb(S.aufVon)+'</div><h1>'+esc(a.t)+'</h1><div class="box"><p>Das Modul „'+esc(b.name)+'“ ist ausgeschaltet. Gearbeitete Zeiten und Abrechnungen bleiben erhalten.</p></div></div>'}
