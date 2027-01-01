// Ansicht: barkasse
// Barkasse des Monats abrechnen (Oezkan 13.12.2026): nur die Buero-Kasse. Theken- und Eintrittskasse sind eigene Kassen und zaehlen hier NICHT mit
// (Oezkan: „Alle Kassen werden separat behandelt. Das Buero hat eine eigene Kasse, die Theke, die Eintrittskasse.“). Anfangsbestand + bar eingenommen (von Hand)
// - Barausgaben (Belege „Barkasse“, auch Ehrenamtspauschale bar) - Einzahlung aufs Konto = Soll; gezaehlt = Ist; Differenz braucht Grund. Nur Finanzen (wz), alles offen.
// Kassenbuch (Oezkan 13.12.2026 „so wie eine saubere Buchhaltung es verlangt“): jede Barbewegung eine Zeile mit fortlaufender Nr., Datum, Text, Beleg, Betrag, laufendem Bestand.
// Nichts wird geaendert oder geloescht: Fehler werden storniert (Gegenbuchung). Bar-Belege „Barkasse“ kommen von selbst hinein. Monatlich Kassensturz: Differenz wird eigene Zeile. Abgeschlossene Monate gesperrt.
const KB=[{nr:1,d:'2026-10-31',art:'anf',t:'Anfangsbestand (gezählt beim Kassensturz Oktober)',c:25000,von:'alex'}];
// Einnahmenkasse (Özkan 25.12.2026): zweite Kasse, z. B. im Tresor. Hier liegt das Bargeld aus Theke, Eintritt und Foodtruck, bis es aufs Konto eingezahlt wird.
// Eigenes Kassenbuch mit eigenen Nummern. Umlegen zwischen Kassen oder zur Bank ist weder Einnahme noch Ausgabe und kommt nicht in FIN. Anfangsbestand ist ein erfundenes Beispiel.
const EKB=[{nr:1,d:'2026-10-31',art:'anf',t:'Anfangsbestand (gezählt beim Kassensturz Oktober)',c:30000,von:'alex'}],EBK={'2026-10':{ist:30000,von:'alex',am:'31.10.2026'}};
// w = welche Kasse: 'buero' (Vorgabe) oder 'ein'
const kbW=w=>w==='ein'?{w:'ein',n:'Einnahmenkasse',kb:EKB,bk:EBK,art:EKB_ART,geg:'buero'}:{w:'buero',n:'Bürokasse',kb:KB,bk:BK,art:KB_ART,geg:'ein'};
const EKB_ART={einz:['Aufs Konto eingezahlt',-1],um:['An die Bürokasse gegeben',-1],ab:['Vom Konto abgehoben (z. B. Wechselgeld)',1],ein:['Sonstige Einnahme',1]};
const KB_ART={um:['An die Einnahmenkasse gegeben',-1],ein:['Einnahme (z. B. Beitrag, Spende)',1],ab:['Vom Konto abgehoben',1],aus:['Ausgabe ohne eingereichten Beleg',-1],einz:['Aufs Konto eingezahlt',-1]};
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],monN=m=>MON[+m.slice(5,7)-1]+' '+m.slice(0,4),
 monVor=m=>{const y=+m.slice(0,4),n=+m.slice(5,7)-1;return n?y+'-'+String(n).padStart(2,'0'):(y-1)+'-12'},eurC=t=>{t=String(t||'').trim();t=/,/.test(t)?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;return /^-?\d+(\.\d+)?$/.test(t)?Math.round(parseFloat(t)*100):NaN};
const kbNr=w=>Math.max(0,...kbW(w).kb.map(k=>k.nr))+1,kbZu=(m,w)=>{const bk=kbW(w).bk;return Object.keys(bk).some(k=>k>=m&&bk[k].ist!=null)},kbSort=w=>kbW(w).kb.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.nr-b.nr),
 kbStand=(bis,w)=>kbW(w).kb.filter(k=>k.d<=bis).reduce((s,k)=>s+k.c,0);
