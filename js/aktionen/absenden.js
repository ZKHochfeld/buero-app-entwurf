// Was beim Absenden von Formularen passiert
document.addEventListener('submit',e=>{e.preventDefault();fragForm=e.target;setTimeout(()=>{fragForm=null});const f=e.target,d=f.dataset,a=S.a&&A.find(x=>x.id===S.a),val=id=>(document.getElementById(id)||{}).value;
 if(d.form==='webed'){const ev=E[+d.i],w=webWb(ev),k='wb-'+ev.i,frei=!!(e.submitter&&e.submitter.dataset.frei);
  w.bn=(val(k+'-bn')||'').trim();w.recht=!!(document.getElementById(k+'-recht')||{}).checked;w.txt=(val(k+'-txt')||'').trim();w.kat=(val(k+'-kat')||'').trim();w.ein=(val(k+'-ein')||'').trim();w.bf=(val(k+'-bf')||'').trim();
  if(w.kat&&!WKAT.includes(w.kat))WKAT.push(w.kat);if(w.bf&&ev.o)BF_ORT[ev.o]=w.bf;
  if(frei||ev.web){const f=webFehlt(ev);if(f.length){toast('Noch nicht auf die Webseite: Es fehlt '+f.join(', ')+'. Oben steht, was noch fehlt.');render();return}}
  if(frei){ev.web=true;S.webEd=null;toast('Freigegeben: „'+ev.t+'“ steht jetzt im Veranstaltungskalender der Webseite'+(w.foto?'':' (noch ohne Foto)')+'.')}
  else toast(ev.web?'Gespeichert. Die Webseite zeigt jetzt die neue Fassung.':'Gespeichert. Noch nicht auf der Webseite.');
  render();return}
 if(d.form==='zx'){const u=val('zx-u'),t=(val('zx-t')||'').trim();if(!u||!t)return;dl(E[+d.ev]).zx.push({u,t});render()}
 else if(d.form==='konto'){const q=pp();if(!q.id)return;const iban=(val('kt-iban')||'').toUpperCase().replace(/\s+/g,'');if(!ibanOk(iban)){toast('Die IBAN stimmt nicht, wahrscheinlich ein Tippfehler. Bitte mit der Karte oder dem Kontoauszug vergleichen.');return}
  const vi=q.iban||'',vk=q.kinh||'';q.kinh=(val('kt-inh')||'').trim();q.iban=iban.replace(/(.{4})/g,'$1 ').trim();if(vi&&(vi!==q.iban||vk!==q.kinh))(q.kverl=q.kverl||[]).push({am:now(),p:S.me,alt:vi.replace(/ /g,'').slice(-4)});S.form='';toast('Bankverbindung gespeichert.');render()}
 else if(d.form==='stzback'){const z=ZETTEL[d.k],g=(val('stz-g')||'').trim();if(!z||!g||z.st!=='eingereicht'||!darfIn('pe'))return;z.st='zurueck';z.grund=g;z.zurVon=S.me;S.form='';
  merke('Stundenzettel zurückgegeben: '+pn(z.p)+', '+zMonN(z.mon),()=>{z.st='eingereicht';delete z.grund;return true});toast('Zurückgegeben. '+pn(z.p)+' bekommt einen Hinweis.');render()}
 else if(d.form==='kopie'){const e=E[+d.ev],n=Math.min(12,Math.max(1,+val('ko-n')||1)),art=val('ko-a'),st=val('ko-d');if(!st)return;const ds=art==='einmal'?[st]:serie(st,art,n),vl=VL.find(x=>x.id===+val('ko-v')),r=document.getElementById('ko-r');
  // CL-008: vergangene Tage ablehnen, belegte Räume vorher zeigen
  if(ds.some(x=>x<HEUTE)){toast('Der neue Termin liegt in der Vergangenheit. Bitte ein Datum ab heute wählen.');return}
  if(e.o&&e.von&&(e.cal==='rb'||(r&&r.checked)||e.cal==='va'&&regel('raum'))){const K=ds.flatMap(x=>nvKonflikt({o:e.o,d:x,von:e.von,bis:e.bis}).filter(y=>y.st!=='abgesagt'&&!y.weg)),kt=K.map(y=>fd(y.d)+' '+y.von+'–'+(y.bis||'')+' '+y.t).join('; '),zu=K.some(y=>y.st==='gesperrt');
   if(zu){toast(e.o+' ist gesperrt, bitte einen anderen Tag wählen: '+kt+'.');return}if(raumStopp(K,e.o))return;if(K.length&&!frag(e.o+' ist schon belegt: '+kt+'. Trotzdem kopieren?'))return}
  if(e.cal==='va'){const x=ds.map(y=>vaDoppelt(e.t,y)).find(Boolean);if(x&&!frag(vaDoppeltFrage(x)))return}
  const da=E.length,k=kopiere(e,ds,r?r.checked:false,vl),neu=E.slice(da).filter(x=>x.cal===e.cal&&x.t===e.t).map(x=>x.d),weg=ds.filter(x=>!neu.includes(x));toast(k?k+' Termin'+(k>1?'e':'')+' angelegt: '+neu.map(fd).join(', ')+(vl?' Aufgaben aus „'+vl.name+'“ sind dabei.':'')+(weg.length?' Nicht angelegt, weil es dort schon einen gleichnamigen Termin gibt: '+weg.map(fd).join(', '):''):'Diese Termine gibt es schon.');render()}
 else if(d.form==='ffneu'){const n=(val('ff-n')||'').trim();if(n&&!FF.includes(n))FF.push(n);toast('Freifeld „'+n+'“ gibt es jetzt bei allen Terminen und als Platzhalter im Vertrag.');render()}
 else if(d.form==='vorl'){const vo=VORL[d.k],alt=vo&&vo.t,neu=val('vo-t');if(!vo)return;if(vtLeer(neu)){toast('Die Vorlage ist leer oder viel zu kurz. Bitte den Vertragstext eintragen, sie wurde nicht gespeichert.');return}
  if(neu===alt){S.form='';render();return}vo.t=neu;S.form='';merke('Vorlage geändert: '+vo.n,()=>{vo.t=alt;return true},()=>vo.t);toastUndo('Vorlage gespeichert.');render()}
 else if(d.form==='verein'){const na=(val('ve-n')||'').trim(),ha=(val('ve-h')||'').trim(),zu=S.esVon,ap=(val('ve-app')||'').trim();if(!na||!ha||!ap){toast('Name der App, des Vereins und des Hauses dürfen nicht leer sein.');return}const an=(val('ve-a')||'').trim().replace(/\s*,\s*/,', '),ml=(val('ve-m')||'').trim(),te=(val('ve-t')||'').trim();
  if(!/^[^,]+, \d{5} \S/.test(an)){toast('Die Anschrift bitte so eintragen: Straße Hausnummer, Postleitzahl Ort.');return}if(!/^\S+@\S+\.\S+$/.test(ml)||!te){toast('Bitte E-Mail und Telefon des Vereins eintragen. Die E-Rechnung braucht beides.');return}
  VEREIN.mail=ml;VEREIN.tel=te;RE_VEREIN.stnr=(val('ve-st')||'').trim();RE_VEREIN.ustid=(val('ve-ust')||'').trim();RE_VEREIN.reg=(val('ve-reg')||'').trim();VEREIN.app=ap;VEREIN.name=na;VEREIN.haus=ha;VEREIN.anschrift=an;VEREIN.konto=(val('ve-k')||'').trim();VEREIN.vertreten=(val('ve-v')||'').trim();toast('Vereinsangaben gespeichert.');if(zu!=null)go('vertrag',{ev:zu});else render()}
 else if(d.form==='raumneu')raumNeu(val('ra-neu')||'');
 else if(d.form==='eapmax'){const x=+val('eap-max');if(!Number.isInteger(x)||x<1||x>99999){toast('Bitte einen Betrag in ganzen Euro eintragen.');return}EAP_MAX=x;toast('Gespeichert: '+x+' € im Jahr sind steuerfrei.');render()}
 else if(d.form==='aufbew'){const w=AUFBEW.map((x,i)=>(val('ab-'+i)||'').trim());if(w.some(x=>x&&!(/^\d+$/.test(x)&&+x>0&&+x<100))){toast('Bitte ganze Jahre von 1 bis 99 eintragen oder leer lassen.');return}AUFBEW.forEach((x,i)=>{x.j=w[i]});toast('Fristen gespeichert. Gelöscht wird nichts.');render()}
 else if(d.form==='hilfe'){const pp=val('hi-p'),tx=(val('hi-t')||'').trim();if(!pp||!tx)return;if(!sichtP(a.b,pp)){toast(pn(pp)+' macht in diesem geschützten Bereich nicht mit. Bitte jemand anderen fragen.');return}a.hilfe.push({von:S.me,an:pp,t:tx,am:now(),st:'offen'});logA(a,'Hilfe angefordert bei '+pn(pp));S.form='';toast(pn(pp)+' bekommt sofort eine E-Mail und eine Teams-Nachricht.');render()}
 else if(d.form==='blk'){const g=(val('blk-g')||'').trim();if(!g)return;a.blk={grund:g,von:S.me,am:now()};if(a.fs==='offen')a.fs='arbeit';logA(a,'Blockiert: '+g);S.form='';toast('Als blockiert markiert. Die Büro-Runde sieht es.');render()}
 else if(d.form==='anw'){const e=E[+d.i],k=+val('anw-k-'+d.i),bt=+val('anw-b-'+d.i);e.anw={k,bt,von:S.me,am:HEUTE};toast('Gespeichert: '+k+' Kinder und Jugendliche, '+bt+' Betreuende. Keine Namen.');render()}
 else if(d.form==='fzneu'){const pp=val('fz-p');if(!pp)return;const alt=FZ.find(x=>x.p===pp&&x.ende);if(alt){delete alt.ende;toast(pn(pp)+' ist wieder auf der Liste. Das Datum „eingesehen am“ ist geblieben.');render();return}FZ.push({p:pp,am:'',von:''});toast(pn(pp)+' steht auf der Liste. Zeugnis ansehen, dann „Heute eingesehen“ drücken.');render()}
 else if(d.form==='vfrag'){const pp=val('vf-p');if(!pp)return;M.push({b:d.b,p:pp,r:'Vertretung',seit:HEUTE,status:'gefragt',von:S.me});S.form='';toast(pn(pp)+' wurde gefragt und sieht die Anfrage unter „Aufgaben“.');render()}
 else if(d.form==='kommentar'){const t=val('km').trim();if(!t)return;a.k.push({p:S.me,t,am:now()});render()}
 else if(d.form==='hy'){if(!a||!open(a)||a.p!==S.me){toast('Erst „Ich mach das“ drücken.');return}const typ=d.typ,P=HY_P[typ],c=[...f.querySelectorAll('[name="hy-c"]:checked')].map(x=>+x.value),bem=((f.querySelector('[name="hy-b"]')||{}).value||'').trim(),fehlt=P.filter((t,i)=>!c.includes(i));
  let erg,warm=false;if(typ==='kuehl'){const tv=((f.querySelector('[name="hy-t"]')||{}).value||'').trim().replace(',','.');if(!/^-?\d+(\.\d+)?$/.test(tv)){toast('Bitte die Temperatur als Zahl eintragen, z. B. 5,2.');return}const t=+tv;warm=t>7;erg=String(tv).replace('.',',')+' °C'+(warm?' – zu warm':'')}
  else erg=fehlt.length?'nicht alles':'ok';if((warm||fehlt.length)&&!bem){toast((warm?'Über 7 °C ist zu warm. ':'Nicht alles abgehakt. ')+'Bitte in der Bemerkung schreiben, was los ist.');return}
  const x={id:Math.max(0,...HYGIENE.map(h=>h.id))+1,typ:typ==='kuehl'?'Temperaturprotokoll':'Reinigungsprotokoll',event:typ==='kuehl'?'Wöchentliche Prüfung':'Grundreinigung Küche',datum:HEUTE,person:pn(S.me),ergebnis:erg,
   punkte:(typ==='kuehl'?'Kühlschrank Theke. ':'')+(c.length?'Erledigt: '+c.map(i=>P[i]).join(', ')+'.':'')+(fehlt.length?' Offen: '+fehlt.join(', ')+'.':'')+(bem?' Bemerkung: '+bem:'')};
  HYGIENE.unshift(x);a.hy=x.id;a.fs='erledigt';logA(a,x.typ+' eingetragen: '+erg);toast(warm?'Gespeichert. Achtung: zu warm! Bitte Bescheid geben und die Ware prüfen.':'Protokoll gespeichert. Es steht unter Bar › Betrieb & Hygiene.');render()}
 else if(d.form==='kb'){if(!wz())return;const m=d.m,K=kbW(d.w),g=n=>((f.querySelector('[name="'+n+'"]')||{}).value||'').trim(),dt=g('kb-d'),art=g('kb-a'),t=g('kb-t'),bl=g('kb-b'),c=eurC(g('kb-c'));
  if(!dt||dt.slice(0,7)!==m){toast('Das Datum muss im '+monN(m)+' liegen.');return}if(dt>HEUTE){toast('Buchungen nur für heute oder früher.');return}if(kbZu(m,K.w)){toast('Dieser Monat ist abgeschlossen.');return}if(art==='um'&&kbZu(m,K.geg)){toast('In der '+kbW(K.geg).n+' ist dieser Monat schon abgeschlossen.');return}
  if(!K.art[art]||!t){toast('Bitte Art und Text eintragen.');return}if(isNaN(c)||c<=0){toast('Bitte einen Betrag größer als 0 eintragen, z. B. 12,50.');return}if(art==='aus'&&!bl){toast('Bei einer Ausgabe ohne eingereichten Beleg bitte im Feld Beleg schreiben, wo die Quittung ist.');return}
  const kat=kbFinArt(art)?g('kb-k-'+art):'';if(kbFinArt(art)&&!kat){toast('Bitte bei „Was ist es?“ auswählen, zum Beispiel '+(art==='ein'?'Spenden.':'Deko.'));return}
  const cs=c*K.art[art][1];kbSync();if(cs<0&&kbMin(dt,K.w)+cs<0){toast('Danach wäre am '+fd(dt)+' oder an einem Tag danach weniger als 0 € in der Kasse. Bitte Betrag oder Datum prüfen.');return}
  if(kat&&kat!==KB_SCHON){const x=kbDoppelt(art,c,dt);if(x&&!frag('Unter Einnahmen/Ausgaben steht schon: „'+x.p+'“, '+cent(c)+' bar am '+fdJ(zahlInfo(x).d)+'. Ist das hier etwas anderes und soll zusätzlich gebucht werden?'))return}
  const nr=kbNr(K.w),z={nr,d:dt,art,t,c:cs,beleg:bl,von:S.me};K.kb.push(z);if(kat&&kat!==KB_SCHON)kbFin(z,K.w,kat);else if(kat)kzVonHand(K.w,z);
  // Umlegen: Gegenstück in der anderen Kasse, sonst stimmt eines der beiden Bücher nicht
  if(art==='um'){const G=kbW(K.geg);z.geg=kbNr(G.w);G.kb.push({nr:z.geg,d:dt,art:'umein',t:'Aus der '+K.n+': '+t,c,beleg:bl||'Kassenbuch '+K.n+' Nr. '+nr,von:S.me});if(!bl)z.beleg='Kassenbuch '+G.n+' Nr. '+z.geg}
  toast('Gebucht als Nr. '+nr+'.'+(z.fin?' Steht auch unter Einnahmen/Ausgaben.':''));render()}
 else if(d.form==='bk'){if(!wz())return;const m=d.m,g=n=>(f.querySelector('[name="'+n+'"]')||{}).value||'',K=kbW(d.w),x=K.bk[m]||(K.bk[m]={});if(x.ist!=null)return;if(HEUTE<kbEnde(m)){toast('Der '+monN(m)+' lässt sich ab dem '+fdJ(kbEnde(m))+' abschließen.');return}
  {const o=kbVorher(m,K.w);if(o){toast('Bitte zuerst den Kassensturz für '+monN(o)+' machen. Sonst kann sich der Bestand vom '+monN(m)+' später noch ändern.');return}}
  const ist=eurC(g('bk-ist'));if(isNaN(ist)||ist<0){toast('Bitte eintragen, wie viel gezählt wurde.');return}const D=bkDaten(m,K.w),diff=ist-D.soll,gr=g('bk-grund').trim();
  if(diff&&!gr){toast('Gezählt und Soll sind nicht gleich ('+cent(diff)+'). Bitte einen Grund angeben.');return}
  if(diff)K.kb.push({nr:kbNr(K.w),d:kbEnde(m),art:'diff',t:'Kassendifferenz beim Kassensturz: '+gr,c:diff,beleg:'Kassensturz',von:S.me});
  Object.assign(x,{ist,grund:gr,von:S.me,am:fdJ(HEUTE)});const txt='Kassensturz '+K.n+' '+monN(m)+': gezählt '+cent(ist)+(diff?', Differenz '+cent(diff)+' ('+gr+') als eigene Zeile gebucht':', stimmt mit dem Kassenbuch überein');
  if(K.w==='buero')A.filter(t=>t.bk===m&&open(t)).forEach(t=>{t.fs='erledigt';logA(t,txt)});toast(txt+'.');render()}
 else if(d.form==='prfh'){if(!prfDarf())return;const g=n=>((f.querySelector('[name="'+n+'"]')||{}).value||'').trim(),n=g('prfh-n'),pr=g('prfh-d');if(!n||!pr)return;
  PRFH.push({id:'h'+prfhNr++,n,o:g('prfh-o'),pr,prLog:[]});pruefAufgaben(true);toast(n+' steht jetzt bei den Prüfungen.');render()}
 else if(d.form==='prf'){if(!prfDarf())return;const fest=/^h/.test(d.x),x=fest?PRFH.find(i=>i.id===d.x):INV.find(i=>i.id===+d.x);if(!x)return;const g=n=>(f.querySelector('[name="'+n+'"]')||{}).value||'',am=g('prf-d'),wer=g('prf-w').trim(),erg=g('prf-e'),nx=g('prf-n');
  if(!am||!wer||!nx){toast('Bitte Datum, Prüfer*in und nächsten Prüftermin eintragen.');return}if(nx<=am){toast('„Nächster Prüftermin“ muss nach dem Prüfdatum liegen.');return}
  x.prLog=[{am,wer,erg,nx,p:S.me}].concat(x.prLog||[]);x.pr=nx;if(erg==='mangel'&&!fest)x.st='reparatur';S.invPrf=null;
  // Mangel an festen Dingen: eigene Aufgabe bei der Haustechnik (es gibt keinen Status „in Reparatur“ ohne Inventar)
  if(erg==='mangel'&&fest)T({t:'Mangel beheben: '+x.n,b:'ht',art:'Sonstiges',notiz:'Bei der Prüfung am '+fdJ(am)+' gefunden (geprüft von '+wer+').',log:[{p:S.me,t:'Aus der Prüfung angelegt',am:now()}]});
  const txt='Geprüft am '+fdJ(am)+' von '+wer+': '+PRF_ERG[erg]+'. Nächster Prüftermin '+fdJ(nx)+(erg==='mangel'?(fest?'. Aufgabe „Mangel beheben“ angelegt':'. Im Inventar auf „in Reparatur“ gesetzt'):'');
  A.filter(t=>(fest?t.prf:t.inv)===x.id&&open(t)).forEach(t=>{t.fs='erledigt';logA(t,txt)});const na=A.length;pruefAufgaben(true);toast(x.n+': '+txt+'.'+(A.length>na?' Der nächste Termin ist schon nah, die Aufgabe dafür ist angelegt.':''));render()}
 else if(d.form==='invdel'){const x=INV.find(i=>i.id===+d.x);if(!x)return;const n=Math.min(Math.max(1,+val('id-m')||1),x.m),g=val('id-g'),no=(val('id-no')||'').trim(),cb=document.getElementById('id-ek'),ek=cb?cb.checked:false;
  // Nr. 14: ohne Recht nur melden – wird eine Aufgabe für Haus und Technik, der Gegenstand bleibt im Inventar
  if(!invAusDarf()&&g!=='verbraucht'){const t=T({t:'Gemeldet: '+n+' × '+x.n+' '+g,b:'ht',art:'Sonstiges',invMeld:x.id,ersteller:S.me,notiz:pn(S.me)+' meldet: '+n+' × '+x.n+' ist '+g+(no?'. '+no:'')+'. Bitte prüfen und dann im Inventar austragen (Melden › Kaputt oder weg) oder auf „In Reparatur“ setzen.',log:[{p:S.me,t:'Aus dem Inventar gemeldet',am:now()}]});
   S.invDel=null;S.invMeld=null;merke('Meldung: '+x.n,()=>{const i=A.indexOf(t);if(i>=0)A.splice(i,1);return true});toastUndo('An Haus und Technik gemeldet. '+x.n+' bleibt im Inventar, bis sie es prüfen.');render();return}
  const betr=g==='verbraucht'?[]:invBetr(x);
  if(betr.length&&!frag(x.n+' ist noch eingeplant: '+betr.join('; ')+'. Trotzdem '+n+' × austragen? Reservierungen bleiben beim Gegenstand gespeichert und kommen mit „Wieder ins Inventar“ zurück.'))return;
  const m0=x.m,def0=x.def,st0=x.st,idx=INV.indexOf(x),neuVB=[],neuEK=[];let ausE=null;
  x.m-=n;if(x.def)invDef(x,['kaputt','ausgemustert'].includes(g)?-n:0);let msg=n+' × '+x.n+' ausgetragen';
  if(x.mb&&g==='verbraucht'){const va=val('id-va');neuVB.push({inv:x.id,n:x.n,m:n,va,von:S.me,am:'19.11.',gemeldet:false});msg+=' für „'+vaT(va)+'“'}
  else{ausE={x,m:n,g,no,von:S.me,am:now(),betr};AUSG.push(ausE);if(x.m<=0)INV.splice(idx,1)}
  if(x.mb){if(x.m<x.mb&&!EK.some(e=>e.n===x.n)){neuEK.push({id:ekId++,n:x.n,m:x.mb-x.m,grund:'unter Mindestbestand ('+x.m+' da, mindestens '+x.mb+')',quelle:'Inventar',o:x.o,von:S.me,am:'19.11.'});msg+='. Bestand unter Minimum, steht jetzt auf der Einkaufsliste.'}else msg+='.'}
  else if(ek){neuEK.push({id:ekId++,n:x.n,m:n,grund:g,quelle:'Inventar',o:x.o,von:S.me,am:'19.11.'});msg+=', steht auf der Einkaufsliste.'}else msg+='.';
  VB.push(...neuVB);EK.push(...neuEK);
  merke(n+' × '+x.n+' ausgetragen',()=>{x.m=m0;if(def0)Object.assign(x,{def:def0,st:st0});if(!INV.includes(x))INV.splice(Math.min(idx,INV.length),0,x);const weg=(L,E)=>E.forEach(e=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1)});weg(VB,neuVB);weg(EK,neuEK);if(ausE)weg(AUSG,[ausE]);return true});
  S.invDel=null;S.invMeld=null;toastUndo(msg);render()}
 else if(d.form==='rem'){a.rem=val('rem-d');a.remAn=val('rem-an');logA(a,'Erinnerung am '+fd(a.rem)+' an '+REMAN[a.remAn]);S.form='';toast('Erinnerung gesetzt.');render()}
 else if(d.form==='zumiet'){const n=val('zm-n'),m=Math.max(1,+val('zm-m')||1),bei=val('zm-bei'),va=val('zm-va'),e=VA_E[va]||{};ZM.push({n,m,bei,va});
  T({ersteller:S.me,t:'Zumieten: '+m+' × '+n+' für '+vaT(va).replace(/ \(.*\)$/,''),b:'va',art:'Einkauf',p:S.me,frist:e.d||'',wv:e.d?new Date(Date.parse(e.d)-7*864e5).toISOString().slice(0,10):'',wvText:'Bestätigung vom Verleiher da?',
   notiz:'Bestell-Mail (Entwurf) an '+bei+': Hallo, wir möchten für unsere Veranstaltung „'+vaT(va)+'“ '+m+' × '+n+' mieten. Bitte schickt uns ein Angebot mit Preis, Abholung und Rückgabe. Viele Grüße, '+pn(S.me)+' (SGDV e.V.)'});
  toast('Aufgabe zum Zumieten angelegt, mit Bestell-Mail.');render()}
 else if(d.form==='kasse'){/* Enter in einem Zählfeld schließt nicht ab, nur der Knopf */}
 else if(d.form==='fin'){const i=+d.va,v=VERANST[i];if(!v||!kDarf(v)){toast('Einnahmen und Ausgaben trägt nur Finanzen ein.');return}if(!(Math.round((+val('fi-b-'+i)||0)*100)>0)){toast('Bitte einen Betrag größer als 0 eintragen.');return}const pl0=(document.getElementById('fi-pl-'+i)||{}).checked,zd=val('fi-zd-'+i)||'',zw=val('fi-zw-'+i)||'';if(!pl0){if(!zd){toast('Bitte das Zahlungsdatum eintragen (oder „nur geplant“ ankreuzen).');return}if(zd>HEUTE){toast('Das Zahlungsdatum liegt nach heute. Bitte prüfen oder „nur geplant“ ankreuzen.');return}if(!zw){toast('Bitte den Zahlweg wählen (oder „nur geplant“ ankreuzen).');return}if(!(val('fi-bl-'+i)||'').trim()){toast('Bitte die Belegnummer eintragen oder kurz schreiben, wo der Beleg liegt (oder „nur geplant“ ankreuzen).');const bf=document.getElementById('fi-bl-'+i);if(bf)bf.focus();return}}
  const kk=val('fi-k-'+i).split('|'),no=(val('fi-p-'+i)||'').trim(),bl=(val('fi-bl-'+i)||'').trim(),gp=pl0&&kk[0]==='Ausgabe'&&kk[1]==='Gagen'?FIN[v].find(f=>f.q==='Gage laut GEMA und KSK'&&!f.sto&&!f.stoZu):null;if(gp&&!frag('Die Gage aus dem Deal ist schon mit '+eur(gp.b)+' geplant. Diesen Betrag zusätzlich planen?'))return;{const vsD=kBand(v);if(!pl0&&kk.join('|')==='Ausgabe|Gagen'&&vsInGage(v)&&kC(val('fi-b-'+i))===kC(vsD.vorsch)&&!frag('Der Vorschuss von '+cent(kC(vsD.vorsch))+' steckt schon in der Gage aus der Kassenabrechnung. Trotzdem zusätzlich eintragen?'))return}FIN[v].push({...(gp?{extra:true}:{}),art:kk[0],kat:kk[1],p:kk[1]+(no?': '+no:''),b:Math.round((+val('fi-b-'+i)||0)*100)/100,q:'eingetragen von '+pn(S.me)+(bl?', Beleg: '+bl:''),...(bl?{bnr:bl}:{})});if(!pl0)Object.assign(FIN[v][FIN[v].length-1],{zd,zw});const mw1=val('fi-mw-'+i);if(mw1)FIN[v][FIN[v].length-1].mw=mw1;const pk=document.getElementById('fi-pl-'+i);if(pk&&pk.checked)FIN[v][FIN[v].length-1].plan=true;toast(pk&&pk.checked?'Als geplant eingetragen. Zählt nicht im Ergebnis.':'Eingetragen.'+(zw==='bar'?' Wartet im Kassenbuch auf Bestätigung.':''));render()}
 else if(d.form==='area'){const id=(val('ar-id')||'').trim(),name=(val('ar-name')||'').trim(),k=(val('ar-k')||'').trim().toUpperCase(),z=val('ar-z'),v=val('ar-v');if(!name||!k){toast('Bitte Name und Kürzel eintragen.');return}if(z&&v&&z===v){toast('Zuständigkeit und Vertretung müssen unterschiedliche Personen sein.');return}let b=id?bb(id):null;if(b&&b.s&&!festAdm()){toast('„'+b.name+'“ ist geschützt. Ändern kann das nur: '+festWer()+'.');return}const sens=!!(document.getElementById('ar-s')||{}).checked;
  // CL-005: Der Haken wirkt über b.s wie bei Finanzen und Personal, nur Mitglieder und Admins sehen den Bereich
  if(sens&&!z&&!(b&&M.some(m=>m.b===b.id&&m.status==='aktiv'))){toast('Einen sensiblen Bereich sehen nur Mitglieder und Admins. Bitte eine zuständige Person wählen.');return}
  if(b&&b.s&&!sens&&!frag('„'+b.name+'“ ist dann nicht mehr geschützt: Das ganze Team sieht alle Aufgaben darin. Schutz wirklich aufheben?'))return;
  if(!b){const basis=(k.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,4)||'neu');let neu=basis,n=2;while(bb(neu))neu=basis+(n++);b={id:neu,name,k};B.push(b)}else Object.assign(b,{name,k});b.sens=sens;b.s=sens?1:0;
  // CL-015: nur ändern, was im Formular wirklich geändert wurde; weitere Zuständige und das Beginndatum bleiben
  {const alt=besetzung(b.id);[['zuständig',z,alt.z[0]||''],['Vertretung',v,alt.v[0]||'']].filter(([,n,o])=>n!==o).forEach(([r,n,o])=>{M.filter(m=>m.b===b.id&&m.r===r&&m.p===o&&m.status==='aktiv').forEach(m=>m.status='archiviert');if(n&&!M.some(m=>m.b===b.id&&m.r===r&&m.p===n&&m.status==='aktiv'))M.push({b:b.id,p:n,r,seit:HEUTE,status:'aktiv'})})}
  b.verantw=z;b.vertretung=v;S.areaEdit=null;toast(id?'Bereich gespeichert.':'Bereich angelegt.');render()}
 else if(d.form==='invneu'){const id=invId++;S.invNeuCode='';INV.push({id,assetId:invNr(id),klasse:val('in-kl'),serie:val('in-sn'),anschaffung:val('in-an'),wert:val('in-wert'),eigentum:val('in-eig'),zustand:'gut',wartung:[],pruefprotokoll:[],korrekturen:[],pr:val('in-pr')||'',code:(val('in-code')||'').trim(),mb:+val('in-mb')||0,k:val('in-k'),n:val('in-n'),m:Math.max(1,+val('in-m')||1),o:val('in-o')||'noch festlegen',res:[]});const na=A.length;pruefAufgaben(true);toast('Ins Inventar aufgenommen. Asset-ID '+invNr(id)+'.'+(A.length>na?' Aufgabe „Prüfung fällig“ für Haus und Technik angelegt.':''));render()}
 else if(d.form==='fintag'){const t=val('ft-d');if(t){S.finTag=t;S.finM={y:+t.slice(0,4),m:+t.slice(5,7)-1}}render()}
 else if(d.form==='beleg'){const x=belLesen(),sum=+x.betrag||0;if(sum<=0){toast('Bitte den Betrag vom Bon eintragen.');return}if(!ganzCent(sum)||x.teile.length>1&&x.teile.some(t=>!ganzCent(t.b))){toast(CENT_TXT);return}if(!x.bez){toast('Bitte wählen, womit bezahlt wurde. Eigenes Geld = „Auslage“, dann bekommst du es zurück.');return}if(!(x.empf||'').trim()){toast('Bitte eintragen, bei wem gekauft wurde. Das steht meist oben auf dem Bon.');return}if(x.rdat&&x.rdat>HEUTE){toast('Das Rechnungsdatum liegt nach heute. Bitte prüfen.');return}
  {const t=x.teile.find(y=>!projTeilOk(y));if(t){toast('Dafür kannst du keinen Beleg mehr einreichen, du bist dort nicht mehr zugeordnet. Bitte neu wählen, wofür es war, oder sprich Finanzen an.');return}}
  if(x.teile.length===1)x.teile[0].b=sum;else{const t=x.teile.reduce((s,y)=>s+(+y.b||0),0);if(Math.abs(t-sum)>0.005){toast('Die Teile ergeben '+eur(t)+', der Bon '+eur(sum)+'. Bitte angleichen.');return}}
  // Nr. 16: gleicher Betrag, gleiches Datum, gleiches Geschäft schon eingereicht? Einmal nachfragen.
  {const du=belGleich({betrag:sum,rdat:x.rdat||HEUTE,empf:x.empf,von:S.me},x.korr?belVon(x.korr):null);
   if(du&&!frag((du.von===S.me?'Diesen Beleg hast du vielleicht schon eingereicht: ':'Diesen Beleg hat vielleicht schon jemand anderes eingereicht: ')+eur(sum)+' bei „'+(du.von===S.me?du.empf:(x.empf||'').trim())+'“ vom '+fd(du.rdat)+(du.von===S.me?' (Einreichung '+du.id+', '+du.st+')':'')+'. War das ein zweiter Einkauf? Dann trotzdem einreichen.'))return}
  const ko=x.korr?belVon(x.korr):null,kgr=(x.kgr||'').trim();if(ko&&!belKorrDarf(ko)){toast('Zu diesem Beleg gibt es schon eine neuere Fassung oder er ist abgeschlossen.');return}if(ko&&!kgr){toast('Bitte kurz eintragen, was korrigiert wurde.');return}
  // Gage schon bar aus einer Kasse des Abends gezahlt: Die Bürokasse ist nicht betroffen
  const abBar=(b=>{const g=belGageDeal(b),k=g&&KASSE[b.teile[0].va];return !!(g&&belVonBand(b,g.d)&&k&&k.bez&&Object.values(k.bez).some(z=>z&&z.am))})({betrag:sum,rdat:x.rdat||HEUTE,empf:x.empf,bez:x.bez,teile:x.teile});
  if(x.bez==='Barkasse'&&!abBar&&!(ko&&ko.bez==='Barkasse'?kbTauschOk(x.rdat||HEUTE,sum,ko):kbMinusOk(x.rdat||HEUTE,sum)))return
  const bNeu={id:belId++,n:x.n.trim(),betrag:sum,teile:x.teile.map(y=>({zweck:y.zweck,va:y.va,b:+y.b})),bez:x.bez,rdat:x.rdat||HEUTE,empf:(x.empf||'').trim(),datei:x.datei,url:x.url||'',typ:x.typ||'',pos:x.pos,von:S.me,am:HEUTE.slice(8,10)+'.'+HEUTE.slice(5,7)+'.',st:'zu prüfen',aufgabe:x.aufgabe||null};
  if(ko){if(!belKorrAblegen(bNeu,ko.id,kgr))return;S.bel=null;toast('Korrektur ist bei Finanzen. Die alte Fassung bleibt im Verlauf.');render();return}
  BEL.push(bNeu);let msg='Beleg ist bei Finanzen'+(x.datei?'':' (Quittung fehlt)')+'.';{const g=belGageDeal(bNeu);if(g&&belVonBand(bNeu,g.d)){belIstGage(bNeu,g);msg+=' Er zählt als Rechnung der Band zum Deal.'}}{const rd=x.rdat||HEUTE;if(x.bez==='Barkasse'&&kbZu(rd.slice(0,7)))msg+=' Der '+monN(rd.slice(0,7))+' ist im Kassenbuch schon abgeschlossen. Der Bon kommt deshalb mit Datum '+fd(kbTag(rd))+' als „nachträglich“ hinein.'}(x.tagp||[]).forEach(s=>{const p=ZP[s.n];if(!p)return;p.hist=(p.hist||[p.preis]).concat(s.pr).slice(-3);p.preis=Math.round(p.hist.reduce((a,b)=>a+b,0)/p.hist.length*100)/100});if((x.tagp||[]).length)msg+=' Tagespreise sind im Schnitt.';if(x.ekId){const i=EK.findIndex(y=>y.id===x.ekId);if(i>=0){msg='Gekauft. '+msg+ekZurueck(EK[i]);EK.splice(i,1)}}
  if(x.ekIds){let z='';x.ekIds.forEach(id=>{const i=EK.findIndex(y=>y.id===id);if(i>=0){z+=ekZurueck(EK[i]);EK.splice(i,1)}});msg='Gekauft ('+x.ekIds.length+' Sachen, ein Beleg). '+msg+z;S.ekSel=[]}
  if(x.aufgabe){const t=A.find(y=>y.id===x.aufgabe);if(t)logA(t,'Eingekauft: '+x.n+', '+eur(sum))}S.bel=null;toast(msg);render()}
 else if(d.form==='ekauf'){const n=(val('ka-n')||'').trim();if(!n)return;EK.push({id:ekId++,n,m:Math.max(1,+val('ka-m')||1),grund:'für die Aufgabe „'+a.t+'“',b:a.b,quelle:'Aufgabe',aufgabe:a.id,zweck:a.ks&&a.ks!=='–'?a.ks:'',va:vaVon(a),o:'',von:S.me,am:HEUTE.slice(8,10)+'.'+HEUTE.slice(5,7)+'.'});
  logA(a,'Einkauf eingetragen: '+n);S.form='';toast('Steht auf der Einkaufsliste.');render()}
 else if(d.form==='ekneu'){EK.push({id:ekId++,n:val('ek-n'),m:Math.max(1,+val('ek-m')||1),grund:(val('ek-g')||'').trim()||'gebraucht',b:val('ek-b')||'',quelle:'eingetragen',frist:val('ek-frist')||'',o:'',von:S.me,am:'19.11.',zweck:zg()==='projekt'?((pp().proj||[])[0]||''):undefined});toast('Steht auf der Einkaufsliste.');render()}
 else if(d.form==='nwneu')nwSubmit(val);
 else if(d.form==='pb')pbSubmit(f);
 else if(d.form==='ehrp'||d.form==='ehrauf')ehrSubmit(d,val);
 else if(d.form==='ext'){if(!(document.getElementById('ex-ok')||{}).checked){toast('Bitte erst fragen, ob die Person einverstanden ist, und dann das Häkchen setzen.');return}
  EX.push({id:Math.max(0,...EX.map(x=>x.id))+1,n:val('ex-n'),f:val('ex-f'),k:val('ex-k'),kond:val('ex-c')||'nach Absprache',notiz:val('ex-o'),ok:{von:S.me,am:now()}});toast('Hinzugefügt.');render()}
 else if(d.form==='eap'){if(!darfIn('fi'))return;const pk=(val('eap-p')||'').split(':'),x=eapObj(pk[0],pk[1]),nm=x?eapName(x):'',b=Math.round(+val('eap-b')*100)/100,va=val('eap-va'),zw=val('eap-zw'),w=val('eap-w');
  if(!x||!(b>0)||!FIN[va]){toast('Bitte Person und Betrag eintragen.');return}
  const a=fpNichtArt(zw,'Ehrenamtspauschale');if(a){const hi=(FP[zw].st||{}).nichtH;toast('Der Geldgeber zahlt keine '+a+'. Diese Pauschale bitte nicht auf das Projekt buchen.'+(hi?' Hinweis vom Geldgeber: '+hi:''));return}
  const i=Object.keys(FP).indexOf(zw),fpos=i>=0?val('eap-pos-'+i):'',bar=w==='bar';
  if(!bar&&!x.iban){toast('Für die Überweisung fehlt die IBAN von '+nm+(/\.$/.test(nm)?'':'.')+' Bitte bei der Person eintragen: '+(pk[0]==='p'?'Einstellungen › Zugänge':'Mehr › Externe und Ehrenamtliche')+'.');return}
  // Heute schon genauso gebucht (Doppelklick, Quittung noch einmal gebraucht): nicht noch einmal buchen, die vorhandene Quittung zeigen (Befund 85, 31.12.2026)
  {const da=BEL.find(y=>y.eap&&y.eap.q===pk[0]&&y.eap.id===x.id&&y.eap.w===w&&y.rdat===HEUTE&&Math.abs(y.betrag-b)<0.005&&y.teile[0].va===va&&y.teile[0].zweck===zw&&(y.teile[0].fpos||'')===fpos&&y.st==='geprüft');
   if(da){toast('Diese Pauschale ist heute schon gebucht (Einreichung '+da.id+'), es wurde nichts doppelt gebucht.'+(bar?' Hier ist die Quittung noch einmal.':''));if(bar){S.eapQ=da.id;go('eapq')}return}}
  // Nr. 17 (Özkan 20.12.2026, a): über der Jahresgrenze nachfragen
  {const j=HEUTE.slice(0,4),bis=BEL.filter(y=>y.eap&&y.eap.q===pk[0]&&y.eap.id===x.id&&(y.rdat||'').slice(0,4)===j&&y.st!=='abgelehnt').reduce((s,y)=>s+y.betrag,0);
   if(bis+b>EAP_MAX&&!frag(nm+' hat '+j+' schon '+eur(bis)+' Ehrenamtspauschale bekommen. Mit '+eur(b)+' wären es '+eur(bis+b)+', mehr als die steuerfreien '+eur(EAP_MAX)+' im Jahr. Der Teil darüber ist für die Person steuerpflichtig. Trotzdem buchen?'))return}
  // Nr. 18: bar auszahlen nur mit Rückfrage, wenn die Büro-Kasse dadurch ins Minus fällt
  if(bar&&!kbMinusOk(HEUTE,b))return;
  const be={id:belId++,n:'Ehrenamtspauschale '+nm,betrag:b,teile:[{zweck:zw,va,b,kat:'Ehrenamtspauschale',fpos}],bez:bar?'Barkasse':'Überweisung (Rechnung)',rdat:HEUTE,empf:nm,datei:'',von:S.me,am:HEUTE.slice(8,10)+'.'+HEUTE.slice(5,7)+'.',st:'geprüft',prVon:S.me,prAm:now(),kat:'Ehrenamtspauschale',eap:{q:pk[0],id:x.id,w},konto:bar?null:{inh:x.kinh||nm,iban:x.iban}};
  BEL.push(be);FIN[va].push({art:'Ausgabe',p:'Ehrenamtspauschale: '+nm,b,bel:be.id,q:'Ehrenamtspauschale, Einreichung '+be.id+', '+(bar?'bar, Quittung mit Unterschrift':'per Überweisung')+', '+zw+(fpos?', Position '+fpos:'')});
  toast('Gebucht: '+zahl(b)+' € Ehrenamtspauschale für '+nm+(/\.$/.test(nm)?'':'.')+(bar?' Quittung drucken, bar auszahlen und unterschreiben lassen.':' Steht jetzt unter „Rechnungen überweisen“.'));if(bar){S.eapQ=be.id;go('eapq')}else render()}
 else if(d.form==='wv'){a.wv=val('wv-d');a.wvText=val('wv-t');logA(a,'Wiedervorlage am '+fd(a.wv)+': '+a.wvText);S.form='';toast('Wiedervorlage gesetzt.');render()}
 else if(d.form==='htmeld'){const t=(val('htm-t')||'').trim();if(!t)return;
 // Während des Einsatzes erfährt es auch, wer den Abend leitet (Testabend 01.01.2027)
 const ei=A.find(a=>isEinsatz(a)&&a.p===S.me&&a.z==='zugesagt'&&(a.datum===HEUTE||a.datum===dPlus(HEUTE,-1)&&a.bis<a.von)),vg=ei&&A.find(x=>x.id===ei.parent),an=vg&&vg.p!==S.me?vg.p:'';if(vg)logA(vg,'Meldung: '+t);
 T({htAn:an,t:'Gemeldet: '+t,b:'ht',art:'Sonstiges',p:'',ersteller:S.me,htm:t,notiz:'Gemeldet von '+pn(S.me)+' ('+fd(HEUTE)+'). Wer sich kümmert, drückt „Ich mach das“.',log:[{p:S.me,t:'An die Haustechnik gemeldet',am:now()}]});
 toast('Danke, ist bei der Haustechnik angekommen.'+(an?' '+pn(an)+' bekommt einen Hinweis.':''));render()}
