// Module (23.12.2026): Teile der App, die Admins ein- und ausschalten. Erstes Modul: Foodtruck.
// Ausschalten löscht nichts: Alles aus dem Bereich wird beiseitegelegt (MODBEI) und kommt beim Einschalten an die alte Stelle zurück.
// Nicht verwechseln mit „Bereiche verwalten“ › Archivieren (b.archiviert). Im Entwurf gilt der Schalter bis zum Neuladen.
const MODULE=[{id:'ft',n:'Foodtruck',an:true,views:['foodtruck','gerichte'],
 was:'Einsätze, Speisekarte und Gerichte, Einkaufsliste und Anfragen aus Veranstaltungen.'}];
const modAus=b=>MODULE.some(m=>m.id===b&&!m.an),modAlleAn=()=>MODULE.every(m=>m.an);
// Schalten dürfen nur eingetragene Admins (nicht isAdm, sonst auch alle aus Finanzen)
const modDarf=()=>!!S.me&&ADMINS.includes(S.me);
const MODBEI={A:[],EK:[],DA:[],B:[],M:[]}; // je Eintrag {x, vor: Nachbar davor, i: alte Stelle}
const modListen=()=>({A,EK,DA,B,M}),modBei=k=>MODBEI[k].map(o=>o.x);
// Bereich oder Aufgabe auch dann finden, wenn sie gerade beiseiteliegen
const modFinde=(k,id)=>modBei(k).find(x=>x.id===id);
// Gearbeitete Zeiten, Kasse und Rechnungen bleiben immer in der App, sonst fehlen sie im Stundenzettel oder in den Finanzen
const modBleibt=a=>!!(a.stz||a.stk||a.barAus||a.rechnung||a.kasse||(isEinsatz(a)&&a.z==='zugesagt'&&a.datum<HEUTE));
function modTrifft(k,x){if(k==='A')return modAus(x.b)&&!modBleibt(x);if(k==='B')return modAus(x.id);
 if(k==='EK')return modAus(x.b)||(x.quelle==='Foodtruck'&&modAus('ft'))||(x.aufgabe!=null&&!!modFinde('A',x.aufgabe));return modAus(x.b)}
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
// Termin, dessen Vorgang gerade beiseiteliegt: keinen zweiten Vorgang anbieten
function evModAus(e){if(modAlleAn()||!e)return false;const t=x=>!!x&&modBei('A').some(a=>!a.parent&&a.ev===x.i);
 return t(e)||(e.cal==='rb'&&t((e.va!=null&&E[e.va])||E.find(x=>x.cal==='va'&&x.d===e.d)))}
// Kein Weg zu ausgeschalteten Seiten, auch nicht über die Zurück-Taste
function modWaechter(){if(S.view==='module'&&!modDarf())S.view='bereiche';if(modAlleAn())return;
 if(MODULE.some(m=>!m.an&&m.views.includes(S.view))||(['bereich','neu'].includes(S.view)&&modAus(S.b))||(['aufgabe','journal'].includes(S.view)&&modFinde('A',S.a))||(S.view==='deal'&&E[S.ev]&&E[S.ev].modAus)){S.view='start';if(modAus(S.b))S.b=null}}
// Zugesagte, noch offene Einsätze je Person (ohne die Person, die gerade schaltet): Diese Leute bekommen beim Ausschalten eine Nachricht
function modZusagen(m){const r={};A.forEach(a=>{if(a.b===m.id&&open(a)&&!modBleibt(a)&&isEinsatz(a)&&a.z==='zugesagt')new Set([a.p].concat(a.mit||[])).forEach(p=>{if(p&&p!==S.me)(r[p]=r[p]||[]).push(a)})});return r}
function modMelden(m,zus){Object.keys(zus).forEach(p=>{const l=zus[p].slice().sort((a,b)=>(a.datum+(a.von||'')).localeCompare(b.datum+(b.von||''))),eins=l.length===1;
 NA.unshift({id:++naNr,von:S.me,an:{alle:false,b:[],p:[p]},t:'Modul „'+m.n+'“ ausgeschaltet: '+(eins?'dein Einsatz':'deine Einsätze'),
  text:'Das Modul „'+m.n+'“ ist gerade ausgeschaltet. Deshalb siehst du '+(eins?'diesen zugesagten Einsatz':'diese zugesagten Einsätze')+' nicht mehr in der App:\n\n'+l.map(a=>'- '+a.t+', '+fd(a.datum)+(a.von?', '+a.von+(a.bis?' bis '+a.bis:'')+' Uhr':'')).join('\n')+'\n\n'+(eins?'Der Einsatz ist':'Die Einsätze sind')+' damit nicht automatisch abgesagt. Frag bitte bei '+pn(S.me)+' nach, ob du kommen sollst. Wird das Modul wieder eingeschaltet, '+(eins?'steht der Einsatz':'stehen die Einsätze')+' wieder in deiner App.',
  am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})})}
