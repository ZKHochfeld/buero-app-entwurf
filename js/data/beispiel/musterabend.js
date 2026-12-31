// BEISPIELDATEN (erfunden, keine echten Personen): musterabend. Für echte Daten wird diese Datei nicht geladen
// ---- Musterabend für die Runde: ein Konzert mit Band, einmal vorbei (14.11.) und einmal in Planung (12.12.). Alles erfunden. ----
function musterabend(){const e1=E.find(e=>e.cal==='va'&&e.d==='2026-11-14'),e2=E.find(e=>e.cal==='va'&&e.d==='2026-12-12');if(ANSCHLUSS||!e1||!e2)return;/* Musterabend nur mit Beispielterminen */const v1=vaName(e1),v2=vaName(e2),lb=VERANST.find(v=>/laufender/.test(v)),band='Los Ejemplos';
 if(!VERANST.includes(v2)){VERANST.splice(VERANST.indexOf(lb),0,v2);FIN[v2]=[]}VA_E[v1]=e1;VA_E[v2]=e2;
 const basis=()=>({partner:band,firma:'Los Ejemplos GbR',ansprech:'Pat Beispiel',str:'Beispielweg 5',ort:'47000 Musterstadt',mail:'band@beispiel.invalid',vtyp:'Konzert',genre:'Cumbia und Folk',einlass:'19:30',preis:'10',erm:'6',cat:'wir',
  vereinb:'Merch-Verkauf durch die Band ist erlaubt. Fotos vom Abend dürfen auf Webseite und Instagram.',zl:{aufbau:'16:00',soundcheck:'18:00',abbau:'23:30'},zx:[{u:'18:45',t:'Essen für die Band'},{u:'21:15',t:'Pause'}],abend:'Mira',erw:'90',ff:{Zuschauererwartung:'90'}});
 Object.assign(dl(e1),basis(),{dtyp:'fest',gage:'450',gtext:'inkl. Fahrtkosten, gegen Rechnung',vstat:'unterschrieben',vnr:'00124',vdat:'2026-10-20',plan:{'Getränke':700,'Wareneinsatz Getränke und Essen':240,'Werbung: Druck':45,'Veranstaltungstechnik':150}});
 Object.assign(dl(e2),basis(),{dtyp:'garantie',sockel:'300',pBand:'70',kosten:'200',gtext:'Garantie oder Beteiligung, je nachdem was mehr ist',vstat:'verschickt',vnr:'00130',vdat:'2026-11-17',unterk:'penn',unterkBem:'2 Schlafplätze im Gruppenraum',erw:'110',ff:{Zuschauererwartung:'110'},plan:{'Getränke':500,'Wareneinsatz Getränke und Essen':200,'Werbung: Druck':45,'Veranstaltungstechnik':150}});
 VD[v1]={gema:true,setlist:'da',gaeste:'',preis:'10',ksk:true,gtyp:'fest',gage:'450',kuenstler:band};
 VD[v2]={gema:true,setlist:'offen',gaeste:'',preis:'10',ksk:true,gtyp:'anteil',gage:'300',kuenstler:band};
 syncVD(e1);syncVD(e2);
 // Kasse 14.11.: je 100 € Wechselgeld
 const W=()=>({1000:5,500:4,200:10,100:10});
 KASSE[v1]={abend:{a:W(),e:{5000:6,2000:15,1000:16,500:16,200:10,100:20},aus:[],karte:10000,diffTxt:'8 Gäste ermäßigt (5 € statt 10 €), siehe Strichliste'},theke:{a:W(),e:{5000:4,2000:12,1000:15,500:14,200:20,100:30,50:20},aus:[{p:'Eiswürfel von der Tankstelle',c:1200,beleg:'Bon liegt in der Kasse'}],karte:9800},
  ft:null,modus:'verein',mw:{abend:'7 %',theke:'19 %',ft:''},von:'mira',um:'23:30',fertig:null,gaeste:'92'};
 // 20.12.2026: Vortrag 15.11. – Wechselgeld vorher schon gezählt (Theke 100 €, Eintritt frei), Abrechnung noch offen
 {const e3=E.find(e=>e.cal==='va'&&e.d==='2026-11-15'&&/^Vortrag/.test(e.t));if(e3){const k3=kAnlegen(vaName(e3));k3.modus='kein';k3.theke.a=W();k3.von='deniz';k3.vorher={von:'deniz',am:'So 15.11., 18:30 Uhr'}}}
 kFertig(VERANST.indexOf(v1));KASSE[v1].fertig.am='14.11.2026, 23:40';
 A.filter(t=>t.kasse&&t.kasse.va===v1).forEach(t=>{t.p='mira';if(t.log[0]){t.log[0].p='mira';t.log[0].am='14.11., 23:40'}});
 FIN[v1].push({art:'Ausgabe',p:'Werbung: Druck: Plakate und Flyer (Druckerei)',b:45,q:'Beleg von Jona, Eigenveranstaltung',kat:'Werbung: Druck'});
 // Belege zum Abend: Rechnung der Band, Honorar extern, Einkauf, Druck (schon übernommen), Bon ohne Quittung, aufgeteilt
 BEL.push({id:belId++,n:'Rechnung Los Ejemplos: Gage 14.11.',betrag:450,teile:[{zweck:'Eigenveranstaltung',va:v1,b:450}],bez:'Überweisung (Rechnung)',datei:'rechnung_los_ejemplos_2026-11.pdf',von:'mira',am:'16.11.',st:'zu prüfen',vertrag:true,pos:[['Gage laut Vertrag 00124',400],['Fahrtkosten pauschal',50]],rk:{von:'Los Ejemplos · Beispielweg 9 · Köln',nr:'Rechnung Nr. LE-2026-11',iban:'IBAN DE00 0000 0000 0000 0000 00'}},
  {id:belId++,n:'Honorar Tontechnik (Kai Brandt)',betrag:150,teile:[{zweck:'Eigenveranstaltung',va:v1,b:150}],bez:'Überweisung (Rechnung)',datei:'honorarquittung_ton_1411.pdf',von:'mira',am:'15.11.',st:'zu prüfen',honorar:true,pos:[['Tontechnik 14.11., pauschal',150]]},
  {id:belId++,n:'Getränke für den Musterabend (Großmarkt)',betrag:236.4,teile:[{zweck:'Eigenveranstaltung',va:v1,b:236.4}],bez:'Karte des Vereins',datei:'bon_musterabend_getraenke.jpg',von:'sam',am:'13.11.',st:'zu prüfen',pos:[['Pils, 4 Kisten',79.6],['Cola und Limo, 6 Kisten',71.4],['Mineralwasser, 4 Kisten',23.6],['Wein, 12 Flaschen',61.8]]},
  {id:belId++,n:'Plakate und Flyer (Druckerei)',betrag:45,teile:[{zweck:'Eigenveranstaltung',va:v1,b:45}],bez:'Überweisung (Rechnung)',datei:'rechnung_druckerei_1103.pdf',von:'jona',am:'02.11.',st:'geprüft',kat:'Werbung: Druck',pos:[['Plakate A3, 30 Stück',30],['Flyer A6, 200 Stück',15]]},
  {id:belId++,n:'Essen für die Band und Kaffee fürs Café (Supermarkt)',betrag:32.8,teile:[{zweck:'Eigenveranstaltung',va:v1,b:20.8},{zweck:'Bar und Gastronomie',va:lb,b:12}],bez:'Auslage (eigenes Geld)',datei:'',von:'deniz',am:'14.11.',st:'zu prüfen',pos:[['Brot, Käse, Obst',20.8],['Kaffee, 2 × 500 g',12]]});
 // Aufgaben 14.11.: Vorbereitung erledigt, Nachbereitung offen
 const t1='Musterabend 14.11.: ',tg='2026-11-14';
 const par1=T({t:t1+'Konzert mit Band (Los Ejemplos)',b:'va',ev:e1.i,p:'mira',frist:tg,fs:'arbeit',vl:3,ks:'Eigenveranstaltung',
  notiz:'Musterabend zum Zeigen in der Runde. Der Abend ist vorbei: Vorbereitung, Einsätze und Kassenabrechnung sind erledigt. Offen ist nur die Nachbereitung (Setlist, GEMA-Rechnung, Gage überweisen, Nachbericht). Finanzen findet alle Unterlagen unter „Unterlagen zur Prüfung“.',
  pack:[{t:'Kabeltrommel',ok:true},{t:'Wechselgeld Abendkasse (100 €)',ok:true},{t:'Wechselgeld Theke (100 €)',ok:true},{t:'Stempel und Gästeliste',ok:true},{t:'Getränkekarte ausdrucken',ok:true}]});
 par1.k=[{p:'sam',t:'Getränke sind kalt gestellt, Eis hole ich auf dem Weg.',am:'14.11., 17:20'},{p:'mira',t:'Band ist da, Soundcheck um 18 Uhr.',am:'14.11., 16:40'}];
 par1.log=[{p:'mira',t:'Kasse abgerechnet',am:'14.11., 23:40'},{p:'mira',t:'Vorgang aus Ablauf „Konzert mit Band (GEMA)“ angelegt',am:'20.10., 10:05'}];
 const k1=o=>T(Object.assign({b:'va',parent:par1.id,fs:'erledigt'},o,{t:t1+o.t}));
 k1({t:'Mit der Band klären: Gage, Eintritt, Setlist',p:'mira',frist:'2026-10-20'});
 k1({t:'Bei der GEMA anmelden',p:'mira',frist:'2026-11-07',notiz:'Am 21.10. im GEMA Onlineportal angemeldet.'});
 k1({t:'Setlist von der Band anfordern',p:'mira',frist:'2026-11-14'});
 k1({t:'Setlist und Einnahmen bei der GEMA melden',p:'mira',fs:'offen',frist:'2026-12-05',notiz:'Die Setlist liegt vor. Spätestens 3 Wochen nach dem Abend im GEMA Onlineportal unter „Meine Setlists“ einreichen, dazu die Einnahmen aus dem Kartenverkauf melden.'});
 k1({t:'GEMA-Rechnung an Finanzen weitergeben',p:'mira',fs:'offen',frist:'2026-12-31',notiz:'Die Rechnung der GEMA kommt nach der Anmeldung. Dann unter „Beleg einreichen“ hochladen.'});
 k1({t:'Tech-Rider prüfen',p:'mira',frist:'2026-11-07',rider:{datei:'TechRider_LosEjemplos.pdf',von:'band@beispiel.invalid',ki:false,ok:true}}).log=[{p:'mira',t:'Tech-Rider geprüft, alles im Haus',am:'03.11., 11:20'},{p:'auto',t:'Aus E-Mail angelegt, Anhang abgelegt',am:'02.11., 20:47'}];
 k1({t:'Plakat und Flyer drucken lassen',b:'oe',p:'jona',frist:'2026-10-30'});
 k1({t:'Sharepic posten',b:'oe',p:'jona',frist:'2026-11-07'});
 k1({t:'Nachbericht mit Fotos',b:'oe',p:'jona',fs:'arbeit',frist:'2026-11-21',ext:5,notiz:'Fotos von Lea M. (ehrenamtlich, Nennung im Bildnachweis).'});
 k1({t:'Aufbau und Stühle',art:'Einsatz',p:'jona',z:'zugesagt',mit:['deniz'],datum:tg,von:'16:00',bis:'18:00',frist:tg});
 k1({t:'Abendkasse',art:'Einsatz',p:'mira',z:'zugesagt',datum:tg,von:'19:30',bis:'22:30',frist:tg});
 k1({t:'Theke',b:'bg',art:'Theke',p:'sam',z:'zugesagt',mit:['deniz'],datum:tg,von:'19:30',bis:'23:30',frist:tg});
 k1({t:'Tontechnik',art:'Einsatz',ext:1,fach:'Ton',datum:tg,von:'17:30',bis:'23:30',frist:tg,notiz:'Extern: Kai Brandt, Honorar 150 € gegen Quittung.'});
 k1({t:'Abbau und Aufräumen',art:'Einsatz',p:'sam',z:'zugesagt',mit:['jona'],datum:tg,von:'23:00',bis:'23:59',frist:tg});
 T({t:t1+'Gage an Los Ejemplos überweisen',b:'fi',p:'alex',ev:e1.i,frist:'2026-11-28',ks:'Eigenveranstaltung',notiz:'Die Rechnung der Band liegt unter „Belege zu prüfen“. Vorher unter „Unterlagen zur Prüfung“ vergleichen, ob sie zum Vertrag passt.'});
 T({t:t1+'Gage für die Künstlersozialabgabe vormerken',b:'fi',p:'alex',evZu:e1.i,frist:'2027-03-31',ks:'Eigenveranstaltung',notiz:'Gagen an Künstler*innen werden einmal im Jahr an die Künstlersozialkasse gemeldet. Ob der Verein abgabepflichtig ist, klärt die Steuerberatung.'});
 // Inventar, Verbrauch, Einkaufsliste
 [2,7].forEach(id=>INV.find(x=>x.id===id).res.push({d:tg,z:v1,p:'mira'},{d:'2026-12-12',z:v2,p:'mira'}));
 const bech=INV.find(x=>x.id===12);bech.m-=60;VB.push({inv:12,n:bech.n,m:60,va:v1,von:'sam',am:'15.11.',gemeldet:false});
 EK.push({id:ekId++,n:bech.n,m:100,grund:'unter Mindestbestand (nach dem Musterabend)',quelle:'Inventar',o:bech.o,von:'sam',am:'15.11.'});
 // Aufgaben 12.12.: alles offen
 const t2='Musterabend 12.12.: ',tg2='2026-12-12';
 const par2=T({t:t2+'Konzert mit Band (Los Ejemplos)',b:'va',ev:e2.i,p:'mira',frist:tg2,fs:'arbeit',vl:3,ks:'Eigenveranstaltung',wv:'2026-11-24',wvText:'Band fragt nach Schlafplätzen: Rückmeldung geben',rem:'2026-12-01',remAn:'alle',
  notiz:'Musterabend zum Zeigen in der Runde: derselbe Abend noch einmal, diesmal in der Planung.',
  pack:[{t:'Kabeltrommel',ok:false},{t:'Wechselgeld Abendkasse (100 €)',ok:false},{t:'Wechselgeld Theke (100 €)',ok:false},{t:'Stempel und Gästeliste',ok:false},{t:'Getränkekarte ausdrucken',ok:false}]});
 par2.k=[{p:'jona',t:'Plakatentwurf liegt im Ordner, bitte bis Freitag anschauen.',am:'19.11., 09:12'}];
 par2.log=[{p:'mira',t:'Vertrag an die Band verschickt',am:'17.11., 15:30'},{p:'mira',t:'Termin vom 14.11. kopiert, Vorgang aus Ablauf „Konzert mit Band (GEMA)“ angelegt',am:'16.11., 12:00'}];
 const k2=o=>T(Object.assign({b:'va',parent:par2.id},o,{t:t2+o.t}));
 k2({t:'Mit der Band klären: Gage, Eintritt, Setlist',p:'mira',fs:'arbeit',frist:'2026-11-24'});
 k2({t:'Bei der GEMA anmelden',frist:'2026-12-01'});
 k2({t:'Setlist von der Band anfordern',frist:'2026-12-05'});
 k2({t:'Setlist und Einnahmen bei der GEMA melden',frist:'2027-01-02'});
 k2({t:'GEMA-Rechnung an Finanzen weitergeben',frist:'2027-01-31'});
 k2({t:'Tech-Rider prüfen',frist:'2026-11-28',rider:{datei:'TechRider_LosEjemplos_Dezember.pdf',von:'band@beispiel.invalid',ki:false,ok:false},notiz:'Von selbst angelegt: Mail an kontakt@ mit Anhang am 18.11. um 19:05.'}).log=[{p:'auto',t:'Aus E-Mail angelegt, Anhang abgelegt',am:'18.11., 19:05'}];
 k2({t:'Plakat gestalten',b:'oe',p:'jona',fs:'arbeit',frist:'2026-11-27',hilfe:[{von:'jona',an:'deniz',t:'Kannst du den Plakattext Korrektur lesen?',am:'19.11.2026, 10:15',st:'hilft'}]});
 k2({t:'Sharepic posten',b:'oe',p:'jona',frist:'2026-12-01',notiz:'Bild und Text stehen im Bereich Veranstaltungen unter „Sharepics“. Den Text schlägt die KI vor, ein Mensch prüft ihn.'});
 const ek2=k2({t:'Getränke einkaufen',b:'bg',art:'Einkauf',p:'sam',frist:'2026-12-11',ks:'Eigenveranstaltung'});
 k2({t:'Aufbau und Stühle',art:'Einsatz',p:'jona',z:'zugesagt',datum:tg2,von:'16:00',bis:'18:00',frist:tg2});
 k2({t:'Abendkasse',art:'Einsatz',p:'mira',z:'angefragt',datum:tg2,von:'19:30',bis:'22:30',frist:tg2});
 k2({t:'Theke',b:'bg',art:'Theke',datum:tg2,von:'19:30',bis:'23:30',frist:tg2});
 k2({t:'Einlass und Sicherheit',art:'Einsatz',fach:'Sicherheit',p:'bora',z:'zugesagt',datum:tg2,von:'19:00',bis:'23:30',frist:tg2});
 k2({t:'Einlass und Sicherheit',art:'Einsatz',fach:'Sicherheit',datum:tg2,von:'19:00',bis:'23:30',frist:tg2});
 k2({t:'Tontechnik',art:'Einsatz',fach:'Ton',datum:tg2,von:'17:30',bis:'23:30',frist:tg2,notiz:'Im Team kann niemand die Tontechnik übernehmen. Bitte extern anfragen (Externe: Ton).'});
 k2({t:'Abbau und Aufräumen',art:'Einsatz',datum:tg2,von:'23:00',bis:'23:59',frist:tg2});
 EK.push({id:ekId++,n:'Getränke für den Musterabend (laut Bestellliste)',m:1,grund:'für die Aufgabe „'+ek2.t+'“',b:'bg',quelle:'Aufgabe',aufgabe:ek2.id,zweck:'Eigenveranstaltung',va:v2,o:'',von:'sam',am:'19.11.'});
 // Honorarkraft mit Zugang „Projekt“ (Kim, erfunden): sieht nur diesen Vorgang und kauft dafür ein
 const pk='Projekt Nachbarschaft (Fördermittel)';
 BEL.push({id:belId++,n:'Honorarrechnung Nr. 2026-07 (Kim)',betrag:150,teile:[{zweck:pk,va:VERANST[VERANST.length-1],b:150,fpos:'Honorare'}],bez:'Überweisung (Rechnung)',datei:'rechnung_kim_2026-07.pdf',von:'kim',am:'17.11.',eingang:'2026-11-17',st:'zu prüfen',hon:{nr:'2026-07',dat:'2026-11-16',zr:'Vorbereitung Erzählcafé, Oktober 2026',proj:pk,hv:'hv1'}});
 const par3=T({t:'Projekt Nachbarschaft: Erzählcafé am 10.12.',b:'fm',p:'sam',frist:'2026-12-10',fs:'arbeit',ks:pk,notiz:'Beispiel für eine Honorarkraft mit Zugang „Projekt“: Kim legt ihre Aufgaben selbst an. Das Team teilt ihr nichts zu und plant sie nicht ein.'});
 // evZu = gehört zu diesem Termin, ohne selbst der Vorgang dazu zu sein (Filter „Veranstaltung“ in der Arbeitslage, Özkan 26.12.2026)
 const evNr=(cal,d,re)=>{const e=E.find(x=>x.cal===cal&&x.d===d&&re.test(x.t));return e?e.i:null};
 par3.evZu=evNr('rb','2026-12-10',/Erzählcafé/);
 {const th=A.find(a=>a.t==='Theke beim Spieleabend');if(th)th.evZu=evNr('va','2026-11-19',/^Spieleabend$/)}
 const k3=o=>T(Object.assign({b:'fm',parent:par3.id,ks:pk},o));
 k3({t:'Ablauf und Gesprächsfragen vorbereiten',p:'kim',von:'kim',fs:'arbeit',frist:'2026-12-03',log:[{p:'kim',t:'Selbst angelegt',am:'18.11., 16:20'}]});
 k3({t:'Einladungen in der Nachbarschaft verteilen',frist:'2026-12-01'});
 k3({t:'Saal vormerken',p:'sam',fs:'erledigt',frist:'2026-11-20'});
 const ek3=k3({t:'Kaffee, Kuchen und Namensschilder einkaufen',art:'Einkauf',p:'kim',von:'kim',frist:'2026-12-09',log:[{p:'kim',t:'Selbst angelegt',am:'18.11., 16:20'}]});
 k3({t:'Aufbau Erzählcafé',p:'kim',von:'13:00',bis:'14:00',datum:'2026-12-10',ersteller:'kim',frist:'2026-12-10',log:[{p:'kim',t:'Selbst angelegt',am:'18.11., 16:20'}]});
 EK.push({id:ekId++,n:'Kaffee, Kuchen und Namensschilder',m:1,grund:'für die Aufgabe „'+ek3.t+'“',b:'fm',quelle:'Aufgabe',aufgabe:ek3.id,zweck:pk,va:VERANST[VERANST.length-1],o:'',von:'kim',am:'19.11.'});
 PM.push({va:v2,titel:'Musterabend: Los Ejemplos live',datum:'Sa 12.12.2026',zeit:'20–23 Uhr, Einlass 19:30',ort:'ZK Hochfeld, Saal',hinweis:'Eintritt 10 €, ermäßigt 6 €',band,text:'Cumbia und Folk zum Tanzen und Zuhören. Zwei Sets, dazwischen Pause an der Theke.',bildnw:'Foto: Los Ejemplos',rechte:true,quelle:'Einreichung über die Webseite',img:0,status:''});
 // Personalbedarf (27.12.2026): zwei weitere Plätze an der Theke, am Ende angelegt, damit die Nummern der anderen Beispiele gleich bleiben
 for(let i=0;i<2;i++)k2({t:'Theke',b:'bg',art:'Theke',datum:tg2,von:'19:30',bis:'23:30',frist:tg2});
 S.kasse=null;clearTimeout(toast.h);const tEl=document.getElementById('toast');if(tEl)tEl.hidden=true}