// Buchungstag fuer einen Bar-Beleg: sein Rechnungsdatum – ausser der Monat ist schon gezaehlt (gesperrt). Dann heute bzw. der erste offene Monat danach (R1-GELD-03).
// Tiefster Stand ab einem Tag, auch an den Tagen dazwischen (Geld-Test 27.12.2026): Eine Ausgabe mit früherem Datum senkt jeden Tag danach
// zus = Zeilen, die gleich dazukommen sollen
function kbMin(ab,w,zus=[]){const L=kbW(w).kb.concat(zus),st=d=>L.reduce((s,k)=>s+(k.d<=d?k.c:0),0);return Math.min(st(ab),...L.filter(k=>k.d>ab).map(k=>st(k.d)))}
function kbTag(rdat,w){if(!kbZu(rdat.slice(0,7),w))return rdat;let d=HEUTE>rdat?HEUTE:rdat;while(kbZu(d.slice(0,7),w)){const y=+d.slice(0,4),n=+d.slice(5,7);d=(n===12?(y+1)+'-01':y+'-'+String(n+1).padStart(2,'0'))+'-01'}return d}
function kbSync(){BEL.filter(b=>b.bez==='Barkasse'&&b.st!=='ersetzt'&&b.st!=='abgelehnt'&&!belTauschOffen(b)&&b.rdat&&!KB.some(k=>k.bel===b.id)).forEach(b=>kbBeleg0(b,belC(b)))}
function kbBeleg0(b,c){const d=kbTag(b.rdat);KB.push({nr:kbNr(),d,art:'beleg',t:b.n+(b.empf&&!b.n.includes(b.empf)?' ('+b.empf+')':'')+(d!==b.rdat?' – nachträglich, Bon vom '+fd(b.rdat)+b.rdat.slice(0,4):''),c:-c,bel:b.id,beleg:'Einreichung '+b.id,von:b.von||''})}
// Rechnung der Band als Beleg „Barkasse“: Was schon aus der Kasse des Abends bezahlt ist, ging nicht noch einmal aus der Bürokasse (Befund 90)
function belKbSoll(b){if(b.bez!=='Barkasse'||!b.rdat||b.st==='ersetzt'||b.st==='abgelehnt')return;kbSync();const z=KB.find(k=>k.bel===b.id&&!k.storniert),c=belC(b)-belAng(b);if((z?-z.c:0)===c)return;if(z)kbGegen(z,'buero',' (Gage schon bezahlt)');if(c>0)kbBeleg0(b,c)}
// Kasse nach einer Veranstaltung abgerechnet: je Kasse Wechselgeld hinaus, gezähltes Bargeld hinein. Was die Band bar bekommt, bucht kBandBuch (kasse-band.js). Barausgaben sind beim Zählen schon weg.
function ekbAbrechnung(v,k,r,akt){const d=kbTag(vaDatum(v)||HEUTE,'ein'),nrs=[],b=(t,c)=>{if(!c)return;const nr=kbNr('ein');EKB.push({nr,d,art:'kasse',t:t+' · '+vaT(v),c,beleg:'Kassenbericht '+k.nr,von:S.me,va:v,vn:' · '+vaT(v)});nrs.push(nr)};
 akt.forEach(s=>{const x=r[s],n=KS2[s];b((k[s].ueb?'Nachgelegt in ':'Wechselgeld an ')+n,-((k[s].ueb?0:x.a)+x.rein));b('Zurück aus '+n+': Wechselgeld und Einnahmen',x.e+x.raus)});
 k.ekb=nrs}