function modFrage(m){const nz=Object.keys(modZusagen(m)).length;const auf=A.filter(a=>a.b===m.id&&open(a)&&!modBleibt(a)),zu=auf.filter(a=>isEinsatz(a)&&a.z==='zugesagt').length,ek=EK.filter(x=>x.b===m.id||x.quelle===m.n).length,te=E.filter(e=>e.cal==='te'&&e.b===m.id&&!e.weg).length;
 const z=[auf.length+(auf.length===1?' offene Aufgabe':' offene Aufgaben')+(zu?' (davon '+zu+(zu===1?' Einsatz':' Einsätze')+' mit Zusage)':'')];if(ek)z.push(ek+' Posten auf der Einkaufsliste');if(te)z.push(te+(te===1?' Anfrage oder privater Einsatz':' Anfragen oder private Einsätze'));
 return 'Modul „'+m.n+'“ für alle ausschalten? Dann verschwinden der Bereich, seine Seiten und Knöpfe und '+z.join(', ')+'. '+(nz?(nz===1?'Eine Person mit zugesagtem Einsatz bekommt':nz+' Personen mit zugesagtem Einsatz bekommen')+' eine Nachricht. ':'')+'Gelöscht wird nichts: Beim Einschalten ist alles wieder da. Gebuchte Beträge, Kassen, gestempelte Zeiten und öffentliche Veranstaltungen bleiben sichtbar.'}
function modSchalten(id){let zus={};const m=MODULE.find(x=>x.id===id);if(!m||!modDarf())return;
 if(m.an){const l=A.find(a=>a.b===m.id&&a.stz&&a.stz.an&&!a.stz.ab);if(l){toast('Das geht gerade nicht: '+pn(l.p)+' ist bei „'+l.t+'“ noch eingestempelt.');return}if(!frag(modFrage(m)))return;zus=modZusagen(m)}
 modHolen();m.an=!m.an;const nz=Object.keys(zus).length;modMelden(m,zus);S.form='';S.bel=null;S.ekSel=[];S.vsDraft=null;S.areaEdit=null;if(S.b===m.id)S.b=null;['cock','mf','kpf'].forEach(k=>{const f=S[k];if(f){if(f.b===m.id)f.b='';if(f.bereich===m.id)f.bereich='';if(k==='cock')f.event=''}});
 toast('Modul „'+m.n+'“ ist jetzt '+(m.an?'eingeschaltet. Alles ist wieder da.':'ausgeschaltet.'+(nz?' '+(nz===1?'Eine Person bekommt':nz+' Personen bekommen')+' eine Nachricht.':'')));render()}
function vModule(){return '<div class="wrap"><div class="crumb"><button class="link" data-act="nav" data-v="bereiche">Bereiche</button> › Module</div><h1>Module</h1><p class="sub">Module sind Teile der App, die ihr an- und ausschalten könnt. Der Schalter gilt für alle. Beim Ausschalten wird nichts gelöscht.</p>'+
 MODULE.map(m=>'<section class="panel modul"><div class="main"><h2 id="mod-'+m.id+'">'+esc(m.n)+'</h2><p id="modw-'+m.id+'">'+esc(m.was)+'</p></div><button type="button" class="schalter" role="switch" aria-checked="'+m.an+'" aria-labelledby="mod-'+m.id+'" aria-describedby="modw-'+m.id+'" data-act="modul" data-id="'+m.id+'"><span class="sch-b" aria-hidden="true"></span><span aria-hidden="true">'+(m.an?'An':'Aus')+'</span></button></section>').join('')+
 '<section class="panel"><h2 style="margin-top:0">Gut zu wissen</h2><ul><li><strong>Ausgeschaltet</strong> verschwinden Seiten, Knöpfe und Aufgaben des Moduls bei allen.</li><li><strong>Immer sichtbar</strong> bleiben gebuchte Beträge, Kassen, gestempelte Zeiten und öffentliche Veranstaltungen.</li><li><strong>Immer an</strong> sind Aufgaben, Kalender, Veranstaltungen, Personal, Finanzen und Nachrichten.</li></ul><p class="muted" style="font-size:.8125rem;margin-bottom:0">Im Entwurf ist nach dem Neuladen wieder alles eingeschaltet.</p></section></div>'}
// Gearbeiteter Einsatz aus einem ausgeschalteten Modul: kurze Auskunft statt „Kein Zugriff“
function vModAufgabe(a){const b=bb(a.b);return '<div class="wrap"><div class="crumb">'+vonCrumb(S.aufVon)+'</div><h1>'+esc(a.t)+'</h1><div class="box"><p>Das Modul „'+esc(b.name)+'“ ist ausgeschaltet. Gearbeitete Zeiten und Abrechnungen bleiben erhalten.</p></div></div>'}
