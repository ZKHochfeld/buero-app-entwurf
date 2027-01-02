// Ansicht: kasse-band – Zahlung an die Band aus der Kassenabrechnung (Entwurf_Kasse, Özkan: Ja am 31.12.2026)
// Woher das Bargeld kommt (Özkan, 29. und 31.12.2026):
// - Gesamter Eintritt oder Prozente, auch wenn nur die Mindestgage greift: Eintrittskasse. Reicht das Bargeld dort nicht: Rest per Überweisung. Wechselgeld bleibt unangetastet.
// - Feste Gage und Fahrtpauschale: Thekenkasse. Ohne Theke oder bei zu wenig Geld dort: Bürokasse (Barkasse des Vereins).
// Gebucht wird beim Abschließen. Bezahlt ist eine Zahlung erst, wenn jemand sie bestätigt (k.bez, danach x.zd an der Buchung).
const KAUS={abend:'Eintrittskasse',theke:'Thekenkasse',buero:'Bürokasse (Barkasse des Vereins)',konto:'Vereinskonto (Überweisung)'};
const kC=x=>Math.round((+x||0)*100),kBand=v=>{const d=dealVon(v);return d&&d.art==='band'?d:null},kBet=d=>!!d&&(d.dtyp==='garantie'||d.dtyp==='tuer');
// Auswahl „Eintritt“ passt immer zum Deal: Beteiligung heißt nie „bleibt beim Verein“, feste Gage nie „Band bekommt den Eintritt“ (sonst doppelt gebucht)
function kModusRicht(v,k){if(k.ft||k.fertig)return k;const d=kBand(v);if(kBet(d)&&k.modus==='verein')k.modus='band_aus';else if(d&&d.dtyp==='fest'&&k.modus==='band_aus')k.modus='verein';return k}
const kModusTxt=(v,m)=>m==='band_aus'&&kBet(kBand(v))?'Wir kassieren, die Band bekommt ihren Anteil laut Vertrag':MODUS[m];
const kModusWahl=v=>{const d=kBand(v);return Object.keys(MODUS).filter(m=>!(kBet(d)&&m==='verein')&&!(d&&d.dtyp==='fest'&&m==='band_aus'))};
// Bargeld in einer Kasse ohne das Wechselgeld
const kBarDa=r=>r?Math.max(0,r.e-r.a-r.rein):0;
// Steht für den Abend schon ein übernommener Beleg mit dieser Kategorie in den Finanzen?
// Nicht dazu zählen der Vorschuss, Rechnungen von jemand anderem (nb, belFremd) und Rechnungen, auf die schon eine Zahlung aus der Kasse angerechnet ist
const reAng=f=>(f.ang||0)>(f.vsa||0),kKatBel=(v,kat)=>(FIN[v]||[]).filter(f=>f.bel!=null&&!reAng(f)&&!f.nb&&!f.sto&&!f.stoZu&&katVon(f)===kat&&!(kat==='Gagen'&&belFremd(belVon(f.bel),v))&&!vsGeb(v).includes(f)),kKatBeleg=(v,kat)=>kKatBel(v,kat).length>0;
// Was die Band bekommt und woher. L: Zahlungen {id,n,c = Ausgabe, bar = jetzt zu zahlen (ohne Vorschuss), aus, vor, nach, grund, q, p, kat}; rw: Rechenweg; hin: Hinweise
function kBandPlan(v,k,r){const P={name:'Band',L:[],rw:[],hin:[],weg:'bar',wahl:false,summe:0,kosten:0,vs:0,vsB:0};if(k.ft)return P;
 const d=kBand(v),bet=kBet(d),fest=!!d&&d.dtyp==='fest'&&kC(d.gage)>0,ohne=!bet&&!fest&&k.modus==='band_aus',ein=(r.abend?Math.max(0,r.abend.ges):0)+kVvk(v,k,r);
 P.name=d&&d.partner||'Band';P.weg=k.bandWeg||(ohne||!d||d.zweg==='bar'?'bar':'ueber');const bar=P.weg==='bar',nm=P.name;
 let T=kBarDa(r.theke),c=0;
 const theke=(o,betr)=>{const ok=!!r.theke&&T>=betr;P.L.push({...o,bar:betr,aus:ok?'theke':'buero',...(ok?{vor:T,nach:T-betr}:{grund:r.theke?'In der Thekenkasse ist dafür zu wenig Geld.':'An diesem Abend gab es keine Theke.'})});if(ok)T-=betr};
 // Gage
 if(bet&&k.modus==='band_selbst')P.hin.push('Die Band hat den Eintritt selbst kassiert. Die App rechnet deshalb hier keine Gage aus.');
 else if(bet){const basis=r.abend?'Bar '+cent(r.abend.ein)+' und Karte '+cent(r.abend.karte)+(d.vvk?' und Vorverkauf '+cent(k.vvk||0):'')+' zusammen':'Kein Eintritt an diesem Abend';c=kC(bandAnteil(d,ein/100));
  if(d.dtyp==='garantie'){const ko=kC(d.kosten),pr=Math.round((+d.pBand||0)*Math.max(0,ein-ko)/100),s=kC(d.sockel);P.rw.push([(+d.pBand||0)+' % von '+cent(Math.max(0,ein-ko)),pr,basis+(ko?', minus '+cent(ko)+' Kosten':'')]);
   if(s)P.rw.push(['Mindestens vereinbart',s,pr<s?'Die Mindestgage ist höher, sie gilt.':'Der Anteil ist höher oder gleich, er gilt.'])}
  else P.rw.push([d.pBand===''||+d.pBand===100?'Gesamter Eintritt':(+d.pBand||0)+' % von '+cent(ein),c,basis])}
 else if(fest){c=kC(d.gage);P.rw.push(['Feste Gage laut Vertrag',c,'Hängt nicht vom Eintritt ab.'])}
 else if(ohne){c=ein;P.rw.push(['Gesamter Eintritt',c,'Bar '+cent(r.abend?r.abend.ein:0)+' und Karte '+cent(r.abend?r.abend.karte:0)+' zusammen'])}
 P.wahl=!!d&&(c>0||(d.rkart==='pausch'&&kC(d.reise)>0));
 const V=c?vsGeb(v):[],vs=d&&(d.vsdat||V.length)&&c?Math.min(c,kC(d.vorsch)):0,vsB=Math.min(vs,finC(V)),due=c-vs,cb=c-vsB,q=ohne?'Quittung der Band':'Gage laut Deal',p=ohne?'Eintritt an die Band ausgezahlt':'Gage '+nm+' laut Deal ('+(fest?'Festgage':d&&d.dtyp==='tuer'?'Anteil vom Eintritt':'Garantie + Beteiligung')+')',g={id:'gage',n:'Gage',q,p,kat:'Gagen'};
 
 if(c&&kKatBeleg(v,'Gagen')){P.hin.push('Zur Gage gibt es schon eine übernommene Rechnung. Sie wird hier nicht noch einmal gebucht und nicht bar ausgezahlt.');const fe=c-vs-finC(kKatBel(v,'Gagen'));if(fe>0)P.hin.push('Die Rechnung ist '+cent(fe)+' niedriger als die Gage laut Vertrag. Bitte klären, ob die Band noch Geld bekommt.')}
 else{if(c)(FIN[v]||[]).filter(f=>f.bel!=null&&!f.nb&&!f.sto&&!f.stoZu&&katVon(f)==='Gagen'&&belFremd(belVon(f.bel),v)).forEach(f=>P.hin.push('Unter „Gagen“ steht auch eine Rechnung von „'+belVon(f.bel).empf+'“ über '+cent(kC(f.b))+'. Sie zählt nicht als Gage von '+nm+'. Gehört sie doch zur Band, den Namen bitte im Deal ergänzen, sonst wird die Gage doppelt gezahlt.'));
 if(c&&fest&&!bar){P.hin.push('Die feste Gage wird überwiesen, sobald die Rechnung der Band da ist. Sie kommt nicht aus der Kasse.')}
 else if(c){if(vs)P.rw.push([d.vsdat?'Vorschuss, schon gezahlt am '+fdJ(d.vsdat):'Vorschuss, schon bei Finanzen gebucht',-vs]);P.vs=vs;P.vsB=vsB;if(!cb)P.hin.push('Die Gage ist mit dem Vorschuss schon bezahlt und gebucht.');
  if(!cb);else if(!bar)P.L.push({...g,c:cb,bar:due,aus:'konto'});
  else if(fest){if(due)theke({...g,c:cb},due);else P.L.push({...g,c:cb,bar:0,aus:'theke'})}
  else{const da=kBarDa(r.abend),jetzt=Math.min(due,da),rest=due-jetzt;
   if(cb-rest>0)P.L.push({...g,c:cb-rest,bar:jetzt,aus:'abend',vor:da,nach:da-jetzt});
   if(rest)P.L.push({...g,id:'rest',n:c-rest>0?'Rest der Gage':'Gage',p:p.replace(/\)$/,', Rest per Überweisung)'),c:rest,bar:rest,aus:'konto',grund:'In der Eintrittskasse ist nicht genug Bargeld. Dieser Teil wird überwiesen.'})}
  // Der Rest steht schon auf der übernommenen Rechnung der Band (Befund 90)
  if((FIN[v]||[]).some(f=>reAng(f)&&!f.sto&&!f.stoZu&&!belVorsch(belVon(f.bel),v))){const n=P.L.length;P.L=P.L.filter(x=>x.aus!=='konto'||kBezahlt(k,x));if(P.L.length<n){P.re=true;P.hin.push('Der Rest der Gage steht auf der übernommenen Rechnung der Band und wird darüber überwiesen.')}}}}
 // Fahrt
 let fahrt=0;if(d&&d.dtyp){const f=kC(d.reise);
  if(d.rkart==='beleg'&&f)P.hin.push('Reisekosten nach Beleg, höchstens '+cent(f)+': Bitte den Beleg einreichen oder bei den Ausgaben der Thekenkasse eintragen.');
  else if(d.rkart==='pausch'&&f){if(fahrtBel(v))P.hin.push('Zur Fahrt gibt es schon einen übernommenen Beleg. Sie wird hier nicht noch einmal gebucht.');
   else if(fest&&!bar)P.hin.push('Die Fahrtpauschale von '+cent(f)+' kommt mit auf die Rechnung der Band.');
   else{fahrt=f;P.rw.push(['Fahrtpauschale laut Vertrag',f]);const o={id:'fahrt',n:'Fahrtpauschale',q:'Fahrt laut Deal',p:'Fahrtpauschale '+nm+' laut Deal',kat:'Reisekosten',c:f};if(bar)theke(o,f);else P.L.push({...o,bar:f,aus:'konto'})}}}
 if(d&&c&&d.brutto==='netto'&&d.ust==='id')P.hin.push('Im Vertrag steht „netto“. Die Umsatzsteuer kommt also dazu und ist hier noch nicht eingerechnet. Bitte vor der Auszahlung klären.');
 if(d&&c&&d.ausl)P.hin.push('Band aus dem Ausland: Ausländersteuer vor der Auszahlung klären.');
 P.kosten=P.L.reduce((s,x)=>s+x.c,0)+P.vsB;P.summe=P.L.reduce((s,x)=>s+x.bar,0);return P}