// Abrechnung wieder geöffnet: Gegenbuchungen, nichts wird gelöscht
function ekbZurueck(k){(k.ekb||[]).forEach(n=>{const z=EKB.find(x=>x.nr===n);if(z&&!z.storniert)kbGegen(z,'ein',' (Kassenabrechnung wieder geöffnet)')});delete k.ekb}
// Von Hand eingetragene Einnahmen und Ausgaben (Prüfbericht F2, Özkan 27.12.2026: automatisch) stehen auch unter Finanzen › laufender Betrieb und damit im Steuerexport.
// Umbuchungen zwischen Kassen oder zur Bank nicht. KB_SCHON: ist dort schon gebucht, dann nur ins Kassenbuch. Storniert wird im Kassenbuch, die Gegenbuchung folgt von selbst.
const KB_SCHON='schon',kbFinArt=a=>a==='ein'?'Einnahme':a==='aus'?'Ausgabe':'';
function kbFin(z,w,kat){const v=beiVa(),K=kbW(w);if(!v)return;const x={art:kbFinArt(z.art),kat,p:z.t,b:Math.abs(z.c)/100,zd:z.d,zw:'bar',bnr:'Kassenbuch '+K.n+' Nr. '+z.nr,q:'Kassenbuch '+K.n+(z.beleg?', Beleg: '+z.beleg:'')+', eingetragen von '+pn(z.von),kb:{w,nr:z.nr}};FIN[v].push(x);z.fin=x}
// Gleicher Betrag bar, höchstens eine Woche auseinander, schon unter Einnahmen/Ausgaben? Dann vor dem Buchen nachfragen.
function kbDoppelt(art,c,d){const a=dPlus(d,-7),b=dPlus(d,7);return Object.values(FIN).flat().find(x=>x.art===kbFinArt(art)&&!x.kb&&!x.sto&&!x.stoZu&&!finPlan(x)&&Math.round(x.b*100)===c&&(z=>/^bar/.test(z.w)&&z.d>=a&&z.d<=b)(zahlInfo(x)))}
const kbKatFeld=art=>{const n=kbFinArt(art);return '<label data-kbkat="'+art+'" style="display:none">Was ist es?<select name="kb-k-'+art+'"><option value="">– bitte wählen –</option>'+(art==='ein'?['Spenden','Mitgliedsbeiträge'].concat(KPOS[n].filter(k=>k!=='Spenden'&&k!=='Mitgliedsbeiträge')):KPOS[n]).map(k=>'<option>'+esc(k)+'</option>').join('')+'<option value="'+KB_SCHON+'">Steht schon unter Einnahmen/Ausgaben (z. B. '+(art==='ein'?'Förderbeitrag, Rechnung':'Gage, Rechnung')+')</option></select></label>'};
// Zurückgenommenes Storno: neue Zeile mit neuer Nummer, die alte und ihr Storno bleiben stehen
function kbWieder(k,w){const nr=kbNr(w),z={...k,nr,d:kbTag(k.d,w),t:k.t+' (wieder gebucht, vorher Nr. '+k.nr+')',von:S.me};delete z.storniert;kbW(w).kb.push(z);return nr}
// Letzter Tag des Monats: erst dann lässt er sich abschließen (Befund 69, 31.12.2026)
const kbEnde=m=>m+'-'+String(new Date(+m.slice(0,4),+m.slice(5,7),0).getDate()).padStart(2,'0');
// Steht die Gegenbuchung in einem anderen Monat, den Monat dazuschreiben (Befund 70)
const kbStoTxt=(k,w)=>{const g=kbW(w).kb.find(x=>x.nr===k.storniert),m=g&&g.d.slice(0,7);return 'storniert durch Nr. '+k.storniert+(m&&m!==k.d.slice(0,7)?' im '+monN(m):'')};
function kbGegenTag(k,w){const d0=kbTag(k.d,w);return HEUTE.slice(0,7)===d0.slice(0,7)&&HEUTE>d0?HEUTE:d0}
function kbGegen(k,w,zus){if(k.fin&&!k.fin.sto){const v=Object.keys(FIN).find(q=>FIN[q].includes(k.fin));if(v)finGegen(v,k.fin,'im '+k.fin.bnr+' storniert')}const nr=kbNr(w),d=kbGegenTag(k,w);kbW(w).kb.push({nr,d,art:'storno',t:'Storno von Nr. '+k.nr+': '+k.t+(zus||''),c:-k.c,beleg:k.beleg,von:S.me,ref:k.nr,...(k.va?{va:k.va,vn:k.vn}:{}),...(k.ueb?{ueb:k.ueb}:{})});k.storniert=nr;return nr}
// Kassenstürze der Reihe nach: der erste Monat vor m, der noch offen ist. Sonst ändert seine Differenz später den Bestand eines fertigen Monats (01.01.2027)
function kbVorher(m,w){const K=kbW(w),zu=Object.keys(K.bk).filter(k=>k<m&&K.bk[k].ist!=null).sort().pop(),o=zu?dPlus(kbEnde(zu),1).slice(0,7):K.kb.map(z=>z.d.slice(0,7)).sort()[0];return o&&o<m?o:''}
function bkDaten(m,w){kbSync();const ende=m+'-31',x=kbW(w).bk[m]||{},alle=kbSort(w),vorher=alle.filter(k=>k.d<m+'-01'),zeilen=alle.filter(k=>k.d.slice(0,7)===m);
 const anf=vorher.reduce((s,k)=>s+k.c,0),soll=kbStand(ende,w);return {x,anf,zeilen,soll,zu:x.ist!=null}}
