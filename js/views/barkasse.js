// Ansicht: barkasse
// Barkasse des Monats abrechnen (Oezkan 13.12.2026): nur die Buero-Kasse. Theken- und Eintrittskasse sind eigene Kassen und zaehlen hier NICHT mit
// (Oezkan: „Alle Kassen werden separat behandelt. Das Buero hat eine eigene Kasse, die Theke, die Eintrittskasse.“). Anfangsbestand + bar eingenommen (von Hand)
// - Barausgaben (Belege „Barkasse“, auch Ehrenamtspauschale bar) - Einzahlung aufs Konto = Soll; gezaehlt = Ist; Differenz braucht Grund. Nur Finanzen (wz), alles offen.
// Kassenbuch (Oezkan 13.12.2026 „so wie eine saubere Buchhaltung es verlangt“): jede Barbewegung eine Zeile mit fortlaufender Nr., Datum, Text, Beleg, Betrag, laufendem Bestand.
// Nichts wird geaendert oder geloescht: Fehler werden storniert (Gegenbuchung). Bar-Belege „Barkasse“ kommen von selbst hinein. Monatlich Kassensturz: Differenz wird eigene Zeile. Abgeschlossene Monate gesperrt.
const KB=[{nr:1,d:'2026-10-31',art:'anf',t:'Anfangsbestand (gezählt beim Kassensturz Oktober)',c:25000,von:'alex'}];
const KB_ART={ein:['Einnahme (z. B. Beitrag, Spende)',1],ab:['Vom Konto abgehoben',1],aus:['Ausgabe ohne eingereichten Beleg',-1],einz:['Aufs Konto eingezahlt',-1]};
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],monN=m=>MON[+m.slice(5,7)-1]+' '+m.slice(0,4),
 monVor=m=>{const y=+m.slice(0,4),n=+m.slice(5,7)-1;return n?y+'-'+String(n).padStart(2,'0'):(y-1)+'-12'},eurC=t=>{t=String(t||'').trim();t=/,/.test(t)?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;return /^-?\d+(\.\d+)?$/.test(t)?Math.round(parseFloat(t)*100):NaN};
const kbNr=()=>Math.max(0,...KB.map(k=>k.nr))+1,kbZu=m=>Object.keys(BK).some(k=>k>=m&&BK[k].ist!=null),kbSort=()=>KB.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.nr-b.nr),
 kbStand=(bis)=>KB.filter(k=>k.d<=bis).reduce((s,k)=>s+k.c,0);
// Buchungstag fuer einen Bar-Beleg: sein Rechnungsdatum – ausser der Monat ist schon gezaehlt (gesperrt). Dann heute bzw. der erste offene Monat danach (R1-GELD-03).
function kbTag(rdat){if(!kbZu(rdat.slice(0,7)))return rdat;let d=HEUTE>rdat?HEUTE:rdat;while(kbZu(d.slice(0,7))){const y=+d.slice(0,4),n=+d.slice(5,7);d=(n===12?(y+1)+'-01':y+'-'+String(n+1).padStart(2,'0'))+'-01'}return d}
function kbSync(){BEL.filter(b=>b.bez==='Barkasse'&&b.st!=='ersetzt'&&b.st!=='abgelehnt'&&b.rdat&&!KB.some(k=>k.bel===b.id)).forEach(b=>{const d=kbTag(b.rdat);KB.push({nr:kbNr(),d,art:'beleg',t:b.n+(b.empf?' ('+b.empf+')':'')+(d!==b.rdat?' – nachträglich, Bon vom '+fd(b.rdat)+b.rdat.slice(0,4):''),c:-Math.round(b.betrag*100),bel:b.id,beleg:'Einreichung '+b.id,von:b.von||''})})}
function bkDaten(m){kbSync();const ende=m+'-31',x=BK[m]||{},alle=kbSort(),vorher=alle.filter(k=>k.d<m+'-01'),zeilen=alle.filter(k=>k.d.slice(0,7)===m);
 const anf=vorher.reduce((s,k)=>s+k.c,0),soll=kbStand(ende);return {x,anf,zeilen,soll,zu:x.ist!=null}}