// Bestätigte Zahlung gilt nur für genau diesen Betrag aus genau dieser Kasse
const kBezahlt=(k,x)=>{if(!x.bar)return {am:'',vs:true};const b=k.bez&&k.bez[x.id];return b&&b.c===x.bar&&b.aus===x.aus?b:null};
const kBezTxt=(x,b)=>b.vs?'Mit dem Vorschuss schon bezahlt.':'Am '+fdJ(b.am)+(b.um?' um '+esc(b.um)+' Uhr':'')+' '+(x.aus==='konto'?'überwiesen':'bar ausgezahlt')+', vermerkt von '+esc(pn(b.von))+'.';
const kZl=(l,w,s,k)=>'<div class="kzl'+(k?' '+k:'')+'"><span>'+l+(s?'<small>'+s+'</small>':'')+'</span><span class="kw">'+w+'</span></div>';
const kRw=P=>P.rw.map(([l,c,s])=>kZl(esc(l),cent(c),s?esc(s):'')).join('')+(P.L.length?kZl('Die Band bekommt'+(P.vs?' noch':''),cent(P.summe),'','sum'):'')+P.hin.map(h=>'<div class="box" style="margin-top:8px"><p>'+esc(h)+'</p></div>').join('');
// Kasten je Zahlung. zu = Abrechnung schon abgeschlossen
function kZahlHtml(v,k,x,zu){const i=VERANST.indexOf(v),b=kBezahlt(k,x),alt=!b&&k.bez&&k.bez[x.id],ko=x.aus==='konto';
 return '<div class="kzahl'+(b?' da':'')+'"><h5><span>'+x.n+'</span><span>'+cent(x.bar)+'</span></h5><p>'+(ko?'per <strong>Überweisung</strong> vom Vereinskonto':'aus der <strong>'+KAUS[x.aus]+'</strong>'+(x.vor!=null&&!zu?' · danach noch '+cent(x.nach)+' (vorher '+cent(x.vor)+')':''))+'</p>'+(x.grund?'<p class="muted" style="font-size:.8125rem">'+esc(x.grund)+'</p>':'')+
 (alt?'<div class="box"><p>Die Band hat schon '+cent(alt.c)+' bekommen ('+KAUS[alt.aus]+'). Jetzt sind es '+cent(x.bar)+'. Bitte den Unterschied ausgleichen und dann neu bestätigen.</p></div>':'')+
 (b?'<p>'+kBezTxt(x,b)+(b.vs?'':' <button type="button" class="small" data-act="kbzweg" data-id="'+x.id+'" data-va="'+i+'">Zurücknehmen</button>')+'</p>':
  ko&&!zu?'<p class="muted">Steht nach dem Abschließen bei Finanzen unter „An die Band zu zahlen“.</p>':
  '<div class="row" style="align-items:flex-end">'+(ko?'<label>Überwiesen am<input type="date" id="kbz-'+i+'-'+x.id+'" value="'+HEUTE+'"></label>':'')+'<button type="button" data-act="kbz" data-id="'+x.id+'" data-va="'+i+'">'+cent(x.bar)+(ko?' überwiesen':' ausgezahlt')+'</button></div>'+(zu&&(x.aus==='abend'||x.aus==='theke')?'<p class="muted" style="font-size:.8125rem">Das Geld aus dieser Kasse liegt seit dem Abschluss in der Einnahmenkasse.</p>':''))+'</div>'}