// Zeile anklickbar (Özkan 25.12.2026): Abend führt zu seinen Einnahmen und Ausgaben, Beleg klappt unter der Zeile auf. Im Ausdruck bleibt alles Text.
const kbVaKnopf=(v,n)=>{const i=VERANST.indexOf(v);return i<0?esc(n):'<button type="button" class="go" data-act="kbva" data-va="'+i+'">'+esc(n)+'</button>'};
function kbText(k){const p=k.va?k.t.lastIndexOf(k.vn):-1;if(p>=0)return esc(k.t.slice(0,p))+' · '+kbVaKnopf(k.va,k.vn.slice(3))+esc(k.t.slice(p+k.vn.length));
 const b=k.bel&&BEL.find(x=>x.id===k.bel),vas=b?[...new Set(b.teile.map(t=>t.zweck))].filter(z=>VA_NR[z]):[];return esc(k.t)+vas.map(z=>' · '+kbVaKnopf(z,vaT(z))).join('')}
function kbUebBeleg(u){return '<div class="box"><p><strong>Wechselgeld '+KS2[u.s]+': '+cent(u.c)+'</strong><br>Übergeben von '+esc(pn(u.von))+' an '+esc(pn(u.an))+', '+fdJ(u.am)+' um '+esc(u.um)+' Uhr. Unterschriften auf dem Abendzettel.</p><table class="kprot"><thead><tr><th>Schein / Münze</th><th>Stück</th><th>€</th></tr></thead><tbody>'+STUECK.filter(c=>+u.a[c]).map(c=>'<tr><td>'+stLbl(c)+'</td><td data-l="Stück">'+u.a[c]+'</td><td data-l="€">'+cent(c*u.a[c])+'</td></tr>').join('')+'</tbody></table></div>'}
function kbBeleg(k,w){const id=w+k.nr,auf=S.kbAuf===id,b=k.bel&&BEL.find(x=>x.id===k.bel),kn=t=>'<button type="button" class="go" data-act="kbauf" data-k="'+id+'" aria-expanded="'+auf+'">'+esc(t)+'</button>';
 if(k.ueb)return {z:kn(k.beleg),u:auf?kbUebBeleg(k.ueb):''};
 if(k.va||b)return {z:kn(k.beleg||'Beleg'),u:!auf?'':b?(b.datei?quittungHtml(b):'<div class="box crit">Zu dieser Einreichung fehlt die Quittung.</div>'):KASSE[k.va]&&KASSE[k.va].fertig?kasseHtml(k.va):'<div class="box">Diese Kassenabrechnung ist gerade wieder geöffnet. '+kbVaKnopf(k.va,'Zur Abrechnung')+'</div>'};
 const g=/^Kassenbuch (Bürokasse|Einnahmenkasse) Nr\. \d+$/.exec(k.beleg||'');return {z:g?'<button type="button" class="go" data-act="kassenbuch" data-w="'+(g[1]==='Bürokasse'?'buero':'ein')+'" data-m="'+k.d.slice(0,7)+'">'+esc(k.beleg)+'</button>':esc(k.beleg||''),u:''}}
