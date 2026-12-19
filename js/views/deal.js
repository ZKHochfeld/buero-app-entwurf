// Ansicht: deal

// Deal, Kalkulation und Vertrag je Termin (wie Clubplaner: Auto-Formular + Dokumenten-Vorlagen)
const VEREIN={name:'Verein für die solidarische Gesellschaft der Vielen e.V. (SGDV)',haus:'ZK Hochfeld',anschrift:'Musfeldstraße 110, 47053 Duisburg',konto:'GLS Bank, IBAN DE03 4306 0967 1202 6347 00, BIC GENODEM1GLS',vertreten:''};
const DART={band:'Eigene Veranstaltung mit Band / Künstler*in',koop:'Externer Veranstalter (Kooperation)',miete:'Vermietung'};
const DTYP={fest:'Festgage',garantie:'Garantie + Beteiligung',tuer:'Türdeal (Band bekommt Eintritt)',ohne:'Ohne Gage / Soli'};
const VSTAT={keiner:'noch keiner',entwurf:'Entwurf',verschickt:'verschickt',unterschrieben:'unterschrieben'};
const MART={fest:'Feste Miete',proz:'Prozente vom Eintritt',ohne:'Ohne Miete (kostenlos)'};
const UNTERK={keine:'keine',hotel:'Hotel',penn:'Pennplatz / privat'};
const CATB={nein:'kein Catering',wir:'wir kochen (Wareneinsatz)',pauschale:'Pauschale / Buyout'};
// Auftrittsvertrag nach Mustervertrag: Steuer, Zahlung, Reisekosten, Fotos
const USTB={'':'– noch klären –',id:'stellt Rechnung mit USt',klein:'Kleinunternehmer*in, ohne USt',privat:'privat, ohne USt'};
const BRUT={brutto:'brutto (USt ist drin)',netto:'netto (USt kommt dazu)'};
const ZWEG={ueber:'Überweisung nach Rechnung',bar:'bar am Abend gegen Quittung'};
const RKART={pausch:'Pauschale',beleg:'nach Beleg, höchstens',inkl:'in der Gage enthalten'};
const FOTO={nein:'nichts ohne Absprache',fotos:'nur Fotos',clips:'Fotos und kurze Clips (Social Media)',alles:'auch Mitschnitt und Livestream'};
// § 7 Auftrittsvertrag: Fotos, Clips, Mitschnitt und Livestream getrennt geregelt (alter Wert 'ja' = nur Fotos)
const FOTO_V={nein:'Fotos, Ton- und Videoaufnahmen des Auftritts durch den Veranstalter sind nur nach gesonderter Absprache in Textform erlaubt.',fotos:'Der Veranstalter darf den Auftritt fotografieren und die Fotos für die Dokumentation und Werbung des Vereins nutzen. Ton- und Videoaufnahmen sowie Livestreams sind nur nach gesonderter Absprache in Textform erlaubt.',clips:'Der Veranstalter darf den Auftritt fotografieren und kurze Videoclips von höchstens etwa einer Minute aufnehmen und beides für die Dokumentation und Werbung des Vereins nutzen. Vollständige Ton- oder Videomitschnitte und Livestreams sind nur nach gesonderter Absprache in Textform erlaubt.',alles:'Der Veranstalter darf den Auftritt fotografieren, kurze Videoclips und einen vollständigen Ton- und Videomitschnitt aufnehmen und den Auftritt live im Internet übertragen. Er darf die Aufnahmen für die Dokumentation und Werbung des Vereins nutzen. Für Mitschnitt und Livestream meldet der Veranstalter die Musiknutzung zusätzlich bei der GEMA an.'};
const FF=['Zuschauererwartung'];
const KSA={satz:''};
const DEAL={};let vnr=131;
const KPOS={Einnahme:['Eintritt Abendkasse','Eintritt Vorverkauf','Getränke','Essen und Foodtruck','Catering (wir bieten an)','Raummiete','Werbung','Sponsoring','Zuschüsse','Sonstige Einnahmen'],
 Ausgabe:['Gagen','Reisekosten','Hotel / Unterkunft','Catering für Künstler*innen','Sonstige Künstlerkosten','Wareneinsatz Getränke und Essen','Diesel','GEMA','Künstlersozialabgabe','Werbung: Gestaltung','Werbung: Druck','Werbung: Plakatierung','Werbung: Flyerverteilung','Pressearbeit','Post und Telefon','Werbung sonstige','Deko','Veranstaltungstechnik','Genehmigungen und Gebühren','Versicherung','Lohnkosten (nur Summe)','PayPal-Gebühren','Miete','Strom','Wasser','Nebenkosten','Fahrzeug: Reparatur','Fahrzeug: Tanken','Büromaterial','Verbrauchsmaterial','Ehrenamtspauschale','Anschaffungen','Sonstige Kosten']};