// Schritt 3 der Abrechnung
function kBandInnen(v,k,r){const i=VERANST.indexOf(v),so=r.abend&&kSoll(v,'abend');
 const P=kBandPlan(v,k,r);if(!P.rw.length&&!P.hin.length)return '<p class="muted" style="margin:0">Für diesen Abend ist keine Zahlung an eine Band vereinbart.</p>';
 if(!kAktiv(k).some(s=>r[s].e>0||r[s].karte>0))return '<p class="muted" style="margin:0">Bitte erst zählen. Danach steht hier, was die Band bekommt.</p>';
 if(so&&r.abend.ein!==so.c&&!r.abend.dt)return '<div class="box"><p>Bitte zuerst oben erklären, warum die Eintrittskasse abweicht. Danach rechnet die App aus, was die Band bekommt.</p></div>';
 return kRw(P)+(P.wahl?'<label style="max-width:320px;margin-top:10px">Wie wird die Band bezahlt?<select data-act="kbweg" data-va="'+i+'"><option value="bar"'+(P.weg==='bar'?' selected':'')+'>bar am Abend</option><option value="ueber"'+(P.weg==='ueber'?' selected':'')+'>per Überweisung</option></select></label>':'')+
  P.L.map(x=>kZahlHtml(v,k,x)).join('')+(P.L.length?'<p style="margin:12px 0 0"><button type="button" data-act="kbq" data-va="'+i+'">Quittung für die Band</button></p>':'')}