function bkHtml(m,w){if(!wz()||!m)return '';const K=kbW(w),D=bkDaten(m,w),x=D.x,offK=K.w==='ein'?A.filter(a=>a.kasse&&open(a)).length:0;let b=D.anf;const td='<td style="text-align:right;white-space:nowrap">';
 let h='<section class="panel"><h3>Kassenbuch '+K.n+' · '+monN(m)+'</h3><p style="margin:0 0 8px"><button class="small" data-act="kbdruck" data-w="'+K.w+'" data-m="'+m+'">Kassenbuch drucken</button></p><p class="muted" style="margin:0 0 6px;font-size:.875rem">'+(K.w==='ein'?'Bargeld aus Theke, Eintritt und Foodtruck, bis es aufs Konto eingezahlt wird. Wechselgeld steht hier ab der Übergabe, die Einnahmen kommen nach „Kasse abrechnen“ von selbst dazu. Auslagen bitte nur aus der Bürokasse zahlen.'+(offK?' <strong>Noch nicht abgerechnet: '+offK+(offK===1?' Veranstaltung':' Veranstaltungen')+'.</strong> Deren Bargeld fehlt hier noch.':''):'Nur die Bürokasse. Theken- und Eintrittskasse werden getrennt abgerechnet (Aufgabe „Kasse abrechnen“).')+' Jede Barbewegung ist eine Zeile. Falsches wird nicht gelöscht, sondern storniert.</p>'+(()=>{let s=D.anf,mn=s;D.zeilen.forEach(k=>{s+=k.c;if(s<mn)mn=s});return mn<0?'<div class="box crit" style="margin:6px 0"><strong>Achtung:</strong> Laut Kassenbuch fällt der Bestand in diesem Monat unter 0 € (tiefster Stand '+cent(mn)+'). Bitte Beträge prüfen oder die Einlage aus dem Konto buchen.</div>':''})()+
  '<div class="scroll"><table class="inv-tab" style="width:100%"><thead><tr><th>Nr.</th><th>Datum</th><th>Text</th><th>Beleg</th><th style="text-align:right">Einnahme</th><th style="text-align:right">Ausgabe</th><th style="text-align:right">Bestand</th><th></th></tr></thead><tbody>'+
  '<tr><td></td><td></td><td><strong>Übertrag</strong></td><td></td><td></td><td></td>'+td+'<strong>'+cent(D.anf)+'</strong></td><td></td></tr>'+
  (D.zeilen.length?D.zeilen.map(k=>{b+=k.c;const bz=kbBeleg(k,K.w),st=k.storniert?' style="text-decoration:line-through;color:var(--muted)"':'';
   return '<tr><td>'+k.nr+'</td><td>'+fdJ(k.d)+'</td><td'+st+'>'+kbText(k)+(k.storniert?' <span class="chip">'+kbStoTxt(k,K.w)+'</span>':'')+'</td><td>'+bz.z+'</td>'+td+(k.c>0?cent(k.c):'')+'</td>'+td+(k.c<0?cent(-k.c):'')+'</td>'+td+cent(b)+'</td><td>'+
    (!D.zu&&['ein','ab','aus','einz','um'].includes(k.art)&&!k.storniert?'<button class="small" data-act="kbstorno" data-w="'+K.w+'" data-n="'+k.nr+'">Stornieren</button>':'')+'</td></tr>'+(bz.u?'<tr><td colspan="8">'+bz.u+'</td></tr>':'')}).join(''):'<tr><td colspan="8" class="muted">In diesem Monat noch keine Buchung.</td></tr>')+
  '<tr><td></td><td></td><td><strong>So viel müsste in der Kasse sein</strong></td><td></td><td></td><td></td>'+td+'<strong>'+cent(D.soll)+'</strong></td><td></td></tr></tbody></table></div>';
 if(D.zu)return h+'<p style="margin:8px 0 0">Kassensturz am '+esc(x.am)+' von '+esc(pn(x.von))+': gezählt <strong>'+cent(x.ist)+'</strong>'+(x.grund?', Differenz: '+esc(x.grund):', stimmt')+'. Der Monat ist abgeschlossen.</p></section>';
 h+='<h4 style="margin:14px 0 4px">Buchung eintragen</h4><form data-form="kb" data-w="'+K.w+'" data-m="'+m+'"><div class="row" style="flex-wrap:wrap;align-items:flex-end">'+
  '<label>Datum<input name="kb-d" type="date" value="'+(HEUTE.slice(0,7)===m?HEUTE:m+'-01')+'" min="'+m+'-01" max="'+m+'-31" required></label>'+
  '<label>Art<select name="kb-a" data-act="kbart">'+Object.entries(K.art).map(([k,v])=>'<option value="'+k+'">'+(v[1]>0?'+ ':'− ')+esc(v[0])+'</option>').join('')+'</select></label>'+Object.keys(K.art).filter(kbFinArt).map(kbKatFeld).join('')+
  '<label class="grow">Text<input name="kb-t" required placeholder="'+(K.w==='ein'?'z. B. Einzahlung bei der Bank':'z. B. Spendendose')+'"></label>'+
  '<label>Beleg<input name="kb-b" style="width:150px" placeholder="Nr. oder Quittung"></label>'+
  '<label>Betrag (€)<input name="kb-c" inputmode="decimal" style="width:110px" placeholder="0,00" required></label><button class="primary">Buchen</button></div>'+
  '<p class="muted" style="margin:4px 0 0;font-size:.875rem">'+(K.w==='ein'?'Geld an die Bürokasse steht danach in beiden Kassenbüchern. Bei „Aufs Konto eingezahlt“ bitte die Nummer vom Einzahlungsbeleg eintragen.':'Ausgaben mit Kassenbon bitte über „Beleg einreichen“ mit „Barkasse“, dann kommen sie von selbst hier hinein. Bei Ausgaben ohne eingereichten Beleg ist das Feld Beleg Pflicht.')+' Einnahmen und Ausgaben, die du hier einträgst, stehen auch unter Finanzen › Geld und im Export für die Steuerberatung.</p></form>';
 h+='<h4 style="margin:14px 0 4px">Kassensturz zum Monatsende</h4>';
 if(HEUTE<kbEnde(m))return h+'<p class="muted" style="margin:0">Der '+monN(m)+' lässt sich ab dem '+fdJ(kbEnde(m))+' abschließen.</p></section>';
 h+=kzSturz()+'<form data-form="bk" data-w="'+K.w+'" data-m="'+m+'"><div class="row" style="flex-wrap:wrap;align-items:flex-end">'+
  '<label>Gezählt (€)<input name="bk-ist" inputmode="decimal" style="width:120px" placeholder="0,00" required></label>'+
  '<label class="grow">Grund (wenn gezählt und Soll nicht gleich sind)<input name="bk-grund" placeholder="z. B. Wechselgeld falsch herausgegeben"></label>'+
  '<button class="primary">Kassensturz speichern und Monat abschließen</button></div></form></section>';
 return h}
