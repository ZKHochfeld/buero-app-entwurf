// Was beim Ändern von Auswahlfeldern und Häkchen passiert
document.addEventListener('change',e=>{const el=e.target,d=el.dataset,a=S.a&&A.find(x=>x.id===S.a);
 if(d.cock){S.cock=S.cock||{};S.cock[d.cock]=el.value;render();return}
 if(d.docfilter!==undefined){S.docF=el.value;render();return}
 if(d.act==='zanst'){const q=P.find(x=>x.id===d.p);if(!q||!isAdm(S.me))return;q.anst=ANST[el.value]?el.value:'';toast(q.name+': '+(ANST[q.anst]||'Mitarbeit noch nicht eingetragen')+'.');render();return}
 if(d.act==='zzus'||d.act==='zfach'){const q=P.find(x=>x.id===d.p);if(!q||!isAdm(S.me))return;if(d.act==='zfach'){q.fach=el.value;toast(q.name+': Einsatzbereich '+el.value+'.')}else{q[d.f]=el.checked;if(d.f==='zEin'&&el.checked&&!q.fach)q.fach='Theke';if(d.f==='zProj'&&el.checked&&!q.proj)q.proj=[];toast(q.name+(el.checked?' arbeitet jetzt auch ':' arbeitet nicht mehr ')+(d.f==='zEin'?'bei Einsätzen.':'in Projekten.'))}render();return}
 if(d.ausw){const q=pp();if(!q.id)return;q.ausw=d.ausw;toast(d.ausw==='bar'?'Standard: bar am Abend.':'Standard: Überweisung am Monatsende.');render();return}
 if(d.auswHeute){const t=A.find(x=>x.id===+d.auswHeute);if(!t||t.p!==S.me)return;if(el.value===(pp().ausw||'ueb'))delete t.ausw;else t.ausw=el.value;render();return}
 if(d.lohn){if(!darfIn('pe'))return;const q=P.find(x=>x.id===d.lohn);if(!q)return;q.lohn=el.value===''?null:Math.max(0,+el.value);render();const n=document.querySelector('input[data-lohn="'+d.lohn+'"]');if(n)n.focus();return}
 if(d.stk){const t=A.find(x=>x.id===+d.id);if(!t||t.p!==S.me)return;t.stk=t.stk||{};
  // Pruefung (R3-PERS-03): Pause ganze Minuten ab 0 und kuerzer als die Arbeitszeit; Ende vor Beginn nur mit Warnung, wenn der Einsatz nicht ueber Mitternacht geht
  const alt=t.stk[d.stk],v=String(el.value).trim(),zurueck=m=>{if(alt==null)delete t.stk[d.stk];else t.stk[d.stk]=alt;toast(m);render()};
  if(d.stk==='pause'&&v!==''&&!/^\d+$/.test(v)){zurueck('Die Pause bitte in ganzen Minuten eintragen, 0 oder mehr.');return}
  t.stk[d.stk]=v;{const r=zZeile(t),pr=zPruef(t,r.an,r.ab,r.pause);if(pr.stop){zurueck(pr.stop);return}
   if((d.stk==='an'||d.stk==='ab')&&zMin(r.ab)<zMin(r.an)&&!zNacht(t))toast('Das Ende ('+r.ab+') liegt vor dem Beginn ('+r.an+'). Die App rechnet das bis zum nächsten Tag: '+zHm(r.min)+' Std. Wenn das nicht stimmt, bitte die Zeit korrigieren.');
   else if(pr.auff)toast('Das sind '+pr.auff+'. Bitte prüfen, Personal sieht einen Hinweis.')}
  render();const n=document.querySelector('input[data-stk="'+d.stk+'"][data-id="'+d.id+'"]');if(n)n.focus();return}
 if(d.act==='zpe'){const sp=document.getElementById('zp-pk-'+d.k);if(sp)sp.style.display=el.value==='Packung'?'':'none';return}
 if(d.act==='eapzw'){const i=Object.keys(FP).indexOf(el.value);document.querySelectorAll('[data-eapfp]').forEach(l=>l.style.display=+l.dataset.eapfp===i?'':'none');return}
 if(d.bh){const a=A.find(x=>x.id===+d.bh);if(!a||!open(a)||a.p!==S.me)return;const o=a.bh||(a.bh={});
  if(d.bhfile){const fl=el.files&&el.files[0];if(!fl)return;if(fl.size>15e6){toast('Die Datei ist zu groß (höchstens 15 MB).');el.value='';return}if(!/^image\/|^application\/pdf$/.test(fl.type)){toast('Bitte ein Bild oder eine PDF-Datei wählen.');el.value='';return}
   const r=new FileReader();r.onerror=()=>toast('Die Datei konnte nicht gelesen werden.');r.onload=()=>{o.bescheid={url:r.result,name:fl.name};logA(a,'Bescheid hochgeladen: '+fl.name);toast('Hochgeladen: '+fl.name);render()};r.readAsDataURL(fl);return}
  o[d.bf]=el.value.trim();if(d.bf==='am'&&o.am)logA(a,'Angemeldet am '+fdJ(o.am));if(d.bf==='erg')logA(a,'Antwort der Behörde: '+BH_ERG[o.erg]);toast('Gespeichert.');if(d.bf==='erg'||d.bf==='am')render();return}
 if(d.wb&&d.wk!=null){const k=d.wk;if(!wbDarf(k))return;const o=wbObj(k)[d.wb];
  if(d.wbfile){const fl=el.files&&el.files[0];if(!fl)return;if(fl.size>15e6){toast('Die Datei ist zu groß (höchstens 15 MB).');el.value='';return}if(!/^image\/|^application\/pdf$/.test(fl.type)){toast('Bitte ein Bild oder eine PDF-Datei wählen.');el.value='';return}
   const r=new FileReader();r.onerror=()=>toast('Die Datei konnte nicht gelesen werden.');r.onload=()=>{o.url=r.result;o.name=fl.name;toast('Hochgeladen: '+fl.name);render()};r.readAsDataURL(fl);return}
  if(d.wf==='link'&&el.value.trim()&&!/^https?:\/\//.test(el.value.trim())){toast('Der Link muss mit https:// beginnen.');return}
  o[d.wf]=el.value.trim();toast('Gespeichert.');if(d.wf==='bild'||d.wf==='st')render();return}
 if(d.fta){const e=E[+d.ftv];if(!e||!(canFt()||A.some(t=>open(t)&&t.p===S.me&&afEv(t)===e))||(d.fta==='kontakt'&&!canFt()))return;const k=ftk(vaId(e));if(d.fta==='wunsch')k.wunsch=el.value.trim();else (k.anf||(k.anf={}))[d.fta]=el.value.trim();toast('Gespeichert.');return}
 if(d.act==='eapkto'){const x=eapObj(d.q,d.id);if(!x||!darfIn('fi'))return;let v=el.value.trim();if(d.f==='iban'){v=v.toUpperCase().replace(/\s+/g,'');if(v&&!ibanOk(v)){toast('Die IBAN stimmt nicht, wahrscheinlich ein Tippfehler. Bitte mit der Karte oder dem Kontoauszug vergleichen.');return}el.value=v}x[d.f]=v;toast(eapName(x)+': '+(d.f==='iban'?'IBAN':'Kontoinhaber*in')+' gespeichert.');return}
 if(d.act==='exeap'||d.act==='exerk'){const x=eapObj(d.q,d.id);if(!x||!darfIn('fi'))return;if(d.act==='exeap')x.eap=el.checked;else x.eapErk=el.checked?eapJahr():'';toast(eapName(x)+': '+(d.act==='exeap'?(el.checked?'bekommt die Ehrenamtspauschale.':'bekommt keine Ehrenamtspauschale mehr.'):(el.checked?'Erklärung '+eapJahr()+' liegt vor.':'Erklärung '+eapJahr()+' fehlt.')));render();return}
 if(d.prf||d.prda){prAendern(el,d);return}
 if(d.act==='prfa'||d.act==='prfj'){S[d.act==='prfa'?'prArt':'prJ']=el.value;render();return}
 if(d.act==='ftwahl'){S.ftv=+el.value;S.kasse=null;render();return}
 if(d.act==='eksel'){const id=+d.e,s=S.ekSel=(S.ekSel||[]).filter(x=>EK.some(y=>y.id===x)),i=s.indexOf(id);if(el.checked){if(i<0)s.push(id)}else if(i>=0)s.splice(i,1);render();const n=document.querySelector('input[data-act="eksel"][data-e="'+id+'"]');if(n)n.focus();return}
 if(d.gklag){const g=gkG(d.id),v=el.value===''?null:+el.value;if(d.j==='')g.lag=v;else g.z[+d.j].lag=v;S.form='';S.gkOffen=g.id;toast(v?'Verbunden mit „'+LAG.find(x=>x.id===v).n+'“.':v===0?'Gemerkt: kommt nicht aus dem Lager.':'Zuordnung entfernt.');render();return}
 if(d.lag){const l=LAG.find(x=>x.id===+d.id);l[d.lag]=d.lag==='st'?el.value:el.value===''?'':Math.max(0,+el.value);if(d.lag==='ek'){l.pst='';l.stand=now().split(',')[0]}if(d.lag==='ist'||d.lag==='soll')lagSync(l,S.me);if(d.lag==='ist')lagGez=now()+' ('+pn(S.me)+')';
  const a=document.activeElement,q=a&&a.dataset&&a.dataset.lag?'[data-lag="'+a.dataset.lag+'"][data-id="'+a.dataset.id+'"]':null;render();if(q){const n=document.querySelector(q);if(n)n.focus()}return}
 if(d.ftk){const k=ftk(vaId(E[S.ftv]));if(d.ftk==='diesel')k.diesel=el.value;else k.gs[+d.j][d.ftk]=el.value;render();return}
 if(d.act==='kriterium'&&a){a.kriterien=a.kriterien||[];if(a.kriterien[+d.i])a.kriterien[+d.i].ok=el.checked;logA(a,(el.checked?'Checkliste abgehakt: ':'Checkliste wieder offen: ')+(a.kriterien[+d.i]||{}).t);render()}
 else if(d.act==='fs'&&a){if(el.value==='erledigt'&&a.erl==='autor'&&S.me!==(a.ersteller||a.p)&&!ADMINS.includes(S.me)){toast('Abhaken darf nur '+pn(a.ersteller||a.p)+'.');render();return}if(el.value==='erledigt'&&a.erl==='jeder'){toast('Hier hakt jede Person für sich ab, siehe unten.');render();return}if(el.value==='erledigt'){render();const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.act='fserledigt';b.dataset.id=a.id;document.body.appendChild(b);b.click();b.remove();return}a.fs=el.value;logA(a,'Fortschritt: '+FS[el.value]);toast('Fortschritt: '+FS[el.value]);render()}
 else if(d.act==='ks'&&a){a.ks=el.value==='–'?'':el.value;logA(a,'Kostenstelle: '+el.value);toast('Kostenstelle gespeichert.');render()}
 else if(d.act==='pack'&&a){const z=d.pa?A.find(x=>x.id==d.pa):a;if(z&&z.pack){z.pack[+d.i].ok=el.checked;render()}}
 else if(d.act==='cal'){S.cals[d.c]=el.checked?1:0;render()}
 else if(d.act==='belzw'){if(belTeilZu(belVon(+d.id)))return;BEL.find(x=>x.id===+d.id).teile[+d.j].zweck=el.value;render()}
 else if(d.act==='belkat'){if(belTeilZu(belVon(+d.id)))return;BEL.find(x=>x.id===+d.id).teile[+d.j].kat=el.value;render()}
 else if(d.act==='kbart'){el.form.querySelectorAll('[data-kbkat]').forEach(x=>{x.style.display=x.dataset.kbkat===el.value?'':'none'})}
 else if(d.act==='beijahr'){S.beiJ=el.value;S.bei=null;render()}
 else if(d.act==='stbjahr'){S.stbJ=el.value;render()}
 else if(d.act==='stbzd'||d.act==='stbzw'||d.act==='stbmw'){const x=(FIN[VERANST[+d.va]]||[])[+d.j],f=d.act.slice(3),nam=FIN_NAM[f];if(!x||!el.value||!darfIn('fi'))return;if(x.sto||x.stoZu){toast('Stornierte Buchungen bleiben, wie sie sind.');render();return}if(f==='zd'&&(el.value>HEUTE||el.value<'2000')){if(el.value>HEUTE)toast('Das Zahlungsdatum liegt nach heute. Bitte prüfen.');return}
  const alt=x[f]||'';finAend(x,f,el.value);merke(nam+': '+x.p,finAendUndo(x,f,alt));toastUndo(nam+' gespeichert.');render()}
 else if(d.act==='nwehr'||d.act==='nwtheke')nwAendern(d.act,el.value);
 else if(d.act==='finsph'){const x=(FIN[VERANST[+d.va]]||[])[+d.j];if(!x||x.sto||x.stoZu||!darfIn('fi')){render();return}const alt=x.sph||'';if(el.value===alt)return;finAend(x,'sph',el.value);
  merke('Sphäre: '+x.p,finAendUndo(x,'sph',alt));toastUndo(x.sph?'Sphäre festgelegt: '+x.sph+'.':'Sphäre wieder auf Vorschlag.');render()}
 else if(d.act==='belmw'){if(belTeilZu(belVon(+d.id)))return;BEL.find(x=>x.id===+d.id).teile[+d.j].mw=el.value;render()}
 else if(d.act==='belpos'){if(belTeilZu(belVon(+d.id)))return;BEL.find(x=>x.id===+d.id).teile[+d.j].fpos=el.value;render()}
 else if(d.act==='fpbud'){if(!fpAnlDarf())return;const p=FP[fpListe()[+d.k]].pos[+d.j];p.b=el.value===''?'':Math.max(0,+el.value||0);render()}
 else if(d.act==='fpvnw'){fpFrist(fpListe()[+d.k],el.value);render()}
 else if(d.act==='uebvert'){const a=A.find(x=>x.id===+d.id);if(!a)return;const alt=a.vert;a.vert=el.value;logA(a,'Vertretung: '+(el.value?pn(el.value):'keine')+' (für die Übergabe)');const l=a.log[0];merke('Vertretung geändert: '+a.t,()=>{a.vert=alt;ausListe(a.log,l)},()=>a.vert||'');render()}
 else if(d.act==='kvon'){KASSE[VERANST[+d.va]].von=el.value}
 else if(d.act==='kvon2'){KASSE[VERANST[+d.va]].von2=el.value}
 else if(d.act==='kum'){KASSE[VERANST[+d.va]].um=el.value}
 else if(d.act==='kmw'){KASSE[VERANST[+d.va]].mw[d.ks]=el.value}
 else if(d.cf){S.cf[d.cf]=el.value;render()}
 else if(d.mf){S.mf=S.mf||{};S.mf[d.mf]=el.value;render()}
 else if(d.ms){S.mySort=el.value;render()}
 else if(d.ekf){S.ekF=el.value;render()}
 else if(d.kpf){S.kpf=S.kpf||{};S.kpf[d.kpf]=el.value;render()}
 else if(d.dl){
  // IBAN der Band prüfen wie bei Personen (Özkan 27.12.2026); leer bleibt erlaubt, eine falsche wird nicht gespeichert
  if(d.dl==='iban'){const v=el.value.toUpperCase().replace(/\s+/g,'');if(v&&!ibanOk(v)){toast('Die IBAN stimmt nicht und wurde nicht gespeichert, wahrscheinlich ein Tippfehler. Bitte mit der Rechnung der Band vergleichen.');return}el.value=v.replace(/(.{4})/g,'$1 ').trim()}
  const ev=E[+d.ev],x=dl(ev),zAlt={theke:bstZeit('theke',ev)[0],kasse:bstZeit('kasse',ev)[0],betreuung:bstZeit('betreuung',ev)[0]};vtFass(ev,x);const vor=x.vstat,fa=vor==='unterschrieben'?vtAend(ev,x).length:0;x[d.dl]=el.type==='checkbox'?el.checked:el.value;
  if(d.dl==='vstat'&&el.value==='unterschrieben'&&vor!=='unterschrieben'&&vtLeer((VORL[(S.view==='vertrag'&&S.ev===ev.i&&S.vo)||vtStd(x)]||{}).t)){x.vstat=vor;toast('Der Vertragstext ist leer. Bitte zuerst die Vorlage ausfüllen, dann als unterschrieben eintragen.');render();return}
  // Fehlen Angaben, erst fragen, dann einfrieren (01.01.2027)
  if(d.dl==='vstat'&&el.value==='unterschrieben'&&vor!=='unterschrieben'&&!vtTrotz){const L=vtOffen(ev,x);if(L.length){x.vstat=vor;render();vtFrage(ev,L);return}}
  // K4: Kein verschickter oder unterschriebener Vertrag ohne Nummer und Datum
  if(d.dl==='vstat'&&['verschickt','unterschrieben'].includes(x.vstat)&&!x.vnr){x.vnr=String(++vnr).padStart(5,'0');x.vdat=x.vdat||HEUTE}
  const lu=d.dl==='vstat'&&['verschickt','unterschrieben'].includes(x.vstat)&&x.vstat!==vor?vtFehlt(ev,x):[],luT=lu.length?' Im Vertrag fehlt noch: '+lu.map(vtName).join(', ')+'.':'';if(luT&&x.vstat==='verschickt')toast('Als verschickt eingetragen.'+luT);
  if(d.dl==='vstat'&&x.vstat==='unterschrieben'&&vor!=='unterschrieben'){const f=vtSnap(ev,x),rb=rbVon(ev);let rt='';
   // K5: An den Raum erinnern. Der Knopf „fest buchen“ steht im Deal unter „Vertrag“
   if(rb&&['angefragt','optioniert'].includes(rb.st))rt=' '+rb.o+' ist noch nur vorgemerkt, bitte fest buchen.'
   toast('Unterschrieben: Fassung '+f.nr+' ist eingefroren. Spätere Änderungen werden Fassung '+(f.nr+1)+'.'+rt+luT)}
  else if(d.dl!=='vstat'&&x.vstat==='unterschrieben'&&!fa&&vtAend(ev,x).length)toast('Der Vertrag ist schon unterschrieben (Fassung '+x.fass[x.fass.length-1].nr+'). Diese Änderung wird Fassung '+(x.fass[x.fass.length-1].nr+1)+': bitte neu unterschreiben lassen.');syncVD(ev,d.dl);if(d.dl==='rdat'||d.dl==='zweg')gageAufg(ev);if(d.dl==='einlass')zeitNach(ev,['kasse','theke'],'',zAlt);if(d.dl==='eintr')zeitNach(ev,'betreuung','',zAlt);if(d.dl==='ende')zeitNach(ev,'abbau');render()}
 else if(d.zl){const ev=E[+d.ev],z=dl(ev).zl,alt=z[d.zl],rb=rbVon(ev)||ev,pr=()=>ev.o&&rbAktiv(ev)?rbKonflikt(rb):[],vor=pr();z[d.zl]=el.value;
  // Auf- und Abbau belegen den Raum mit: nur neue Überschneidungen zählen, kürzer machen geht immer (01.01.2027)
  const neu=pr().filter(x=>!vor.includes(x)),txt=neu.map(x=>fd(x.d)+' '+raumZeit(x)+' '+x.t).join('; ');
  if(neu.some(x=>x.st==='gesperrt')){z[d.zl]=alt;toast(ev.o+' ist zu dieser Zeit gesperrt: '+txt+'. Die Uhrzeit wurde nicht geändert.');render();return}
  if(raumStopp(neu,ev.o)){z[d.zl]=alt;render();return}
  zeitNach(ev,{aufbau:'aufbau',soundcheck:'technik',abbau:'abbau'}[d.zl],neu.length?ev.o+' ist dann doppelt belegt, bitte absprechen: '+txt+'. ':'');render()}
 else if(d.berhin){dl(E[+d.ev]).hin[d.berhin]=el.value;render()}
 else if(d.bm){S.bm=el.value;render()}
 else if(d.kbsel){S[d.kbsel]=el.value;render()}
 else if(d.dlp){dl(E[+d.ev]).plan[d.dlp]=el.value;render()}
 else if(d.dlf){dl(E[+d.ev]).ff[d.dlf]=el.value}
 else if(d.ksa){KSA.satz=el.value;render()}
 else if(d.vo){S.vo=el.value;{const ev=E[S.ev],x=ev&&canDeal(ev)&&dl(ev);if(x&&x.vstat!=='unterschrieben')x.vo={k:el.value,zu:vtArt(x)}}S.form='';render()}
 else if(d.vd){const v=VERANST[+d.va],x=VD[v];{const dd=dealVon(v);if(dd)vtFass(VA_E[v]||E.find(z=>z.cal==='va'&&vaId(z)===v),dd)}x[d.vd]=el.type==='checkbox'?el.checked:el.value;{const dd=dealVon(v);if(dd){if(d.vd==='preis')dd.preis=el.value;if(d.vd==='kuenstler')dd.partner=el.value}}if(d.vd==='gema'&&x.gema&&x.setlist==='nicht')x.setlist='offen';if(d.vd==='setlist'){if(x.setlist==='eingereicht')slEin(x);else delete x.setlE}
  if((d.vd==='gage'||d.vd==='gtyp')&&(x.gtyp==='fest'||x.gtyp==='anteil'))gagePlan(v,'Gage '+(x.kuenstler||''),x.gage);render()}
 else if(d.act==='erl'&&a){a.erl=el.value;logA(a,'Abhaken: '+ERL[a.erl]);render()}
 else if(d.act==='mitadd'&&a&&el.value){const p=el.value;el.value='';if(!sichtP(a.b,p))return;fragQuelle={act:'mitja',id:a.id,p};mitDazu(a,p);fragQuelle=null}
 else if(d.act==='extrow'&&el.value){const t=A.find(y=>y.id===+d.id),e2=EX.find(x=>x.id===+el.value);if(t&&e2){el.value='';fragQuelle={act:'extja',id:t.id,x:e2.id};extAnfragen(t,e2);fragQuelle=null}}
 else if(d.act==='done'&&a){a.done[d.p]=el.checked;const alle=[a.p].concat(a.mit).filter(Boolean);if(alle.every(x=>a.done[x])){a.fs='erledigt';logA(a,'Alle haben abgehakt')}else if(a.fs==='erledigt')a.fs='arbeit';logA(a,pn(d.p)+(el.checked?' hat abgehakt':' hat Haken entfernt'));render()}
 else if(d.setl&&el.files&&el.files[0])slDatei(VERANST[+d.setl],el.files[0]);
 else if(d.azfoto&&el.files&&el.files[0]){const fl=el.files[0],v=d.azfoto;
  if(!/^image\//.test(fl.type)){toast('Bitte ein Foto wählen.');el.value='';return}
  if(fl.size>15e6){toast('Das Foto ist zu groß (höchstens 15 MB).');el.value='';return}
  const r=new FileReader();r.onerror=()=>toast('Das Foto konnte nicht gelesen werden.');r.onload=()=>{const o=AZFOTO[v]=AZFOTO[v]||{};(o[S.me]=o[S.me]||[]).push({foto:r.result,am:now()});const t=A.find(x=>x.kasse&&x.kasse.va===v);if(t)logA(t,'Foto vom Abendzettel hochgeladen');toast('Foto hochgeladen. Finanzen sieht es bei der Kassenabrechnung.');render()};r.readAsDataURL(fl)}
 else if(d.logo&&el.files&&el.files[0]){if(!isAdm(S.me))return;const fl=el.files[0];
  if(!/^image\/(jpeg|png)$/.test(fl.type)){toast('Bitte ein JPG- oder PNG-Bild wählen.');el.value='';return}
  if(fl.size>2e6){toast('Das Logo ist zu groß (höchstens 2 MB).');el.value='';return}
  const fehler=()=>toast('Das Bild konnte nicht gelesen werden.'),r=new FileReader();r.onerror=fehler;r.onload=()=>{const im=new Image();im.onerror=fehler;im.onload=()=>{VEREIN.logo=r.result;toast('Logo gespeichert.');render()};im.src=r.result};r.readAsDataURL(fl)}
 else if(d.webfoto&&el.files&&el.files[0]){const fl=el.files[0];
  if(!/^image\/(jpeg|png)$/.test(fl.type)){toast('Bitte ein JPG- oder PNG-Bild wählen.');el.value='';return}
  if(fl.size>15e6){toast('Das Bild ist zu groß (höchstens 15 MB).');el.value='';return}
  const r=new FileReader();r.onerror=()=>toast('Das Bild konnte nicht gelesen werden.');r.onload=()=>{const w=webWb(E[+d.webfoto]),alt=w.recht||w.bn;w.foto=r.result;w.recht=false; // Bildrechte gelten nur für das alte Foto (02.01.2027)
   if(alt)toast('Neues Foto: Bitte Bildnachweis und Bildrechte neu prüfen.');render()};r.readAsDataURL(fl)}
 else if(d.spfile&&el.files&&el.files[0]){const fl=el.files[0],sp=S.sp,fehler=()=>toast('Das Bild konnte nicht gelesen werden. Bitte ein JPG- oder PNG-Bild wählen.');
  if(fl.size>15e6){toast('Das Bild ist zu groß (höchstens 15 MB).');el.value='';return}
  const r=new FileReader();r.onerror=fehler;r.onload=()=>{const im=new Image();im.onerror=fehler;im.onload=()=>{sp.upl=im;if(S.sp===sp)render()};im.src=r.result};r.readAsDataURL(fl)}
 else if(d.act==='finmsel'||d.act==='calmsel'){const [yy,mm]=el.value.split('-').map(Number);S[d.act==='finmsel'?'finM':'calM']={y:yy,m:mm};render()}
 else if(d.act==='kmodus'){const k=KASSE[VERANST[+d.va]];if(k.abend.ueb&&!kAktiv({...k,modus:el.value}).includes('abend'))toast('Für die Eintrittskasse wurde schon Wechselgeld übergeben. Bitte zuerst die Übergabe zurücknehmen.');else if(!kAktiv({...k,modus:el.value}).length)toast('Kein Eintritt und keine Theke: Dann gab es keine Kasse. Bitte unten „Es gab keine Kasse“ wählen.');else k.modus=el.value;render()}
 else if(d.act==='ktheke'){const k=KASSE[VERANST[+d.va]],t=k.theke;if(!el.checked&&t.ueb)toast('Für die Theke wurde schon Wechselgeld übergeben. Bitte zuerst die Übergabe zurücknehmen.');else if(!el.checked&&(kSum(t.a)||kSum(t.e)||t.karte||t.aus.some(x=>x.c||x.p)))toast('In der Thekenkasse steht schon etwas. Bitte zuerst dort leeren.');else if(!el.checked&&!kAktiv({...k,ohneTheke:true}).length)toast('Kein Eintritt und keine Theke: Dann gab es keine Kasse. Bitte unten „Es gab keine Kasse“ wählen.');else k.ohneTheke=!el.checked;render()}
 else if(d.act==='kbweg'){KASSE[VERANST[+d.va]].bandWeg=el.value;render()}
});