// Vorverkauf des Abends: Die Kasse bucht ihn nicht, er zählt aber zum Eintritt (01.01.2027)
const kVvk=(v,k,r)=>r.abend&&(kBand(v)||{}).vvk?k.vvk||0:0;
// Schritt 4: was bleibt, und wie viel Bargeld danach in den Kassen liegt
function kEndeInnen(v,k,r){if(!k.fertig&&kAktiv(k).some(s=>kSum(k[s].a)>0)&&kAktiv(k).every(s=>!kSum(k[s].e)&&!+k[s].karte))return '<p class="muted" style="margin:0">Erst die Kasse zählen, dann steht hier das Ergebnis.</p>';const P=kBandPlan(v,k,r),vvk=kVvk(v,k,r),akt=kAktiv(k),aus=akt.reduce((s,x)=>s+r[x].aus,0),ab=s=>P.L.filter(x=>x.aus===s).reduce((t,x)=>t+x.bar,0),off=P.L.filter(x=>x.aus!=='konto'&&!kBezahlt(k,x));
 return akt.map(s=>kZl(POS2[s],cent(r[s].ges),'bar '+cent(r[s].ein)+', Karte '+cent(r[s].karte))).join('')+(vvk?kZl('Vorverkauf ohne Gebühren',cent(vvk),istW(v,'Eintritt Vorverkauf')?'':'Die Kasse bucht ihn nicht. Finanzen trägt ihn als Einnahme ein.'):'')+(aus?kZl('Ausgaben aus der '+KS2[akt.find(s=>s!=='abend')||akt[0]].split(' ')[0],cent(-aus)):'')+(P.kosten?kZl('Band',cent(-P.kosten),P.vs?'mit dem Vorschuss von '+cent(P.vs):''):'')+kZl('Bleibt für den Verein',cent(r.ges+vvk-aus-P.kosten),'ohne Rechnungen und andere Kosten','sum')+
 '<p style="margin:14px 0 0"><strong>So viel Bargeld liegt danach in den Kassen</strong><small class="muted" style="display:block">'+(P.L.length?'wenn die Band bezahlt ist, ':'')+'mit Wechselgeld</small></p>'+akt.map(s=>kZl(KS2[s].split(' (')[0],cent(r[s].e-ab(s)))).join('')+
 (off.length?'<div class="box" style="margin-top:10px"><p>Noch nicht ausgezahlt: '+off.map(x=>x.n+' '+cent(x.bar)).join(', ')+'. Du kannst trotzdem abschließen. Der Betrag steht dann bei Finanzen als offen.</p></div>':'')}