// Seite „Kassenbuch“: Kasse und Monat wählen, buchen, zählen, drucken
const kbMonate=w=>{const l=[];let m=kbW(w).kb[0].d.slice(0,7);while(m<=HEUTE.slice(0,7)){l.unshift(m);const y=+m.slice(0,4),n=+m.slice(5,7);m=n===12?(y+1)+'-01':y+'-'+String(n+1).padStart(2,'0')}return l};
const kbNein=()=>'<div class="wrap"><h1>Kassenbuch</h1><div class="box"><p>Das Kassenbuch sieht nur Finanzen.</p></div></div>';
function vKassenbuch(){if(!wz())return kbNein();const K=kbW(S.kbW),m=S.kbM||HEUTE.slice(0,7);
 return '<div class="wrap"><div class="crumb"><button class="link" data-act="nav" data-v="bereiche">Bereiche</button> › <button class="link" data-act="bereich" data-b="fi" data-t="cockpit">Finanzen</button></div><h1>Kassenbuch</h1><div class="row" style="align-items:flex-end;margin-bottom:10px"><label>Kasse<select data-kbsel="kbW">'+['buero','ein'].map(w=>'<option value="'+w+'"'+(w===K.w?' selected':'')+'>'+kbW(w).n+'</option>').join('')+'</select></label><label>Monat<select data-kbsel="kbM">'+kbMonate(K.w).map(x=>'<option value="'+x+'"'+(x===m?' selected':'')+'>'+monN(x)+'</option>').join('')+'</select></label></div>'+kzHtml(K.w)+bkHtml(m,K.w)+'</div>'}