else if(d.form==='projauf'){const v=A.find(x=>x.id===+d.v);if(v&&pp().proj&&pp().proj.includes(v.ks)){T({t:val('pa-t-'+v.id),b:v.b,parent:v.id,ks:v.ks,p:S.me,von:S.me,frist:val('pa-d-'+v.id)||'',log:[{p:S.me,t:'Selbst angelegt',am:'19.11.'}]});toast('Aufgabe angelegt.')}render()}
 else if(d.form==='fpneu'){if(!fpAnlDarf())return;const n=(val('fn-n')||'').trim(),lc=n.toLowerCase();if(!n)return;
  if(KS.some(k=>k.toLowerCase()===lc||fpKurz(k).toLowerCase()===lc)){toast('Ein Projekt oder Topf (Kostenstelle) „'+n+'“ gibt es schon.');return}
  const von=val('fn-von')||'',bis=val('fn-bis')||'',num=id=>val(id)===''||val(id)==null?'':+val(id);if(von&&bis&&bis<von){toast('Das Ende des Zeitraums liegt vor dem Beginn.');return}
  const st={geber:(val('fn-g')||'').trim(),prog:(val('fn-pr')||'').trim(),az:(val('fn-az')||'').trim(),bescheid:val('fn-bd')||'',von,bis,art:val('fn-art')||'',foerd:num('fn-f'),zwf:num('fn-z'),nicht:[...e.target.querySelectorAll('input[name=fn-nicht]:checked')].map(x=>x.value),nichtH:(val('fn-nh')||'').trim()};
  if(st.foerd!==''&&st.zwf!==''&&st.foerd>st.zwf&&!frag('Der Förderbetrag ist höher als die zuwendungsfähigen Ausgaben. Trotzdem anlegen?'))return;
  KS.push(n);FP[n]={pos:[],vnw:'',st,verlauf:[{am:now(),p:S.me,t:'Angelegt'}]};S.fpNeu=false;S.fpK=n;toast('Förderprojekt „'+n+'“ angelegt. Jetzt die Positionen laut Finanzplan eintragen.');render()}
 else if(d.form==='fpedit'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k];if(!f)return;const grund=(val('fn-grund')||'').trim();if(!grund)return;
  const von=val('fn-von')||'',bis=val('fn-bis')||'',num=id=>val(id)===''||val(id)==null?'':+val(id);if(von&&bis&&bis<von){toast('Das Ende des Zeitraums liegt vor dem Beginn.');return}
  const alt=f.st||{},neu={geber:(val('fn-g')||'').trim(),prog:(val('fn-pr')||'').trim(),az:(val('fn-az')||'').trim(),bescheid:val('fn-bd')||'',von,bis,art:val('fn-art')||'',foerd:num('fn-f'),zwf:num('fn-z'),nicht:[...e.target.querySelectorAll('input[name=fn-nicht]:checked')].map(x=>x.value),nichtH:(val('fn-nh')||'').trim()};
  if(neu.foerd!==''&&neu.zwf!==''&&neu.foerd>neu.zwf&&!frag('Der Förderbetrag ist höher als die zuwendungsfähigen Ausgaben. Trotzdem speichern?'))return;
  const dif=Object.keys(FP_FELD).filter(x=>String(alt[x]==null?'':alt[x])!==String(neu[x])).map(x=>FP_FELD[x]+': '+fpWert(x,alt[x])+' → '+fpWert(x,neu[x]));
  if(!dif.length){toast('Nichts geändert.');return}
  if(!f.st0&&f.st)f.st0=Object.assign({},f.st);f.st=neu;(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:dif.join('; '),grund});S.fpEdit=null;toast('Stammdaten gespeichert ('+dif.length+(dif.length===1?' Änderung':' Änderungen')+').');render()}
 else if(d.form==='belkl'){const b=belVon(+d.id);if(!b||!darfIn('fi'))return;const g=(val('bkl-g')||'').trim();if(!g)return;
  if(b.st==='zu prüfen'){b.st='zur Klärung';b.kl={am:now(),p:S.me,grund:g};(b.verl=b.verl||[]).push({am:now(),p:S.me,t:'Zur Klärung gegeben: '+g});
   if(b.von&&b.von!==S.me)NA.unshift({id:++naNr,von:S.me,an:{alle:false,b:[],p:[b.von]},t:'Rückfrage zu deinem Beleg: '+b.n,text:'Finanzen hat eine Rückfrage zu deinem Beleg „'+b.n+'“ ('+eur(b.betrag)+', eingereicht '+b.am+'): '+g+(/[.!?]$/.test(g)?'':'.')+(b.hon?' Ist die Rechnung falsch, schick bitte eine korrigierte Fassung mit derselben Rechnungsnummer.':''),am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}});
   S.belKl=null;toast('Beleg zur Klärung gegeben.'+(b.von&&b.von!==S.me?' '+pn(b.von)+' hat eine Nachricht bekommen.':''));render()}
  else if(b.st==='zur Klärung'){b.st='zu prüfen';(b.verl=b.verl||[]).push({am:now(),p:S.me,t:'Geklärt: '+g});delete b.kl;S.belKl=null;toast('Geklärt. Der Beleg steht wieder bei „zu prüfen“.');render()}}
 else if(d.form==='belabl'){const b=BEL.find(x=>x.id===+d.id);if(!b||!['zu prüfen','zur Klärung'].includes(b.st))return;if(!darfIn('fi')){toast('Ablehnen darf nur Finanzen.');return}
  const a=val('bab-a'),g=(val('bab-g')||'').trim();if(a==='Sonstiges'&&!g){toast('Bitte kurz erklären, warum der Beleg abgelehnt wird.');return}const grund=a+(g?': '+g:'');
  const alt={st:b.st,kl:b.kl};b.st='abgelehnt';b.abl={am:now(),p:S.me,grund};delete b.kl;const vNeu={am:now(),p:S.me,t:'Abgelehnt: '+grund};(b.verl=b.verl||[]).push(vNeu);
  const kt=belAblKette(b);let kbNeu=null,kbAlt=null;if(b.bez==='Barkasse'){kbAlt=KB.find(x=>x.bel===b.id&&!x.storniert);if(kbAlt){const nr=kbNr();kbNeu={nr,d:kbTag(kbAlt.d),art:'storno',t:'Storno von Nr. '+kbAlt.nr+': '+kbAlt.t+' (Beleg abgelehnt)',c:-kbAlt.c,beleg:kbAlt.beleg,von:S.me,ref:kbAlt.nr};KB.push(kbNeu);kbAlt.storniert=nr}}
  let na=null;if(b.von&&b.von!==S.me){na={id:++naNr,von:S.me,an:{alle:false,b:[],p:[b.von]},t:'Beleg abgelehnt: '+b.n,text:'Finanzen hat deinen Beleg „'+b.n+'“ ('+eur(b.betrag)+', eingereicht '+b.am+') abgelehnt: '+grund+(/[.!?]$/.test(grund)?'':'.')+' Er wird nicht gebucht und nicht erstattet. Fragen bitte an Finanzen.',am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}};NA.unshift(na)}
  merke('Beleg abgelehnt: '+b.n,()=>{if(kbNeu&&!kbMinusOk(kbAlt.d,-kbAlt.c/100))return false;if(kt()===false)return false;b.st=alt.st;if(alt.kl)b.kl=alt.kl;delete b.abl;ausListe(b.verl,vNeu);if(kbNeu)kbWieder(kbAlt);if(na){const i=NA.indexOf(na);if(i>=0)NA.splice(i,1)}return true});
  S.belAbl=null;toastUndo('Beleg abgelehnt.'+(kbNeu?' Im Kassenbuch steht die Storno-Zeile Nr. '+kbNeu.nr+'.':'')+(na?' '+pn(b.von)+' hat eine Nachricht bekommen.':''));render()}
 else if(d.form==='hvsto'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k],v=f&&(f.hv||[])[+d.j];if(!v)return;if(v.storno){toast('Dieser Vertrag ist schon storniert.');return}const grund=(val('hv-sg')||'').trim();if(!grund)return;
  if(!frag('Honorarvertrag „'+v.leist+'“ von '+pn(v.p)+' stornieren? Er bleibt sichtbar, gilt aber nicht mehr. Neue Rechnungen darauf sind dann nicht möglich.'))return;
  v.storno={am:now(),p:S.me,grund};(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Honorarvertrag storniert: '+pn(v.p)+', '+v.leist+', '+hvFd(v.von)+' bis '+hvFd(v.bis)+', '+(v.art==='satz'?v.einh+' '+v.einhArt+' × '+eur(+v.satz)+' = ':'Pauschale ')+cent(hvSum(v))+', Position: '+(v.pos||'keine')+', Rechnung: '+v.rh+', zugeordnete Rechnung: '+(BEL.filter(b=>b.hon&&b.hon.hv===v.id).map(b=>'Nr. '+(b.hon.nr||'?')+' ('+eur(b.betrag)+', '+b.st+')').join('; ')||'keine'),grund});delete v.nachtrag;S.hvSto=null;const nr=hvStoRechnungen(v,grund);toast('Honorarvertrag storniert.'+(nr?' '+nr+(nr>1?' offene Rechnungen stehen':' offene Rechnung steht')+' jetzt unter „Zur Klärung“.':''));render()}
 else if(d.form==='hvkorr'){const n=x=>val(x)===''?'':+val(x);if(hvKorrSpeichern(fpListe()[+d.k],+d.j,{p:val('hk-p'),leist:(val('hk-l')||'').trim(),von:val('hk-von')||'',bis:val('hk-bis')||'',rh:val('hk-rh'),pos:val('hk-pos')||'',art:val('hk-art'),betrag:n('hk-b'),satz:n('hk-s'),einh:n('hk-e'),einhArt:val('hk-ea')},(val('hk-g')||'').trim()))render()}
 else if(d.form==='hvneu'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k];if(!f)return;if(fpNichtL(f).includes('Honorare')){toast('Der Geldgeber zahlt keine Honorare. Kein Honorarvertrag in diesem Projekt.');S.hvNeu=null;render();return}const p=val('hv-p'),leist=(val('hv-l')||'').trim(),von=val('hv-von')||'',bis=val('hv-bis')||'',art=val('hv-art');
  const v={id:'hv'+(hvId++),p,leist,von,bis,art,betrag:val('hv-b')===''?'':+val('hv-b'),satz:val('hv-s')===''?'':+val('hv-s'),einh:val('hv-e')===''?'':+val('hv-e'),einhArt:val('hv-ea'),pos:val('hv-pos')||'',rh:val('hv-rh'),am:now(),pv:S.me,kuenst:!!(document.getElementById('hv-kue')||{}).checked};
  if(!p||!leist)return;{const er=val('hv-ers')||'',kd=hvErsKand(f,p);if(kd.length&&!er){toast('Für '+pn(p)+' gibt es einen stornierten Vertrag. Bitte wählen, ob der neue ihn ersetzt.');return}
   if(er&&er!=='nein'){if(!kd.some(o=>o.id===er)){toast('Der stornierte Vertrag gehört zu einer anderen Person. Bitte die Auswahl prüfen.');return}v.ersetzt=er;const g=hvVerbraucht(v);if(g>hvSum(v)&&!frag('Auf den alten Vertrag sind schon '+cent(g)+' freigegeben oder bezahlt, der neue liegt mit '+cent(hvSum(v))+' darunter. Trotzdem speichern?'))return}}
  if(bis<von){toast('Das Vertragsende liegt vor dem Beginn.');return}
  if(art==='pauschal'&&!(v.betrag>0)){toast('Bitte die Pauschale eintragen.');return}if(art==='satz'&&!(v.satz>0&&v.einh>0)){toast('Bitte Satz und Anzahl der Einheiten eintragen.');return}
  const st=f.st||{};if(((st.von&&von<st.von)||(st.bis&&bis>st.bis))&&!frag('Der Vertrag liegt teilweise außerhalb des Bewilligungszeitraums. Ausgaben außerhalb sind meist nicht förderfähig. Trotzdem speichern?'))return;
  // Nr. 29 (Özkan 20.12.2026, a): zweiter Vertrag im gleichen Zeitraum oder Summe über dem Budget der Position → Rückfrage
  {const ov=(f.hv||[]).find(o=>!o.storno&&o.p===p&&(o.von||'')<=(bis||'9999')&&(von||'')<=(o.bis||'9999'));
   if(ov&&!frag('Für '+pn(p)+' gibt es in diesem Zeitraum schon einen Vertrag: „'+ov.leist+'“, '+hvFd(ov.von)+' bis '+hvFd(ov.bis)+'. Je Honorarkraft und Projekt gilt normalerweise ein Vertrag. Trotzdem einen zweiten anlegen?'))return;
   const u=hvUeber(f,v);if(u&&(hvBudgetStopp(u)||!frag(u+' Bitte Betrag prüfen. Trotzdem speichern?')))return}
  (f.hv=f.hv||[]).push(v);(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Honorarvertrag angelegt: '+pn(p)+', '+leist+', '+cent(hvSum(v))+(v.ersetzt?'. Ersetzt den stornierten Vertrag „'+hvFind(v.ersetzt).v.leist+'“':'')});S.hvNeu=null;toast('Honorarvertrag für '+pn(p)+' gespeichert ('+cent(hvSum(v))+').');render()}
 else if(d.form==='fpmit'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k];if(!f)return;const b=+val('fm-b'),am=val('fm-am')||'';if(!(b>0)||!am)return;if(am>HEUTE){toast('Das Datum liegt nach heute. Bitte prüfen.');return}
  const m={am,b,art:val('fm-art'),notiz:(val('fm-n')||'').trim(),p:S.me,erf:now()};(f.mittel=f.mittel||[]).push(m);const dop=mitDoppel(m);mitBuch(k,m);(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Zahlung vom Geldgeber: '+m.art+', '+cent(Math.round(b*100))+' am '+hvFd(am)});
  const su=f.mittel.reduce((s,x)=>s+x.b,0),fo=f.st&&+f.st.foerd;S.fpMit=null;toast('Gespeichert, auch unter Finanzen als Zuschuss.'+(dop?' Achtung: Dort steht schon ein Zuschuss über '+eur(dop.b)+(dop.zd?' vom '+hvFd(dop.zd):'')+'. Ist es dieselbe Zahlung, bitte den alten Eintrag stornieren.':'')+(fo&&su>fo?' Achtung: Insgesamt '+eur(su)+' erhalten, mehr als der Förderbetrag ('+eur(fo)+').':''));render()}
 else if(d.form==='fpabs'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k];if(!f)return;const am=val('fa-am'),j=+val('fa-j')||5;if(!am)return;if(am>HEUTE){toast('Das Datum der Einreichung liegt in der Zukunft. Bitte ein Datum bis heute wählen.');return}
  const off=fpOffen(k),nw=A.filter(t=>t.fproj===k&&open(t));if(off.length&&regel('zu')){toast('Noch offen: '+off.join('; ')+'. Abschließen geht erst, wenn alles erledigt ist.');return}
  const bis=(+am.slice(0,4)+j)+am.slice(4),fdA=x=>x.split('-').reverse().join('.');
  if(!frag('„'+fpKurz(k)+'“ '+(off.length?'trotzdem abschließen? Noch offen: '+off.join('; ')+'.':'abschließen?')+' Danach lässt es sich nur noch lesen und taucht nicht mehr als Topf (Kostenstelle) für neue Belege auf. Aufbewahren bis '+fdA(bis)+'.'))return;
  nw.forEach(t=>{t.fs='erledigt';logA(t,'Von selbst erledigt: Projekt abgeschlossen, Nachweis eingereicht am '+fdA(am))});
  f.ab={am,bis,j,p:S.me,auf:nw.map(t=>t.id)};(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Abgeschlossen: Nachweis eingereicht am '+fdA(am)+', aufbewahren bis '+fdA(bis)+(off.length?'. Dabei noch offen: '+off.join('; '):'')});S.fpAbs=null;S.fpK='__ab';S.fpAbK=null;toast('„'+fpKurz(k)+'“ steht jetzt unter „Abgeschlossene“. Den Abschlussbericht findest du dort unter „Bericht / PDF“.'+(nw.length?' Die Aufgabe „'+nw[0].t+'“ ist erledigt.':''));render()}
 // Nr. 30 (F17 a): wieder öffnen nur mit Grund; die von selbst erledigte Aufgabe „Verwendungsnachweis“ geht wieder auf
 else if(d.form==='fpauf'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k],g=(val('fu-g')||'').trim();if(!f||!f.ab)return;if(!g){toast('Bitte den Grund eintragen.');return}
  A.filter(t=>(f.ab.auf||[]).includes(t.id)&&t.fs==='erledigt').forEach(t=>{t.fs='offen';logA(t,'Wieder offen: Projekt wieder geöffnet ('+g+')')});
  delete f.ab;(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Wieder geöffnet',grund:g});S.fpAuf=null;S.fpK=k;S.fpAbK=null;toast('„'+fpKurz(k)+'“ ist wieder geöffnet.');render()}
 else if(d.form==='fpplan'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],f=k&&FP[k];if(!f||f.ab)return;const anl=fpPlanNeu(k,f),grund=(val('fpp-g')||'').trim()||(anl?'Finanzplan angelegt':'');if(!grund){toast('Bitte den Grund der Änderung eintragen.');return}
  const dif=[],neu=[],eu=x=>x===''?'leer':eur(+x);
  f.pos.forEach((p,j)=>{const w=document.getElementById('fpp-w-'+j);if(w&&w.checked&&!fpPosFest(k,p)){dif.push('Position entfernt: '+p.n+' ('+eu(p.b)+')');return}
   const v=String(val('fpp-b-'+j)||'').trim(),nb=v===''?'':Math.max(0,Math.round(+v*100)/100);if(String(nb)!==String(p.b))dif.push(p.n+': '+eu(p.b)+' → '+eu(nb));neu.push(Object.assign({},p,{b:nb}))});
  const n=(val('fpp-n')||'').trim();if(n){const art=val('fpp-a')||'',b=Math.max(0,Math.round((+val('fpp-nb')||0)*100)/100);
   if(!art){toast('Bitte die Art der neuen Position wählen.');return}if(fpNichtL(f).includes(art)){toast('Der Geldgeber zahlt keine '+art+'. Diese Position gehört nicht in den Finanzplan.');return}
   if(neu.some(p=>p.n.toLowerCase()===n.toLowerCase())){toast('Die Position „'+n+'“ gibt es schon.');return}neu.push({n,b,art});dif.push('Neue Position: '+n+' ('+art+', '+eur(b)+')')}
  if(!dif.length){toast('Nichts geändert.');return}
  const zwf=fpZwf(f),sum=neu.reduce((s,p)=>s+(+p.b||0),0),ab=zwf!=null&&Math.abs(sum-zwf)>0.004;
  const wird=anl&&ab&&sum<zwf;
  if(ab&&!wird&&!frag('Der Finanzplan ergibt danach '+eur(sum)+'. Laut Bescheid sind '+eur(zwf)+' zuwendungsfähig. Trotzdem speichern? Die Abweichung steht dann im Verlauf.'))return;
  const alt=f.pos;f.pos=neu;(f.verlauf=f.verlauf||[]).push({am:now(),p:S.me,t:'Finanzplan: '+dif.join('; ')+(ab?' (Summe jetzt '+eur(sum)+', laut Bescheid '+eur(zwf)+')':''),grund});S.fpPlan=null;
  merke('Finanzplan geändert: '+fpKurz(k),()=>{f.pos=alt;f.verlauf.push({am:now(),p:S.me,t:'Finanzplan: Änderung rückgängig gemacht',grund:'Rückgängig'});return true},()=>JSON.stringify(f.pos));
  toastUndo('Finanzplan gespeichert ('+dif.length+(dif.length===1?' Änderung':' Änderungen')+')'+(wird?'. Bis zum Bescheid fehlen noch '+eur(zwf-sum):ab?'. Achtung: weicht vom Bescheid ab':'')+'.');render()}
 else if(d.form==='fppos'){if(!fpAnlDarf())return;const k=fpListe()[+d.k],n=(val('fpn-'+d.k)||'').trim(),b=+val('fpb-'+d.k)||0,art=val('fpa-'+d.k)||'';if(!n)return;if(!art){toast('Bitte die Art der Position wählen.');return}
  if(fpNichtL(FP[k]).includes(art)){const hi=(FP[k].st||{}).nichtH;toast('Der Geldgeber zahlt keine '+art+'. Diese Position gehört nicht in den Finanzplan.'+(hi?' Hinweis vom Geldgeber: '+hi:''));return}
  if(FP[k].pos.some(p=>p.n.toLowerCase()===n.toLowerCase())){toast('Die Position „'+n+'“ gibt es schon.');return}FP[k].pos.push({n,b,art});toast('Position „'+n+'“ hinzugefügt.');render()}
 else if(d.form==='honrech'){const b=+val('hr-b'),fl=document.getElementById('hr-datei'),dt=fl&&fl.files&&fl.files[0]?fl.files[0].name:'';if(!dt){toast('Bitte die Rechnung als PDF oder Foto anhängen. Ohne sie kann Finanzen nicht zahlen.');return}
  if((pp().proj||[]).length&&!projOffen().length){toast('Dein Auftrag ist abgeschlossen. Neue Rechnungen dafür bitte direkt mit Finanzen klären.');return}
  const pl=projOffen(),hw=val('hr-hv')||'',hx=hw.slice(0,3)==='hv:'?hvFind(hw.slice(3)):null,pj=hx?hx.k:hw.slice(0,3)==='pj:'?hw.slice(3):pl.length>1?val('hr-proj'):(pl[0]||'–');if(!pj){toast('Bitte wählen, wofür die Rechnung ist.');return}
  if(ksZu(pj)){toast('„'+fpKurz(pj)+'“ ist abgeschlossen. Neue Rechnungen dafür bitte direkt mit Finanzen klären.');return}
  if(val('hr-dat')>HEUTE){toast('Das Rechnungsdatum liegt nach heute. Bitte prüfen.');return}
  const nr=(val('hr-nr')||'').trim(),alt=BEL.find(x=>x.von===S.me&&x.hon&&x.st!=='ersetzt'&&(x.hon.nr||'').trim().toLowerCase()===nr.toLowerCase());
  if(alt&&!belOffen(alt)){toast('Rechnung Nr. '+nr+' hat Finanzen schon übernommen (eingereicht '+alt.am+'). Eine Korrektur geht nur über Finanzen, bitte dort melden.');return}
  if(alt&&!frag('Rechnung Nr. '+nr+' hast du schon am '+alt.am+' eingereicht ('+eur(alt.betrag)+', Status: '+alt.st+'). Die neue Fassung als Korrektur einreichen? Die alte wird dann ersetzt und nicht bezahlt.'))return;
  if(alt&&alt.hon&&alt.hon.hv&&!hx&&!frag('Die alte Fassung war einem Vertrag zugeordnet. Die Korrektur wirklich ohne Vertrag schicken?'))return;
  if(hx&&hx.v.storno){toast('Dieser Vertrag ist storniert. Bitte mit Finanzen klären, wofür die Rechnung ist.');return}
  if(hx){const v=hx.v,g=hvSum(v),ab=hvAbger(v,alt),c=Math.round(b*100);
   if(ab+c>g&&!frag('Diese Rechnung geht über deinen Vertrag hinaus: Vertrag '+cent(g)+', bisher abgerechnet '+cent(ab)+', diese Rechnung '+cent(c)+'. Das sind '+cent(ab+c-g)+' zu viel. Finanzen zahlt in der Regel nur bis zum Vertragsbetrag. Trotzdem schicken?'))return;
   if(v.von&&val('hr-dat')<v.von&&!frag('Das Rechnungsdatum liegt vor dem Vertragsbeginn ('+hvFd(v.von)+'). Stimmt das Datum? Trotzdem schicken?'))return}
  const am=HEUTE.slice(8,10)+'.'+HEUTE.slice(5,7)+'.',neu={id:belId++,n:'Honorarrechnung Nr. '+nr+' ('+pn(S.me)+')',betrag:b,teile:[{zweck:pj,va:VERANST[VERANST.length-1],b}],bez:'Überweisung (Rechnung)',rdat:val('hr-dat'),empf:pn(S.me),datei:dt,von:S.me,am,eingang:HEUTE,st:'zu prüfen',hon:{nr,dat:val('hr-dat'),zr:val('hr-zr'),proj:pj}};
  if(hx){neu.hon.hv=hx.v.id;if(hx.v.pos)neu.teile[0].fpos=hx.v.pos}
  if(alt){belErsetzen(neu,alt,alt.kl?'nach Rückfrage: '+alt.kl.grund:'');neu.n+=' – Korrektur';neu.vorher=(alt.vorher||[]).concat([{am:alt.am,betrag:alt.betrag,datei:alt.datei}])}BEL.push(neu);toast((alt?'Korrektur an Finanzen geschickt. Die alte Fassung ist ersetzt.':'Rechnung an Finanzen geschickt.')+(hx?' Zugeordnet zum Vertrag „'+hx.v.leist+'“'+(hx.v.pos?', gebucht auf '+hx.v.pos:'')+'.':''));render()}
 else if(d.form==='fahrt'){const k1=+val('fb-k1'),k2=+val('fb-k2');if(k2<k1){toast('km Ende ist kleiner als km Start.');return}
  FB.push({d:val('fb-d'),fz:+val('fb-fz'),von:S.me,km1:k1,km2:k2,zweck:val('fb-z')});toast('Fahrt eingetragen.');render()}
 else if(d.form==='inv'){const x=INV.find(i=>i.id===+val('iv-x')),dd=val('iv-d'),z=val('iv-z'),am=x.res.filter(r=>r.d===dd);
  // 12.12.2026: auch Verliehenes zählt (Verleih-Maske)
  const vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(x,dd):0;if(vl&&am.length+vl>=invDa(x)){S.invMsg='<strong>Verliehen:</strong> '+esc(x.n)+' ist am '+fd(dd)+' '+esc(vlBelegtText(x,dd,dd).join(', ')).replace(/\.?$/,'.');render();return}
  if(x.st==='reparatur'){S.invMsg='<strong>In Reparatur:</strong> '+esc(x.n)+' ist gerade nicht verfügbar.';render();return}
  if(am.length>=invDa(x)){S.invMsg='<strong>Schon belegt:</strong> '+esc(x.n)+' ist am '+fd(dd)+' reserviert'+(resFremd(am[0])?'. Bitte sprich das Team an.':' für „'+esc(vaT(am[0].z))+'“. Sprich dich mit '+esc(pn(am[0].p))+' ab.');render()}
  else{const rb=val('iv-rb');x.res.push(Object.assign({d:dd,z,p:S.me},rb&&E[+rb]&&E[+rb].d===dd?{rb:+rb}:{}));S.invMsg='';toast('Reserviert: '+x.n+', '+fd(dd));render()}}
 else if(d.form==='abgeben'&&a)gebAb([a]);
 else if(d.form==='abgebenalle'&&a)gebAb(meineHier(a));
 else if(d.form==='stzende'){const a=A.find(x=>x.id===+d.id),t=val('se-'+d.id);if(!a||a.p!==S.me||!t||!a.stz||!a.stz.an)return;const p=zFertig(a,t);if(p==null)return;stempeln(a,'ab',t,true,p)}
 else if(d.form==='absage'){modHolen();const w=new Set([...document.querySelectorAll('.ab-x:checked')].map(x=>x.value)),e=a.ev!=null?E[a.ev]:null,rb=e&&rbVon(e),
   // 31.12.2026 (M13, M14): „Anfrage absagen“ in der Aufgabe sagt denselben Truck-Einsatz ab; mit dem Truck gehen seine Aufgaben, Reservierungen und Einkäufe
   ftA=E.filter(x=>x.anfA===a.id&&!x.weg&&x.st!=='abgesagt'),ft=ftA.length?ftA:w.has('ft')||modAus('ft')?E.filter(x=>x.b==='ft'&&x.anf===a.id&&!x.weg&&x.st!=='abgesagt'):[],ftV=ft.map(vaId),
   kids=[...new Set((w.has('kids')?A.filter(x=>x.parent===a.id&&open(x)):[]).concat(A.filter(x=>x!==a&&open(x)&&ft.some(f=>x.id===f.anfA||aufgEv(x)===f))))],
   iv=(w.has('inv')||!invAn()?absInv(a):[]).concat(INV.flatMap(x=>(x.res||[]).filter(z=>ftV.includes(z.z)).map(z=>({x,z})))).filter((o,i,L)=>L.findIndex(q=>q.z===o.z)===i),
   ftE=EK.filter(x=>x.quelle==='Foodtruck'&&ftV.includes(x.va)),ftK=ftV.filter(v=>FTK[v]).map(v=>[FTK[v],FTK[v].ek,FTK[v].ekListe,FTK[v].res]),
   ge=w.has('geld')?absGeld(a):'',alt={fs:a.fs,gr:a.grund,e:e&&e.st,rb:rb&&rb.st,k:kids.map(x=>[x,x.fs]),ft:ft.map(x=>[x,x.st,x.weg,x.antwVon])};let naNeu=null,naFt=null;
  a.fs='abgesagt';a.grund=(val('ab-g')||'').trim();logA(a,a.grund?'Abgesagt: '+a.grund:'Abgesagt');const mit=[];
  if(e&&w.has('ev')){e.st='abgesagt';mit.push('Termin')}if(rb&&w.has('rb')){rb.st='abgesagt';mit.push('Raum')}
  if(kids.length){const ps=new Set();kids.forEach(x=>{x.fs='abgesagt';logA(x,'Abgesagt mit „'+a.t+'“');if(x.datum)[x.p].concat(x.mit||[]).filter(p=>p&&p!==S.me).forEach(p=>ps.add(p))});mit.push(kids.length+' Teilaufgaben');
   if(ps.size)NA.unshift(naNeu={id:++naNr,von:S.me,an:{alle:false,b:[],p:[...ps]},t:'Abgesagt: '+a.t,text:'„'+a.t+'“'+(e?' am '+fd(e.d):'')+' ist abgesagt'+(a.grund?' ('+a.grund+')':'')+'. Dein Einsatz dafür entfällt.',am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})}
  if(ft.length){ft.forEach(x=>{x.st='abgesagt';x.antwVon=S.me;if(ftA.length){x.weg=true;const pa=A.find(y=>y.id===x.anf);if(pa)logA(pa,'Foodtruck abgesagt von '+pn(S.me))}else{const t=A.find(y=>y.id===x.anfA);if(t&&!kids.includes(t))logA(t,'Abgesagt mit „'+a.t+'“')}});
   ftE.forEach(x=>ausListe(EK,x));ftK.forEach(([k])=>{k.ek=null;k.ekListe=null;k.res=null});
   if(!modAus('ft')){mit.push('Foodtruck');if(!ftA.length)NA.unshift(naFt={id:++naNr,von:S.me,an:{alle:false,b:['ft'],p:[]},t:'Foodtruck abgesagt: '+a.t,text:'„'+a.t+'“'+(e?' am '+fd(e.d):'')+' ist abgesagt'+(a.grund?' ('+a.grund+')':'')+'. Der Foodtruck wird nicht gebraucht.',am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})}}
  if(iv.length){iv.forEach(o=>o.x.res.splice(o.x.res.indexOf(o.z),1));if(invAn())mit.push(iv.length===1?'1 Reservierung':iv.length+' Reservierungen')}
  const gT=ge?T({t:'Nach der Absage klären: '+a.t,b:'fi',frist:dPlus(HEUTE,7),ersteller:S.me,notiz:'Die Veranstaltung ist abgesagt. Schon gebucht oder vereinbart: '+ge+'. Bitte klären, was zurückkommt, was noch zu zahlen ist und ob ein Ausfallhonorar anfällt.'}):null;if(gT)mit.push('Aufgabe bei Finanzen');
  S.form='';merke('Abgesagt: '+a.t,()=>{if(gT&&(gT.p||gT.fs!=='offen')){toast('Die Aufgabe „'+gT.t+'“ ist schon in Arbeit und bleibt stehen. Bitte dort Bescheid geben.')}else if(gT)ausListe(A,gT);a.fs=alt.fs;a.grund=alt.gr;if(e)e.st=alt.e;if(rb)rb.st=alt.rb;alt.k.forEach(([x,f])=>{if(x.fs==='abgesagt')x.fs=f});alt.ft.forEach(([x,s,wg,av])=>{if(x.st==='abgesagt'){x.st=s;x.weg=wg;x.antwVon=av}});ftE.forEach(x=>{if(!EK.includes(x))EK.push(x)});ftK.forEach(([k,ek,l,r])=>{k.ek=ek;k.ekListe=l;k.res=r});ausListe(NA,naNeu);ausListe(NA,naFt);const zu=iv.filter(({x,z})=>{if(x.res.includes(z))return false;const vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(x,z.d):0;if(x.st==='reparatur'||x.res.filter(y=>y.d===z.d).length+vl>=invDa(x,1))return true;x.res.push(z);return false});if(zu.length)setTimeout(()=>toast('Die Absage ist zurückgenommen. Inzwischen vergeben und nicht mehr reserviert: '+[...new Set(zu.map(o=>o.x.n))].join(', ')+'.'));return true});
  toastUndo('Abgesagt'+(mit.length?' (mit '+mit.join(', ')+')':'')+'. Steht jetzt in der Übersicht für die Runde.');render()}
 else if(d.form==='ftadd'){const k=ftk(vaId(E[S.ftv])),g=gg(val('ft-add'));if(!g)return;k.gs.push({g:g.id,preis:g.preis,port:val('ft-port')||'',verk:''});toast(g.n+' steht auf der Speisekarte.');render()}
 else if(d.form==='gk'){const p=d.id||'neu',o={n:(val('gk-n-'+p)||'').trim(),k:val('gk-k-'+p),m:(val('gk-m-'+p)||'').trim(),vk:+val('gk-vk-'+p)||0,b:(val('gk-b-'+p)||'').trim(),zub:(val('gk-zub-'+p)||'').trim(),hin:(val('gk-hin-'+p)||'').trim(),zs:(val('gk-zs-'+p)||'').replace(/\s/g,'')};if(!o.n)return;
  let g=d.id&&gkG(d.id);if(g)Object.assign(g,o);else{g=Object.assign({id:gkId++,z:[],von:S.me},o);GK.push(g)}if(BOHNE.includes(g.k)&&g.lag===undefined)g.lag=lagAuto(g.n);
  S.form='';S.gkOffen=g.id;toast(d.id?'Gespeichert.':'„'+g.n+'“ steht auf der Karte.'+(BOHNE.includes(g.k)?'':' Jetzt die Zutaten eintragen.'));render();const el=document.querySelector('details[open]');if(el)el.scrollIntoView({block:'center'})}
 else if(d.form==='gkz'){const g=gkG(d.id),n=(val('gkz-n-'+g.id)||'').trim(),m=+val('gkz-m-'+g.id)||0;if(!n)return;g.z.push(m?{n,m,e:val('gkz-e-'+g.id),lag:lagAutoZ(n)}:{n,lag:lagAutoZ(n)});S.gkOffen=g.id;toast('Zutat ergänzt.');render()}
 else if(d.form==='lagfrei'){const n=(val('lf-n')||'').trim();if(!n)return;EK.push({id:ekId++,n,m:Math.max(1,+val('lf-m')||1),grund:'für die Bar',b:'bg',quelle:'eingetragen',o:'',von:S.me,am:now().split(',')[0]});toast('„'+n+'“ steht auf der Einkaufsliste.');render()}
 else if(d.form==='lag'){const n=(val('lag-n')||'').trim();if(!n)return;LAG.push({id:lagId++,n,pfand:0,mhd:'',charge:'',geb:(val('lag-g')||'').trim(),lf:(val('lag-l')||'').trim(),soll:val('lag-s')===''?'':+val('lag-s'),ist:'',e:val('lag-e'),ek:val('lag-ek')===''?'':+val('lag-ek'),st:val('lag-st')||'brutto',pst:'',stand:val('lag-ek')===''?'':now().split(',')[0]});toast(n+' steht in der Lagerliste.');render()}
 else if(d.form==='ftg'){const n=(val('ftg-n')||'').trim();if(!n)return;const g={id:gid++,n,preis:+val('ftg-p')||0,zut:[],inv:[]};GER.push(g);
  S.gOffen=g.id;const auf=document.getElementById('ftg-auf');if(auf&&auf.checked&&E[S.ftv])ftk(vaId(E[S.ftv])).gs.push({g:g.id,preis:g.preis,port:'',verk:''});
  toast('Gericht angelegt. Jetzt die Zutaten je Portion und das Inventar eintragen.');render();const el=[...document.querySelectorAll('details')].pop();if(el)el.open=true}
 else if(d.form==='ftx'){const k=ftk(vaId(E[S.ftv])),n=(val('ftx-n')||'').trim(),m=+val('ftx-m')||0;if(!n||!m)return;if(!k.extra)k.extra=[];k.extra.push({n,m,e:val('ftx-e'),k:val('ftx-k')});toast('„'+n+'“ steht als Extra auf der Einkaufsliste.');render()}
 else if(d.form==='ftzub'){const g=gg(d.g);g.zub=val('ftzub-'+g.id);S.gOffen=g.id;toast('Zubereitung gespeichert.');render()}
 else if(d.form==='ftze'){const g=gg(d.g),j=+d.j,ppp=+val('ftze-ppp')||0,m=+val('ftze-m')||0;if(!ppp&&!m){toast('Bitte die Menge je Portion oder die Portionen je Packung eintragen.');return}const n=g.zut[j].n;g.zut[j]=ppp?{n,ppp}:{n,m,e:val('ftze-e')};if(ppp&&!ZP[n])ZP[n]={pe:'Packung',preis:'',inh:'',inhE:'kg'};S.form='';S.gOffen=g.id;toast('Zutat geändert.');render()}
 else if(d.form==='ftgn'){const g=gg(d.g),n=(val('ftgn-n-'+g.id)||'').trim();if(!n)return;g.n=n;g.preis=+val('ftgn-p-'+g.id)||0;S.gOffen=g.id;toast('Name und Preis gespeichert.');render()}
 else if(d.form==='ftz'){const g=gg(d.g),n=val('ftz-n-'+g.id).trim(),ppp=+val('ftz-ppp-'+g.id)||0,m=+val('ftz-m-'+g.id)||0;if(!n)return;
  if(!ppp&&!m){toast('Bitte die Menge je Portion oder die Portionen je Packung eintragen.');return}
  g.zut.push(ppp?{n,ppp}:{n,m,e:val('ftz-e-'+g.id)});if(ppp&&!ZP[n])ZP[n]={pe:'Packung',preis:'',inh:'',inhE:'kg'};
  toast(ZP[n]&&ZP[n].preis?'Zutat ergänzt.':'Zutat ergänzt. Jetzt noch den Einkaufspreis eintragen.');render();const el=[...document.querySelectorAll('details')].find(x=>x.querySelector('[data-g="'+g.id+'"]'));if(el)el.open=true}
 else if(d.form==='fti'){const g=gg(d.g),id=+val('fti-x-'+g.id),n=+val('fti-m-'+g.id)||1,f=g.inv.find(x=>x[0]===id);if(f)f[1]=n;else g.inv.push([id,n]);toast('Inventar ergänzt.');render();const el=[...document.querySelectorAll('details')].find(x=>x.querySelector('[data-g="'+g.id+'"]'));if(el)el.open=true}
 else if(d.form==='zp'){const n=d.n,key=d.k,pe=val('zp-e-'+key),preis=+val('zp-p-'+key)||0,inh=+val('zp-i-'+key)||0;
  if(pe==='Packung'&&!inh){toast('Bitte eintragen, was in einer Packung ist (kg, Liter oder Stück).');return}
  const alt=ZP[n]||{},tg=!!(document.getElementById('zp-t-'+key)||{}).checked;ZP[n]={pe,preis,inh:pe==='Packung'?inh:'',inhE:pe==='Packung'?val('zp-ie-'+key):''};if(tg){ZP[n].tag=true;ZP[n].hist=alt.tag&&alt.preis===preis&&alt.hist?alt.hist:[preis]}S.form='';toast('Einkaufspreis gespeichert: '+zpTxt(n)+'. Gilt für alle Gerichte.');render()}
 else if(d.form==='vtwahl'&&a){const e=E[+val('vt-ev')];if(!e)return;a.ev=e.i;logA(a,'Mit Termin verknüpft: '+fd(e.d)+' '+e.t);toast('Verknüpft. Hier Mieter*in, Mietzins und Vertrag eintragen.');go('deal',{ev:e.i})}
 else if(d.form==='vtneu'&&a){const va=a.b==='va',o=val('vt-o'),t=(val('vt-t')||'').trim();if(!t)return;
  if(va){const x=vaDoppelt(t,val('vt-d'));if(x&&!frag(vaDoppeltFrage(x)))return}
  if(o&&raumStopp(nvKonflikt({o,d:val('vt-d'),von:val('vt-von')||'',bis:val('vt-bis')||''}),o))return;
  const e={cal:va?'va':'rb',d:val('vt-d'),von:val('vt-von')||'',bis:val('vt-bis')||'',t:va?t:(o?o+': ':'')+t,o,b:a.b,i:E.length};
  if(va)e.web=false;else{e.st='angefragt';e.miete=true}
  E.push(e);if(va)VA_E[vaId(e)]=e;a.ev=e.i;logA(a,'Termin angelegt und verknüpft: '+fd(e.d)+' '+e.t);
  toast('Termin im Kalender angelegt ('+(va?'Veranstaltungen':'Raumbelegung, angefragt')+') und mit der Aufgabe verknüpft.');go('deal',{ev:e.i})}
 else if(d.form==='packneu'&&a){const neu=(val('pk-t')||'').split(';').map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean).filter((t,i,l)=>l.findIndex(y=>y.toLowerCase()===t.toLowerCase())===i).filter(t=>!a.pack.some(p=>p.t.toLowerCase()===t.toLowerCase()));if(!neu.length){toast('Steht schon auf der Packliste.');return}neu.forEach(t=>a.pack.push({t,ok:false}));logA(a,'Packliste ergänzt: '+neu.join(', '));
  const cb=document.getElementById('pk-v'),v=a.vl&&VL.find(y=>y.id===a.vl);let m=neu.length>1?neu.length+' Sachen zur Packliste hinzugefügt.':'Zur Packliste hinzugefügt.';
  if(cb&&cb.checked&&v){const vn=neu.filter(t=>!v.items.some(i=>i.typ==='Packliste'&&i.t===t));vn.forEach(t=>v.items.push({typ:'Packliste',t,von:S.me}));if(vn.length)m=(neu.length>1?neu.length+' Sachen hinzugefügt':'Hinzugefügt')+', auch im Ablauf „'+v.name+'“.'}
  toast(m);render()}
 else if(d.form==='bei')beiSpeichern(d);
 else if(['prneu','prbe','prtask','prwieder'].includes(d.form))prSenden(d);
 else if(d.form==='ordn')ordnSpeichern(d);
 else if(d.form==='mg'){let m=MG.find(x=>x.id===S.mgEdit);const neu=!m;if(neu){m={id:Math.max(0,...MG.map(x=>x.id))+1,g:d.g};MG.push(m)}
  const aus=document.getElementById('mg-aus')?val('mg-aus'):(m.aus||'');if(aus&&aus<val('mg-seit')){if(neu)MG.pop();toast('Der Austritt liegt vor dem Beitritt. Bitte das Datum prüfen.');return}
  Object.assign(m,{name:val('mg-name').trim(),adr:val('mg-adr').trim(),mail:val('mg-mail').trim(),tel:val('mg-tel').trim(),seit:val('mg-seit'),aus});
  if(d.g==='foerder'&&!neu&&(m.summe!==(+val('mg-summe')||0)||m.iv!==val('mg-iv'))){const ab=val('mg-ab')||HEUTE;m.vor=(m.vor||[]).filter(x=>x.bis<ab);if(ab>m.seit)m.vor.push({bis:ab,summe:m.summe,iv:m.iv})}
  if(d.g==='foerder')Object.assign(m,{summe:+val('mg-summe')||0,iv:val('mg-iv')});else m.pos=val('mg-pos');
  const fr=mgFrei(m);if(!m.aus||m.aus>HEUTE)delete m.frei;if(fr&&fr.L.length)merke('Austritt '+m.name+': Aufgaben frei',()=>{fr.L.forEach(([a,st])=>aZurueck(a,st,'Austritt: Aufgabe zurück an '+fr.q.name));return true});
  S.form='';(fr&&fr.L.length?toastUndo:toast)((neu?'Angelegt.':aus&&aus<=HEUTE?'Gespeichert. Steht jetzt unter „Ehemalige“.':aus?'Gespeichert. Tritt am '+dLang(aus)+' aus.':'Gespeichert.')+(aus&&/vorstand|vorsitz/i.test(m.pos||'')?' War im Vorstand: bitte Nachfolge klären und dem Vereinsregister melden.':'')+(fr?(fr.L.length?' '+fr.L.length+(fr.L.length===1?' offene Aufgabe ist':' offene Aufgaben sind')+' wieder frei.':'')+' Bitte auch den Zugang zur App ändern.':''));render()}
 else if(d.form==='punkt'){const v=VL.find(x=>x.id===+d.v);v.items.push({typ:val('pt-typ-'+v.id),t:val('pt-text-'+v.id),von:S.me});toast('Ergänzt. Danke!');render()}
 else if(d.form==='aufgabe'){const art=val('na-art'),ein=['Einsatz','Theke'].includes(art),of=(document.getElementById('na-of')||{}).checked,dd=of?'':val('na-d');if(ein&&!dd){toast('Einsätze und Theke brauchen ein Datum. Bitte „ohne Frist“ abwählen und ein Datum eintragen.');return}
  const kriter=(val('na-k')||'').split(';').map(x=>x.trim()).filter(Boolean).map(t=>({t,ok:false}));
  const ti=(val('na-t')||'').trim();if(!ti){toast('Bitte eintragen: Was ist zu tun?');return}let nacht=false;
  if(ein){const v=val('na-von'),b=val('na-bis');if(!v||!b){toast('Bitte Von und Bis eintragen.');return}if(v===b){toast('Beginn und Ende sind gleich. Bitte die Zeiten prüfen.');return}
   nacht=b<v;const du=(zMin(b)-zMin(v)+1440)%1440;if(du>720&&!frag('Der Einsatz dauert dann '+zHm(du)+' Stunden ('+v+' bis '+b+' Uhr'+(nacht?' am nächsten Tag':'')+'). Stimmt das?'))return}
  const n=T({ersteller:S.me,p:d.ich?S.me:'',t:ti,b:d.b||val('na-b'),parent:d.parent?+d.parent:null,art,frist:dd,datum:ein?dd:'',von:ein?val('na-von'):'',bis:ein?val('na-bis'):'',kriterien:kriter});
  logA(n,'Angelegt');S.form='';toast((d.ich?'Angelegt. Steht unter „Meine Aufgaben“.':'Angelegt.')+(nacht?' Der Einsatz endet am nächsten Tag.':''));if(!d.parent)go('aufgabe',{a:n.id});else render()}
 else if(d.form==='dauer'){const t=(val('da-t')||'').trim();if(!t)return;dauer(t,val('da-b'),val('da-r'),{wt:val('da-wt'),md:Math.min(28,Math.max(1,+val('da-md')||1))});daErzeugen();toast('Daueraufgabe angelegt. Nächstes Mal: '+fd(daNaechst(DA[DA.length-1]))+'.');render()}
 else if(d.form==='neu'){const v=VL.find(x=>x.id===+val('nv-v')),dd=val('nv-d'),von=val('nv-von'),bis=val('nv-bis'),o=val('nv-o'),raum=raumAn().includes(o),name=(val('nv-t')||'').trim();
  const pub=nvPub(),rg=NV_REGEL[pub];if(!rg){toast('Bitte „Öffentlich“ oder „Privat“ wählen.');return}if(!v){toast('Bitte einen Ablauf wählen, z. B. „Konzert mit Band“.');return}
  if(!nvErlaubt(v)){toast(canSee(v.b)?'„'+v.name+'“ ist keine Veranstaltung. Bitte im Bereich „'+bb(v.b).name+'“ starten.':'„'+v.name+'“ dürfen nur Mitglieder von „'+bb(v.b).name+'“ starten.');return} // Nr. 05: Rechte beim Anlegen nochmal prüfen
  if(!name||!dd)return;if(!von||!bis||von===bis){toast(von&&von===bis?'Beginn und Ende sind gleich. Bitte die Zeiten prüfen.':'Bitte Beginn und Ende eintragen.');return}
  const andr=o==='anderer Ort'?[(val('nv-on')||'').trim(),(val('nv-ow')||'').trim()]:null;
  if(andr&&!andr[1]){toast('Bitte bei „Wo genau?“ eintragen, wo der Ort ist.');const x=document.getElementById('nv-ow');if(x)x.focus();return}
  const oA=andr?andr.filter(Boolean).join(', '):o;
  if(rg.kal==='va'){const x=vaDoppelt(name,dd);if(x&&!frag(vaDoppeltFrage(x)))return}
  if(raum&&(!f.dataset.trotz||regel('raum'))){const k=nvKonflikt({d:dd,o,von,bis});if(k.length){const w=document.getElementById('nv-warn');w.innerHTML=nvWarnHtml(k);w.scrollIntoView({block:'center'});return}}
  // Kalendereintrag nach Regel: Öffentlich → „Veranstaltungen“ (nicht auf der Webseite, bis freigegeben) + Raum vormerken; Privat → „Raumbelegung“, ohne Raum „Allgemein“
  let ev=null,kal='';const rbSt=v.b==='vm'?'angefragt':'optioniert',rbE=()=>{const x={cal:'rb',d:dd,von,bis,t:o+': '+name,o,st:rbSt,b:v.b,i:E.length,wer:S.me};if(v.b==='vm')x.miete=true;if(f.dataset.trotz&&f.dataset.grund)x.ausn={grund:f.dataset.grund,wer:S.me,am:now()};E.push(x);return x};
  if(rg.kal==='va'){ev={cal:'va',d:dd,von,bis,t:name,o:oA,web:false,b:v.b,i:E.length,wer:S.me};E.push(ev);VA_E[vaId(ev)]=ev;kal='„Veranstaltungen“';
   if(raum){const r0=rbE();if(ev)r0.va=ev.i;kal+=' und „Raumbelegung“ – '+ST[rbSt]}}
  else if(raum){ev=rbE();kal='„Raumbelegung“ – '+ST[rbSt]}
  else{ev={cal:'te',d:dd,von,bis,t:name,b:v.b,i:E.length,wer:S.me};if(oA)ev.o=oA;E.push(ev);kal='„Allgemein“'}
  const weg=t=>rg.ohne.some(re=>re.test(t))||(raum&&/^Ort festlegen/.test(t))||(/^Stromanschluss vor Ort/.test(t)&&v.items.some(i=>i.typ==='Schritt'&&/^Strom/.test(i.t))); // F3: Strom nicht doppelt fragen
  const par=T({ersteller:S.me,t:name,b:v.b,p:S.me,frist:dd,fs:'arbeit',notiz:rg.name+'. Angelegt aus dem Ablauf „'+v.name+'“.',pub,pack:v.items.filter(i=>i.typ==='Packliste').map(i=>({t:i.t,ok:false})),vl:v.id});
  if(ev)par.ev=ev.i;else par.zt={d:dd,von,bis};if(!par.pack.length)par.pack=null;logA(par,'Vorgang aus Ablauf „'+v.name+'“ angelegt'+(ev?'; Termin '+fd(dd)+' '+von+'–'+bis+' in '+kal:'')+(f.dataset.trotz&&f.dataset.grund?'; Raum trotz Belegung eingetragen, Grund: „'+f.dataset.grund+'“':''));
  v.items.filter(i=>(i.typ==='Schritt'||i.typ==='Anforderung')&&!weg(i.t)).forEach(i=>T({t:(i.typ==='Anforderung'?'Klären: ':'')+i.t,b:v.b,parent:par.id,frist:vlFrist(i,dd)}));
  // F1: Aufbau liegt vor dem Beginn, Abbau nach dem Ende (wie bei den Bausteinen), damit eine Person beides übernehmen kann
  const eZeit=t=>/abbau/i.test(t)?[bis,tPlus(bis,60)]:/aufbau/i.test(t)?[tPlus(von,-120),von]:[von,bis];
  v.items.filter(i=>i.typ==='Einsatz').forEach((i,j)=>{const ez=eZeit(i.t);const anz=pbAnzahl(f)('vl',j);if(anz<1)return;const tag=/abbau/i.test(i.t)?bstTag('abbau',ez[0],{von},dd):dd,k=T({t:i.t,b:v.b,parent:par.id,art:'Einsatz',bz:/abbau/i.test(i.t)?'abbau':/aufbau/i.test(i.t)?'aufbau':/einlass|kasse/i.test(i.t)?'kasse':/ton|technik/i.test(i.t)?'technik':'',datum:tag,von:ez[0],bis:ez[1],frist:tag,notiz:ez[0]===von&&ez[1]===bis?'Uhrzeit ist die Zeit der Veranstaltung. Bitte nach der Zeitleiste anpassen.':'Uhrzeit ist ein Vorschlag. Bitte nach der Zeitleiste anpassen.'});for(let n=anz;n>1;n--)pbKlon(k)});
  {const ks=[...f.querySelectorAll('input[name=bst]:checked')].map(x=>x.value);if(o)par.notiz+=' Ort: '+oA+'.';if(ks.length)bstAdd(par,ks,weg,pbAnzahl(f));
   // Neue Veranstaltung gleich in GEMA & KSK und Finanzen fuehren, sonst hat „Bei der GEMA anmelden“ kein Arbeitsfeld (Fund Oezkan 13.12.2026)
   if(ev&&ev.cal==='va'){const vn=vaId(ev);if(!VERANST.includes(vn)){VERANST.splice(Math.max(0,VERANST.length-1),0,vn);FIN[vn]=FIN[vn]||[]}if(!VD[vn])VD[vn]={gema:ks.includes('M'),setlist:ks.includes('M')?'offen':'nicht',gaeste:'',preis:'',ksk:ks.includes('Ü'),gtyp:'ohne',gage:'',kuenstler:''}}}
  if(v.b==='ft'){const w=((f.querySelector('#nv-ftw')||{}).value||'').trim();if(w){par.notiz+=' Wunsch der Kundschaft: '+w+'.';if(ev)ftk(vaId(ev)).wunsch=w}}
  toast((ev?'Termin eingetragen in '+kal+'. ':'')+A.filter(x=>x.parent===par.id).length+' Teilaufgaben angelegt – mit gestaffelten Fristen, Zuständigkeit und Vertretung.');if(v.b==='ft'&&ev&&canFt())go('foodtruck',{ftv:ev.i});else go('aufgabe',{a:par.id})}
 else if(d.form==='bst'){const par=A.find(x=>x.id===+d.id),ks=[...f.querySelectorAll('input[name=bst]:checked:not(:disabled)')].map(x=>x.value);if(!ks.length){toast('Bitte mindestens einen Baustein anhaken.');return}const n=bstAdd(par,ks,null,pbAnzahl(f));S.form='';toast(n+' Teilaufgaben angelegt.');render()}
 else if(d.form==='naschreiben'){const an={alle:!!(document.getElementById('na-alle')||{}).checked,b:[...f.querySelectorAll('[name=na-b]:checked')].map(x=>x.value),p:[...f.querySelectorAll('[name=na-p]:checked')].map(x=>x.value)};
  const t=(val('na-t')||'').trim(),text=(val('na-text')||'').trim(),best=!!(document.getElementById('na-best')||{}).checked,fr=val('na-frist')||'',fi=document.getElementById('na-datei');
  if(!an.alle&&!an.b.length&&!an.p.length){toast('Bitte wähle, an wen die Nachricht geht.');return}if(!t||!text){toast('Bitte Betreff und Text schreiben.');return}if(best&&!fr){toast('Bitte eine Frist zum Lesen wählen.');return}
  const n={id:++naNr,von:S.me,an,t,text,am:HEUTE,best,frist:best?fr:'',datei:fi&&fi.files&&fi.files[0]?fi.files[0].name:'',ges:{},gel:{}};NA.unshift(n);const z=naEmpf(n).length;
  toast('Nachricht an '+naAnTxt(n)+' geschickt ('+z+(z===1?' Person':' Personen')+').');S.naVon={v:'nachrichten'};go('nachricht',{na:n.id})}
 else if(d.form==='uebsend'){const me=S.me,u=uebU();if(!u)return;const auf=uebAufg(u,me),ohneV=auf.filter(a=>!uebVok(a,u,me)),ohneT=auf.filter(a=>!uebTxt(a,me).trim());
  if(ohneV.length||ohneT.length){S.uebPr=true;toast('Noch offen: '+[ohneT.length?'bei '+ohneT.length+(ohneT.length===1?' Aufgabe':' Aufgaben')+' fehlt der nächste Schritt':'',ohneV.length?'bei '+ohneV.length+' die Vertretung':''].filter(Boolean).join(', ')+'.');render();
   // Zur ersten markierten Aufgabe, dort zum leeren Feld (01.01.2027)
   const a=auf.find(a=>ohneV.includes(a)||ohneT.includes(a)),z=document.querySelector(ohneV.includes(a)?'[data-act="uebvert"][data-id="'+a.id+'"]':'[data-uebt="'+a.id+'"]');if(z){z.scrollIntoView({block:'center'});z.focus({preventScroll:true})}return}
  const alt=auf.map(a=>({a,g:a.uebg}));auf.forEach(a=>{const txt=uebTxt(a,me).trim();a.uebg={von:me,an:a.vert,txt,am:HEUTE,d:u.d,ende:u.ende||u.d};logA(a,'Übergabe an '+pn(a.vert)+': '+txt);alt.find(x=>x.a===a).l=a.log[0]});
  const an=[...new Set(auf.map(a=>pn(a.vert)))];merke('Übergabe geschickt ('+auf.length+' Aufgaben)',()=>alt.forEach(x=>{x.a.uebg=x.g;ausListe(x.a.log,x.l)}));S.uebT={};S.uebPr=false;
  toast('Übergabe geschickt an '+an.join(', ')+' ('+auf.length+(auf.length===1?' Aufgabe':' Aufgaben')+'). Die Aufgaben bleiben bei dir.');render()}
 else if(d.form==='urlaub'){const von=val('ur-von'),bis=val('ur-bis');if(!von||!bis)return;if(bis<von){toast('„Bis“ darf nicht vor „Von“ liegen.');return}
  const ein=A.filter(a=>isEinsatz(a)&&a.p===S.me&&a.z==='zugesagt'&&a.fs!=='abgesagt'&&einsEnde(a)>=von&&a.datum<=bis).length;
  // Nr. 27 (R3-PERS-06): Überschneidung mit vorhandenem Urlaub – zusammenlegen statt doppelt eintragen
  const ue=E.filter(e=>e.cal==='ur'&&!e.weg&&e.p===S.me&&e.d<=bis&&(e.ende||e.d)>=von);
  if(ue.length){const alt=ue.map(e=>[e,e.d,e.ende]),nv=ue.reduce((m,e)=>e.d<m?e.d:m,von),nb=ue.reduce((m,e)=>(e.ende||e.d)>m?(e.ende||e.d):m,bis),h=ue[0];h.d=nv;if(nb!==nv)h.ende=nb;else delete h.ende;ue.slice(1).forEach(e=>{e.weg=true});S.form='';
   merke('Urlaub zusammengelegt',()=>{alt.forEach(([e,d,en])=>{e.d=d;if(en)e.ende=en;else delete e.ende;e.weg=false});return true});toastUndo((ue.length===1&&alt[0][1]<=von&&(alt[0][2]||alt[0][1])>=bis?'Für diese Tage ist schon Urlaub eingetragen: '+(nb!==nv?fd(nv)+' bis '+fd(nb):fd(nv))+'.':'Mit vorhandenem Urlaub zusammengelegt: '+(nb!==nv?fd(nv)+' bis '+fd(nb):fd(nv))+'.').replace(/\.\.$/,'.')+(ein?' Du hast in der Zeit '+ein+(ein===1?' Einsatz':' Einsätze')+' zugesagt, bitte abgeben.':''));render();return}
  const x={cal:'ur',d:von,t:pn(S.me)+' – abwesend',p:S.me,i:E.length};if(bis!==von)x.ende=bis;E.push(x);S.form='';merke('Urlaub eingetragen',()=>{x.weg=true;return true});
  toastUndo('Urlaub eingetragen: '+(bis!==von?fd(von)+' bis '+fd(bis):fd(von))+(ein?' Du hast in der Zeit '+ein+(ein===1?' Einsatz':' Einsätze')+' zugesagt, bitte abgeben.':''));render()}
 // Aufbau einer Projekt-Honorarkraft: aus dem Inventar reservieren / von außen ausleihen (Özkan 20.12.2026)
 else if(d.form==='afres'){const t=A.find(i=>i.id===+d.a),x=INV.find(i=>i.id===+val('ar-x'));if(!t||!x||!t.datum)return;const dd=t.datum;
  if(x.st==='reparatur'){toast(x.n+' ist gerade in Reparatur.');return}x.res=x.res||[];const am=x.res.filter(z=>z.d===dd);
  {const vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(x,dd):0;if(vl&&am.length+vl>=invDa(x,1)){toast((x.n+' ist am '+fd(dd)+' '+vlBelegtText(x,dd,dd).join(', ')).replace(/\.?$/,'.'));return}}
  if(am.length>=invDa(x,1)){toast(x.n+' ist am '+fd(dd)+' schon reserviert'+(resFremd(am[0])?'. Bitte sprich das Team an.':' für „'+vaT(am[0].z)+'“. Sprich dich mit '+pn(am[0].p)+' ab.'));return}
  x.res.push({d:dd,z:t.t,p:S.me,a:t.id});logA(t,'Reserviert: '+x.n);toast('Reserviert: '+x.n+', '+fd(dd)+' Steht auch im Inventar.');render()}
 else if(d.form==='afzum'){const t=A.find(i=>i.id===+d.a);if(!t)return;const n=(val('az-n')||'').trim(),m=Math.max(1,+val('az-m')||1),bei=val('az-bei');if(!n)return;
  const wof=t.t+(t.datum?' am '+fd(t.datum):'');ZM.push({n,m,bei,va:wof,aufgabe:t.id});
  const nt=T({ersteller:S.me,t:'Zumieten: '+m+' × '+n+' für '+wof,b:'ht',art:'Einkauf',frist:t.datum?dPlus(t.datum,-7)<HEUTE?HEUTE:dPlus(t.datum,-7):'',
   notiz:'Angefragt von '+pn(S.me)+' für „'+t.t+'“. Bestell-Mail (Entwurf) an '+bei+': Hallo, wir möchten '+(t.datum?'für den '+fd(t.datum)+' ':'')+m+' × '+n+' mieten. Bitte schickt uns ein Angebot mit Preis, Abholung und Rückgabe. Viele Grüße, SGDV e.V.'});
  nt.parent=null;logA(t,'Von außen ausleihen angefragt: '+m+' × '+n+' (bei '+bei+')');toast('Angefragt: '+m+' × '+n+'. Haus und Technik kümmert sich darum.');render()}
 else if(d.form==='evres'){const e=E[+d.ev],v=vaId(e),x=INV.find(i=>i.id===+val('er-x'));if(!e||!x)return;
  if(x.st==='reparatur'){toast(x.n+' ist gerade in Reparatur.');return}const am=(x.res=x.res||[]).filter(z=>z.d===e.d);
  {const vl=typeof vlLeihAmTag==='function'?vlLeihAmTag(x,e.d):0;if(vl&&am.length+vl>=invDa(x,1)){toast((x.n+' ist am '+fd(e.d)+' '+vlBelegtText(x,e.d,e.d).join(', ')).replace(/\.?$/,'.'));return}}
  const n=Math.max(1,Math.round(+val('er-n')||1)),frei=eqFrei(x,e);if(frei>0&&n>frei){toast('Von „'+x.n+'“ '+(frei===1?'ist':'sind')+' am '+fd(e.d)+' nur '+frei+' frei.');return}
  if(am.length>=invDa(x,1)){toast(x.n+' ist am '+fd(e.d)+' schon reserviert für „'+am[0].z+'“. Sprich dich mit '+pn(am[0].p)+' ab.');return}
  for(let i=0;i<n;i++)x.res.push({d:e.d,z:v,p:S.me});eqPack(e,x,eqStk(x,e));toast('Reserviert: '+eqText(x,n)+', '+fd(e.d)+' Steht im Inventar und auf der Packliste.');render()}
 else if(d.form==='jnach'){const a2=A.find(x=>x.id===S.a),z=a2&&(a2.abs||[]).find(x=>x.nr===+d.n),t=(document.getElementById('jn-t').value||'').trim();if(!z||!t||!canFinJ())return;z.nach.push({am:now(),von:S.me,t});logA(a2,'Nachtrag zum Finanz-Journal '+z.nr);toast('Nachtrag gespeichert. Das Eingefrorene bleibt unverändert.');render()}
 else if(d.form==='zgok'){const v=S.zgDraft,q=v&&P.find(x=>x.id===v.p);if(!q)return;
  const alt={z:q.zugang,zEin:q.zEin,zProj:q.zProj,fach:q.fach,proj:q.proj&&q.proj.slice(),zVor:q.zVor},mAlt=[],mWeg=[],aAlt=[];let nA=0,nM=0;
  q.zVor={zEin:q.zEin,zProj:q.zProj,fach:q.fach};q.zugang=v.z;if(v.z==='einsatz')q.fach=val('zg-fach')||q.fach||'Theke';if(v.z==='projekt'&&!q.proj)q.proj=[];
  f.querySelectorAll('.zg-a').forEach(s=>{const a=A.find(x=>x.id===+s.dataset.id);if(!a)return;aAlt.push([a,a.p,s.value||null]);a.p=s.value||null;logA(a,s.value?'Übernommen von '+pn(s.value)+' (Zugang von '+q.name+' gewechselt)':'Zurück an den Bereich (Zugang von '+q.name+' gewechselt)');nA++});
  const weg=[];f.querySelectorAll('.zg-m').forEach(s=>{const m=M[+s.dataset.i];if(!m)return;const x=s.value&&M.find(y=>y.b===m.b&&y.p===s.value&&y.status==='aktiv');if(x){if(m.r==='zuständig'){mAlt.push([x,x.p,x.r]);x.r='zuständig'}weg.push(m)}else if(s.value){mAlt.push([m,m.p,m.r]);m.p=s.value}else weg.push(m);nM++});
  weg.forEach(m=>{const i=M.indexOf(m);mWeg.push([m,i]);M.splice(i,1)});S.zgDraft=null;
  merke(q.name+': Zugang '+ZUG[v.z],()=>{Object.assign(q,{zugang:alt.z,zEin:alt.zEin,zProj:alt.zProj,fach:alt.fach,proj:alt.proj,zVor:alt.zVor});mWeg.slice().reverse().forEach(([m,i])=>{if(!M.includes(m))M.splice(Math.min(i,M.length),0,m)});mAlt.slice().reverse().forEach(([m,p,r])=>{m.p=p;m.r=r});aAlt.forEach(([a,p,n])=>{if((a.p||null)===n)a.p=p});return true});
  toastUndo(q.name+': Zugang '+ZUG[v.z]+'.'+(nA?' '+nA+' Aufgaben abgegeben.':'')+(nM?' '+nM+' Zuständigkeiten neu geregelt.':''));render()}
 else if(d.form==='versch'){const nd=val('vs-d'),a=A.find(x=>x.id===+d.id);if(!nd||!a||a.ev==null)return;if(nd===E[a.ev].d){S.form='';render();return}if(nd<HEUTE){toast('Der neue Termin liegt in der Vergangenheit. Bitte ein Datum ab heute wählen.');return}
  if(vaVschDoppelt(E[a.ev],nd))return;S.vsDraft={id:a.id,nd};S.form='';render()}
 else if(d.form==='raum'){const x={o:val('rb-o'),d:val('rb-d'),von:val('rb-von'),bis:val('rb-bis'),t:(val('rb-t')||'').trim(),st:val('rb-st'),va:val('rb-va')||'',pub:!!(document.getElementById('rb-pub')||{}).checked};
  if(!x.t||!x.d){toast('Bitte Datum und „Wofür?“ eintragen.');return}if(!x.von||!x.bis||x.von===x.bis){toast('Beginn und Ende sind gleich. Bitte die Zeiten prüfen.');return}
  if(rbKonflikt(x).length){S.rbDraft=x;S.rbWarn=true;render()}else rbSpeichern(x)}
 else if(d.form==='zeit'){if(!val('z-von')||!val('z-bis')||val('z-von')===val('z-bis')){toast('Beginn und Ende sind gleich. Bitte die Zeiten prüfen.');return}V.push({id:vid++,p:S.me,tag:val('z-tag'),von:val('z-von'),bis:val('z-bis'),art:val('z-art'),b:[...document.querySelectorAll('.z-b:checked')].map(x=>x.value)});toast(val('z-bis')<val('z-von')?'Zeit eingetragen, endet am nächsten Tag.':'Zeit eingetragen.');render()}
});