// ---- Buchen ----
// Zeile im Kassenbuch zu einer bar bezahlten Zahlung an die Band: {z,w}
const ekbBand=x=>{for(const w of ['ein','buero']){const z=kbW(w).kb.find(z=>z.band&&!z.storniert&&finAkt(z.band)===x);if(z)return {z,w}}return null};
const kBandW=x=>x.aus==='buero'?'buero':'ein';
function kBandBuch(v,k,y,x,tag){if(!y.bar||y.aus==='konto')return;const w=kBandW(y),vn=' · '+vaT(v);kbW(w).kb.push({nr:kbNr(w),d:kbTag(tag,w),art:'kasse',t:x.p+(y.aus==='buero'?'':' aus der '+KAUS[y.aus])+(y.id==='gage'&&k.bandP&&k.bandP.vs?', abzüglich Vorschuss':'')+vn,c:-y.bar,beleg:'Kassenbericht '+k.nr,von:S.me,va:v,vn,band:x})}
// Bleibt eine Buchung vom letzten Abschluss stehen? Nur wenn Betrag, Kasse und „bezahlt“ gleich sind (Befund 66)
function kBandGleich(x0,L,k){const x=finAkt(x0),e=ekbBand(x);return !x.sto&&L.some(y=>{const b=kBezahlt(k,y);return y.id===x.band&&y.aus===x.bandAus&&y.c===Math.round(x.b*100)&&!!x.zd===!!b&&(e?-e.z.c:0)===(b&&y.aus!=='konto'?y.bar:0)})}
function kBandHalt(v,k,L){const h=k.halt||{xs:[],weg:[],gg:[]},xs=[];let weg=h.weg;
 h.xs.map(finAkt).forEach(x=>{if(kBandGleich(x,L,k)){xs.push(x);return}const e=ekbBand(x);if(e)kbGegen(e.z,e.w,' (Betrag nach Korrektur der Kasse geändert)');if(!x.sto){finGegen(v,x,'ersetzt durch korrigierte Kassenabrechnung '+k.nr);x.sto.ers=true}});
 if(weg.length&&!L.some(y=>y.q==='Gage laut Deal')){FIN[v].push(...weg);weg=[]}return {xs,weg,gg:h.gg.slice()}}
