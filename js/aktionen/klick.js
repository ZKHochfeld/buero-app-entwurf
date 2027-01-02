// Was beim Klicken passiert (alle Knöpfe mit data-act)
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.tagName==='SELECT'||el.type==='checkbox')return;
 if(el.dataset.act==='fragja'||el.dataset.act==='fragnein'){fragZu(el.dataset.act==='fragja');return}
 if(!fragNochmal){JA.clear();if(KLICK_SCHUTZ.includes(el.dataset.act)&&Date.now()-renderZeit<400&&!klickNachholen)return}
 fragQuelle=Object.assign({},el.dataset);setTimeout(()=>{fragQuelle=null});
 perPfad=!!el.closest('.crumb');const d=el.dataset,act=d.act,a=S.a&&A.find(x=>x.id===S.a);if(act&&act!=='vgneu'&&act!=='vganlegen')S.vgFrage=null;
 {const mf=(d.f||'').match(/^gk(?:del|l)?(\d+)(?:-\d+)?$/);if(act==='form'&&mf)S.gkOffen=+mf[1]}
 if(act==='login'){toastWeg();S.bel=null;S.ekSel=[];S.invMsg='';S.me=d.p;S.stTab=null;S.myAlle=false;verlaufErsetzen=true;if(isMem('fi',d.p))go('bereich',{b:'fi',tab:'cockpit'});else go('start')}
 else if(act==='sttab'){S.stTab=d.t;render()}
 else if(act==='zfauf'){S.zFenster=true;render();verlauf('push');const x=$('.zf-x');if(x)x.focus()}
 else if(act==='zfzu')zfSchliessen()
 else if(act==='logout'){toastWeg();S.me=null;S.q='';S.zMon=null;go('login')}
 // Farbvarianten zum Vergleich fürs Team (nur Farben, keine Logik); gilt für die ganze App, bis neu geladen wird
 else if(act==='nav')go(d.v);
 else if(act==='areacancel'){S.areaEdit=null;render()}
 else if(act==='areaedit'){S.areaEdit=d.b;render()}
 else if(act==='areastatus'){const b=bb(d.b);if(!b)return;if(!frag('Bereich „'+b.name+'“ '+(b.archiviert?'wiederherstellen':'archivieren')+'? Aufgaben und Historie bleiben erhalten.'))return;b.archiviert=!b.archiviert;toast(b.archiviert?'Bereich archiviert.':'Bereich wiederhergestellt.');render()}
 else if(act==='modul')modSchalten(d.id);
 else if(act==='einst')go('einstellungen',{es:d.s});
 else if(act==='regel')regelSchalten(d.id);
 else if(act==='raumschalt')raumSchalten(d.n);
 else if(act==='docnew'){DOKUMENTE.push({id:++dokId,titel:'Neues Dokument',typ:'Dokument',status:'Entwurf',version:1,erstellt:pn(S.me),geprueft:'',am:now(),bereich:'va',event:'',pflichtOk:false});toast('Dokumententwurf angelegt. Sind alle Pflichtangaben da, „Als geprüft markieren“ drücken.');render()}
 else if(act==='docreview'){const x=DOKUMENTE.find(x=>x.id===+d.id);if(!x)return;x.status='freigegeben';x.pflichtOk=true;x.geprueft=pn(S.me);x.am=now();toast('Pflichtangaben geprüft, Dokument freigegeben.');render()}
 else if(act==='docsign'){const x=DOKUMENTE.find(x=>x.id===+d.id);if(!x)return;if(!x.pflichtOk){toast('Unterschreiben geht erst, wenn die Pflichtangaben geprüft sind: bitte „Als geprüft markieren“ drücken.');return}if(!frag('„'+x.titel+'“ unterschreiben? Es wird eine unveränderliche Momentaufnahme der Version '+x.version+' angelegt.'))return;x.status='unterschrieben';x.geprueft=pn(S.me);x.am=now();x.snapshot='Unveränderliche Momentaufnahme v'+x.version+' · '+x.titel+' · freigegeben von '+pn(S.me)+' · '+x.am+'.';toast('Unterschrieben und Momentaufnahme angelegt.');render()}
 else if(act==='docnext'){const x=DOKUMENTE.find(x=>x.id===+d.id);if(!x)return;DOKUMENTE.push(Object.assign({},x,{id:++dokId,status:'Entwurf',version:x.version+1,erstellt:pn(S.me),geprueft:'',am:now(),snapshot:''}));toast('Folgeversion als Entwurf angelegt. Die unterschriebene Version bleibt unverändert.');render()}
 else if(act==='aireview'){const x=KI_LOG.find(x=>x.id===+d.id);if(!x)return;x.pruefung=d.z;x.pruefer=pn(S.me);toast('KI-Ergebnis als „'+d.z+'“ dokumentiert.');render()}
 else if(act==='bar')go('bar',{bt:S.bt||'karte'});
 else if(act==='bt'){S.bt=d.t;S.form='';render()}
 else if(act==='gkzdel'){const g=gkG(d.id);S.gkOffen=g.id;wegUndo(g.z,d.j)}
 else if(act==='gkdel'){const i=GK.findIndex(g=>g.id===+d.id);if(i<0)return;S.form='';S.gkOffen=null;wegUndo(GK,i,'„'+GK[i].n+'“ von der Karte gelöscht')}
 else if(act==='bardruck')go('bardruck',{bd:d.d});
 else if(act==='barkalk')go('bar',{bt:'kalk'});
 else if(act==='lagdel'){const i=LAG.findIndex(l=>l.id===+d.id);if(i<0)return;const l=LAG[i],k=EK.findIndex(x=>x.quelle==='Bar'&&x.lag===l.id),ek=k>=0?EK.splice(k,1)[0]:null;LAG.splice(i,1);
  merke(l.n+' aus der Lagerliste entfernt',()=>{if(!LAG.includes(l))LAG.splice(Math.min(i,LAG.length),0,l);if(ek&&!EK.includes(ek))EK.splice(Math.min(k,EK.length),0,ek)},()=>LAG.includes(l)?'da':'weg');toastUndo(l.n+' ist aus der Lagerliste entfernt.');render()}
 else if(act==='ftopen')go('foodtruck',{ftv:d.ev!==undefined?+d.ev:S.ftv});
 else if(act==='ftanf'){const e=E[+d.ev],par=A.find(x=>x.id===e.anf),a=A.find(x=>x.id===e.anfA);
  e.antwVon=S.me;if(d.z==='ja'){e.st='fest';if(a){a.fs='erledigt';logA(a,'Zugesagt')}if(par)logA(par,'Foodtruck zugesagt von '+pn(S.me));S.ftv=e.i;toast('Zugesagt. Der Einsatz ist fest, jetzt Gerichte und Portionen planen.')}
  else{const fr=ftFreigeben(vaId(e));e.st='abgesagt';e.weg=true;if(a){a.fs='abgesagt';logA(a,'Abgesagt')}if(par)logA(par,'Foodtruck abgesagt von '+pn(S.me));if(S.ftv===e.i)S.ftv=null;toast('Abgesagt. Im Vorgang der Veranstaltung steht jetzt „Foodtruck abgesagt“.'+(fr.ek||fr.res?' Einkaufsliste und Reservierungen dafür sind wieder frei.':''))}render()}
 else if(act==='ftxdel'){const k=ftk(vaId(E[S.ftv]));k.extra=k.extra||[];const x=k.extra[+d.j];if(x)wegUndo(k.extra,d.j,'„'+x.n+'“ von der Einkaufsliste entfernt')}
 else if(act==='ftgdel'){const k=ftk(vaId(E[S.ftv]));wegUndo(k.gs,d.j,'Gericht aus dem Einsatz entfernt')}
 else if(act==='ftzdel'){wegUndo(gg(d.g).zut,d.j)}
 else if(act==='ftidel'){wegUndo(gg(d.g).inv,d.j)}
 else if(act==='ftek'){const e=E[S.ftv],v=vaId(e),k=ftk(v);
  // Nr. 33 (R5-FT-04): was seit dem letzten Mal von der Liste verschwunden ist (gekauft/abgehakt), als gekauft merken und abziehen
  const r2=x=>Math.round(x*100)/100,prev=k.ekListe||{},cur={};EK.forEach(x=>{if(x.quelle==='Foodtruck'&&x.va===v)cur[x.n]=r2((cur[x.n]||0)+(+x.m||0))});k.gek=k.gek||{};Object.keys(prev).forEach(n=>{const d0=r2((prev[n]||0)-(cur[n]||0));if(d0>0)k.gek[n]=r2((k.gek[n]||0)+d0)});
  const nl={},rest=Object.assign({},k.gek);let weg=0;const ekPush=o=>{const m=r2((+o.m||0)-(rest[o.n]||0));if(rest[o.n])rest[o.n]=Math.max(0,r2(rest[o.n]-(+o.m||0)));if(m<=0){weg++;return}o.m=m;EK.push(o);nl[o.n]=r2((nl[o.n]||0)+m)};
  for(let x=EK.length-1;x>=0;x--)if(EK[x].quelle==='Foodtruck'&&EK[x].va===v)EK.splice(x,1);
  const z=ftZut(k);z.forEach(t=>ekPush({id:ekId++,n:t.n,m:t.kauf?t.kauf.m:Math.round(t.q*100)/100,e:t.kauf?t.kauf.e:t.u,grund:'Foodtruck: '+vaName(e).replace(/^Foodtruck: /,'')+(t.kosten!=null?' · ca. '+eur(t.kosten)+((ZP[t.n]||{}).tag?' (Tagespreis)':''):''),quelle:'Foodtruck',va:v,o:'',von:S.me,am:now().split(',')[0]}));
  (k.extra||[]).forEach(x=>ekPush({id:ekId++,n:x.n,m:x.m,e:x.e,grund:'Foodtruck: '+vaName(e).replace(/^Foodtruck: /,'')+' · Extra'+(x.k!==''&&x.k!=null?' · ca. '+eur(+x.k):''),quelle:'Foodtruck',va:v,o:'',von:S.me,am:now().split(',')[0]}));
  const neu=!k.ek;k.ek=now();k.ekListe=nl;toast((neu?'Auf die Einkaufsliste: ':'Einkaufsliste aktualisiert: ')+Object.keys(nl).length+' Einträge.'+(weg?' '+weg+(weg===1?' ist':' sind')+' schon gekauft und bleibt weg.':''));render()}
 else if(act==='ftres'){const e=E[S.ftv],v=vaId(e),k=ftk(v),inv=ftInv(k);let r=0,pk=0;
  // Nr. 32 (R5-FT-03): wie das Inventar-Formular prüfen (Reparatur, Verleih, andere Reservierungen), Menge mitzählen, Packliste nicht doppelt
  const fehlt=[];inv.forEach(o=>{o.x.res=o.x.res||[];const eig=o.x.res.filter(z=>z.d===e.d&&z.z===v).length;if(eig>=o.n)return;if(o.x.st==='reparatur'){fehlt.push(o.x.n+' (in Reparatur)');return}
   const and=o.x.res.filter(z=>z.d===e.d&&z.z!==v).length,vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(o.x,e.d):0,frei=Math.max(0,invDa(o.x,1)-and-vl-eig),dazu=Math.min(o.n-eig,frei);
   for(let i=0;i<dazu;i++){o.x.res.push({d:e.d,z:v,p:S.me});r++}if(eig+dazu<o.n)fehlt.push(o.x.n+' (nur '+(eig+dazu)+' von '+o.n+' frei)')});
  A.filter(t=>t.b==='ft'&&t.pack&&t.frist===e.d).forEach(t=>inv.forEach(o=>{if(!o.x.res.some(z=>z.d===e.d&&z.z===v))return;if(!t.pack.some(q=>q.t===o.x.n||q.t.indexOf(o.x.n+' × ')===0)){t.pack.push({t:o.x.n+(o.n>1?' × '+o.n:''),ok:false});pk++}}));
  k.res=now();toast(r+' reserviert, '+pk+' in die Packliste.'+(fehlt.length?' Nicht verfügbar: '+fehlt.join(', ')+'.':''));render()}
 else if(act==='bell'){S.bell=!S.bell;S.mehr=false;S.ichMenu=false;render();if(S.bell)fokusIn('.pop-h')}
 else if(act==='pfgo'){const {v,...o}=JSON.parse(d.ziel);go(v,o)}
 else if(act==='hinweis'){hMark(d.k);if(d.ziel){const {v,...o}=JSON.parse(d.ziel);go(v,o)}else go('aufgabe',{a:+d.id})}
 else if(act==='hgel'){hMark(d.k);render();fokusIn('.pop-h')}
 else if(act==='hgelalle'){hinweise().forEach(x=>hMark(x.k));render();fokusIn('.pop-h')}
 else if(act==='mehr'){S.mehr=!S.mehr;S.bell=false;S.ichMenu=false;render();if(S.mehr)fokusIn(innerWidth>960?'.pop-mehr-pc':'.pop-mehr')}
 else if(act==='zu'){S.mehr=false;S.bell=false;S.ichMenu=false;render()}
 // CL-010: „erledigt“ aus dem Auswahlfeld fragt bei offenen Teilaufgaben nach und lässt sich zurücknehmen, wie der Knopf
 else if(act==='fserledigt'){const x=A.find(y=>y.id===+d.id);if(!x||prfStatt(x))return;const n=A.filter(k=>k.parent===x.id&&open(k)&&!(einsVorbei(k)&&k.z==='zugesagt')).length,st=aStand(x);if(n&&offenStopp(n+(n===1?' Teilaufgabe ist':' Teilaufgaben sind')))return;
  x.fs='erledigt';logA(x,'Fortschritt: '+FS.erledigt);const setlZ=setlFertig(x);let na=null;if(!x.parent&&(x.ev!=null||A.some(k=>k.parent===x.id))){jAbschluss(x);na=x.abs[x.abs.length-1]}
  merke('Erledigt: „'+x.t+'“',()=>{if(na)x.abs=x.abs.filter(y=>y!==na);setlZ();return aZurueck(x,st,'wieder offen')},aZust(x));toastUndo('Erledigt: '+x.t+'.'+(na?' Abschluss-Journal '+na.nr+' ist angelegt'+(na.fin?' (Team und Finanzen)':'')+'.':'')+(setlZ.msg||''));render()}
 else if(act==='erledigt'){const x=A.find(y=>y.id===+d.id);if(!x||!erlKnopf(x)||prfStatt(x))return;const offen=A.filter(k=>k.parent===x.id&&open(k)&&!(einsVorbei(k)&&k.z==='zugesagt')).length,liste=el.closest('ul'),nr=liste?[...liste.querySelectorAll('.erl-knopf')].indexOf(el):-1,lsel=liste&&liste.closest('[data-st]')?'[data-st="'+liste.closest('[data-st]').dataset.st+'"] ul':null;
  const st=aStand(x);let msg='';
  if(x.erl==='jeder'){x.done[S.me]=true;logA(x,pn(S.me)+' hat abgehakt');const alle=[x.p].concat(x.mit).filter(Boolean);if(alle.every(p=>x.done[p])){x.fs='erledigt';logA(x,'Alle haben abgehakt');msg='Abgehakt. Alle sind fertig, die Aufgabe ist erledigt.'}else msg='Dein Teil ist abgehakt. Die anderen haken selbst ab.'}
  else{const ids=new Set([x.id].concat(A.filter(k=>k.parent===x.id).map(k=>k.id))),va=!x.parent&&x.ev!=null&&E[x.ev]&&E[x.ev].cal==='va'?vaId(E[x.ev]):null,ekO=x.parent?0:EK.filter(i=>ids.has(i.aufgabe)||(va&&i.va===va)).length, // F2: offene Einkäufe mitzählen
    was=[offen?offen+(offen===1?' Teilaufgabe':' Teilaufgaben'):'',ekO?ekO+(ekO===1?' Einkauf':' Einkäufe'):''].filter(Boolean).join(' und ');
   if(was&&offenStopp(was+(offen+ekO===1?' ist':' sind')))return;x.fs='erledigt';logA(x,'Erledigt');msg='Erledigt: '+x.t+'.'+(x.dauer?' Die Daueraufgabe kommt beim nächsten Mal von selbst wieder.':'')}
  const setlZ=setlFertig(x);msg+=setlZ.msg||'';let neuAbs=null;if(x.fs==='erledigt'&&!x.parent&&(x.ev!=null||A.some(k=>k.parent===x.id))){jAbschluss(x);neuAbs=x.abs[x.abs.length-1];msg+=' Abschluss-Journal '+neuAbs.nr+' ist angelegt'+(neuAbs.fin?' (Team und Finanzen)':'')+'.'}
  merke((x.erl==='jeder'?'Abgehakt: ':'Erledigt: ')+'„'+x.t+'“',()=>{if(neuAbs)x.abs=x.abs.filter(y=>y!==neuAbs);setlZ();return aZurueck(x,st,'wieder offen')},aZust(x));toastUndo(msg);
  if(!liste)S._fokus='h1';render();
  // In der Liste: Fokus auf den nächsten Erledigt-Knopf (oder die Überschrift, wenn die Liste leer ist)
  if(liste){const ks=lsel?[...document.querySelectorAll(lsel+' .erl-knopf')]:[];const z=ks[Math.min(nr,ks.length-1)];if(z)z.focus({preventScroll:true});else{const h=document.querySelector('#inhalt h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}}}
 else if(act==='ichmenu'){S.ichMenu=!S.ichMenu;S.bell=false;S.mehr=false;render();if(S.ichMenu)fokusIn('.pop-ich')}
 else if(act==='fpdruck'||act==='fpbel'){const k=fpListe()[+d.k];if(!k)return;S.fpDr=k;S.fpDrB=S.view==='bereich'?S.b:'fi';go(act)}
else if(act==='fpue'){S.fpDrB=S.view==='bereich'?S.b:'fi';go('fpue')}
else if(act==='fpuexl'){const FL=fpListe().filter(k=>!FP[k].ab),z2=c=>zahl(c/100);const rows=[['Projektmonitoring laufende Förderungen'],['Stand',fdJ(HEUTE)],[],['Projekt','Geldgeber','Förderbetrag (€)','Gesamtbudget (€)','Honorar-Budget (€)','Sach-Budget (€)','Honorar-Ist (€)','Sach-Ist (€)','Ohne Position (€)','Gesamt verausgabt (€)','verausgabt %','Ampel Geld','Grund','Frist Verwendungsnachweis','Frist-Farbe','Mittel erhalten (€)']];
 FL.forEach(k=>{const z=fpZahl(k);rows.push([fpKurz(k),z.st.geber||'',z.foerd!=null?z2(z.foerd):'',z2(z.bud),z2(z.hb),z2(z.sb),z2(z.hi),z2(z.si),z2(z.oi),z2(z.gi),z.pct!=null?String(z.pct).replace('.',','):'',z.a,z.w,z.f.vnw?fdJ(z.f.vnw)+' ('+z.fw+')':z.fw,z.fa,z2(z.mit)])});csvDl('Projektmonitoring_'+HEUTE+'.csv',rows)}
else if(act==='fpmit'){const k=d.k!=null?fpListe()[+d.k]:null;S.fpMit=!k||S.fpMit===k?null:k;render()}
else if(act==='fpmitdel'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k],m=f&&(f.mittel||[])[+d.j];if(!m)return;if(!frag('Zahlung vom Geldgeber ('+m.art+', '+cent(Math.round(m.b*100))+' am '+hvFd(m.am)+') entfernen? '+(m.verb?'Der Zuschuss unter Finanzen bleibt stehen, er war dort von Hand eingetragen.':'Unter Finanzen wird dafür ein Storno gebucht.')))return;f.mittel.splice(+d.j,1);mitBuchWeg(m);(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Zahlung vom Geldgeber entfernt: '+m.art+', '+cent(Math.round(m.b*100))});toast('Entfernt.');render()}
else if(act==='fpbelg'){S.fpBelG=S.fpBelG==='durch'?'':'durch';render()}
else if(act==='fpbelxl'){const k=S.fpDr,D=k&&FP[k]&&fpBelDaten(k);if(!D)return;const st=D.f.st||{};
 const rows=[['Belegliste Ausgaben – Anlage zum Verwendungsnachweis'],['Projekt',fpKurz(k)],['Geldgeber',st.geber||''],['Aktenzeichen',st.az||''],['Stand',fdJ(HEUTE)],[],
  ['1. Lfd. Nr. Beleg','2. Rechnungsdatum','3. Datum der Zahlung','4. Empfänger','5. Zahlungsgrund / Verwendungszweck','6. Betrag','7. davon Umsatzsteuer (sofern vorsteuerabzugsberechtigt)','Position im Finanzplan','Einreichung in der App','Sphäre']];
 D.rows.forEach(x=>rows.push([x.nr,fdJ(belRd(x.b)),fdJ(belZd(x.b)),belEm(x.b),belGrund(x),zahl(x.c/100),'',x.pos,x.b.id,sphBel(x.b,x.j)||'offen']));
 rows.push([],['','','','','Gesamt',zahl(D.sum/100)]);csvDl('Belegliste_'+fpKurz(k).replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g,'_')+'_'+HEUTE+'.csv',rows)}
else if(act==='bereich'){if(d.fp){if(FP[d.fp]&&FP[d.fp].ab){S.fpK='__ab';S.fpAbK=d.fp}else S.fpK=d.fp;S.fpNeu=false}go('bereich',{b:d.b,tab:d.t||(d.b==='fi'?'cockpit':d.b==='va'?'termine':d.b==='vm'?'belegung':'aufgaben')})}
 else if(act==='aufgabe')go('aufgabe',{a:+d.id});
 else if(act==='suche'){go('suche');const f=$('#such-q');if(f)f.focus()}
 else if(act==='suchtermin'){S.cals[d.c]=1;go('kalender',{calView:'woche',calTag:d.d,calM:{y:+d.d.slice(0,4),m:+d.d.slice(5,7)-1}})}
 else if(act==='suchziel'){if(d.v==='externe'){S.ehrF=null;S.exTab=EX.some(x=>'ex'+x.id===d.k&&isEhr(x))?'ehr':'ext'}go(d.v);suchZeige(d.k)}
 else if(act==='extab'){S.exTab=d.t;S.ehrF=null;render()}
 else if(act==='nwauf'||act==='nwweg')nwKlick(act,d);
 else if(act==='pbz')pbKlick(el);
 else if(['ehrauf','ehrfrag','ehrz','ehrweg'].includes(act))ehrKlick(act,d);
 else if(act==='tab'){S.tab=d.t;S.ehrF=null;S.nwF=null;S.form='';S.reId=null;render();verlauf('push')} // Reiter kommen in den Browser-Verlauf: Zurueck fuehrt zum vorherigen Reiter (Oezkan 20.12.2026)
 else if(act==='fzok'){const f=FZ.find(x=>x.p===d.p);f.am=HEUTE;f.von=S.me;toast('Eingesehen am '+fd(HEUTE)+HEUTE.slice(0,4)+'. Gespeichert ist nur das Datum.');render()}
 else if(act==='fzende'){const f=FZ.find(x=>x.p===d.p&&!x.ende);if(!f)return;f.ende=HEUTE;merke('Tätigkeit beendet: '+pn(d.p),()=>{delete f.ende;return true});toastUndo(pn(d.p)+': Tätigkeit beendet. Der Eintrag bleibt bei Personal, löschen bis '+fzD(fzLoesch(HEUTE))+'.');render()}
 else if(act==='fzweg'){const j=FZ.findIndex(x=>x.p===d.p&&x.ende);if(j<0)return;if(!frag('Eintrag für '+pn(d.p)+' endgültig löschen? Das Datum „eingesehen am“ ist dann weg.'))return;const f=FZ.splice(j,1)[0];merke('Gelöscht: Führungszeugnis-Eintrag '+pn(d.p),()=>{FZ.splice(j,0,f);return true});toastUndo('Eintrag für '+pn(d.p)+' gelöscht.');render()}
 else if(act==='mgEdit'){const i=+d.id;S.form=i<0?'':'mg';S.mgEdit=i;render()}
 else if(act==='einV'){S.einV=d.v;render()}
 else if(act==='ztv'){S.ztV=d.v;render()}
 else if(act==='mfweg'){S.mf={};render()}
 else if(act==='journal'){// Aus einer Teilaufgabe zeigt das Journal die ganze Aufgabe (Özkan 10.12.2026), wenn man sie sehen darf
  let x=A.find(y=>y.id===+d.id);const darf=y=>y&&canSee(y.b)&&(zg()==='team'||(zg()==='einsatz'?y.b==='bg':ownTask(y)));
  while(x&&x.parent){const p=A.find(y=>y.id===x.parent);if(!darf(p))break;x=p}
  // Hängt die Aufgabe nur über den Termin am Vorgang (z. B. „Gage überweisen“), zeigt das Journal den Vorgang
  if(x){const v=jVorgang(x);if(v&&darf(v))x=v}S.jVon=+d.id;S.a=x?x.id:+d.id;S.jAbs=d.abs?+d.abs:null;S.jArt='team';S.view='journal';render();window.scrollTo(0,0);verlauf('push')}
 else if(act==='jart'){S.jArt=d.v;render()}
 else if(act==='jabs'){S.jAbs=+d.n||null;render()}
 else if(act==='jzurueck'){if(S.jVon)S.a=S.jVon;S.view='aufgabe';render();window.scrollTo(0,0);verlauf('push')}
 else if(act==='vfass'){go('vertrag',{ev:+d.ev,vo:''});S.vfass=+d.n?{ev:+d.ev,n:+d.n}:null;render()}
 else if(act==='zeitenteam'){S.ztV='tage';go('zeiten')}
 else if(act==='ztw'){S.ztStart=+d.n?dPlus(S.ztStart||HEUTE,+d.n):HEUTE;render()}
 else if(act==='vsab'){S.vsDraft=null;render()}
 else if(act==='afresweg'){const t=A.find(i=>i.id===+d.a),x=INV.find(i=>i.id===+d.x);if(!t||!x)return;const i=(x.res||[]).findIndex(z=>z.d===t.datum&&z.z===t.t);if(i<0)return;const z=x.res.splice(i,1)[0];
  merke('Reservierung entfernt: '+x.n,()=>{x.res.push(z);return true});toastUndo('Reservierung entfernt: '+x.n+'.');render()}
 else if(act==='evresweg'){const e=E[+d.ev],v=vaId(e),x=INV.find(i=>i.id===+d.x);if(!e||!x)return;const z=x.res.filter(z=>z.d===e.d&&z.z===v);if(!z.length)return;x.res=x.res.filter(y=>!z.includes(y));eqPack(e,x,0);
  merke('Reservierung entfernt: '+x.n,()=>{x.res.push(...z);eqPack(e,x,z.length);return true});toastUndo('Reservierung entfernt: '+x.n+'.');render()}
 else if(act==='vsok'){const a=A.find(x=>x.id===+d.id),v=S.vsDraft;if(!a||!v||v.id!==a.id||a.ev==null)return;modHolen();const e=E[a.ev],dd=Math.round((new Date(v.nd)-new Date(e.d))/864e5),k=vschKids(a);
  const ft=vschFt(a),alt={d:e.d,ende:e.ende,af:a.frist,k:k.map(x=>[x,x.frist,x.datum,x.z]),ft:ft.map(x=>{const t=A.find(y=>y.id===x.anfA);return [x,x.d,x.st,x.antwVon,t,t&&t.t,t&&t.frist,t&&t.fs,t&&t.notiz]})};
  if(v.nd<HEUTE){toast('Der neue Termin liegt in der Vergangenheit.');return}if(raumStopp(vschKonf(a,v.nd),e.o))return;const rbs=vschRb(a),rbAlt=rbs.map(x=>[x,x.d,x.st]),wvAlt=[a,...k].map(x=>[x,x.wv,x.rem]);
  const konf=vschResKonf(a,v.nd),ftNam=[],vnAlt=vaName(e);e.d=v.nd;if(e.ende)e.ende=dPlus(e.ende,dd);const nH=x=>{const f=dPlus(x,dd);return f<HEUTE?HEUTE:f};if(a.frist)a.frist=nH(a.frist);const vnNeu=vaName(e);vaEkText(vnAlt,vnNeu,vaId(e));
  rbs.forEach(x=>{x.d=dPlus(x.d,dd);if(x.st!=='angefragt')x.st='optioniert'});wvAlt.forEach(([x])=>{if(x.wv)x.wv=nH(x.wv);if(x.rem)x.rem=nH(x.rem)});const resAlt=[];INV.forEach(o=>(o.res||[]).forEach(z=>{if(z.z===vaId(e)&&z.d===alt.d){resAlt.push(z);z.d=e.d}}));const resT=resEinsatz(k),kurz=d=>' '+d.slice(8)+'.'+d.slice(5,7)+'.',tNeu=t=>t.split(fd(alt.d)).join(fd(e.d)).split(kurz(alt.d)).reduce((s,x)=>s+(/^($|[:)])/.test(x)?kurz(e.d):kurz(alt.d))+x),tAlt=[a,...A.filter(x=>x.parent===a.id)].map(x=>[x,x.t]);tAlt.forEach(([x])=>{if(x.t)x.t=tNeu(x.t)});resT.forEach(r=>{r.z.d=dPlus(r.d,dd);r.z.z=r.x.t});
  const bedAlt=[a,...k].filter(x=>x.bed).map(x=>[x,x.bed]);bedAlt.forEach(([x,b])=>{x.bed=Object.fromEntries(Object.entries(b).map(([s,n])=>[dPlus(s.slice(0,10),dd)+tNeu(s.slice(10)),n]))}); // der gesenkte Personalbedarf wandert mit (02.01.2027)
  k.forEach(x=>{if(x.frist)x.frist=nH(x.frist);if(x.datum){x.datum=dPlus(x.datum,dd);if(x.z==='zugesagt')x.z='angefragt'}});
  ft.forEach(x=>{const od=x.d,war=x.st==='fest',t=A.find(y=>y.id===x.anfA);const fA=vaName(x);x.d=dPlus(x.d,dd);const fN=vaName(x);vaEkText(fA,fN,vaId(x));ftNam.push([fN,fA,vaId(x)]);INV.forEach(o=>(o.res||[]).forEach(z=>{if(z.z===vaId(x)&&z.d===od){resAlt.push(z);z.d=x.d}}));if(war){x.st='angefragt';x.antwVon=null}
   if(t){t.t=t.t.replace('('+fd(od)+')','('+fd(x.d)+')');const fr=dPlus(x.d,-14);t.frist=fr<HEUTE?HEUTE:fr;if(war){t.fs='offen';t.notiz='Neuer Termin: '+fd(x.d)+' – ihr hattet schon zugesagt. Bitte für den neuen Tag noch einmal zusagen oder absagen.'}logA(t,'Termin verschoben auf '+fd(x.d)+(war?', bitte neu bestätigen':''))}})
  logA(a,'Termin verschoben auf '+fd(v.nd)+', Fristen und Einsätze mitverschoben'+(konf.length?'. Reservierungen klären, nicht genug frei: '+konf.join(', '):''));S.vsDraft=null;
  const resM=INV.flatMap(o=>(o.res||[]).filter(z=>resAlt.includes(z)||resT.some(r=>r.z===z)).map(z=>({o,z,d:dPlus(z.d,-dd)}))),resVor=resStand(resM);
  merke('Termin verschoben auf '+fd(v.nd),()=>{if(e.d!==v.nd){toast('Der Termin wurde danach noch einmal verschoben. Bitte zuerst das Letzte rückgängig machen.');return false}
   const jetzt=resStand(resM),zu=invAn()?resM.filter((q,i)=>jetzt[i]>Math.max(+q.o.m||1,resVor[i])):[];if(zu.length){toast('Zurücknehmen geht nicht. Am alten Tag inzwischen vergeben: '+[...new Set(zu.map(q=>q.o.n+' ('+fd(q.d)+')'))].join(', ')+'.');return false}
   resAlt.forEach(z=>{z.d=dPlus(z.d,-dd)});resT.forEach(r=>{r.z.d=r.d;r.z.z=r.t});ftNam.forEach(([n,o,id])=>vaEkText(n,o,id));vaEkText(vnNeu,vnAlt,vaId(e));rbAlt.forEach(([x,d0,s0])=>{x.d=d0;x.st=s0});wvAlt.forEach(([x,w,r])=>{x.wv=w;x.rem=r});tAlt.forEach(([x,t])=>{x.t=t});bedAlt.forEach(([x,b])=>{x.bed=b});e.d=alt.d;if(alt.ende)e.ende=alt.ende;a.frist=alt.af;alt.k.forEach(([x,f,dt,z])=>{x.frist=f;x.datum=dt;x.z=z});alt.ft.forEach(([x,od,st,av,t,tt,tf,tfs,tn])=>{x.d=od;x.st=st;x.antwVon=av;if(t){t.t=tt;t.frist=tf;t.fs=tfs;t.notiz=tn}});return true});
  toastUndo('Verschoben auf '+fd(v.nd)+' Fristen und Einsätze'+(rbs.length?', Raumbelegung (jetzt optioniert)':'')+(ft.length&&!modAus('ft')?' und der Foodtruck mit Speiseplan, Einkauf und Reservierungen':'')+' sind mitgewandert.'+(konf.length?' Bitte klären, am neuen Tag nicht genug frei: '+konf.join(', ')+'.':''));render()}
 else if(act==='einM'){const m=S.einM||{y:+HEUTE.slice(0,4),m:+HEUTE.slice(5,7)-1},x=new Date(m.y,m.m+(+d.n),1);S.einM={y:x.getFullYear(),m:x.getMonth()};S.einTag='';render()}
 else if(act==='einTag'){S.einTag=S.einTag===d.d?'':d.d;render()}
 else if(act==='form'){S.form=S.form===d.f?'':d.f;render()}
 else if(act==='kpst'){const k=KIPL().find(x=>x.id===+d.id);if(!k||k.stand!=='zu prüfen'||!kpDarf(k)||!KIST.includes(d.st))return;k.stand=d.st;k.pv=S.me;k.pam=now();
  merke('KI-Protokoll: „'+k.t+'“ '+d.st,()=>{k.stand='zu prüfen';delete k.pv;delete k.pam;return true});toastUndo('Eingetragen: „'+k.t+'“ '+d.st+'.');render()}
 else if(act==='naschreib')go('nachrichten',{form:'naschreiben'});
 else if(act==='na'){const n=NA.find(x=>x.id===+d.id);if(!n)return;if(naFuer(n)){(n.ges=n.ges||{})[S.me]=1;if(!n.best&&!n.gel[S.me])n.gel[S.me]=HEUTE}
  S.naVon=el.closest('.pop-h')?{v:'nachrichten'}:{v:S.view,b:S.b,a:S.a,ev:S.ev};go('nachricht',{na:n.id})}
 else if(act==='nagel'){const n=NA.find(x=>x.id===+d.id);if(n.datei&&!(n.dat||{})[S.me]){toast('Bitte erst die Datei öffnen.');return}
  n.gel[S.me]=HEUTE;(n.ges=n.ges||{})[S.me]=1;toast('Danke! Du hast bestätigt, dass du „'+n.t+'“ gelesen hast.');render()}
 else if(act==='nadatei'){const n=NA.find(x=>x.id===+d.id);if(n)(n.dat=n.dat||{})[S.me]=1;toast('Im Klick-Entwurf gibt es die Datei nicht. In der echten App öffnet sie sich hier.')}
 else if(act==='neu')go('neu',{b:d.b||null,vorlage:d.v?+d.v:null});
 else if(act==='join'){const b=bb(d.b);if(b.id==='fi'&&!frag('Finanzen ist sensibel: Aktive Mitglieder '+(regel('adm')?'erhalten automatisch Adminrechte und ':'')+'sehen Finanzdaten. Beitritt wirklich anfragen?'))return;
  const r=d.r||'zuständig';for(let i=M.length-1;i>=0;i--){if(M[i].b===b.id&&M[i].p===S.me&&M[i].status==='gefragt')M.splice(i,1)}
  if(b.s){M.push({b:b.id,p:S.me,r,seit:HEUTE,status:'angefragt'});toast('Anfrage gestellt. Ein Admin bestätigt sie.')}
  else{M.push({b:b.id,p:S.me,r,seit:HEUTE,status:'aktiv'});toast(r==='Vertretung'?'Du bist jetzt Vertretung für '+b.name+'.':'Du bist jetzt zuständig für '+b.name+'.')}render()}
 else if(act==='vzusage'){const m=M.find(x=>x.b===d.b&&x.p===S.me&&x.status==='gefragt');if(!m)return;
  if(d.z==='ja'){m.seit=HEUTE;m.status=bb(d.b).s?'angefragt':'aktiv';toast(bb(d.b).s?'Zugesagt. Weil der Bereich sensibel ist, bestätigt noch ein Admin.':'Zugesagt. Du bist jetzt Vertretung für '+bb(d.b).name+'.')}
  else{M.splice(M.indexOf(m),1);VNEIN.push({b:m.b,p:m.p,an:m.von,am:now()});toast('Abgesagt. '+pn(m.von)+' bekommt einen Hinweis.')}render()}
 else if(act==='leave'){if(d.b==='fi'&&!frag('Finanzen verlassen?'+(regel('adm')?' Dadurch können automatische Adminrechte entfallen. Alex bleibt unabhängig davon Admin.':'')))return;for(let i=M.length-1;i>=0;i--){if(M[i].b===d.b&&M[i].p===S.me)M.splice(i,1)}
  A.forEach(a=>{if(a.b===d.b&&a.p===S.me&&open(a)){a.p='';a.z='';logA(a,'Frei geworden, weil '+pn(S.me)+' den Bereich verlassen hat')}});S.form='';toast('Du hast den Bereich verlassen.');render()}
 else if(act==='bestaetigen'){const m=M.find(x=>x.b===d.b&&x.p===d.p&&x.status==='angefragt');if(m)m.status='aktiv';toast('Bestätigt. In echt bekommt die Person jetzt Zugang zu den geschützten Daten des Bereichs.');render()}
 else if(act==='exta'||act==='extja'){const t=act==='exta'?a:A.find(x=>x.id===+d.id),e=EX.find(x=>x.id===+d.x);if(t&&e)extAnfragen(t,e)}
 else if(act==='extz'){a.z=d.z;logA(a,(d.z==='zugesagt'?'Zusage':'Absage')+' von '+exN(a.ext)+' eingetragen');toast('Eingetragen.');render()}
 else if(act==='extweg'){logA(a,'Externe Person entfernt: '+exN(a.ext));a.ext=null;a.z='';zeitFrei(a);render()}
 else if(act==='alleext'){S.extAlle=a.id;render()}
 else if(act==='vbmeld'){const v=VERANST[+d.va],pos=VB.filter(b=>b.va===v&&!b.gemeldet);pos.forEach(b=>b.gemeldet=true);
  const t=T({t:'Verbrauchsrechnung: '+vaT(v),b:'fi',frist:'2026-11-30',ks:/laufender/.test(v)?'Verein allgemein':'Eigenveranstaltung',rechnung:{va:v,pos:pos.map(b=>({inv:b.inv,n:b.n,m:b.m}))}});
  const betrag=pos.reduce((s,b)=>s+(PREIS[b.inv]!=null?PREIS[b.inv]*b.m:0),0);FIN[v].push({art:'Ausgabe',p:'Verbrauchsmaterial ('+pos.map(b=>b.m+' × '+b.n).join(', ')+')',b:Math.round(betrag*100)/100,q:'Verbrauchsrechnung, von selbst'});
  logA(t,'Verbrauch gemeldet von '+pn(S.me));toast('An Finanzen gemeldet: '+pos.length+' Posten.');render()}
 else if(act==='invzur'){if(!invAusDarf())return;const e=AUSG[+d.i];if(!e)return;const x=e.x,war=INV.includes(x),vd=x.def,vs=x.st; // Nr. 14: Ausgetragenes zurückholen, Beschädigtes bleibt beschädigt (02.01.2027)
  let n=(+x.def||0)+(e.def||0);if(e.rep&&x.st==='reparatur'){n=x.m+(e.def||0);x.st=e.rep.st}x.m+=e.m;delete x.def;if(n&&x.st!=='reparatur')invDef(x,n);if(!war)INV.push(x);AUSG.splice(+d.i,1);
  merke(x.n+' wieder im Inventar',()=>{x.m-=e.m;x.st=vs;if(vd)x.def=vd;else delete x.def;if(!war){const i=INV.indexOf(x);if(i>=0)INV.splice(i,1)}AUSG.push(e);return true});toastUndo(e.m+' × '+x.n+' ist wieder im Inventar'+(x.res&&x.res.length?', mit den Reservierungen':'')+'.');render()}
 else if(act==='invdel'){S.invDel=S.invDel===+d.x?null:+d.x;if(S.invDel===null)S.invMeld=null;render()}
 else if(act==='kbstorno'){if(!wz())return;const K=kbW(d.w),k=K.kb.find(x=>x.nr===+d.n);if(!k||k.storniert||kbZu(k.d.slice(0,7),K.w))return;const g=k.geg&&kbW(K.geg).kb.find(x=>x.nr===k.geg);if(g&&kbZu(g.d.slice(0,7),K.geg)){toast('In der '+kbW(K.geg).n+' ist dieser Monat schon abgeschlossen.');return}kbSync();const zuTief=[[k,K.w],[g,K.geg]].find(([z,w])=>z&&!z.storniert&&z.c>0&&kbMin(kbGegenTag(z,w),w)<z.c);if(zuTief){toast('Storno geht so nicht: In der '+kbW(zuTief[1]).n+' wäre danach weniger als 0 €. Fehlt eine Einnahme? Bitte zuerst eintragen.');return}const nr=kbGegen(k,K.w);if(g&&!g.storniert)kbGegen(g,K.geg);toast('Nr. '+k.nr+' storniert (Gegenbuchung Nr. '+nr+')'+(g?', auch in der '+kbW(K.geg).n:'')+'.');render()}
 else if(['kzja','kzschon','kznicht'].includes(act))kzAkt(act,d);
 else if(act==='kbauf'){S.kbAuf=S.kbAuf===d.k?null:d.k;render()}
 else if(act==='kbva'){(S.finAuf=S.finAuf||{})['va'+d.va]=true;go('bereich',{b:'fi',tab:'geld'});const el=document.getElementById('fin-va-'+d.va);if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}
 else if(act==='kassenbuch'||act==='kbdruck')go(act,{kbW:d.w||'buero',kbM:d.m||HEUTE.slice(0,7)});
 else if(act==='prfauf'){const id=/^h/.test(d.x)?d.x:+d.x;S.invPrf=S.invPrf===id?null:id;render()}
 else if(act==='melden'){const id=+d.x;if(S.invMeld===id||S.invDel===id){S.invMeld=null;S.invDel=null}else{S.invMeld=id;S.invDel=zg()==='projekt'?id:null}render()}
 else if(act==='finm'){let m=S.finM.m+(+d.d),y=S.finM.y;if(m<0){m=11;y--}if(m>11){m=0;y++}S.finM={y,m};render()}
 else if(act==='fintag'){S.finTag=d.d;render()}
 else if(act==='fisprung'){const z=d.z;if(z==='dok'){go('dokumente');return}if(z==='zahl'){S.tab='aufgaben';S.form='';render();verlauf('push');return}S.tab='geld';S.form='';(S.finAuf=S.finAuf||{})[z]=true;render();verlauf('push');const el=document.getElementById('fi-z-'+z);if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}
 else if(act==='fiva'){S.tab='geld';S.form='';(S.finAuf=S.finAuf||{})['va'+d.va]=true;render();verlauf('push');const el=document.getElementById('fin-va-'+d.va);if(el){el.scrollIntoView({block:'start'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}
 else if(act==='finsprung'){(S.finAuf=S.finAuf||{})['va'+d.va]=true;render();const el=document.getElementById('fin-va-'+d.va);if(el)el.scrollIntoView({block:'start'})}
 else if(act==='kopen'){const v=VERANST[+d.va];const auf=!!d.z||S.kasse!==v;S.kasse=auf?v:null;if(auf)(S.finAuf=S.finAuf||{})['va'+d.va]=true;render();
  if(auf){const f=document.querySelector('form[data-form="kasse"][data-va="'+d.va+'"]')||document.getElementById('fin-va-'+d.va);if(f){f.tabIndex=-1;f.scrollIntoView({block:'start'});f.focus({preventScroll:true})}}}
 else if(act==='kkeine'){const v=d.vn;if(!v||!kDarf(v)||(KASSE[v]&&KASSE[v].fertig))return;if(KASSE[v]&&['abend','theke','ft'].some(s=>KASSE[v][s]&&KASSE[v][s].ueb)){toast('Hier wurde schon Wechselgeld übergeben. Bitte zuerst die Übergabe zurücknehmen.');return}if(!frag('Gab es bei „'+vaT(v)+'“ wirklich keine Kasse, also weder Eintritt noch Theke?'))return;if(S.kasse===v)S.kasse=null;
  const ts=A.filter(t=>t.kasse&&t.kasse.va===v&&open(t)).map(t=>[t,aStand(t)]);KKEINE[v]={von:S.me,am:now(),ts:ts.map(([t,st])=>[t.id,st])};ts.forEach(([t])=>{t.fs='erledigt';logA(t,'Keine Kasse an diesem Abend')});
  merke('Keine Kasse: '+vaT(v),()=>{delete KKEINE[v];ts.forEach(([t,st])=>aZurueck(t,st,'Doch eine Kasse'));return true});toastUndo('Vermerkt: keine Kasse an diesem Abend. Die Aufgabe „Kasse abrechnen“ ist erledigt.');render()}
 else if(act==='kkeinweg'){const v=d.vn;if(!KKEINE[v]||!kDarf(v))return;(KKEINE[v].ts||[]).forEach(([id,st])=>{const t=A.find(x=>x.id===id);if(t){Object.assign(t,st);logA(t,'Doch eine Kasse')}});delete KKEINE[v];S.kasse=v;toast('Jetzt die Kasse abrechnen.');render()}
 else if(act==='kbz'||act==='kbzweg'){const v=VERANST[+d.va];if(!v||!kDarf(v)){toast('Das vermerken nur Personen, die diese Kasse abrechnen.');return}(act==='kbz'?kBandZahl:kBandZahlWeg)(v,d.id)}
 else if(act==='kbq'){const v=VERANST[+d.va];if(!v||!kDarf(v))return;S.bandQ=v;S.bandQvon=S.view==='bandq'?S.bandQvon:{view:S.view,b:S.b,tab:S.tab,a:S.a};go('bandq')}
 else if(act==='kbqzu'){const z=S.bandQvon||{view:'bereich',b:'fi',tab:'geld'};S.kasse=KASSE[S.bandQ]&&!KASSE[S.bandQ].fertig?S.bandQ:null;(S.finAuf=S.finAuf||{})['va'+d.va]=true;go(z.view,z);const f=document.getElementById('kb-'+d.va)||document.getElementById('fin-va-'+d.va);if(f)f.scrollIntoView({block:'start'})}
 else if(act==='kausdel'){const k=KASSE[VERANST[+d.va]],L=k[d.ks].aus,j=+d.j,x=L[j];if(!x)return;
  // Barlohn (Befund 48, 31.12.2026): Mit der Zeile entfällt auch der Abzug auf dem Stundenzettel. Ist der schon ausgezahlt, bleibt die Zeile stehen
  const la=x.lohn!=null&&A.find(y=>y.id===x.lohn),lz=la?Object.values(ZETTEL).flatMap(z=>z.zeilen.filter(r=>r.a===la).map(r=>({z,r}))):[],lb=la&&la.barAus;
  if(lz.some(o=>o.z.aus)){toast('Dieser Barlohn ist im Stundenzettel von '+pn(la.p)+' schon abgerechnet und bleibt deshalb stehen.');return}
  if(la){delete la.barAus;lz.forEach(o=>{o.bar=o.r.bar;o.r.bar=0})}
  const nm='Ausgabe aus der Kasse entfernt: '+(x.p||'ohne Text');L.splice(j,1);
  // Rückgängig nur, solange die Kasse offen ist: Eine abgeschlossene Abrechnung ändert sich nicht mehr (Stresstest B03, 28.12.2026)
  merke(nm,()=>{if(k.fertig){toast('Diese Kasse ist inzwischen abgeschlossen. Bitte zuerst wieder öffnen.');return false}if(lz.some(o=>o.z.aus)){toast('Der Stundenzettel ist inzwischen ausgezahlt. Rückgängig geht nicht mehr.');return false}if(la&&lb){la.barAus=lb;lz.forEach(o=>{o.r.bar=o.bar})}if(!L.includes(x))L.splice(Math.min(j,L.length),0,x);return true},()=>L.includes(x)?'da':'weg');toastUndo(nm+'.');render()}
 else if(act==='ppok'){if(!darfIn('fi')){toast('PayPal-Auszahlungen vermerkt nur Finanzen.');return}const v=VERANST[+d.va],w=id=>(document.getElementById(id+d.va)||{}).value||'',geb=Math.round((+w('pp-')||0)*100),istS=w('pp-ist-'),am=w('pp-am-');
  if(istS===''||!am){toast('Bitte eintragen, wie viel auf dem Konto angekommen ist und wann (Kontoauszug).');return}
  // Prüfbericht F7: keine negative Gebühr, keine Auszahlung in der Zukunft
  if(geb<0){toast('Die Gebühr kann nicht negativ sein. Bitte ohne Minus eintragen.');return}
  if(am>HEUTE){toast('Das Datum '+fdJ(am)+' liegt in der Zukunft. Bitte den Tag vom Kontoauszug eintragen.');return}
  const ka=ppKarte(v),ist=Math.round((+istS||0)*100),gr=w('pp-gr-').trim();
  if(geb>ka){toast('Die Gebühr ist höher als der Kartenumsatz ('+cent(ka)+'). Bitte die Gebühr prüfen.');return}
  if(ist!==ka-geb&&!gr){toast('Angekommen sind '+cent(Math.abs(ist-(ka-geb)))+(ist<ka-geb?' weniger':' mehr')+' als erwartet ('+cent(ka-geb)+'). Bitte Gebühr und Betrag prüfen oder den Grund eintragen.');return}
  const ppAlt=FIN[v].filter(x=>x.pp==='offen'),ppaA=PPA[v];let geZ=null;FIN[v].forEach(x=>{if(x.pp==='offen')x.pp='da'});
  PPA[v]={ka,geb,erw:ka-geb,ist,am,von:S.me,grund:ist!==ka-geb?gr:''};if(geb>0)FIN[v].push(geZ={art:'Ausgabe',p:'PayPal-Gebühren',b:geb/100,zd:am,zw:'PayPal (einbehalten)',bnr:ppNr(am.slice(0,4)),q:'Auszahlung laut Kontoauszug vom '+fdJ(am)});merke('PayPal-Auszahlung abgehakt',()=>{if(geZ)finZurueck(geZ,'PayPal-Auszahlung rückgängig gemacht');ppAlt.forEach(x=>{x=finAkt(x);if(!x.sto)x.pp='offen'});if(ppaA)PPA[v]=ppaA;else delete PPA[v];return true});toastUndo(ist===ka-geb?'Auszahlung abgehakt. Der Betrag stimmt.':'Auszahlung abgehakt. Achtung: '+cent(Math.abs(ist-(ka-geb)))+(ist<ka-geb?' weniger':' mehr')+' angekommen als erwartet.');render()}
 else if(act==='kueb')kUeb(d.vn,d.ks);
 else if(act==='kuebweg')kUebWeg(d.vn,d.ks);
 else if(act==='kfertig'){if(!kDarf(VERANST[+d.va])){toast('Diese Kasse kannst du nicht abrechnen. Bitte Finanzen fragen.');return}kFertig(+d.va)}
 else if(act==='kwauf')kWiederAuf(+d.va);
 else if(act==='kwauf0'){S.kwauf=null;render()}
 else if(act==='kwaufok')kWiederAuf(+d.va,((document.getElementById('kw-g')||{}).value||'').trim());
 else if(act==='belabl'){const b=BEL.find(x=>x.id===+d.id);if(!b||!darfIn('fi'))return;S.belAbl=S.belAbl===b.id?null:b.id;S.belKl=null;render()}
 else if(act==='finsto'){S.sto={va:+d.va,j:+d.j};render()}
 else if(act==='finsto0'){S.sto=null;render()}
 else if(act==='finstook'){const v=VERANST[+d.va],x=FIN[v]&&FIN[v][+d.j],g=((document.getElementById('sto-g')||{}).value||'').trim();if(!x||x.sto||x.stoZu||x.bei||x.mit||x.kb)return;if(!darfIn('fi')){toast('Stornieren darf nur Finanzen.');return}if(!g){toast('Bitte den Grund für das Storno eintragen.');return}
  if(reGesperrt(x)){toast('Diese Buchung gehört zu einer stornierten Rechnung und bleibt, wie sie ist.');return}
  if(x.bel!=null){const b=belVon(x.bel);if(b){const n=belStorno(b,g),gz=belGezahlt(b);S.sto=null;toastUndo('Storniert'+(n>1?' (alle '+n+' Teile des Belegs)':'')+'. Der Beleg „'+b.n+'“ steht wieder unter „Zur Klärung“.'+(gz>0?' Schon gezahlt bleibt vermerkt: '+cent(gz)+'.':b.bez==='Barkasse'?' Im Kassenbuch steht das Geld noch als ausgezahlt.':''));render();return}}
  if(kzStoSperre(x))return;finGegen(v,x,g);gageAng(v);S.sto=null;
  merke('Storno: '+x.p,()=>{if(reGesperrt(x)){toast('Die Rechnung dazu ist inzwischen storniert. Rückgängig geht nicht mehr.');return false}if(kzZurSperre(x))return false;finWieder(x);gageAng(v);return true});toastUndo('Storniert: '+x.p+'. Die Gegenbuchung steht unten in der Liste'+(x.sto.kz?' und im Kassenbuch':'')+'.');render()}
 else if(act==='calview'){const t=S.calTag||HEUTE,mon=S.calM.y+'-'+String(S.calM.m+1).padStart(2,'0');
  if(d.v==='woche'&&S.calView!=='woche'&&t.slice(0,7)!==mon)S.calTag=HEUTE.slice(0,7)===mon?HEUTE:mon+'-01';
  if(d.v!=='woche'&&S.calView==='woche')S.calM={y:+t.slice(0,4),m:+t.slice(5,7)-1};
  S.calView=d.v;render()}
 else if(act==='calheute'){S.calTag=HEUTE;S.calM={y:+HEUTE.slice(0,4),m:+HEUTE.slice(5,7)-1};const mo=!['liste','woche'].includes(S.calView);if(mo)S.monTag=HEUTE;render();
  // Sichtbar hinspringen: im Monat zum Tagesfeld (Termine stehen darunter), sonst zum heutigen oder nächsten Tag mit Terminen
  const z=mo?document.querySelector('.mon .tag.heute'):[...document.querySelectorAll('.day[data-tag]')].find(x=>x.dataset.tag>=HEUTE);if(z)z.scrollIntoView({block:mo?'center':'start'});
  if(!mo&&(!z||z.dataset.tag!==HEUTE))toast('Heute steht nichts in den eingeblendeten Kalendern.'+(z?' Der nächste Termin ist am '+fd(z.dataset.tag):''))}
 else if(act==='caltag'){S.calTag=d.d;S.calBer='tag';S.calM={y:+d.d.slice(0,4),m:+d.d.slice(5,7)-1};render()}
 else if(act==='rbok'){if(!S.rbDraft||raumZu(rbKonflikt(S.rbDraft),S.rbDraft))return;const g=((document.getElementById('rb-grund')||{}).value||'').trim();if(!g){toast('Bitte kurz begründen, warum trotzdem.');const x=document.getElementById('rb-grund');if(x)x.focus();return}S.rbDraft.ausn={grund:g,wer:S.me,am:now()};rbSpeichern(S.rbDraft)}
 else if(act==='rbaendern'){S.rbWarn=false;render()}
 else if(act==='nvaendern'){nvNeuPruefen();const x=document.getElementById('nv-von');if(x)x.focus()}
 else if(act==='nvtrotz'){const f=document.querySelector('form[data-form="neu"]'),g=((document.getElementById('nv-grund')||{}).value||'').trim();if(!g){toast('Bitte kurz begründen, warum trotzdem.');const x=document.getElementById('nv-grund');if(x)x.focus();return}if(f){f.dataset.trotz='1';f.dataset.grund=g;f.requestSubmit()}}
 else if(act==='calber'){S.calBer=d.v;if(d.v==='tag'){S.calTag=HEUTE;S.calM={y:+HEUTE.slice(0,4),m:+HEUTE.slice(5,7)-1}}render()}
 else if(act==='montag'){S.monTag=null;S.tagFenster=d.d;render();verlauf('push');const x=$('.zf-x');if(x)x.focus()}
 else if(act==='calsh'){const n=+d.d;if(S.calView==='woche'){const x=new Date((S.calTag||HEUTE)+'T12:00');x.setDate(x.getDate()+n*7);S.calTag=isoD(x);S.calM={y:x.getFullYear(),m:x.getMonth()}}
   else{let m=S.calM.m+n,y=S.calM.y;if(m<0){m=11;y--}if(m>11){m=0;y++}S.calM={y,m}}render()}
 else if(act==='calm'){let m=S.calM.m+(+d.d),y=S.calM.y;if(m<0){m=11;y--}if(m>11){m=0;y++}S.calM={y,m};render()}
 else if(act==='azoffen')abendzettel(d.v);
 else if(act==='zettel')abendzettel(d.ev!=null?vaId(E[+d.ev]):VERANST[+d.va]);
 else if(act==='fincsv')finCsv();
 else if(['prrunde','prauf','prdruck','prtask','prbeweg','prweg','prfertig'].includes(act))prKlick(act,d);
 else if(act==='ordnauf'||act==='ordnweg')ordnAkt(act,d);
 else if(['beiauf','beicsv','beidruck','beiweg'].includes(act))beiAkt(act,d);
 else if(act==='stbcsv'){if(darfIn('fi'))stbCsv(d.j)}
 else if(act==='gemacsv'){const rows=[['Datum','Veranstaltung','Ort','Eintritt (EUR)','Zahlende Gäste','Setlist']];const gm=gemaMon();gemaListe(gm).forEach(v=>{const x=VD[v],e=VA_E[v]||{};rows.push([fd(vaDatum(v)),vaT(v).replace(/ \(.*\)$/,''),e.o||'',zahl(x.preis),x.gaeste,SETL[x.setlist]])});csvDl('GEMA-Liste_'+gemaMonName(gm).replace(' ','_')+'.csv',rows)}
 else if(act==='gemaM'){const m=gemaMon(),x=new Date(+m.slice(0,4),+m.slice(5,7)-1+(+d.n),1);S.gm=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');render()}
 else if(act==='kskcsv'){const rows=[['Veranstaltung am','Veranstaltung','Künstler*in','Gage-Art','Gage bezahlt am','Gage (EUR)']],kj=kskJahr();kskListe(kj).forEach(v=>{const x=VD[v];rows.push([fdJ(vaDatum(v)),vaT(v).replace(/ \(.*\)$/,''),x.kuenstler,GTYP[x.gtyp],x.gbez?fdJ(x.gbez):'noch offen',zahl(x.gage)])});kskHon(kj).forEach(x=>rows.push(['',x.was,x.wer,'Honorarvertrag',x.z?fdJ(x.z):'noch offen',zahl(x.b)]));csvDl('KSK-Liste_'+kj+'.csv',rows)}
 else if(act==='kskJ'){S.ky=String(+kskJahr()+(+d.n));render()}
 else if(act==='rep'){const x=INV.find(i=>i.id===+d.x);if(x.def){const n=x.def;delete x.def;S.invMeld=null;toast(n+' × '+x.n+(n>1?' sind':' ist')+' wieder verfügbar.');render();return}x.st=x.st==='reparatur'?'':'reparatur';S.invMeld=null;toast(x.st?x.n+' ist in Reparatur und kann nicht reserviert werden.':x.n+' ist wieder verfügbar.');render()}
 else if(act==='spwahl'){spInit(+d.i);render()}
 else if(act==='spki'){const sp=S.sp;if(sp.text&&!sp.ki&&!frag('Deinen eigenen Text durch einen Vorschlag der KI ersetzen?'))return;if(!KIPL().some(k=>k.art==='sp'&&k.sp===sp.i&&k.stand==='zu prüfen'))kiLog({art:'sp',sp:sp.i,t:'Text für Sharepic vorgeschlagen',b:'oe',was:'Textvorschlag aus Titel, Termin und dem Text der Band geschrieben',quelle:'Angaben zu „'+((PM[sp.i]||{}).titel||'Veranstaltung')+'“',erg:'Vorschlag für den Sharepic-Text',verl:'Annahme'});if(sp.text&&sp.ki)sp.var++;sp.text=spTexte(PM[sp.i],sp.var);sp.ki=true;sp.ok=null;render()}
 else if(act==='spok'){const sp=S.sp,t=document.getElementById('sp-text');sp.text=t?t.value:sp.text;if(!sp.text.trim()){toast('Bitte erst einen Text schreiben.');return}sp.ok={von:S.me,am:now()};sp.neu=false;kiDone({art:'sp',sp:sp.i},'übernommen');PM[sp.i].status='Text freigegeben';toast('Text freigegeben.');render()}
 else if(act==='spcopy'){const t=document.getElementById('sp-text');if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>toast('Kopiert.'),()=>toast('Kopieren ging nicht. Bitte markieren und kopieren.'));}
 else if(act==='spdl'){const cv=document.getElementById('spc');cv.toBlob(b=>{const u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='Sharepic_'+PM[S.sp.i].titel.replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g,'_')+'_'+S.sp.fmt+'.png';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)},'image/png');toast('PNG wird gespeichert.')}
 else if(act==='spgepostet'){const x=PM[S.sp.i];x.status='gepostet von '+pn(S.me);const ts=A.filter(a=>{if(a.b!=='oe'||!open(a)||!/sharepic|instagram/i.test(a.t))return false;const e=aufgEv(a);return !!e&&e.cal==='va'&&vaId(e)===x.va});
  ts.forEach(a=>{a.fs='erledigt';logA(a,'Sharepic gepostet')});toast('Als gepostet markiert.'+(ts.length?' Erledigt: '+ts.map(a=>'„'+a.t+'“').join(', ')+'.':' Eine offene Sharepic-Aufgabe zu dieser Veranstaltung gibt es nicht.'));render()}
 else if(act==='ekdel'){const i=EK.findIndex(x=>x.id===+d.e);const e=EK[i];if(e.von!==S.me&&!frag('„'+e.n+'" wurde von '+pn(e.von)+' eingetragen. Wirklich löschen?'))return;EK.splice(i,1);merke('Einkauf gelöscht: „'+e.n+'“',()=>{if(!EK.includes(e))EK.splice(Math.min(i,EK.length),0,e)},()=>EK.includes(e)?'da':'weg');toastUndo('Gelöscht: '+e.n);render()}
 else if(act==='teilweg'){const k=A.find(x=>x.id===+d.id);if(!k)return;if(!teilWegDarf(k)){toast('Entfernen darf, wer im Bereich '+bb((A.find(x=>x.id===k.parent)||k).b).name+' mitmacht oder den Vorgang verantwortet.');return}const par=A.find(x=>x.id===k.parent),
  grund=k.p?pn(k.p)+(k.z==='angefragt'?' ist dafür angefragt.':' hat sie schon übernommen.'):k.ext?'Sie ist schon extern angefragt.':k.fs!=='offen'?'Sie steht schon auf „'+FS[k.fs]+'“.':'';
  if(grund&&!frag('„'+k.t+'“ entfernen? '+grund+' Trotzdem entfernen?'))return;
  const weg=[k].concat(A.filter(x=>x.parent===k.id)).map(x=>({x,i:A.indexOf(x)})).sort((p,q)=>p.i-q.i),bisId=nid;
  weg.slice().reverse().forEach(w=>A.splice(w.i,1));
  // Kam sie aus einem Baustein und ist nichts mehr davon da, kann man den Baustein wieder anhaken
  if(par&&k.bst&&!A.some(x=>x.parent===par.id&&x.bst===k.bst))par.bst=(par.bst||[]).filter(x=>x!==k.bst);
  if(par)logA(par,'Teilaufgabe entfernt: '+k.t);
  // Hatte jemand anderes sie übernommen: Hinweis an diese Person
  const wh=k.p&&k.p!==S.me&&par?{p:k.p,von:S.me,t:k.t,par:par.id,b:k.b}:null;if(wh)WEGH.push(wh);
  merke('Teilaufgabe entfernt: „'+k.t+'“',()=>{
   // Wurde derselbe Baustein inzwischen neu hinzugefügt (neue Aufgaben haben höhere Nummern), gäbe es die Teilaufgabe doppelt
   if(par&&k.bst&&A.some(x=>x.parent===par.id&&x.bst===k.bst&&x.id>bisId)&&!frag('Der Baustein ist inzwischen neu hinzugefügt. „'+k.t+'“ gäbe es dann doppelt. Trotzdem zurückholen?'))return false;
   weg.forEach(w=>{if(!A.includes(w.x))A.splice(Math.min(w.i,A.length),0,w.x)});if(par){if(k.bst&&!(par.bst||[]).includes(k.bst))par.bst=(par.bst||[]).concat(k.bst);logA(par,'Rückgängig gemacht: Teilaufgabe entfernt')}if(wh&&WEGH.includes(wh))WEGH.splice(WEGH.indexOf(wh),1)},()=>A.includes(k)?'da':'weg');
  toastUndo('Entfernt: '+k.t);render()}
 else if(act==='hundo'){const i=HIST.findIndex(h=>h.id===+d.h&&h.p===S.me);if(i<0){toast('Das ist schon rückgängig gemacht.');render();return}const h=HIST[i],zu=undoSperre(h);if(zu){toast(zu);return}
  if(modMitAllem(h.zust)!==h.z0&&!frag('Inzwischen hat jemand daran etwas geändert. Trotzdem rückgängig machen?'))return;
  if(modMitAllem(h.undo)===false)return;HIST.splice(i,1);const tf=$('#toast').contains(document.activeElement);$('#toast').hidden=true;toast('Rückgängig gemacht: '+h.txt);render();if(tf){const m=$('#inhalt');if(m)m.focus({preventScroll:true})}}
 else if(act==='ekok'){const e=EK.find(x=>x.id===+d.e);S.bel={key:'ek'+e.id,ekId:e.id,n:e.n+(e.e?' ('+menge(e.m)+' '+(e.e==='Packung'&&e.m!==1?'Packungen':e.e)+')':e.m>1?' ('+e.m+' Stück)':''),betrag:'',bez:'',datei:'',aufgabe:e.aufgabe||null,teile:[{zweck:e.zweck||'',va:e.va||VERANST[VERANST.length-1],b:'',fest:e.va||''}]};render()}
 else if(act==='eksel0'){S.ekSel=[];render()}
 else if(act==='ekzus'){const es=EK.filter(x=>(S.ekSel||[]).includes(x.id)&&rKauf({e:x.id}));if(es.length<2)return;const n={};es.forEach(e=>{const k=e.va||VERANST[VERANST.length-1];n[k]=(n[k]||0)+1});const va=Object.keys(n).sort((a,b)=>n[b]-n[a])[0],zw=es.every(e=>(e.zweck||'')===(es[0].zweck||''))?es[0].zweck||'':'';
  S.bel={key:'ekm',ekIds:es.map(e=>e.id),n:es.map(e=>e.n).join(', '),betrag:'',bez:'',datei:'',aufgabe:null,teile:[{zweck:zw,va,b:'',fest:va}]};render()}
 else if(act==='eknur'){const i=EK.findIndex(x=>x.id===+d.e);const e=EK[i];EK.splice(i,1);S.bel=null;toast('Abgehakt, ohne Beleg.'+ekZurueck(e));render()}
 else if(act==='belscan'){const x=belLesen();belScan(x);if(!(x.empf||'').trim())x.empf='Großmarkt (Beispiel, vom Bon gelesen)';if(!x.rdat)x.rdat=HEUTE;toast('Bon gelesen: '+x.pos.length+' Posten, '+eur(+x.betrag)+'.');render()}
 else if(act==='belpreis'){const x=belLesen(),s=x.scan[+d.i];if(ZP[s.n])ZP[s.n].preis=s.neu;s.ok=true;toast('Gemerkt: '+s.n+' kostet jetzt '+eur(s.neu)+'.'+(modAus('ft')?'':' Der Foodtruck rechnet ab sofort damit.'));render()}
 else if(act==='belneu'){S.bel={key:'frei',n:'',betrag:'',bez:'',datei:'',teile:[{zweck:zg()==='projekt'?(projOffen()[0]||''):'',va:VERANST[VERANST.length-1],b:''}]};render()}
 else if(act==='nachreich'){const b=belVon(+d.id);if(!b||(b.von!==S.me&&!darfIn('fi')))return;if(b.datei&&(b.st==='geprüft'||belBuch(b).length)){toast('Die Quittung ist geprüft und bleibt bei der Buchung. Bitte „Korrigieren“ benutzen, dann wird neu geprüft.');return}const inp=document.createElement('input');inp.type='file';inp.accept='image/*,application/pdf';inp.onchange=()=>{const fl=inp.files[0];if(!fl||!dateiOk(fl))return;if(belDateiSetzen(b,fl))toast('Quittung gespeichert: '+fl.name);render()};inp.click()}
 else if(act==='belkorr'){const b=belVon(+d.id);if(b)belKorrStart(b)}
 else if(act==='belrueck'){const b=belVon(+d.id);if(!b||!(b.zuviel>0)||b.rueck||!darfIn('fi'))return;if(!frag('Hat '+pn(b.von)+' die '+cent(b.zuviel)+' wirklich zurückgezahlt?'))return;b.rueck={c:b.zuviel,von:S.me,am:now().slice(0,10)};belNotiz(b,'Zu viel gezahltes Geld zurückbekommen: '+cent(b.rueck.c));toast('Rückzahlung vermerkt.');render()}
 else if(act==='belzu'){S.bel=null;render()}
 else if(act==='belplus'){const x=belLesen();if(x.teile.length===1)x.teile[0].b=x.betrag;x.teile.push({zweck:zg()==='projekt'?x.teile[0].zweck:'',va:x.teile[0].va,b:''});render()}
 else if(act==='belminus'){const x=belLesen();x.teile.splice(+d.j,1);if(x.teile.length===1)x.teile[0].b='';render()}
 else if(act==='belok'){const b=BEL.find(x=>x.id===+d.id);if(!b)return;{const s=belFreiSperre(b);if(s){toast(s);render();return}}const n=b.teile.length;
  b.teile.forEach((t,j)=>{const s=document.getElementById('bz-'+b.id+'-'+j);t.zweck=s?s.value:ksVorschlag(t);const k=document.getElementById('bk-'+b.id+'-'+j);t.kat=k?k.value:belKatV(b,t,j);const fp=document.getElementById('bp-'+b.id+'-'+j);if(FP[t.zweck]&&FP[t.zweck].pos.length)t.fpos=fp?fp.value:(t.fpos||fpPosV(b,t));const bb=document.getElementById('bb-'+b.id+'-'+j);if(bb)t.b=bb.value===''?'':+bb.value});
  {const t=b.teile.find(t=>ksZu(t.zweck));if(t){toast('„'+fpKurz(t.zweck)+'“ ist abgeschlossen, der Verwendungsnachweis ist eingereicht. Darauf wird nichts mehr gebucht. Bitte einen anderen Topf (Kostenstelle) wählen.');render();return}}
  if(b.teile.some(t=>FP[t.zweck]&&FP[t.zweck].pos.length&&!t.fpos)){toast('Förderprojekt: Bitte die Position im Finanzplan wählen.');render();return}
  if(b.teile.some(t=>!t.kat)){toast(n>1?'Bitte für jeden Teil eine Kategorie wählen.':'Bitte zuerst die Kategorie wählen.');render();return}
  {const t=b.teile.find(t=>fpNichtArt(t.zweck,t.kat));if(t){const h=(FP[t.zweck].st||{}).nichtH;toast('Der Geldgeber zahlt keine '+fpNichtArt(t.zweck,t.kat)+'. Diesen Beleg bitte nicht auf das Projekt buchen.'+(h?' Hinweis vom Geldgeber: '+h:''));render();return}}
  // Nr. 12 (R4-FP-03, Özkan 20.12.2026, a): Ausschluss auch über die Art der Position und den Honorarvertrag prüfen, nicht nur über die Kategorie;
  // passt die Kategorie nicht zur Art der Position, einmal nachfragen
  {const pA=t=>{const f=FP[t.zweck],q=f&&t.fpos&&f.pos.find(x=>x.n===t.fpos);return q?posArt(q):''},hiG=t=>{const h=(FP[t.zweck].st||{}).nichtH;return h?' Hinweis vom Geldgeber: '+h:''};
   const tp=b.teile.find(t=>{const pa=pA(t);return pa&&fpNichtL(FP[t.zweck]).includes(pa)});
   if(tp){toast('Der Geldgeber zahlt keine '+pA(tp)+'. Auf die Position „'+tp.fpos+'“ wird darum nichts gebucht. Bitte einen anderen Topf (Kostenstelle) wählen.'+hiG(tp));render();return}
   const th=b.hon&&b.teile.find(t=>FP[t.zweck]&&fpNichtL(FP[t.zweck]).includes('Honorare'));
   if(th){toast('Das ist eine Honorarrechnung (Vertrag'+(b.hon.nr?' Nr. '+b.hon.nr:'')+'). Der Geldgeber von „'+fpKurz(th.zweck)+'“ zahlt keine Honorare. Bitte einen anderen Topf (Kostenstelle) wählen.'+hiG(th));render();return}
   const mis=b.teile.filter(t=>{const pa=pA(t),ka=KAT_NICHT[t.kat];return pa&&ka&&pa!==ka}).map(t=>'Die Kategorie „'+t.kat+'“ gehört zu '+KAT_NICHT[t.kat]+', die Position „'+t.fpos+'“ ist '+pA(t)+'.');
   if(mis.length&&!frag(mis.join(' ')+' Trotzdem so buchen? Im Verwendungsnachweis steht der Beleg dann unter „'+b.teile.find(t=>{const pa=pA(t),ka=KAT_NICHT[t.kat];return pa&&ka&&pa!==ka}).fpos+'“.'))return}
  if(n>1){if(b.teile.some(t=>!(+t.b>0))){toast('Bitte bei jedem Teil einen Betrag eintragen.');render();return}if(b.teile.some(t=>!ganzCent(t.b))){toast(CENT_TXT);render();return}const su=Math.round(b.teile.reduce((x,t)=>x+(+t.b),0)*100)/100;if(Math.abs(su-b.betrag)>=0.005){toast('Die Teile ergeben '+zahl(su)+' €, der Beleg hat '+zahl(b.betrag)+' €. Bitte die Beträge prüfen.');render();return}}
  {const nv=b.teile.filter(t=>t.kat==='Gagen').map(t=>t.va).find(v=>belNurBetrag(b,v));if(nv){const w=x=>()=>{b.zb=x;fragWeiter({act:'belok',id:b.id})};fragWahl('Die Rechnung von „'+b.empf+'“ ist genauso hoch wie die Gage von „'+((dealVon(nv)||{}).partner||'der Band')+'“ ('+eur(b.betrag)+'). Ist das die Rechnung der Band?','Ja, von der Band','Nein, andere Rechnung',w(true),w(false));return}}
  const nb=b.zb===false,zurBand=b.teile.some(t=>t.kat==='Gagen')?[...new Set(b.teile.map(t=>t.va))].filter(v=>belZurBand(b,v)):[],bandAlt=zurBand.flatMap(bandDa);
  {const g=b.teile[0].kat==='Gagen'&&!(zurBand.length&&finC(bandAlt)>=belC(b))&&belGageDeal(b);if(g&&bandRe(b,g.d))belIstGage(b,g)}
  {const du=belGleich(b,b);if(du&&!frag('Vielleicht doppelt: Einreichung '+du.id+' von '+pn(du.von)+' hat denselben Betrag, Tag und dasselbe Geschäft ('+eur(b.betrag)+', „'+b.empf+'“, '+du.st+'). Trotzdem übernehmen?'))return}
  const ueber=belUeber(b);if(ueber.length&&regel('budget')){toast('Damit ist das Budget überzogen: Position '+ueber.join('; Position ')+'. Das ist in den Regeln des Vereins ausgeschaltet. Bitte eine andere Position wählen oder den Finanzplan ändern.');render();return}if(ueber.length&&!frag('Damit ist das Budget überzogen: Position '+ueber.join('; Position ')+'. Trotzdem übernehmen?'))return;
  // Korrigierter Beleg aus der Bürokasse: neue Zeile am Tag des Bons, Gegenbuchung der alten heute. Dazwischen darf die Kasse nicht unbemerkt ins Minus
  if(b.bez==='Barkasse'&&b.rdat&&belTauschOffen(b)&&!kbTauschOk(b.rdat,b.betrag,b))return
  const vas0=[...new Set(b.teile.map(t=>t.va))],tausch=belTausch(b),finRaus=[],finNeu=[],bAlt={st:b.st,prVon:b.prVon,prAm:b.prAm,kat:b.kat,zb:undefined,vsd:undefined},notA=[];
  // Vor dem Ersetzen rechnen: Abzug für den Vorschuss, Fahrt mit auf der Rechnung, Beleg nur über den Vorschuss
  const gT=b.teile.map(t=>{const g=t.kat==='Gagen',c=Math.round(t.b*100);return{g:g&&!belFremd(b,t.va)&&!belVorsch(b,t.va),vsa:g&&zurBand.includes(t.va)?vsAbzug(b,t.va,c):0,fa:g&&!nb&&fahrtMit(b,t.va,c)}}),vsT=b.teile.map((t,j)=>{const d=kBand(t.va);return gT[j].g&&d&&d.vsdat&&kC(d.vorsch)&&d.dtyp==='fest'&&bandRe(b,d)&&!bandDa(t.va).length&&!vsGeb(t.va).length&&belC(b)>=kC(d.gage)&&belC(b)!==kC(d.gage)+(d.rkart==='pausch'?kC(d.reise):0)-kC(d.vorsch)?d:null}).filter(Boolean),vsC=vsT.reduce((s,d)=>s+kC(d.vorsch),0),vsHin=vsC?' Das ist die Rechnung über '+cent(belC(b))+' minus Vorschuss '+vsT.map(d=>cent(kC(d.vorsch))+' (laut Deal am '+fdJ(d.vsdat)+' gezahlt)').join(' und ')+'.':'';
  b.teile.forEach((t,j)=>{if(gT[j].g)FIN[t.va]=FIN[t.va].filter(f=>{const w=f.q==='Gage laut GEMA und KSK'&&!f.sto&&!f.stoZu;if(w)finRaus.push([t,f]);return !w});if(gT[j].g)['Gage laut Deal','Quittung der Band'].forEach(q=>finGageErsetzt(t.va,'ersetzt durch die Rechnung „'+b.n+'“',FIN[t.va].filter(f=>f.zd),q).forEach(f=>finRaus.push([t,f])));
   // Rechnung über die Fahrt ersetzt die noch offene Fahrtpauschale aus der Kasse, eine schon ausgezahlte nicht
   if(t.kat==='Reisekosten'||gT[j].fa)finGageErsetzt(t.va,'ersetzt durch die Rechnung „'+b.n+'“',FIN[t.va].filter(f=>f.zd),'Fahrt laut Deal').forEach(f=>finRaus.push([t,f]))});
  b.teile.forEach((t,j)=>FIN[t.va].push(finNeu[j]={art:'Ausgabe',p:t.kat+': '+b.n+(n>1?' (Teil '+(j+1)+' von '+n+')':''),b:+t.b,bel:b.id,fas:belFas(b),datei:b.datei||'',teil:j,...(zurBand.includes(t.va)&&['Gagen','Reisekosten'].includes(t.kat)?{ang:0,tc:Math.round(t.b*100),...(gT[j].vsa?{vsa:gT[j].vsa}:{})}:{}),...(gT[j].fa?{fa:true}:{}),...(nb&&t.kat==='Gagen'?{nb:true}:{}),topf:t.zweck,...(t.mw?{mw:t.mw}:{}),q:'Einreichung '+b.id+(b.datei?' ('+b.datei+')':' (Quittung fehlt)')+(n>1?', Teil '+(j+1)+' von '+n:'')+', von '+pn(b.von)+', '+t.zweck+(b.bez.startsWith('Auslage')?', Auslagenerstattung an '+pn(b.von)+' offen':'')}));
  b.st='geprüft';if(vsC)b.vsd=vsC;else delete b.vsd;zurBand.forEach(gageAng);const angC=belAng(b),restC=finC(finNeu),offB=finC(zurBand.flatMap(bandGez).filter(f=>f.band==='fahrt'&&!f.zd)),mehrC=bandAlt.length&&!restC?finC(bandAlt.filter(f=>f.band!=='fahrt'))-belC(b):0;
  if(b.vertrag||angC&&!restC)A.filter(t=>open(t)&&/Gage.*überweisen/.test(t.t)&&t.ev!=null&&E[t.ev]&&b.teile.some(x=>x.va===vaId(E[t.ev]))).forEach(t=>{notA.push([t,t.notiz,t.fs]);if(angC&&!restC){t.fs='erledigt';logA(t,'Erledigt: Die Gage war schon bezahlt, die Rechnung liegt jetzt vor');return}const pa=dl(E[t.ev]).partner;t.notiz='Rechnung ist geprüft und übernommen. Jetzt überweisen: '+zahl(((angC?restC:belC(b))-vsC)/100)+' €'+(pa?' an '+pa:'')+'.'+vsHin+' Die Bankverbindung steht auf der Rechnung.'});
  b.prVon=S.me;b.prAm=now();b.kat=[...new Set(b.teile.map(t=>t.kat))].join(' + ');belNotiz(b,'Übernommen: '+eur(b.betrag)+(b.datei?', '+b.datei:', ohne Quittung')+(ueber.length?'. Budget überzogen: '+ueber.join('; '):'')+(tausch?'. Die Buchung der früheren Fassung ist gegengebucht':'')+(angC?'. Schon bezahlt: '+cent(angC)+(restC?', noch offen: '+cent(restC):''):'')+(mehrC>0?'. Die Band hat '+cent(mehrC)+' mehr bekommen als auf der Rechnung steht':''));const geld0=[b.erst,b.bezahlt],ang=belAnrechnen(b),geld=[b.erst,b.bezahlt];
  merke('Beleg übernommen: '+b.n,()=>{if(tausch||b.ersetztDurch||geld[0]!==b.erst||geld[1]!==b.bezahlt){toast('Rückgängig geht nicht mehr, weil daran schon eine andere Fassung oder eine Zahlung hängt. Bitte die Buchung stornieren.');return false}if(finNeu.some(f=>finAkt(f).sto)){toast('Die Buchung ist schon storniert. Rückgängig geht nicht mehr.');return false}finNeu.forEach(f=>finZurueck(f,'Übernahme rückgängig gemacht'));finRaus.forEach(([t,f])=>{if(FIN[t.va]&&!f.sto)FIN[t.va].push(f)});new Set(finRaus.map(([t])=>t.va)).forEach(v=>{if(FIN[v])bandWieder(v,finRaus.filter(([t,f])=>t.va===v&&f.sto&&!((f.bnr||f.band)&&KASSE[v]&&!KASSE[v].fertig)).map(([,f])=>f),bandAlt)});Object.assign(b,bAlt);if(angC)belKbSoll(b);[b.erst,b.bezahlt]=geld0;if((b.bezahlt||{}).gage)delete b.bezahlt;delete b.zuviel;belNotiz(b,'Übernahme zurückgenommen');notA.forEach(([t,n,fs])=>{t.notiz=n;t.fs=fs});return true},()=>JSON.stringify([finNeu,b.st,b.erst,b.bezahlt]));toastUndo('Übernommen in Einnahmen und Ausgaben'+(n>1?' ('+n+' Teile, alle mit derselben Quittung)':'')+'.'+(tausch?' Die Buchung der früheren Fassung ist gegengebucht.':'')+(angC&&!restC?(offB?' Die Gage war schon bezahlt. Offen ist noch die Fahrtpauschale von '+cent(offB)+', sie steht unter „An die Band zu zahlen“.':' Die Gage war schon bezahlt, es ist nichts mehr zu überweisen.')+(mehrC>0?' Die Band hat '+cent(mehrC)+' mehr bekommen als auf der Rechnung steht. Bitte klären.':''):b.vertrag?' '+(angC?'Schon bezahlt: '+cent(angC)+', noch offen '+cent(restC)+'. ':'')+'Nächster Schritt: Aufgabe „Gage überweisen“ bei Finanzen.':angC?' Schon bezahlt: '+cent(angC)+', noch offen '+cent(restC)+'.':!zurBand.length&&b.teile.some(t=>t.kat==='Gagen'&&bandDa(t.va).length)?' Achtung: An diesem Abend sind schon '+cent(finC(b.teile.flatMap(t=>t.kat==='Gagen'?bandDa(t.va):[])))+' an die Band gezahlt. Diese Rechnung kommt dazu.':ang>0?' Schon gezahlt: '+cent(ang)+', '+(belRest(b)>0?'noch offen '+cent(belRest(b)):belRest(b)<0?'zu viel gezahlt '+cent(-belRest(b)):'nichts mehr offen')+'.':b.bez.startsWith('Auslage')?' Nächster Schritt: an '+pn(b.von)+' überweisen und unter „Auslagenerstattung“ abhaken.':'')+(vsC?' Jetzt zu überweisen: '+cent(belC(b)-vsC)+'.'+vsHin:''));render()}
 else if(act==='auslaus'){const b=belVon(+d.id);if(!b||!belZahlen(b,'erst',now().slice(0,10)))return;toast('Als erstattet vermerkt. '+pn(b.von)+' bekommt einen Hinweis.'+(belDoppel(b)?' Vermerk: '+DOPPEL_B+'.':''));render()}
 else if(act==='belbez'){const b=belVon(+d.id);if(!b)return;const iso=(document.getElementById('bbz-'+b.id)||{}).value||HEUTE;if(iso>HEUTE){toast('Das Datum liegt nach heute. Bitte prüfen.');return}
  if(!belZahlen(b,'bezahlt',fdJ(iso)))return;toast('Als überwiesen vermerkt'+(b.hon?'. '+pn(b.von)+' bekommt einen Hinweis.':'.')+(belDoppel(b)?' Vermerk: '+DOPPEL_B+'.':''));render()}
 else if(act==='fpplan'){if(!fpAnlDarf())return;S.fpPlan=d.k===''?null:fpListe()[+d.k];render();const x=document.getElementById('fpp-g');if(x&&S.fpPlan)x.closest('form').scrollIntoView({block:'center'})}
 else if(act==='fpdel'){if(!fpAnlDarf())return;const f=FP[fpListe()[+d.k]],p=f.pos[+d.j];if(!p)return;{const w=fpPosFest(fpListe()[+d.k],p);if(w){toast('„'+p.n+'“ kann nicht entfernt werden: '+w+'.');return}}f.pos.splice(+d.j,1);merke('Position entfernt: '+p.n,()=>{f.pos.splice(+d.j,0,p);return true});toast('Position „'+p.n+'“ entfernt.');render()}
 else if(act==='cockk'){const k=d.k;if(k==='dok'||k==='ki'){const z=document.getElementById('cock-'+k);if(z){z.scrollIntoView({block:'start'});z.focus({preventScroll:true})}return}S.cock={bereich:'',event:'',status:'',person:'',risiko:'',sonder:k==='alle'?'':k};render()}
 else if(act==='vafilt'){S.vaF=d.v;render()}
 else if(act==='uebauf'){S.uebT={};S.uebPr=false;go('uebergabe',{uebEv:+d.ev})}
 else if(act==='belteil'){const b=belVon(+d.id);if(belTeilZu(b))return;const l=b.teile[b.teile.length-1];b.teile.push({zweck:l.zweck,va:l.va,b:''});render()}
 else if(act==='belteilweg'){const b=belVon(+d.id);if(belTeilZu(b)||+d.j<1)return;b.teile.splice(+d.j,1);if(b.teile.length===1)b.teile[0].b=b.betrag;render()}
 else if(act==='finq'){S.finQ=S.finQ===+d.id?null:+d.id;render()}
 else if(act==='belzeig'){S.belZeig=S.belZeig===+d.id?null:+d.id;render()}
 else if(act==='fpneu'){S.fpNeu=!S.fpNeu;render()}
 else if(act==='fpk'){S.fpK=d.k==='ab'?'__ab':d.k==='ue'?'__ue':fpListe()[+d.k];S.fpAbK=null;S.fpNeu=false;S.fpEdit=null;S.fpAbs=null;render()}
 else if(act==='hvneu'){const k=d.k!=null?fpListe()[+d.k]:null;S.hvNeu=k&&S.hvNeu!==k?k:null;render()}
 else if(act==='hvsto'){const k=d.k!=null?fpListe()[+d.k]:null,v=k&&(FP[k].hv||[])[+d.j];S.hvSto=v&&S.hvSto!==v.id?v.id:null;render()}
 else if(act==='hvkorr'){const k=fpListe()[+d.k],v=k&&(FP[k].hv||[])[+d.j];if(!v||!fpAnlDarf())return;S.hvKorr=S.hvKorr===v.id?null:v.id;render();const x=document.getElementById('hk-l');if(x)x.closest('form').scrollIntoView({block:'center'})}
 else if(act==='hvnok')hvNachtragOk(fpListe()[+d.k],+d.j);
 else if(act==='hvnweg')hvNachtragWeg(fpListe()[+d.k],+d.j);
 else if(act==='hvunt')hvUnterschrift(fpListe()[+d.k],+d.j);
 else if(act==='hvkue'){const k=fpListe()[+d.k],f=FP[k],v=f&&(f.hv||[])[+d.j];if(!v||!fpAnlDarf())return;v.kuenst=!v.kuenst;(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Honorarvertrag '+pn(v.p)+', '+v.leist+': '+(v.kuenst?'künstlerisch, zählt für die KSK-Liste':'nicht künstlerisch, zählt nicht für die KSK-Liste')});toast(v.kuenst?'Geprüfte Rechnungen zu diesem Vertrag stehen jetzt in der KSK-Liste.':'Zählt nicht mehr für die KSK-Liste.');render()}
 else if(act==='hvdel'){const k=fpListe()[+d.k],f=FP[k],v=f&&(f.hv||[])[+d.j];if(!v||!fpAnlDarf())return;if(hvBleibt(v)){toast('Dieser Vertrag hat eine Rechnung, eine Unterschrift oder frühere Fassungen und kann nicht entfernt werden. Bitte korrigieren oder stornieren.');return}if(!frag('Honorarvertrag „'+v.leist+'“ von '+pn(v.p)+' entfernen?'))return;f.hv.splice(+d.j,1);(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Honorarvertrag entfernt: '+pn(v.p)+', '+v.leist+', '+cent(hvSum(v))});toast('Honorarvertrag entfernt.');render()}
 else if(act==='fpabk'){S.fpK='__ab';S.fpAbK=d.k!=null?fpListe()[+d.k]:null;render()}
 else if(act==='fpabs'){const k=d.k!=null?fpListe()[+d.k]:null;S.fpAbs=k&&S.fpAbs!==k?k:null;render()}
 else if(act==='fpauf'){const k=fpListe()[+d.k],f=FP[k];if(!f||!f.ab||!fpAnlDarf())return;S.fpAuf=S.fpAuf===k?null:k;render()}
 else if(act==='fpedit'){S.fpEdit=d.k!=null&&S.fpEdit!==fpListe()[+d.k]?fpListe()[+d.k]:null;render()}
 else if(act==='belfrag'){const b=BEL.find(x=>x.id===+d.id);if(!b||!belOffen(b))return;S.belKl=S.belKl===b.id?null:b.id;render()}
 else if(act==='rki'){a.rider.ki=true;if(!KIPL().some(k=>k.art==='rider'&&k.a===a.id&&k.stand==='zu prüfen'))kiLog({art:'rider',t:'Tech-Rider ausgewertet',b:a.b,a:a.id,was:'Tech-Rider gelesen und mit dem Inventar verglichen',quelle:'Tech-Rider im Vorgang',erg:'Entwurf: was fehlt, dazu Vorschläge für Teilaufgaben',verl:'nicht verifiziert'});a.log.unshift({p:'ki',t:'Tech-Rider ausgewertet (Entwurf), angefragt von '+pn(S.me),am:now()});toast('Die KI hat einen Entwurf erstellt.');render()}
 else if(act==='rok'){const neu=RIDER.filter(x=>x[3]);a.rider.ok=true;a.rider.okVon=S.me;neu.forEach(x=>T({t:x[3],b:a.b,parent:a.id,art:/Essen/.test(x[3])?'Einkauf':'Büro',frist:'2026-11-25',ks:a.ks}));if(a.fs==='offen')a.fs='arbeit';logA(a,'KI-Entwurf geprüft, '+neu.length+' Teilaufgaben angelegt');kiDone({art:'rider',a:a.id},'übernommen');toast(neu.length+' Teilaufgaben angelegt.');render()}
 else if(act==='rweg'){a.rider.ki=false;logA(a,'KI-Entwurf verworfen');kiDone({art:'rider',a:a.id},'verworfen');render()}
 else if(act==='vtfeld')vtFeld(d);
 else if(act==='deal')go('deal',{ev:+d.ev});
 else if(act==='leiste')leisteGeh(E[+d.ev],d.z);
 else if(act==='bericht')go('bericht',{ev:+d.ev,bt:d.bt});
 else if(act==='monat')go('bericht',{bt:'monat',bm:S.gm||S.bm||'2026-11'});
 else if(act==='zxdel'){wegUndo(dl(E[+d.ev]).zx,d.k)}
 else if(act==='bmail'){const x=dl(E[+d.ev]);toast('Nur im Entwurf: Es wird nichts gesendet. In der echten App wird daraus ein PDF. Es geht erst nach deiner Freigabe'+(S.bt==='info'&&x.mail?' an '+x.mail:S.bt==='technik'?' an die Tontechnik':'')+' raus.')}
 else if(act==='vertrag'){S.vfass=null;const x=dl(E[+d.ev]);if(!x.vnr){x.vnr=String(++vnr).padStart(5,'0');x.vdat=HEUTE}if(x.vstat==='keiner')x.vstat='entwurf';go('vertrag',{ev:+d.ev,vo:''})}
 else if(act==='mitja')mitDazu(A.find(x=>x.id===+d.id),d.p); // „Ja“ auf die Rückfrage aus dem Auswahlfeld „Weitere Personen“
 else if(act==='hilfe'){const t=A.find(y=>y.id===+d.id),x=t&&t.hilfe[+d.i];if(!x||!sichtP(t.b,S.me))return;if(d.z==='hilft'&&t.p!==S.me&&!t.mit.includes(S.me)&&!mitFrag(S.me,t))return;x.st=d.z;
  if(d.z==='hilft'){if(t.p!==S.me&&!t.mit.includes(S.me))t.mit.push(S.me);logA(t,pn(S.me)+' hilft');toast('Danke! '+pn(x.von)+' bekommt sofort Bescheid. Du stehst jetzt bei „Weitere Personen“.')}
  else{logA(t,pn(S.me)+' kann gerade nicht helfen');toast(pn(x.von)+' bekommt sofort Bescheid und kann jemand anderen fragen.')}render()}
 else if(act==='nehmeId'){const t=A.find(x=>x.id===+d.id),st=aStand(t);if(!urlaubOk(t)||!konfliktOk(t)||!azOk(S.me,t))return;t.ext=null;t.p=S.me;t.z=isEinsatz(t)?'zugesagt':'';if(t.fs==='offen')t.fs='arbeit';logA(t,'Übernommen');merke('Übernommen: „'+t.t+'“',()=>aZurueck(t,st,'nicht mehr übernommen'),aZust(t));toastUndo('Übernommen. Steht jetzt unter „Meine Aufgaben“.');render()}
 else if(act==='myAlle'){S.myAlle=!S.myAlle;render()}
 else if(act==='topfAlle'){S.topfAlle=!S.topfAlle;render()}
 else if(act==='dadel'){const i=DA.findIndex(x=>x.id===+d.id);if(i<0)return;const x=DA[i];
  if(!canDa(x)){toast('Entfernen darf, wer im Bereich '+bb(x.b).name+' mitmacht oder in Finanzen ist.');return}
  if(!frag('Daueraufgabe „'+x.t+'“ entfernen? Sie wird dann nicht mehr neu angelegt. Bereits angelegte Aufgaben bleiben.'))return;
  DA.splice(i,1);merke('Daueraufgabe entfernt: „'+x.t+'“',()=>{if(!DA.includes(x))DA.splice(Math.min(i,DA.length),0,x)},()=>DA.includes(x)?'da':'weg');toastUndo('Daueraufgabe entfernt: '+x.t);render()}
 else if(act==='nehme'){const t=d.id?A.find(y=>y.id===+d.id):a,vor=t.p&&t.p!==S.me?t.p:'',st=aStand(t);if(!urlaubOk(t)||!konfliktOk(t))return;
  // Fremde Aufgabe: erst nachfragen, danach bekommt die bisherige Person einen Hinweis (Prüfung 03.12., Punkt 2)
  if(vor&&!frag(pn(vor)+' arbeitet an „'+t.t+'“. Wirklich übernehmen? '+pn(vor)+' bekommt dann einen Hinweis.'))return;
  if(!azOk(S.me,t))return;if(vor)uebNeu(t,{von:vor,an:S.me});t.ext=null;t.p=S.me;t.z=isEinsatz(t)?'zugesagt':'';if(t.fs==='offen')t.fs='arbeit';logA(t,'Übernommen');merke('Übernommen: „'+t.t+'“'+(vor?' (vorher '+pn(vor)+')':''),()=>{aZurueck(t,st,'nicht mehr übernommen');if(vor)uebNeu(t,{von:vor,durch:S.me,zurueck:true})},aZust(t));toastUndo('Übernommen.');render()}
 else if(act==='vgneu'){S.tagFenster=null;S.vgFrage=+d.ev;render();const x=document.querySelector('[data-act="vganlegen"]');if(x){x.scrollIntoView({block:'center'});x.focus()}}
 else if(act==='vgabbruch')render(); // CL-017: S.vgFrage ist oben schon gelöscht, die Seite muss nur neu gezeichnet werden
 else if(act==='vganlegen'){const e=E[+d.ev];S.vgFrage=null;let vo=vorgangEv(e);if(!vo){vo=T({ersteller:S.me,t:vgName(e)+' '+e.d.slice(8,10)+'.'+e.d.slice(5,7)+'.',b:evZiel(e)||'va',ev:e.i,frist:e.d,sammel:true,notiz:'Vorgang zum Kalendereintrag. Er gehört niemandem. Teilaufgaben ohne Person erscheinen unter „Aufgaben“ › „Mitmachen“.'});logA(vo,'Vorgang zum Kalendereintrag angelegt')}toast('Vorgang angelegt. Jetzt Teilaufgaben hinzufügen.');go('aufgabe',{a:vo.id,form:vo.bst?'':'bst'})}
 else if(act==='nehmealle'){const par=A.find(y=>y.id===+d.id),ks=A.filter(k=>k.parent===par.id&&open(k)&&!k.p&&!k.ext),gesp=ks.filter(urlaubSperre),fr=ks.filter(k=>!isEinsatz(k)&&k.frist&&abwesend(S.me,k.frist));
  if(fr.length&&!frag(fr.length+(fr.length===1?' Teilaufgabe hat':' Teilaufgaben haben')+' eine Frist in deinem Urlaub. Trotzdem alle übernehmen?'))return;
  // 08.12.2026: immer kurz nachfragen, danach Rückgängig anbieten
  // Prüfbericht S1 (Özkan 27.12.2026): übernehmen, was passt. Geprüft wird gegen eigene Einsätze und gegen die anderen hier; der frühere hat Vorrang.
  const ub=[],gut=[];ks.filter(k=>!gesp.includes(k)&&isEinsatz(k)).sort((x,y)=>(x.datum+(x.von||'')).localeCompare(y.datum+(y.von||''))).forEach(k=>{const s=x=>({d:x.datum,von:x.von,bis:x.bis}),x=einsatzKonflikt(S.me,k)||mitKonflikt(S.me,k)||gut.find(y=>k.von&&y.von&&ueberlapp(s(y),s(k)));if(x)ub.push({k,x});else gut.push(k)});
  const ubT=ub.length?' Nicht übernommen, weil es sich überschneidet: '+ub.map(({k,x})=>'„'+k.t+'“ ('+k.von+'–'+k.bis+') mit „'+x.t+'“ ('+x.von+'–'+x.bis+')').join(', ')+'.':'';
  const nimm=ks.filter(k=>!isEinsatz(k)||gut.includes(k)),nE=nimm.filter(isEinsatz).length,nA=nimm.length-nE;if(!nimm.length){if(ub.length||gesp.length)toast('Nichts übernommen.'+(gesp.length?' An Urlaubstagen geht es nicht.':'')+ubT.replace('Nicht übernommen, weil es sich überschneidet','Es überschneidet sich'));return}
  if(!frag('Du übernimmst '+[nA?nA+(nA===1?' Aufgabe':' Aufgaben'):'',nE?nE+(nE===1?' Einsatz':' Einsätze'):''].filter(Boolean).join(' und ')+'.'+ubT.replace('Nicht übernommen','Nicht dabei')+(ub.length?' Den Rest übernehmen?':' Alles übernehmen?')))return;
  if(!azOk(S.me,nimm.filter(isEinsatz)))return;
  const vor=nimm.map(k=>({k,p:k.p,z:k.z,fs:k.fs}));
  let n=0;nimm.forEach(k=>{k.p=S.me;if(isEinsatz(k))k.z='zugesagt';if(k.fs==='offen')k.fs='arbeit';logA(k,'Übernommen (Sammel)');n++});
  merke(n+' Teilaufgabe'+(n===1?'':'n')+' übernommen: „'+par.t+'“',()=>{vor.forEach(v=>{v.k.p=v.p;v.k.z=v.z;v.k.fs=v.fs;logA(v.k,'Sammel-Übernahme rückgängig')});return true},()=>vor.map(v=>aZust(v.k)()).join('#'));
  toastUndo(n+' Teilaufgabe'+(n===1?'':'n')+' übernommen.'+(gesp.length?' '+gesp.length+' Einsatz'+(gesp.length===1?'':'e')+' an Urlaubstagen nicht übernommen.':'')+ubT);render()}
 else if(act==='webed'){S.webEd=S.webEd===+d.i?null:+d.i;render()}
 else if(act==='webfotoweg'){const w=webWb(E[+d.i]),f=w.foto;w.foto='';merke('Foto für die Webseite entfernt',()=>{if(!w.foto)w.foto=f},()=>w.foto?'da':'weg');toastUndo('Foto entfernt.');render()}
 else if(act==='webab'){const e=E[+d.i];e.web=false;toast('Von der Webseite genommen: „'+e.t+'“ steht nicht mehr im Veranstaltungskalender der Webseite.');render()}
 else if(act==='fest'){const e=E[+d.i];if(!e||!raumDarf())return;const k=rbKonflikt(e);if(raumStopp(k,e.o))return;if(k.length&&!frag('Achtung: '+e.o+' ist am '+fd(e.d)+' schon belegt: '+k.map(x=>x.t+' ('+raumZeit(x)+', '+(x.cal==='va'?'Veranstaltung':ST[x.st])+')').join('; ')+'. Trotzdem fest buchen?'))return;
  const st0=e.st,au0=e.ausn;e.st='fest';if(k.length)e.ausn={grund:'Trotz Überschneidung fest gebucht',wer:S.me,am:now()};merke('Fest gebucht: '+e.t,()=>{e.st=st0;e.ausn=au0;return true});toastUndo('Fest gebucht.');render()}
 else if(act==='rbfest'){const e=E[+d.i];if(!e||e.cal!=='rb'||!raumDarf()||!['angefragt','optioniert'].includes(e.st)||raumStopp(rbKonflikt(e),e.o))return;const st0=e.st;e.st='fest';merke('Raum fest gebucht: '+e.t,()=>{e.st=st0;return true},()=>e.st);toastUndo(e.o+' am '+fd(e.d)+' ist fest gebucht.');render()}
 else if(act==='rbab'){const e=E[+d.i];if(!e||e.cal!=='rb'||!raumDarf())return;if(!frag('Raumbelegung „'+e.t+'“ am '+fd(e.d)+' absagen? Der Raum ist dann wieder frei.'))return;const st0=e.st;e.st='abgesagt';merke('Raumbelegung abgesagt: '+e.t,()=>{e.st=st0;return true});toastUndo('Raumbelegung abgesagt, der Raum ist wieder frei.');render()}
 else if(act==='einNehme'){const t=A.find(x=>x.id===+d.id);if(t&&!urlaubOk(t))return;if(t&&!t.p&&(!konfliktOk(t)||!azOk(S.me,t)))return;if(t&&!t.p){t.p=S.me;t.z='zugesagt';t.abg=null;logA(t,'Übernommen');toast('Eingetragen. Danke!')}render()}
 else if(act==='fpanl'){if(!isAdm(S.me))return;const q=P.find(x=>x.id===d.p);if(!q)return;q.fpAnl=!q.fpAnl;toast(q.name+(q.fpAnl?' darf jetzt Förderprojekte anlegen.':' darf keine Förderprojekte mehr anlegen.'));render()}
else if(act==='hkproj'){const q=P.find(x=>x.id===d.p),k=fpListe()[+d.k];if(!q||!k)return;q.proj=q.proj||[];const i=q.proj.indexOf(k);if(i<0)q.proj.push(k);else q.proj.splice(i,1);toast(q.name+(i<0?' gehört jetzt zu „'+fpKurz(k)+'“.':' gehört nicht mehr zu „'+fpKurz(k)+'“.'+(q.proj.length?'':' Jetzt ohne Förderprojekt.')));render()}
 else if(act==='zugang'){const q=P.find(x=>x.id===d.p),vor=zg(q.id);if(vor===d.z)return;
  if(vor==='team'){S.zgDraft={p:q.id,z:d.z};render();return} // Nr. 26: erst „Wer übernimmt?“
  const alt={z:q.zugang,zEin:q.zEin,zProj:q.zProj,fach:q.fach,proj:q.proj&&q.proj.slice()};q.zugang=d.z;
  if(d.z==='team'){const zv=q.zVor||{};q.zEin=zv.zEin;q.zProj=zv.zProj;if(zv.fach!==undefined)q.fach=zv.fach;delete q.zVor}if(d.z==='einsatz'&&!q.fach)q.fach='Theke';if(d.z==='projekt'&&!q.proj)q.proj=[];
  merke(q.name+': Zugang '+ZUG[d.z],()=>{q.zugang=alt.z;q.zEin=alt.zEin;q.zProj=alt.zProj;q.fach=alt.fach;q.proj=alt.proj;return true});toastUndo(q.name+': Zugang '+ZUG[d.z]+'.');render()}
 else if(act==='zgab'){S.zgDraft=null;render()}
 else if(act==='urweg'){const e=E[+d.ev];if(!e||e.cal!=='ur'||e.p!==S.me||e.weg)return;e.weg=true;const z=e.ende&&e.ende!==e.d?fd(e.d)+' bis '+fd(e.ende):fd(e.d);merke('Urlaub entfernt: '+z,()=>{e.weg=false;return true});toastUndo('Urlaub '+z+' entfernt.');render()} // Nr. 27
 else if(act==='zsend'){const me=S.me,mon=d.mon||HEUTE.slice(0,7),key=me+'|'+mon,alt=ZETTEL[key];
  // M03: selbst geänderte Zeiten, die stark vom Plan abweichen, vor dem Schicken bestätigen (gestempelte sind schon bestätigt)
  const zAuffOk=L=>{const x=L.filter(r=>r.auff&&(r.a.stk&&(r.a.stk.an||r.a.stk.ab)));return !x.length||frag('Bitte prüfen: '+x.map(r=>fd(r.a.datum)+' '+r.a.t+', '+r.an+'–'+r.ab+' Uhr: '+r.auff).join('; ')+'. Stimmen die Zeiten?')};
  // Nachtrag (Nr. 09): später fertige Einsätze als eigener Zettel; ein zurückgegebener Nachtrag wird ersetzt
  if(d.nt){if(!alt||alt.st==='zurueck')return;const zl=zNeu(me,mon);if(!zl.length||!zAuffOk(zl)||!azPauseOk(me,zl))return;const ks=zNtKeys(me,mon),kz=ks.find(k=>ZETTEL[k].st==='zurueck'),nt=kz?ZETTEL[kz].nt:ks.length+1,k2=kz||key+'#'+nt,a0=ZETTEL[k2];
   ZETTEL[k2]={p:me,mon,nt,zeilen:zl,am:now().slice(0,6),st:'eingereicht'};merke('Nachtrag '+zMonN(mon)+' an Personal geschickt',()=>{if(zSchon(k2))return false;if(a0)ZETTEL[k2]=a0;else delete ZETTEL[k2];return true});toastUndo('Nachtrag '+zMonN(mon)+' an Personal geschickt.');render();return}
  if(alt&&alt.st!=='zurueck')return;
  const ko=zKommt(me,mon);if(ko.length&&!frag('Im '+zMonN(mon)+' '+(ko.length===1?'hast du noch einen Einsatz':'hast du noch '+ko.length+' Einsätze')+': '+ko.map(a=>fd(a.datum)+' '+a.t).join(', ')+'. Trotzdem jetzt schicken? '+(ko.length===1?'Den':'Die')+' kannst du danach als Nachtrag schicken.'))return;const zl=zDaten(me,mon).zl;if(!zAuffOk(zl)||!azPauseOk(me,zl))return;
  ZETTEL[key]={p:me,mon,zeilen:zl,am:now().slice(0,6),st:'eingereicht'};merke('Stundenzettel '+zMonN(mon)+' an Personal geschickt',()=>{if(zSchon(key))return false;if(alt)ZETTEL[key]=alt;else delete ZETTEL[key];return true});toast('Stundenzettel '+zMonN(mon)+' an Personal geschickt.');render()}
 else if(act==='lohnaus'){const z=ZETTEL[d.k];if(!z||z.st!=='bestaetigt'||z.aus||!darfIn('fi')||zBetrag(z)==null)return;if(z.okVon===S.me&&regel('trenn')){toast('Du hast diese Stunden bestätigt. Auszahlen muss sie eine andere Person aus Finanzen.');return}const l0=z.lohn;z.lohn=zLohn(z);z.aus={von:S.me,am:now().slice(0,6),d:HEUTE,b:zRest(z)}; // Satz festhalten, damit ein späterer den bezahlten Betrag nicht ändert (Befund 49)
  merke('Ausgezahlt: '+pn(z.p)+', '+zMonN(z.mon),()=>{delete z.aus;z.lohn=l0;return true});toast('Als ausgezahlt vermerkt. '+pn(z.p)+' bekommt einen Hinweis.'+(zDoppel(z)?' Vermerk: '+DOPPEL_Z+'.':''));render()}
 else if(act==='stzok'){const z=ZETTEL[d.k];if(!z||z.st!=='eingereicht'||!darfIn('pe'))return;z.st='bestaetigt';z.okVon=S.me;z.okAm=now().slice(0,6);z.lohn=zLohn(z);
  merke('Stundenzettel '+(z.p===S.me?'selbst ':'')+'bestätigt: '+pn(z.p)+', '+zMonN(z.mon),()=>{if(z.aus){toast('Der Stundenzettel ist schon ausgezahlt. Bitte zuerst die Auszahlung zurücknehmen.');return false}z.st='eingereicht';delete z.okVon;delete z.okAm;delete z.lohn;return true});toast(z.p===S.me?'Selbst bestätigt. Der Vermerk steht auf dem Zettel und bei der Auszahlung.':'Bestätigt. '+pn(z.p)+' bekommt einen Hinweis.');render()}
 else if(act==='blkweg'&&a){const g=a.blk?a.blk.grund:'';a.blk=null;a.fs='arbeit';logA(a,'Geht wieder weiter (war blockiert: '+g+')');toast('Weiter geht’s. „Blockiert“ ist weg.');render()}
 else if(act==='teams'){toast('In der echten App öffnet sich hier der Teams-Chat mit '+pn(d.p)+'.')}
 else if(act==='zmon'){const n=zMonPlus(S.zMon||HEUTE.slice(0,7),+d.d);if(n>HEUTE.slice(0,7))return;S.zMon=n;render()}
 else if(act==='stempel'){const a=A.find(x=>x.id===+d.id);if(!a||a.p!==S.me)return;
  // 08.12.2026: mehr als 2 Stunden vor Beginn erst nachfragen, nicht sperren
  if(d.w!=='ab'&&a.von&&a.datum===HEUTE&&zMin(now().slice(-5))<zMin(a.von)-120&&!frag('Dein Einsatz beginnt erst um '+a.von+' Uhr. Trotzdem schon jetzt anfangen?'))return;
  // Nr. 44 (R3-PERS-08): weniger als 5 Minuten nach dem Anfangen erst nachfragen
  if(d.w==='ab'){if(!a.stz||!a.stz.an)return;const t=now().slice(-5),kurz=a.datum===HEUTE&&zDauer(a.stz.an,t)<5,p=zFertig(a,t,kurz);if(p==null)return;
   if(kurz&&!frag('Du hast gerade erst um '+a.stz.an+' Uhr angefangen. Wirklich schon fertig?'))return;stempeln(a,'ab',t,false,p);return}
  stempeln(a,'an',now().slice(-5),false)}
 else if(act==='zusage'){const t=A.find(x=>x.id===+d.id);if(!t)return;
  // Einzelaufgabe (Reiter „Ehrenamtliche“): nur die gefragte Person antwortet
  if(!isEinsatz(t)){if(t.p===S.me&&t.z==='angefragt')ehrAntwort(t,d.z,pn(S.me),true);return}
  if(d.z==='zugesagt'&&urlaubSperre(t)){toast('Am '+fd(urlTag(S.me,t))+' bist du laut Urlaubskalender abwesend. Zusagen geht nicht, bitte absagen.');return}
  if(d.z==='zugesagt'&&(!t.p||t.p===S.me)&&(!konfliktOk(t)||(t.z!=='zugesagt'&&!azOk(S.me,t))))return; // R3-PERS-02: nicht zwei Einsätze gleichzeitig
  // Absagen: bei schon zugesagtem Einsatz erst nachfragen, danach 10 Sekunden „Rückgängig“ (Probelauf Ehrenamt mit Handy, 05.12.2026)
  if(d.z==='abgesagt'){const q='Einsatz „'+t.t+'“ am '+fd(t.datum)+' wirklich absagen? Die zuständige Person sieht das.';if(t.z==='zugesagt'){if(!frag(q))return;JA.delete(q)}
   const st=aStand(t);t.abg={von:t.p||S.me,abs:1};if(t.anf)t.nein={n:pn(S.me),von:t.anf.von,am:now()};t.p='';t.z='';logA(t,'Einsatz abgesagt, Platz wieder frei');zeitFrei(t,S.me);merke('Abgesagt: „'+t.t+'“',()=>aZurueck(t,st,'Absage zurückgenommen'),aZust(t));toastUndo('Abgesagt. Der Platz ist wieder frei, die zuständige Person sieht das.');render();return}
  const vorher=t.abg&&t.abg.abs&&!t.p?'abgesagt':t.z;if(!t.p){t.p=S.me;t.abg=null}t.z=d.z;logA(t,vorher==='abgesagt'?'Doch zugesagt (nach Absage)':'Zugesagt');toast('Zugesagt. Danke!');render()}
 else if(act==='anfragen'){const k=einsatzKonflikt(d.p,a,true);if(k){toast(pn(d.p)+' hat zu der Zeit schon einen Einsatz: „'+k.t+'“, '+k.von+'–'+k.bis+'.');return}const mk=mitKonflikt(d.p,a);if(mk&&!frag(pn(d.p)+' hilft zu der Zeit schon mit bei '+eTxt(mk)+'. Trotzdem anfragen?'))return;const st=aStand(a),er=ersatzOk(a,pn(d.p));if(!er)return;
  a.ext=null;a.abg=null;a.p=d.p;a.z='angefragt';if(er.p)uebNeu(a,{von:er.p,an:d.p,anN:pn(d.p),durch:S.me,anfrage:true});logA(a,pn(d.p)+' angefragt'+(er.vor?' (statt '+er.vor+', hatte zugesagt)':''));
  merke(pn(d.p)+' angefragt: „'+a.t+'“'+(er.vor?' (vorher '+er.vor+')':''),()=>{aZurueck(a,st,'Anfrage an '+pn(d.p)+' zurückgenommen');anfZurueck(a,er.p)},aZust(a));toastUndo(pn(d.p)+' wurde angefragt und bekommt einen Hinweis.'+(er.p?' '+er.vor+' bekommt auch einen Hinweis.':''));render()}
 else if(act==='zdel'){const i=V.findIndex(x=>x.id===+d.id);if(i>-1){const v=V[i],txt=v.tag+' '+v.von+'–'+v.bis;V.splice(i,1);
  merke('Zeit entfernt: '+txt,()=>{if(!V.includes(v))V.splice(Math.min(i,V.length),0,v)},()=>V.includes(v)?'da':'weg');toastUndo('Entfernt: '+txt)}render()}
 else if(act==='neueVorlage'){VL.push({id:VL.length+1,b:d.b,name:'Ablauf '+bb(d.b).name,items:[],bst:[]});S.tab='ablaeufe';render()}
});