// Erlaubt-Schalter Schritt 2: Beleg-Kategorie -> Art, die ein Geldgeber im Steckbrief ausschliessen kann (FP_NICHT, Oezkan 12./13.12.2026)
const KAT_NICHT=(()=>{const g={'Honorare':['Gagen','Sonstige Künstlerkosten'],'Personal / Lohn':['Lohnkosten (nur Summe)'],'Miete / Raumkosten':['Miete','Strom','Wasser','Nebenkosten','Veranstaltungstechnik'],'Bewirtung / Essen':['Wareneinsatz Getränke und Essen','Catering für Künstler*innen'],'Ehrenamtspauschale':['Ehrenamtspauschale'],'Sachkosten':['Deko','Verbrauchsmaterial'],'Anschaffungen':['Anschaffungen'],'Öffentlichkeitsarbeit':['Werbung: Gestaltung','Werbung: Druck','Werbung: Plakatierung','Werbung: Flyerverteilung','Werbung sonstige','Pressearbeit'],'Reise / Fahrt':['Reisekosten','Hotel / Unterkunft','Diesel','Fahrzeug: Reparatur','Fahrzeug: Tanken'],'Verwaltung / Sonstiges':['Post und Telefon','Büromaterial','GEMA','Künstlersozialabgabe','Genehmigungen und Gebühren','Versicherung','PayPal-Gebühren','Sonstige Kosten']},m={};for(const a in g)g[a].forEach(k=>m[k]=a);return m})();
const fpNichtArt=(zweck,kat)=>{const f=FP[zweck],a=KAT_NICHT[kat];return f&&a&&((f.st||{}).nicht||[]).includes(a)?a:''};
function dealNeu(e){return {art:e.cal==='rb'?'miete':'band',partner:'',firma:'',ansprech:'',str:'',ort:'',mail:'',vtyp:'',genre:'',einlass:'',ende:e.bis||'',preis:'',erm:'',vvk:false,vvkPreis:'',vvkKont:'',
 dtyp:'ohne',gage:'',sockel:'',pBand:'',kosten:'',gtext:'',unterk:'keine',unterkBem:'',cat:'nein',catPreis:'',reise:'',rkart:'pausch',vertr:'',ausl:false,eintr:'',dauer:'',sets:'',riderBis:'',besetz:'',fotos:'nein',ust:'',brutto:'brutto',zweg:'ueber',kinh:'',iban:'',rdat:'',vorsch:'',vsdat:'',ausfall:'',abendAp:'',catWir:false,catWirPreis:'',
 miete:'',pa:'',techniker:'',ordner:'',mcat:'',licht:'',msonst:'',mw:'',mStart:e.von||'',mEnde:e.bis||'',pVer:'',mart:'fest',vereinb:'',vstat:'keiner',vnr:'',vdat:'',ff:{},plan:{},erw:'',zl:{aufbau:'',soundcheck:'',abbau:''},zx:[],hin:{},abend:'',technik:''}}
const isDealEv=e=>e.cal==='va'||(e.cal==='rb'&&e.miete);
function canDeal(e){return isMem('va',S.me)||isMem('fi',S.me)||(e.cal==='rb'&&isMem('vm',S.me))}
function dealVon(v){const e=E.find(x=>x.cal==='va'&&vaName(x)===v);return e?dl(e):null}
function dl(e){if(!DEAL[e.i])DEAL[e.i]=dealNeu(e);return DEAL[e.i]}
// Was die Band bei einer bestimmten Eintrittssumme bekommt
function bandAnteil(d,eintritt){const p=(+d.pBand||0)/100;
 if(d.dtyp==='fest')return +d.gage||0;
 if(d.dtyp==='garantie')return Math.max(+d.sockel||0,p*Math.max(0,eintritt-(+d.kosten||0)));
 if(d.dtyp==='tuer')return (d.pBand===''?1:p)*eintritt;return 0}