// Gage in der KSK-Liste: bezahlt, wenn alle Teile bezahlt sind (Befund 71). Ein von Hand eingetragenes Datum bleibt
function kGbez(v){const x=VD[v];if(!x||(x.gbez&&!x.gbezAuto))return;const L=(FIN[v]||[]).filter(f=>(f.band==='gage'||f.band==='rest')&&!f.sto&&!f.stoZu);if(!L.length&&!x.gbezAuto)return;const da=L.length&&L.every(f=>f.zd);x.gbez=da?L.map(f=>f.zd).sort().pop():'';x.gbezAuto=!!da}
// Knopf „ausgezahlt“ / „überwiesen“: vor dem Abschluss nur Vermerk, danach auch Buchung
function kBandZahl(v,id){const i=VERANST.indexOf(v),k=KASSE[v];if(!k)return;const zu=!!k.fertig,P=zu?k.bandP:kBandPlan(v,k,kAlle(k)),x=P&&P.L.find(y=>y.id===id);if(!x||kBezahlt(k,x))return;
 const ko=x.aus==='konto';if(ko&&!zu)return;const f=zu&&FIN[v].find(y=>y.band===id&&!y.sto&&!y.stoZu);if(zu&&!f)return;
 let am=zu?HEUTE:vaDatum(v)||HEUTE;if(ko){am=(document.getElementById('kbz-'+i+'-'+id)||{}).value||'';if(!am){toast('Bitte das Datum der Überweisung eintragen.');return}if(am>HEUTE){toast('Das Datum '+fdJ(am)+' liegt in der Zukunft. Bitte den Tag vom Kontoauszug eintragen.');return}}
 if(zu&&!ko&&!kBandGenug([x],am))return;
 (k.bez=k.bez||{})[id]={c:x.bar,aus:x.aus,von:S.me,am,um:ko?'':new Date().toTimeString().slice(0,5)};
 if(zu){const w=ko?'Überweisung':'bar';if(f.aend){finAend(f,'zd',am);finAend(f,'zw',w)}else{f.zd=am;f.zw=w}kBandBuch(v,k,x,f,am);kGbez(v);if(ko&&id!=='fahrt'&&FIN[v].every(y=>!(y.band==='gage'||y.band==='rest')||y.sto||y.stoZu||y.zd)){const e=VA_E[v],ts=e?A.filter(t=>t.gageUeb===e.i&&open(t)):[];k.bez[id].ts=ts.map(t=>[t.id,t.fs]);ts.forEach(t=>{t.fs='erledigt';logA(t,'Erledigt: Überweisung bei der Kasse vermerkt')})}gageAng(v)}
 toast(x.n+' '+cent(x.bar)+(ko?' als überwiesen vermerkt.':' als ausgezahlt vermerkt.'));render()}
function kBandZahlWeg(v,id){const k=KASSE[v],b=k&&k.bez&&k.bez[id];if(!b)return;
 if(k.fertig){if(!frag('Zahlung an die Band ('+cent(b.c)+') zurücknehmen? '+(b.aus==='konto'?'Sie steht dann wieder als offen da.':'Im Kassenbuch wird sie gegengebucht, danach steht sie wieder als offen da.')))return;
  const f=FIN[v].find(y=>y.band===id&&!y.sto&&!y.stoZu);if(f){const e=ekbBand(f);if(e)kbGegen(e.z,e.w,' (Auszahlung zurückgenommen)');finAend(f,'zd','');finAend(f,'zw','')}(b.ts||[]).forEach(([t,fs])=>{const a=A.find(y=>y.id===t);if(a){a.fs=fs;logA(a,'Überweisung zurückgenommen')}})}
 delete k.bez[id];if(k.fertig){kGbez(v);gageAng(v)}toast('Zahlung zurückgenommen.');render()}
// Reicht das Geld laut Kassenbuch? zus = Zeilen, die gleich dazukommen
function kBandGenug(L,tag,zus){for(const w of ['ein','buero']){const c=L.filter(x=>x.aus!=='konto'&&kBandW(x)===w).reduce((s,x)=>s+x.bar,0);if(!c)continue;const d=kbTag(tag,w);if(w==='buero')kbSync();const tief=kbMin(d,w,[{d,c:-c},...((zus||{})[w]||[])]);
  if(tief<0&&!frag('Mit '+cent(c)+' für die Band stünde die '+kbW(w).n+' laut Kassenbuch bei '+cent(tief)+', also weniger als 0 €. Stimmt alles? Dann trotzdem buchen und die Kasse prüfen.'))return false}return true}