// Ausdruck fuer das schriftlich gefuehrte Kassenbuch (Özkan 25.12.2026), mit Zählprotokoll zum Kassensturz und Unterschriften
function vKbDruck(){if(!wz())return kbNein();const K=kbW(S.kbW),m=S.kbM||HEUTE.slice(0,7),D=bkDaten(m,K.w),x=D.x,re='<td style="text-align:right;white-space:nowrap">';let b=D.anf,se=0,sa=0;
 const zeilen=D.zeilen.map(k=>{b+=k.c;if(k.c>0)se+=k.c;else sa-=k.c;return '<tr><td>'+k.nr+'</td><td>'+fdJ(k.d)+'</td><td>'+esc(k.t)+(k.storniert?' ('+kbStoTxt(k,K.w)+')':'')+'</td><td>'+esc(k.beleg||'')+'</td>'+re+(k.c>0?cent(k.c):'')+'</td>'+re+(k.c<0?cent(-k.c):'')+'</td>'+re+cent(b)+'</td></tr>'}).join('');
 return '<div class="wrap zettel"><div class="row noprint" style="margin-bottom:12px"><button class="primary" onclick="window.print()">Drucken / als PDF</button><button data-act="kassenbuch" data-w="'+K.w+'" data-m="'+m+'">Zurück</button></div>'+
  '<h1>Kassenbuch '+K.n+' · '+monN(m)+'</h1><p class="k">'+esc(VEREIN.name||'')+' · Ausdruck vom '+fdJ(HEUTE)+' · '+(D.zu?'Monat abgeschlossen':'Zwischenstand, Monat noch nicht abgeschlossen')+'</p>'+
  '<div class="scroll"><table style="width:100%"><thead><tr><th>Nr.</th><th>Datum</th><th>Text</th><th>Beleg</th><th>Einnahme</th><th>Ausgabe</th><th>Bestand</th></tr></thead><tbody><tr><td></td><td></td><td>Übertrag</td><td></td><td></td><td></td>'+re+cent(D.anf)+'</td></tr>'+zeilen+'<tr><td></td><td></td><td><strong>Summe und Endbestand</strong></td><td></td>'+re+cent(se)+'</td>'+re+cent(sa)+'</td>'+re+'<strong>'+cent(D.soll)+'</strong></td></tr></tbody></table></div>'+
  '<div style="break-inside:avoid"><h2>Kassensturz zum Monatsende</h2>'+(D.zu?'<p>Gezählt am '+esc(x.am)+' von '+esc(pn(x.von))+': <strong>'+cent(x.ist)+'</strong>'+(x.grund?', Differenz: '+esc(x.grund):', stimmt')+'.</p>':
   '<table><tr><th>Schein / Münze</th><th>Anzahl</th><th>Summe (€)</th><th>Schein / Münze</th><th>Anzahl</th><th>Summe (€)</th></tr>'+STUECK.slice(0,7).map((c,i)=>'<tr class="zl"><td>'+stLbl(c)+'</td><td style="width:80px"></td><td style="width:100px"></td><td>'+stLbl(STUECK[i+7])+'</td><td style="width:80px"></td><td style="width:100px"></td></tr>').join('')+'</table><p>Gezählt gesamt: ______________ €&nbsp;&nbsp; Differenz: ______________ €&nbsp;&nbsp; Grund: ______________________________</p>')+
  '<p style="margin-top:28px">Datum: ______________&nbsp;&nbsp; Kasse geführt von: __________________________&nbsp;&nbsp; Geprüft von: __________________________</p></div></div>'}
// Nr. 18 (R1-GELD-07, Özkan 20.12.2026, a): fällt die Büro-Kasse durch eine Barausgabe unter 0 €, einmal nachfragen
// Korrigierter Bar-Beleg: neue Zeile am Tag des Bons, Gegenbuchung der alten Fassung heute. alt = eine Fassung des Belegs
function kbTauschOk(rdat,betr,alt){kbSync();const L=belKette(alt).map(x=>KB.find(k=>k.bel===x.id&&!k.storniert)).filter(Boolean).map(k=>({d:kbGegenTag(k),c:-k.c})),d=kbTag(rdat),tief=kbMin(d,'buero',L.concat({d,c:-Math.round(betr*100)}));
 return tief>=0||frag('Mit diesem korrigierten Beleg stünde die Bürokasse zeitweise bei '+cent(tief)+', also weniger als 0 €. Stimmt der Betrag? Dann trotzdem buchen und die Kasse prüfen.')}
function kbMinusOk(dat,betr){kbSync();const d=kbTag(dat),st=kbMin(d),c=Math.round(betr*100);
 return st-c>=0||frag('In der Bürokasse sind laut Kassenbuch nur '+cent(st)+'. Mit '+cent(c)+' bar wären es '+cent(st-c)+', also weniger als 0 €. Stimmt der Betrag? Dann trotzdem buchen und die Kasse prüfen.')}