function mSumme(d){if(d.mart==='ohne')return 0;return ['miete','pa','techniker','ordner','mcat','licht','msonst'].reduce((s,k)=>s+(+d[k]||0),0)}
function planAuto(d,pos){if(pos==='Gagen')return d.dtyp==='fest'?+d.gage||0:d.dtyp==='garantie'?+d.sockel||0:0;
 if(pos==='Reisekosten')return d.rkart==='inkl'?0:+d.reise||0;if(pos==='Catering (wir bieten an)'&&d.catWir)return +d.catWirPreis||0;
 if(pos==='Catering für Künstler*innen'&&d.cat==='pauschale')return +d.catPreis||0;
 if(pos==='Raummiete')return d.art==='miete'?mSumme(d):0;
 if(pos==='Künstlersozialabgabe'&&KSA.satz)return Math.round(planAuto(d,'Gagen')*(+KSA.satz)/100*100)/100;
 if(pos==='Eintritt Abendkasse'&&d.erw&&d.dtyp!=='tuer')return (+d.erw||0)*(+d.preis||0);return 0}
function planW(d,pos){return d.plan[pos]!==undefined&&d.plan[pos]!==''?+d.plan[pos]:planAuto(d,pos)}
function katVon(x){if(x.kat)return x.kat;const p=x.p;
 if(/^Eintritt (bar|Karte)/.test(p))return 'Eintritt Abendkasse';if(/^Getränke|Theke/.test(p))return 'Getränke';
 if(/Gage|Eintritt an die Band|Honorar(?! Ton)/.test(p))return x.art==='Ausgabe'?'Gagen':'Sonstige Einnahmen';
 if(/PayPal/.test(p))return 'PayPal-Gebühren';if(/Getränkeeinkauf|Lebensmittel|Verbrauch|Pommes/.test(p))return 'Wareneinsatz Getränke und Essen';
 if(/Foodtruck/.test(p))return 'Essen und Foodtruck';if(/Tontechnik|Technik/.test(p))return 'Veranstaltungstechnik';
 return x.art==='Einnahme'?'Sonstige Einnahmen':'Sonstige Kosten'}
function istW(v,pos){return (FIN[v]||[]).filter(x=>katVon(x)===pos).reduce((s,x)=>s+x.b,0)}
function posFuer(d,art){return KPOS[art].filter(p=>d.art==='miete'?(art==='Ausgabe'||['Raummiete','Catering (wir bieten an)','Getränke','Sonstige Einnahmen'].includes(p)):p!=='Raummiete'&&(d.vvk||p!=='Eintritt Vorverkauf'))}
// Ab wie vielen zahlenden Gästen trägt sich der Abend? (Plan ohne Eintritt und ohne Gage, dann Gäste hochzählen)
function breakEven(d,preis){preis=+preis||0;if(d.art==='miete')return null;
 const einOhne=posFuer(d,'Einnahme').filter(p=>!/^Eintritt/.test(p)).reduce((s,p)=>s+planW(d,p),0),
  ausOhne=posFuer(d,'Ausgabe').filter(p=>p!=='Gagen'&&p!=='Künstlersozialabgabe').reduce((s,p)=>s+planW(d,p),0);
 for(let n=0;n<=3000;n++){const ein=n*preis,gage=d.dtyp==='ohne'?planW(d,'Gagen'):bandAnteil(d,ein),ksa=KSA.satz?gage*(+KSA.satz)/100:0;
  if(einOhne+ein-ausOhne-gage-ksa>=0)return n;if(!preis)break}return -1}
function syncVD(e){if(e.cal!=='va')return;const v=vaName(e),x=VD[v],d=dl(e);if(!x)return;
 x.kuenstler=d.partner;x.preis=d.preis;x.gtyp={fest:'fest',garantie:'anteil',tuer:'eintritt',ohne:'ohne'}[d.dtyp];if(d.dtyp==='fest')x.gage=d.gage;else if(d.dtyp==='garantie')x.gage=d.sockel;
 if(FIN[v]&&(d.dtyp==='fest'||d.dtyp==='garantie')){FIN[v]=FIN[v].filter(f=>f.q!=='Gage laut GEMA und KSK');if(+x.gage)FIN[v].push({art:'Ausgabe',p:'Gage '+(x.kuenstler||'')+(d.dtyp==='garantie'?' (Garantie, Plan)':''),b:+x.gage,q:'Gage laut GEMA und KSK',kat:'Gagen'})}}