// Finanzen: offene Zahlungen an Bands aus abgeschlossenen Kassen
function bandOffHtml(){const L=[];Object.keys(KASSE).forEach(v=>{const k=KASSE[v];if(k&&k.fertig&&k.bandP)k.bandP.L.forEach(x=>{if(!kBezahlt(k,x)&&(FIN[v]||[]).some(f=>f.band===x.id&&!f.sto&&!f.stoZu))L.push([v,k,x])})});
 return '<h2 id="fi-z-band">An die Band zu zahlen'+(L.length?' <span class="chip warn">'+L.length+'</span>':'')+'</h2><section class="panel"><p class="muted" style="margin-top:0;font-size:.8125rem">Offene Gagen und Fahrtpauschalen aus abgeschlossenen Kassen. Kommt dafür eine Rechnung und wird sie übernommen, verschwindet der offene Betrag hier von selbst.</p>'+(L.length?L.map(([v,k,x])=>'<p style="margin:12px 0 0"><strong>'+esc(k.bandP.name)+'</strong> · '+esc(vaT(v))+'</p>'+kZahlHtml(v,k,x,true)).join(''):'<p class="muted">Nichts zu zahlen.</p>')+'</section>'}
// Quittung zum Ausdrucken: eine für die Band, eine für den Verein
function vBandQ(){const v=S.bandQ,k=v&&KASSE[v];if(!k||!kDarf(v))return '<div class="wrap"><p class="muted">Keine Quittung gewählt.</p></div>';
 const r=kAlle(k),P=k.fertig&&k.bandP||kBandPlan(v,k,r),d=kBand(v),i=VERANST.indexOf(v),bar=P.L.filter(x=>x.aus!=='konto'),ko=P.L.filter(x=>x.aus==='konto'),su=L=>cent(L.reduce((s,x)=>s+x.bar,0)),zeigA=r.abend&&(kBet(d)||k.modus==='band_aus');
 return '<div class="wrap zettel kquitt"><div class="row noprint" style="margin-bottom:12px"><button class="primary" onclick="window.print()">Drucken / als PDF</button><button data-act="kbqzu" data-va="'+i+'">Zurück zur Kasse</button><span class="muted" style="font-size:.8125rem">Zweimal drucken: einmal für die Band, einmal für den Verein.</span></div>'+
 '<h1>Abrechnung und Quittung</h1><p><strong>'+esc(VEREIN.name)+'</strong><br>'+esc(VEREIN.anschrift)+'</p><p>'+esc(vaT(v))+(vaDatum(v)?' · '+fdJ(vaDatum(v)):'')+'<br>'+esc(P.name)+(d&&d.vnr?' · Vertrag Nr. '+esc(d.vnr):'')+(k.nr?' · Kassenbericht '+esc(k.nr):'')+'</p>'+
 (zeigA?'<h2>Eintritt</h2>'+(+k.gaeste?kZl('Zahlende Gäste',esc(k.gaeste),+k.gErm&&kErm(v)!=null?'davon '+esc(k.gErm)+' ermäßigt':''):'')+kZl('Eintritt bar',cent(r.abend.ein))+kZl('Eintritt mit Karte',cent(r.abend.karte))+(d&&d.vvk?kZl('Vorverkauf ohne Gebühren',cent(k.vvk||0)):'')+kZl('Eintritt gesamt',cent(r.abend.ges+(d&&d.vvk?k.vvk||0:0)),'','sum'):'')+
 '<h2>Zahlung</h2>'+kRw(P)+(bar.length?'<p>Bar am Abend: <strong>'+su(bar)+'</strong> ('+bar.map(x=>x.n+' '+cent(x.bar)).join(', ')+')</p>':'')+(ko.length?'<p>Per Überweisung: <strong>'+su(ko)+'</strong></p>':'')+
 (bar.length?'<p style="margin-top:18px">Betrag in bar erhalten:</p>':'')+'<div class="kunt"><span>Ort, Datum, Unterschrift Band</span><span>Ort, Datum, Unterschrift Verein</span></div></div>'}