function bkHtml(m){if(!wz()||!m)return '';const D=bkDaten(m),x=D.x;let b=D.anf;const td='<td style="text-align:right;white-space:nowrap">';
 let h='<section class="panel"><h3>Kassenbuch Büro-Kasse · '+monN(m)+'</h3><p class="muted" style="margin:0 0 6px;font-size:.875rem">Nur die Büro-Kasse. Theken- und Eintrittskasse werden getrennt abgerechnet (Aufgabe „Kasse abrechnen“). Jede Barbewegung ist eine Zeile. Falsches wird nicht gelöscht, sondern storniert.</p>'+(()=>{let s=D.anf,mn=s;D.zeilen.forEach(k=>{s+=k.c;if(s<mn)mn=s});return mn<0?'<div class="box crit" style="margin:6px 0"><strong>Achtung:</strong> Laut Kassenbuch fällt der Bestand in diesem Monat unter 0 € (tiefster Stand '+cent(mn)+'). Bitte Beträge prüfen oder die Einlage aus dem Konto buchen.</div>':''})()+
  '<div class="scroll"><table class="inv-tab" style="width:100%"><thead><tr><th>Nr.</th><th>Datum</th><th>Text</th><th>Beleg</th><th style="text-align:right">Einnahme</th><th style="text-align:right">Ausgabe</th><th style="text-align:right">Bestand</th><th></th></tr></thead><tbody>'+
  '<tr><td></td><td></td><td><strong>Übertrag</strong></td><td></td><td></td><td></td>'+td+'<strong>'+cent(D.anf)+'</strong></td><td></td></tr>'+
  (D.zeilen.length?D.zeilen.map(k=>{b+=k.c;const st=k.storniert?' style="text-decoration:line-through;color:var(--muted)"':'';
   return '<tr><td>'+k.nr+'</td><td>'+fdJ(k.d)+'</td><td'+st+'>'+esc(k.t)+(k.storniert?' <span class="chip">storniert durch Nr. '+k.storniert+'</span>':'')+'</td><td>'+esc(k.beleg||'')+'</td>'+td+(k.c>0?cent(k.c):'')+'</td>'+td+(k.c<0?cent(-k.c):'')+'</td>'+td+cent(b)+'</td><td>'+
    (!D.zu&&['ein','ab','aus','einz'].includes(k.art)&&!k.storniert?'<button class="small" data-act="kbstorno" data-n="'+k.nr+'">Stornieren</button>':'')+'</td></tr>'}).join(''):'<tr><td colspan="8" class="muted">In diesem Monat noch keine Buchung.</td></tr>')+
  '<tr><td></td><td></td><td><strong>So viel müsste in der Kasse sein</strong></td><td></td><td></td><td></td>'+td+'<strong>'+cent(D.soll)+'</strong></td><td></td></tr></tbody></table></div>';
 if(D.zu)return h+'<p style="margin:8px 0 0">Kassensturz am '+esc(x.am)+' von '+esc(pn(x.von))+': gezählt <strong>'+cent(x.ist)+'</strong>'+(x.grund?', Differenz: '+esc(x.grund):', stimmt')+'. Der Monat ist abgeschlossen.</p></section>';
 h+='<h4 style="margin:14px 0 4px">Buchung eintragen</h4><form data-form="kb" data-m="'+m+'"><div class="row" style="flex-wrap:wrap;align-items:flex-end">'+
  '<label>Datum<input name="kb-d" type="date" value="'+(HEUTE.slice(0,7)===m?HEUTE:m+'-01')+'" min="'+m+'-01" max="'+m+'-31" required></label>'+
  '<label>Art<select name="kb-a">'+Object.entries(KB_ART).map(([k,v])=>'<option value="'+k+'">'+(v[1]>0?'+ ':'− ')+esc(v[0])+'</option>').join('')+'</select></label>'+
  '<label class="grow">Text<input name="kb-t" required placeholder="z. B. Mitgliedsbeitrag bar, Spendendose"></label>'+
  '<label>Beleg<input name="kb-b" style="width:150px" placeholder="Nr. oder Quittung"></label>'+
  '<label>Betrag (€)<input name="kb-c" inputmode="decimal" style="width:110px" placeholder="0,00" required></label><button class="primary">Buchen</button></div>'+
  '<p class="muted" style="margin:4px 0 0;font-size:.875rem">Ausgaben mit Kassenbon bitte über „Beleg einreichen“ mit „Barkasse“, dann kommen sie von selbst hier hinein. Bei Ausgaben ohne eingereichten Beleg ist das Feld Beleg Pflicht.</p></form>';
 h+='<h4 style="margin:14px 0 4px">Kassensturz zum Monatsende</h4><form data-form="bk" data-m="'+m+'"><div class="row" style="flex-wrap:wrap;align-items:flex-end">'+
  '<label>Gezählt (€)<input name="bk-ist" inputmode="decimal" style="width:120px" placeholder="0,00" required></label>'+
  '<label class="grow">Grund, wenn gezählt und Soll nicht gleich sind<input name="bk-grund" placeholder="z. B. Wechselgeld falsch herausgegeben"></label>'+
  '<button class="primary">Kassensturz speichern und Monat abschließen</button></div></form></section>';
 return h}
// Nr. 18 (R1-GELD-07, Özkan 20.12.2026, a): fällt die Büro-Kasse durch eine Barausgabe unter 0 €, einmal nachfragen
function kbMinusOk(dat,betr){kbSync();const d=kbTag(dat),st=Math.min(kbStand(d),kbStand('9999-12-31')),c=Math.round(betr*100);
 return st-c>=0||frag('In der Büro-Kasse sind laut Kassenbuch nur '+cent(st)+'. Mit '+cent(c)+' bar wären es '+cent(st-c)+', also weniger als 0 €. Stimmt der Betrag? Dann trotzdem buchen und die Kasse prüfen.')}