function dInp(i,k,lbl,t,extra){const d=DEAL[i];return '<label'+(extra&&/grow/.test(extra)?' class="grow"':'')+'>'+lbl+'<input data-dl="'+k+'" data-ev="'+i+'" value="'+esc(d[k])+'" '+(t||'')+'></label>'}
function dSel(i,k,lbl,obj){const d=DEAL[i];return '<label>'+lbl+'<select data-dl="'+k+'" data-ev="'+i+'">'+Object.keys(obj).map(o=>'<option value="'+o+'"'+(d[k]===o?' selected':'')+'>'+obj[o]+'</option>').join('')+'</select></label>'}
function dChk(i,k,lbl){return '<label style="flex-direction:row;gap:6px;align-items:center;color:var(--fg)"><input type="checkbox" data-dl="'+k+'" data-ev="'+i+'"'+(DEAL[i][k]?' checked':'')+'> '+lbl+'</label>'}
const NUM='type="number" min="0" step="0.01" style="width:110px"';
function vDeal(){const e=E[S.ev];if(!e)return vStart();
 if(!canDeal(e))return '<div class="wrap"><h1>Deal und Vertrag</h1><div class="box"><p>Diese Seite sehen Veranstaltungen und Finanzen (bei Vermietungen auch Vermietung).</p></div></div>';
 const i=e.i,d=dl(e),v=e.cal==='va'?vaName(e):e.t,band=d.art!=='miete',bv=d.art==='band';
 // Brotkrumen zeigen, woher man kommt (Bereich, Aufgabe oder Kalender), damit der Weg nicht springt (Fund Oezkan 07.12.2026)
 let h='<div class="wrap"><div class="crumb">'+vonCrumb(S.dealVon)+' › '+esc(v)+'</div><h1>Deal und Vertrag</h1>'+vtAufg(e)+'<p class="sub">'+fd(e.d)+(e.von?', '+zeitE(e)+' Uhr':'')+(e.o?' · '+esc(e.o):'')+'. Was hier steht, landet in der Kalkulation, an der Kasse, bei GEMA &amp; KSK und als Platzhalter im Vertrag. Beträge sehen nur Veranstaltungen und Finanzen. '+(isMem('fi',S.me)?'Für Finanzen ist alles aufgeklappt.':'Abschnitte, in denen für den Vertrag noch etwas fehlt, sind offen; die anderen zum Aufklappen.')+'</p>';
 // Webseite auch hier, weil der Kalender auf diese Seite fuehrt (Wunsch Oezkan 07.12.2026)
 if(e.cal==='va')h+='<section class="panel"><h3>Webseite</h3><div class="chips">'+webChip(e)+'</div>'+webForm(e)+'</section>';
 h+=unterlagenHtml(e);
 h+='<section class="panel"><h3>Termin</h3><div class="row" style="align-items:flex-end">'+dSel(i,'art','Art',DART)+dInp(i,'vtyp','Veranstaltungs-Typ','placeholder="z. B. Konzert, Lesung"')+dInp(i,'genre','Genre','style="width:120px"')+dInp(i,'einlass','Einlass','type="time"')+'<label>Beginn<input value="'+esc(e.von||'')+'" disabled style="width:90px"></label>'+dInp(i,'ende','Ende','type="time"')+'</div>'+(bv?'<div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'eintr','Band ist da um','type="time"')+dInp(i,'dauer','Spieldauer (Min.)','type="number" min="0" style="width:110px"')+dInp(i,'sets','Sets und Pausen','placeholder="z. B. 2 Sets, 20 Min. Pause"','grow')+'</div>':'')+'</section>';
 // Technik: einfach eintragen, was gebraucht wird – egal ob per E-Mail, WhatsApp oder Telefon abgesprochen
 h+='<section class="panel"><h3>Technik</h3><label class="grow">Was wird gebraucht?<textarea data-dl="technik" data-ev="'+i+'" rows="3" placeholder="z. B. 2 Gesangsmikros, eigenes Schlagzeug, 2 Monitorboxen, Soundcheck 18 Uhr">'+esc(d.technik||'')+'</textarea></label>'+(bv?'<div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'riderBis','Tech-Rider kommt bis','type="date"')+'</div>':'')+'<p class="muted" style="font-size:.8125rem;margin:6px 0 0">Egal ob per E-Mail, WhatsApp oder Telefon abgesprochen: einfach hier hineinschreiben. Ein Tech-Rider als Datei per E-Mail kommt weiter von selbst als Aufgabe.</p></section>';
 h+='<section class="panel"><h3>'+(band?'Band / Veranstalter':'Mieter*in')+'</h3><div class="row" style="align-items:flex-end">'+dInp(i,'partner',band?'Band / Künstler*in':'Name','','grow')+dInp(i,'firma','Firma / Verein','','grow')+dInp(i,'ansprech','Ansprechperson','','grow')+'</div><div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'str','Straße','','grow')+dInp(i,'ort','PLZ / Ort','','grow')+dInp(i,'mail','E-Mail','type="email"','grow')+'</div>'+(bv?'<div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'vertr','Vertreten durch (Name, Rolle)','placeholder="z. B. Ana Beispiel, Bandleitung"','grow')+dChk(i,'ausl','Band kommt aus dem Ausland')+'</div>':'')+'<p class="muted" style="font-size:.8125rem">Nur so viele Kontaktdaten, wie der Vertrag braucht.</p></section>';
 if(band){h+='<section class="panel"><h3>Eintritt</h3><div class="row" style="align-items:flex-end">'+dInp(i,'preis','Eintritt AK (€)',NUM)+dInp(i,'erm','ermäßigt (€)',NUM)+dChk(i,'vvk','Vorverkauf')+(d.vvk?dInp(i,'vvkPreis','VVK (€)',NUM)+dInp(i,'vvkKont','VVK-Kontingent','type="number" min="0" style="width:100px"'):'')+'</div></section>';
  h+='<section class="panel"><h3>Deal</h3><div class="row" style="align-items:flex-end">'+dSel(i,'dtyp','Gage-Art',DTYP)+
  (d.dtyp==='fest'?dInp(i,'gage','Gage (€)',NUM):'')+(d.dtyp==='garantie'?dInp(i,'sockel','Garantie / Sockel (€)',NUM)+dInp(i,'pBand','Prozent für die Band',NUM)+dInp(i,'kosten','vorher abziehen: Kosten (€)',NUM):'')+
  (d.dtyp==='tuer'?dInp(i,'pBand','Prozent vom Eintritt (leer = alles)',NUM):'')+dInp(i,'gtext','Bemerkung zur Gage','placeholder="z. B. Merch bleibt bei der Band"','grow')+'</div>'+
  (d.dtyp==='garantie'?'<p class="muted" style="font-size:.8125rem">Die Band bekommt den höheren Betrag: '+eur(+d.sockel||0)+' Garantie oder '+(+d.pBand||0)+' % vom Eintritt nach '+eur(+d.kosten||0)+' Kosten. Beispiel bei '+(d.erw||100)+' zahlenden Gästen: '+eur(bandAnteil(d,(+d.erw||100)*(+d.preis||0)))+'. Die Kasse rechnet das am Abend von selbst.</p>':'')+'</section>';
  h+='<section class="panel"><h3>Betreuung</h3><div class="row" style="align-items:flex-end">'+(bv?dInp(i,'abendAp','Ansprechperson am Abend','placeholder="Name und Telefon"','grow'):'')+dSel(i,'unterk','Übernachtung',UNTERK)+dInp(i,'unterkBem','Bemerkung','placeholder="z. B. Hotel Goethe, 3 DZ, 2 EZ"','grow')+dSel(i,'cat','Catering für die Band',CATB)+(d.cat==='pauschale'?dInp(i,'catPreis','Pauschale (€)',NUM):'')+dSel(i,'rkart','Reisekosten',RKART)+(d.rkart!=='inkl'?dInp(i,'reise',d.rkart==='beleg'?'höchstens (€)':'Pauschale (€)',NUM):'')+'</div></section>';
  if(bv){const zb=d.rdat?dPlus(d.rdat,14):'';
   h+='<section class="panel"><h3>Zahlung und Steuer <span class="chip">für Finanzen</span></h3><div class="row" style="align-items:flex-end">'+dSel(i,'ust','Umsatzsteuer der Band',USTB)+(d.dtyp!=='ohne'?dSel(i,'brutto','Gage ist',BRUT):'')+dSel(i,'zweg','Zahlung',ZWEG)+'</div>'+
   (d.zweg==='ueber'?'<div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'kinh','Kontoinhaber*in','','grow')+dInp(i,'iban','IBAN','placeholder="DE.."','grow')+dInp(i,'rdat','Rechnung eingegangen am','type="date"')+(zb?'<span class="chip warn">zahlen bis '+fd(zb)+'</span>':'')+'</div>':'')+
   '<div class="row" style="align-items:flex-end;margin-top:8px">'+dInp(i,'vorsch','Vorschuss (€)',NUM)+(+d.vorsch?dInp(i,'vsdat','Vorschuss gezahlt am','type="date"'):'')+dInp(i,'ausfall','Fällt der Abend aus (höhere Gewalt): Auslagen höchstens (€)',NUM)+'</div>'+
   (d.ausl?'<div class="box" style="margin-top:10px"><p><strong>Band aus dem Ausland:</strong> Der Verein muss unter Umständen einen Teil der Gage einbehalten und ans Finanzamt zahlen (Ausländersteuer, § 50a Einkommensteuergesetz). Finanzen klärt das vorher mit der Steuerberatung.</p></div>':'')+
   '<p class="muted" style="font-size:.8125rem;margin:6px 0 0">Die Künstlersozialabgabe zahlt der Verein zusätzlich zur Gage. So steht es auch im Vertrag.</p></section>';
   h+='<section class="panel"><h3>Besetzung und Fotos</h3><label class="grow">Besetzung: wer spielt mit, wer entscheidet für die Band<textarea data-dl="besetz" data-ev="'+i+'" rows="2" placeholder="z. B. 4 Musiker*innen, 1 Tontechniker. Entscheidet: Ana Beispiel">'+esc(d.besetz||'')+'</textarea></label><div class="row" style="align-items:flex-end;margin-top:8px">'+dSel(i,'fotos','Fotos und Aufnahmen vom Auftritt (Vertrag § 7)',FOTO)+'</div></section>'}}
 else{const ma=d.mart||'fest';h+='<section class="panel"><h3>Mietzins</h3><div class="row" style="align-items:flex-end">'+dSel(i,'mart','Miete',MART)+dInp(i,'mStart','Mietzeit von','type="time"')+dInp(i,'mEnde','bis','type="time"')+'</div>'+
  (ma==='ohne'?'<p class="muted" style="margin:8px 0 0">Keine Miete. Der Vertrag wird eine <strong>Nutzungsvereinbarung ohne Miete</strong>. Wenn doch etwas zu zahlen ist (zum Beispiel Technik), oben „Feste Miete“ wählen.</p></section>':
   ma==='proz'?'<div class="row" style="align-items:flex-end">'+dInp(i,'pVer','Prozente vom Eintritt für uns',NUM)+dInp(i,'miete','mindestens (€)',NUM)+'</div></section>':
  '<div class="row" style="align-items:flex-end">'+dInp(i,'miete','Raummiete (€)',NUM)+dInp(i,'pa','PA / Anlage (€)',NUM)+dInp(i,'techniker','Technik-Personal (€)',NUM)+dInp(i,'ordner','Ordner*innen (€)',NUM)+dInp(i,'mcat','Catering (€)',NUM)+dInp(i,'licht','Licht (€)',NUM)+dInp(i,'msonst','Sonstiges (€)',NUM)+
  '<label>MwSt<select data-dl="mw" data-ev="'+i+'">'+MWST.map(m=>'<option value="'+m+'"'+(d.mw===m?' selected':'')+'>'+(m||'– Finanzen klärt –')+'</option>').join('')+'</select></label></div><p><strong>Summe netto: '+eur(mSumme(d))+'</strong>'+(d.mw==='19 %'||d.mw==='7 %'?' · MwSt '+d.mw+': '+eur(mSumme(d)*parseInt(d.mw)/100)+' · brutto '+eur(mSumme(d)*(1+parseInt(d.mw)/100)):'')+'</p><p class="muted" style="font-size:.8125rem;margin:0">Nur ausgefüllte Posten stehen im Vertrag.</p></section>')}
 h+='<section class="panel"><h3>Catering, das wir anbieten</h3><div class="row" style="align-items:flex-end">'+dChk(i,'catWir','Wir machen Catering für Gäste (z. B. Foodtruck)')+(d.catWir?dInp(i,'catWirPreis','Preis (€)',NUM):'')+'</div></section>';
 h+='<section class="panel"><h3>Sonstiges und Freifelder</h3><label class="grow">Sonstige Vereinbarungen<textarea data-dl="vereinb" data-ev="'+i+'" rows="2">'+esc(d.vereinb)+'</textarea></label><div class="row" style="align-items:flex-end;margin-top:8px">'+
  FF.map(n=>'<label>'+esc(n)+'<input data-dlf="'+esc(n)+'" data-ev="'+i+'" value="'+esc(d.ff[n]||'')+'"></label>').join('')+'</div>'+
  '<form class="inline" data-form="ffneu" style="margin-top:8px"><label>Neues Freifeld für alle Termine<input id="ff-n" required placeholder="z. B. Merch-Stand"></label><button>Freifeld anlegen</button></form></section>';
 h+=zeitHtml(e,d);h+=kalkHtml(e,d,v);
 h+='<section class="panel"><h3>Vertrag</h3>'+vtFassHtml(e,d)+'<div class="row" style="align-items:flex-end">'+dSel(i,'vstat','Stand',VSTAT)+'<label>Vertragsnummer<input value="'+esc(d.vnr||'kommt beim Erzeugen')+'" disabled style="width:150px"></label><button class="primary" data-act="vertrag" data-ev="'+i+'">Vertrag erzeugen</button></div><p class="muted" style="font-size:.8125rem">Die App füllt die Vorlage mit den Feldern oben. Was fehlt, ist rot markiert. Ein Mensch prüft, bevor er rausgeht.</p></section>';
 h+=berHtml(e)+kopHtml(e);
 return dGliedern(h,e,d)+'</div>'}
// Deal und Vertrag: alle Unterlagen zum Termin an einer Stelle (Tech-Rider, Vertrag, Belege nur für Finanzen, Pressematerial, GEMA)
function unterlagenHtml(e){const d=dl(e),v=e.cal==='va'?vaName(e):'',x=VD[v]||{},fi=isMem('fi',S.me),rows=[];
 const z=(titel,text,knopf)=>rows.push('<li><div class="main"><strong>'+titel+'</strong><div class="muted" style="font-size:.8125rem">'+text+'</div></div><div class="row">'+knopf+'</div></li>');
 if(d.technik&&d.technik.trim())z('Technik',esc(d.technik.trim().length>90?d.technik.trim().slice(0,90)+' …':d.technik.trim()),'');
 evAufg(e).filter(a=>a.rider).forEach(a=>z('Tech-Rider',esc(a.rider.datei)+' · '+(a.rider.ok?'geprüft':'noch nicht geprüft'),'<button class="small" data-act="aufgabe" data-id="'+a.id+'">Ansehen</button>'));
 if(d.vstat&&d.vstat!=='keiner')z('Vertrag'+(d.vnr?' Nr. '+esc(d.vnr):''),VSTAT[d.vstat]+(d.vdat?' · vom '+fd(d.vdat)+d.vdat.slice(0,4):''),'<button class="small" data-act="vertrag" data-ev="'+e.i+'">Ansehen</button>');
 const bel=v&&fi?BEL.filter(b=>b.st!=='ersetzt'&&b.datei&&b.teile.some(t=>t.va===v)):[];
 bel.forEach(b=>z(esc(b.n),esc(b.datei)+' · '+eur(b.betrag),'<button class="small" data-act="belzeig" data-id="'+b.id+'">'+(S.belZeig===b.id?'Schließen':'Ansehen')+'</button>'));
 if(v&&wz())PM.filter(p=>p.va===v).forEach(p=>z('Pressematerial',esc(p.titel),'<button class="small" data-act="nav" data-v="presse">Sharepics</button>'));
 if(x.gema)z('GEMA-Setlist',SETL[x.setlist]||'offen','<button class="small" data-act="nav" data-v="gema">GEMA &amp; KSK</button>');
 const zb=bel.find(b=>b.id===S.belZeig);
 return '<details class="panel" open><summary style="cursor:pointer"><strong>Unterlagen</strong> <span class="chip">'+rows.length+'</span></summary>'+(rows.length?'<ul class="list" style="margin-top:8px">'+rows.join('')+'</ul>':'<p class="muted" style="margin:8px 0 0">Noch keine Unterlagen.</p>')+(zb?quittungHtml(zb):'')+'</details>'}
function kalkHtml(e,d,v){const isVa=e.cal==='va'&&FIN[v],row=(art,p)=>{const pl=planW(d,p),auto=d.plan[p]===undefined||d.plan[p]==='',ist=isVa?istW(v,p):0;
  return '<tr><td>'+esc(p)+'</td><td><input data-dlp="'+esc(p)+'" data-ev="'+e.i+'" aria-label="Plan: '+esc(p)+' (Euro)" type="number" step="0.01" min="0" style="width:110px" value="'+(pl?pl:'')+'"'+(auto&&pl?' title="von selbst aus dem Deal"':'')+'>'+(auto&&pl?' <span class="chip">auto</span>':'')+'</td><td>'+(isVa?(ist?eur(ist):'–'):'')+'</td></tr>'};
 const sum=(art,f)=>posFuer(d,art).reduce((s,p)=>s+f(p),0),pE=sum('Einnahme',p=>planW(d,p)),pA=sum('Ausgabe',p=>planW(d,p)),iE=isVa?sum('Einnahme',p=>istW(v,p)):0,iA=isVa?sum('Ausgabe',p=>istW(v,p)):0;
 const be=breakEven(d,d.preis),beV=d.vvk?breakEven(d,d.vvkPreis):null;
 let h='<section class="panel"><h3>Kalkulation (Plan und Ist)</h3><div class="row" style="align-items:flex-end">'+(d.art!=='miete'?dInp(e.i,'erw','Erwartete zahlende Gäste','type="number" min="0" style="width:110px"'):'')+
  (isMem('fi',S.me)?'<label>Satz Künstlersozialabgabe (%)<input data-ksa="1" type="number" step="0.1" min="0" style="width:90px" value="'+esc(KSA.satz)+'" placeholder="jährlich"></label>':'<span class="muted" style="font-size:.8125rem">Satz Künstlersozialabgabe: '+(KSA.satz?KSA.satz+' %':'trägt Finanzen ein')+'</span>')+'</div>';
 if(be!==null)h+='<div class="box" style="margin-top:10px"><p><strong>Break-Even:</strong> '+(d.dtyp==='tuer'?'Der Eintritt geht an die Band. Der Abend trägt sich über Getränke und Essen: Plan-Ergebnis ohne Eintritt '+eur(pE-pA):!(+d.preis)?'Ohne Eintritt. Plan-Ergebnis: '+eur(pE-pA):be<0?'Mit diesem Plan trägt sich der Abend auch mit 3000 Gästen nicht.':'Ab <strong>'+be+' zahlenden Gästen</strong> an der Abendkasse ('+eur(+d.preis)+')'+(beV!==null&&beV>=0?' oder ab <strong>'+beV+'</strong> im Vorverkauf ('+eur(+d.vvkPreis)+')':'')+' trägt sich der Abend.')+'</p></div>';
 const tab=(art,titel,sP,sI)=>{const alle=posFuer(d,art),voll=alle.filter(p=>planW(d,p)||(isVa&&istW(v,p))),leer=alle.filter(p=>!voll.includes(p));
  return '<div class="scroll" style="margin-top:10px"><table><thead><tr><th>'+titel+'</th><th>Plan (€)</th><th>'+(isVa?'Ist':'')+'</th></tr></thead><tbody>'+voll.map(p=>row(art,p)).join('')+'<tr><th>Summe</th><th>'+eur(sP)+'</th><th>'+(isVa?eur(sI):'')+'</th></tr></tbody></table></div>'+
   (leer.length?'<details'+(voll.length?'':' open')+'><summary class="muted" style="font-size:.875rem;padding:6px 0">Weitere Posten ('+leer.length+') – leer, nur bei Bedarf eintragen</summary><div class="scroll"><table><tbody>'+leer.map(p=>row(art,p)).join('')+'</tbody></table></div></details>':'')};
 h+=tab('Einnahme','Einnahmen',pE,iE)+tab('Ausgabe','Ausgaben',pA,iA);
 h+='<p><strong>Saldo Plan: '+eur(pE-pA)+'</strong>'+(isVa?' · <strong>Ist: '+eur(iE-iA)+'</strong> <span class="muted" style="font-size:.8125rem">(Ist kommt aus Finanzen und der Kassenabrechnung)</span>':'')+'</p>'+
  (e.cal==='va'&&VD[v]&&VD[v].gema?'<p class="muted" style="font-size:.8125rem">GEMA-pflichtig: Den Betrag trägt Finanzen ein, sobald die Rechnung da ist.</p>':'')+'</section>';
 return h}
