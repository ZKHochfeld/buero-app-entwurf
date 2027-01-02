// Ansicht: Rechnungen an Kund*innen schreiben (Finanzen › Rechnungen), mit E-Rechnung als XRechnung (23.12.2026)
// Daten: REN, RE_VEREIN, reId. Offene Rechnung: S.reId. Druckansicht: Seite „redruck“.
const RE_SATZ=[['','– wählen –'],['19','19 %'],['7','7 %'],['0','0 % (steuerfrei)']],RE_EINH=[['C62','Stück'],['HUR','Stunden'],['DAY','Tage'],['LS','pauschal']];
const RE_NAME=()=>VEREIN.name.replace(/ \(SGDV\)$/,''),reDat=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const reHol=()=>REN.find(r=>r.id===S.reId),reMuster=r=>{const v=r?reVer(r):RE_VEREIN;return /^[0\/ ]+$/.test(v.stnr)||/^VR 0+$/.test(v.reg)};
// B08 (Stresstest 28.12.2026): Beim Fertigstellen hält die Rechnung die Angaben des Vereins fest. Spätere Änderungen gelten nur für neue Rechnungen
const reVerJetzt=()=>({...RE_VEREIN,name:VEREIN.name,haus:VEREIN.haus,anschrift:VEREIN.anschrift,mail:VEREIN.mail,tel:VEREIN.tel,konto:VEREIN.konto}),reVer=r=>r&&r.ver||reVerJetzt();
// Fußzeile im Druck (Vertrag, Rechnung, Verleih) aus denselben Vereinsangaben wie Text und E-Rechnung; eine fertige Rechnung und ein unterschriebener Vertrag behalten ihre
function fussStil(){const e=E[S.ev],fz=S.view==='vertrag'&&S.vfass&&e&&S.vfass.ev===e.i&&vtFass(e,dl(e)).find(f=>f.nr===S.vfass.n),v=fz&&fz.kopf||reVer(S.view==='redruck'?reHol():null),t='Kontoinhaber: '+v.name.replace(/ \(.*\)$/,'')+' · '+v.konto.replace(/, /g,' · ')+(v.stnr?' · Steuernummer: '+v.stnr:'')+(v.reg?' · Amtsgericht Duisburg: '+v.reg:'');
 let s=document.getElementById('fuss-stil');if(!s){s=document.createElement('style');s.id='fuss-stil';document.head.append(s)}
 s.textContent='@page vertrag{@bottom-center{content:"'+t.replace(/[\\"\n]/g,' ')+'"}}'}
const reTitel=r=>r.nr?(r.storno?'Stornorechnung ':'Rechnung ')+r.nr:'Rechnungsentwurf';
// Rechnen in Cent, damit nichts durch Rundung abweicht. Steuer je Steuersatz, nicht je Zeile (so verlangt es die E-Rechnung).
const reRund=x=>Math.sign(x)*Math.round(Math.abs(x))+0; // auch bei Storno (Minus) auf denselben Cent
const reZeile=p=>reRund((+p.m||0)*Math.round((+p.p||0)*100));
function reSumme(r){const g={};r.pos.forEach(p=>{if(p.s!=='')g[p.s]=(g[p.s]||0)+reZeile(p)});
 const saetze=['19','7','0'].filter(s=>g[s]!=null).map(s=>({s,netto:g[s],steuer:reRund(g[s]*+s/100)}));
 const netto=r.pos.reduce((a,p)=>a+reZeile(p),0),steuer=saetze.reduce((a,x)=>a+x.steuer,0);return {saetze,netto,steuer,brutto:netto+steuer}}
// Was fehlt noch? Ohne diese Angaben lässt sich die Rechnung nicht fertigstellen
function reFehlt(r){const f=[],v=RE_VEREIN;
 if(!v.stnr&&!v.ustid)f.push('Steuernummer oder Umsatzsteuer-ID des Vereins');if(!v.reg&&!v.ustid)f.push('Vereinsregister-Nummer');
 [['name','Name des Kunden'],['str','Straße'],['plz','Postleitzahl'],['ort','Ort'],['am','Rechnungsdatum'],['leist','Datum der Leistung'],['bis','Zahlbar bis']].forEach(([k,n])=>{if(!String(r[k]||'').trim())f.push(n)});
 if(r.am&&r.am>HEUTE)f.push('Das Rechnungsdatum liegt nach heute');
 if(r.am&&r.bis&&r.bis<r.am)f.push('„Zahlbar bis“ liegt vor dem Rechnungsdatum');
 if(!r.pos.length)f.push('mindestens ein Posten');
 r.pos.forEach((p,i)=>{const w=[!p.n.trim()&&'Bezeichnung',!(+p.m>0)&&'Menge',!(+p.p>0)&&'Preis',p.s===''&&'MwSt'].filter(Boolean);if(w.length)f.push('Posten '+(i+1)+': '+w.join(', '))});
 if(r.pos.some(p=>p.s==='0')&&!r.grund.trim())f.push('Grund für 0 % MwSt');if(r.va==='?')f.push('Auswahl, wozu die Einnahme gehört');return f}
const reMailOk=r=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((r.mail||'').trim());
const reFeld=(k,l,r,x)=>'<label>'+l+'<input data-re="'+k+'" value="'+esc(r[k]||'')+'" '+(x||'')+'></label>';
const reWahl=(L,w)=>L.map(([v,n])=>'<option value="'+esc(v)+'"'+(v===w?' selected':'')+'>'+esc(n)+'</option>').join('');
function reSummeHtml(r){const s=reSumme(r);return '<table class="vl-tab vl-summe"><tbody><tr><td>Summe netto</td><td>'+eur(s.netto/100)+'</td></tr>'+s.saetze.map(x=>'<tr><td>'+(x.s==='0'?'0 % steuerfrei':'MwSt '+x.s+' %')+' auf '+eur(x.netto/100)+'</td><td>'+eur(x.steuer/100)+'</td></tr>').join('')+'<tr><th>Gesamtbetrag</th><th>'+eur(s.brutto/100)+'</th></tr></tbody></table>'}

function rechnungenHtml(){if(!darfIn('fi'))return '<p>Rechnungen sind nur für Finanzen sichtbar.</p>';const r=reHol();if(r&&r.st==='entwurf')return reFormHtml(r);
 let h=hilfe('rechn','<p class="sub">Hier schreibst du Rechnungen an andere: für Vermietung, Technik, Essen und alles Weitere. Jeder Posten hat seinen eigenen MwSt-Satz. Aus einer fertigen Rechnung macht die App eine E-Rechnung, also eine Datei, die das Buchhaltungsprogramm des Kunden direkt einlesen kann. <span class="nurentw">Nur im Entwurf</span> Die Beispielrechnung ist erfunden.</p>');
 h+='<div class="row" style="margin:12px 0"><button class="primary" data-ract="neu">Rechnung schreiben</button></div>';
 h+='<h2>Rechnungen</h2>'+(REN.length?'<section class="panel scroll"><table class="zr4"><thead><tr><th>Rechnung</th><th>Kunde</th><th>Datum</th><th>Betrag</th><th>Stand</th></tr></thead><tbody>'+REN.map(x=>'<tr><td><button class="go" data-ract="auf" data-id="'+x.id+'">'+esc(x.nr||'Entwurf')+'</button></td><td>'+esc(x.name||'–')+'</td><td>'+reDat(x.am)+'</td><td>'+eur(reSumme(x).brutto/100)+'</td><td>'+reStand(x)+'</td></tr>').join('')+'</tbody></table></section>':'<p class="muted">Noch keine Rechnung geschrieben.</p>');
 const v=RE_VEREIN;h+='<h2>Angaben des Vereins</h2><section class="panel">'+(reMuster()?'<div class="box warn"><strong>Hier stehen noch Musterwerte.</strong> Bis die echten Nummern eingetragen sind, steht auf jeder Rechnung „MUSTER“.</div>':'')+
  '<p>'+[['Steuernummer',v.stnr],['Umsatzsteuer-ID',v.ustid],['Vereinsregister-Nummer',v.reg]].map(x=>x[0]+': '+(x[1]?esc(x[1]):'–')).join('<br>')+'</p>'+(isAdm(S.me)?'<p class="row"><button class="small" data-act="einst" data-s="verein">Vereinsangaben ändern</button></p>':'<p class="muted">Die Vereinsangaben ändern Admins unter „Einstellungen“.</p>')+'</section>';return h}

// Topf (Kostenstelle) je Rechnung, Sphäre je Posten (Özkan 23.12.2026). Nur für den Verein: steht weder auf der Rechnung noch in der E-Rechnung.
const reTopf=r=>r.topf&&!ksZu(r.topf)?r.topf:ksVorschlag({va:r.va});
function reZuordHtml(r){const t=reTopf(r),L=KS.filter(k=>k!=='–'&&!ksZu(k));
 return '<div class="vl-grid" style="margin-top:12px"><label>Topf (Kostenstelle)'+(r.topf===t?'':' <span class="chip">Vorschlag</span>')+'<select data-re="topf">'+reWahl(L.map(k=>[k,k]),t)+'</select></label></div>'+
 (r.pos.length?'<h4 style="margin:14px 0 6px">Sphäre je Posten</h4><div class="vl-grid">'+r.pos.map((p,i)=>'<label>'+esc(p.n.trim()||'Posten '+(i+1))+'<select data-rp="sph" data-i="'+i+'" aria-label="Sphäre für '+esc(p.n.trim()||'Posten '+(i+1))+'">'+reWahl([['','– noch offen –']].concat(SPH.map(s=>[s,s])),p.sph||'')+'</select></label>').join('')+'</div>':'')+
 '<p class="muted" style="font-size:.8125rem">'+(r.va&&r.va!=='?'?'':'Topf und Sphäre werden nur übernommen, wenn oben eine Veranstaltung oder der laufende Betrieb gewählt ist. ')+'Beides ist nur für euch, der Kunde sieht es nicht. Die Sphäre lässt sich später unter „Geld“ noch ändern, der Topf nach dem Fertigstellen nicht mehr.</p>'+SPH_HILFE}
// Einnahmen für Finanzen: je MwSt-Satz und Sphäre eine Zeile. Die letzte Zeile eines Satzes nimmt den Rest der Steuer, damit die Summe auf den Cent stimmt.
function reZeilen(r){return reSumme(r).saetze.flatMap(x=>{const g={};r.pos.filter(p=>p.s===x.s).forEach(p=>{const k=p.sph||'';g[k]=(g[k]||0)+reZeile(p)});
 let rest=x.steuer;const K=Object.keys(g);return K.map((k,i)=>{const st=i===K.length-1?rest:Math.round(g[k]*+x.s/100);rest-=st;return {s:x.s,sph:k,c:g[k]+st}})})}

function reFormHtml(r){const f=reFehlt(r),null0=r.pos.some(p=>p.s==='0');
 return '<div class="row" style="margin:12px 0"><button data-ract="liste">Zurück zu den Rechnungen</button></div><h2>Rechnung schreiben</h2><div class="re-form">'+
 '<section class="panel"><h3>An wen?</h3><div class="vl-grid">'+reFeld('name','Name oder Firma',r)+reFeld('str','Straße und Hausnummer',r)+reFeld('plz','Postleitzahl',r,'inputmode="numeric"')+reFeld('ort','Ort',r)+reFeld('mail','E-Mail (für die E-Rechnung nötig)',r,'type="email"')+reFeld('ref','Leitweg-ID oder Bestellnummer (falls genannt)',r)+'</div><p class="muted" style="font-size:.8125rem">Behörden wie die Stadt nennen euch eine Leitweg-ID. Sie muss dann mit auf die Rechnung.</p></section>'+
 '<section class="panel"><h3>Wann?</h3><div class="vl-grid">'+reFeld('am','Rechnungsdatum',r,'type="date" max="'+HEUTE+'"')+reFeld('leist','Datum der Leistung',r,'type="date"')+reFeld('bis','Zahlbar bis',r,'type="date"')+'</div></section>'+
 '<section class="panel"><h3>Wofür?</h3><p class="muted" style="margin-top:0">Preise ohne MwSt eintragen, die App rechnet sie dazu.</p>'+
 r.pos.map((p,i)=>{const a=(k,l,x)=>'<label>'+l+'<input data-rp="'+k+'" data-i="'+i+'" value="'+esc(p[k])+'" '+(x||'')+'></label>';
  return '<fieldset class="re-pos"><legend>Posten '+(i+1)+'</legend><div class="vl-grid">'+a('n','Bezeichnung')+a('m','Menge','type="number" min="0" step="any"')+'<label>Einheit<select data-rp="e" data-i="'+i+'">'+reWahl(RE_EINH,p.e)+'</select></label>'+a('p','Einzelpreis netto (€)','type="number" min="0" step="0.01"')+'<label>MwSt<select data-rp="s" data-i="'+i+'">'+reWahl(RE_SATZ,p.s)+'</select></label></div><div class="row" style="justify-content:space-between;margin-top:8px"><span>Netto: <strong id="re-netto-'+i+'">'+eur(reZeile(p)/100)+'</strong></span><button class="small" data-ract="posweg" data-i="'+i+'" aria-label="Posten '+(i+1)+' entfernen">Entfernen</button></div></fieldset>'}).join('')+
 '<button data-ract="posneu">Posten hinzufügen</button>'+
 (null0?'<div style="margin-top:12px"><label>Grund für 0 % MwSt (steht auf der Rechnung)<input data-re="grund" value="'+esc(r.grund)+'"></label><p class="muted" style="font-size:.8125rem">Welcher Grund gilt, legt die Steuerberatung fest.</p></div>':'')+'<div id="re-summe">'+reSummeHtml(r)+'</div></section>'+
 '<section class="panel"><h3>Bei Finanzen eintragen</h3><label>Einnahme gehört zu<select data-re="va">'+reWahl([...(r.va==='?'?[['?','Bitte wählen']]:[]),['','Nicht eintragen (steht schon bei Finanzen)']].concat(VERANST.map(v=>[v,vaT(v)])),r.va)+'</select></label><div id="re-zuord">'+reZuordHtml(r)+'</div></section><div id="re-fehlt">'+
 (f.length?'<div class="box warn"><strong>Es fehlt noch:</strong><ul style="margin:4px 0 0">'+f.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'<div class="box"><strong>Alle Pflichtangaben sind da.</strong> Beim Fertigstellen bekommt die Rechnung ihre Nummer. Danach lässt sie sich nicht mehr ändern, nur noch stornieren.</div>')+
 '</div><div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="primary" id="re-fertig" data-ract="fertig"'+(f.length?' disabled':'')+'>Rechnung fertigstellen</button><button data-ract="druck">Vorschau</button><button data-ract="weg">Entwurf löschen</button></div></div>'}

// Freundliche Erinnerung an eine überfällige Rechnung, ohne Gebühren (Özkan 01.01.2027). Nur mit Regel „mahn“; die App verschickt nichts
const reErinnGeht=r=>regel('mahn')&&r.st==='fertig'&&!r.storno&&!r.stoDurch&&r.bis<HEUTE&&!zahlWeg(reFin(r))&&zahlStand(r,reFin(r)).offen>0;
function reErinnText(r){const s=zahlStand(r,reFin(r)),v=reVer(r);return 'Hallo '+r.name+',\n\nvielleicht ist es im Alltag untergegangen: Unsere Rechnung '+r.nr+' vom '+reDat(r.am)+' war am '+reDat(r.bis)+' fällig. '+(s.da>0?'Einen Teil habt ihr schon bezahlt, vielen Dank. Offen sind noch '+cent(s.offen)+'.':'Offen sind '+cent(s.offen)+'.')+
 '\n\nBitte überweist den Betrag bis zum '+reDat(dPlus(HEUTE,14))+(v.konto?' auf unser Konto: '+v.konto:'')+'. Als Verwendungszweck reicht die Rechnungsnummer.\n\nHat sich das mit eurer Zahlung überschnitten, ist diese Nachricht erledigt. Stimmt etwas nicht oder passt es gerade nicht, meldet euch gern.\n\nViele Grüße\n'+pn(S.me)+'\n'+v.name}
function reErinnHtml(r){const t=reErinnText(r),l=r.erinn;return '<details class="panel noprint" style="margin-bottom:12px"><summary><strong>Freundlich erinnern</strong>'+(l?' <span class="muted">Zuletzt vorbereitet am '+reDat(l.am)+' von '+esc(pn(l.von))+'</span>':'')+'</summary><p style="margin:8px 0;white-space:pre-wrap">'+esc(t)+'</p><div class="row" style="gap:8px">'+
 (reMailOk(r)?'<a class="btn primary" target="_blank" rel="noopener" data-ract="erinnmail" href="mailto:'+encodeURIComponent(r.mail.trim())+'?subject='+encodeURIComponent('Erinnerung an die Rechnung '+r.nr)+'&body='+encodeURIComponent(t)+'">Als E-Mail öffnen</a>':'')+'<button type="button" data-ract="erinnkopie">Text kopieren</button></div></details>'}
function vReDruck(){const r=reHol();if(!darfIn('fi')||!r)return '<div class="wrap"><h1>Rechnung nicht gefunden</h1><button data-act="bereich" data-b="fi" data-t="rechnungen">Zu den Rechnungen</button></div>';
 const ent=r.st==='entwurf',v=reVer(r),eh=k=>(RE_EINH.find(x=>x[0]===k)||['',''])[1];
 let h='<div class="wrap zettel"><div class="crumb noprint"><button class="link" data-act="nav" data-v="bereiche">Bereiche</button> › <button class="link" data-ract="liste">Rechnungen</button></div><div class="row noprint" style="margin:12px 0;gap:8px;flex-wrap:wrap">'+
 (ent?'<button class="primary" data-ract="auf" data-id="'+r.id+'">Weiter bearbeiten</button>':'<button class="primary" data-ract="xml">E-Rechnung herunterladen</button><button data-ract="papier">Drucken / als PDF</button>'+reStand(r)+(r.storno||r.stoDurch?'':'<button data-ract="storno">Rechnung stornieren</button>')+(r.stoDurch?'<button data-ract="kopie">Als neuen Entwurf kopieren</button>':''))+'</div>';
 const gegen=r.stoDurch?REN.find(x=>x.storno===r.id):r.storno?REN.find(x=>x.id===r.storno):null;
 if(gegen)h+='<div class="box noprint" style="margin-bottom:12px">'+(r.storno?'Diese Stornorechnung hebt auf: ':'Diese Rechnung gilt nicht mehr. Aufgehoben durch: ')+'<button class="link" data-ract="auf" data-id="'+gegen.id+'">'+esc(reTitel(gegen))+'</button>. Grund: '+esc((r.storno?r:gegen).stoGrund)+'</div>';
 else if(!ent&&zahlWeg(reFin(r)))h+='<div class="box warn noprint">Die Einnahme ist storniert, die Rechnung gilt aber noch. Soll sie auch nicht mehr gelten, bitte hier stornieren.</div>';
 if(!ent&&!r.stoDurch&&!zahlWeg(reFin(r))&&(!r.storno||r.rueck>0))h+=zahlFeld(r,reFin(r));
 if(!ent&&reErinnGeht(r))h+=reErinnHtml(r);
 if(!ent&&!reMailOk(r))h+='<div class="box warn noprint"><label>Für die E-Rechnung fehlt die E-Mail des Kunden<input type="email" data-re="mail" value="'+esc(r.mail)+'"></label></div>';
 if(!ent)h+='<p class="muted noprint" style="font-size:.8125rem">Die E-Rechnung ist eine XML-Datei (Format XRechnung). Sie ist für das Buchhaltungsprogramm gedacht und sieht beim Öffnen wie Code aus. Das PDF zeigt dasselbe lesbar. Ob bezahlt ist, steht nur im PDF und hier: Die XML-Datei bleibt so, wie die Rechnung geschrieben wurde.</p>';
 return h+'<div class="vl-brief re-brief">'+vlKopf(v)+(ent||reMuster(r)?'<p class="re-muster">'+(ent?'ENTWURF':'MUSTER')+' – keine gültige Rechnung</p>':'')+(r.stoDurch?'<p class="re-muster">STORNIERT durch '+esc(r.stoDurch)+'</p>':'')+
 '<div class="vl-an">'+[r.name,r.str,(r.plz+' '+r.ort).trim()].filter(Boolean).map(esc).join('<br>')+'</div><p class="vl-ort">Duisburg, '+reDat(r.am)+'</p><h1>'+esc(reTitel(r))+'</h1><p>Datum der Leistung: '+reDat(r.leist)+(r.ref?'<br>Eure Referenz: '+esc(r.ref):'')+'</p>'+(r.storno?'<p>Diese Stornorechnung hebt unsere Rechnung '+esc(r.stoNr)+' vom '+reDat(r.stoAm)+' vollständig auf.<br>Grund: '+esc(r.stoGrund)+'</p>':'')+
 '<div class="scroll"><table class="vl-tab zr3 zr5"><thead><tr><th>Leistung</th><th>Menge</th><th>Einzelpreis</th><th>MwSt</th><th>Netto</th></tr></thead><tbody>'+r.pos.map(p=>'<tr><td>'+esc(p.n)+'</td><td>'+esc(String(p.m).replace('.',','))+' '+eh(p.e)+'</td><td>'+eur(+p.p||0)+'</td><td>'+(p.s===''?'–':p.s+' %')+'</td><td>'+eur(reZeile(p)/100)+'</td></tr>').join('')+'</tbody></table></div>'+reSummeHtml(r)+
 (r.pos.some(p=>p.s==='0')?'<p>Zu 0 % MwSt: '+esc(r.grund)+'</p>':'')+
 (r.storno?(r.rueck>0?'<p>'+(r.bezahlt?'Den bezahlten Betrag von '+cent(r.rueck)+' haben wir am '+reDat(r.bezahlt)+' zurückgezahlt.':'Bereits bezahlt waren '+cent(r.rueck)+'. Diesen Betrag zahlen wir zurück.')+'</p>':'<p>Aus der Rechnung '+esc(r.stoNr)+' ist nichts mehr zu zahlen.</p>'):r.stoDurch?'':r.bezahlt?'<p>Der Betrag wurde am '+reDat(r.bezahlt)+' bezahlt. Vielen Dank!</p>':'<p>'+((r.zahl||[]).length?'Schon bezahlt: '+cent(zahlStand(r,reFin(r)).da)+'. Noch offen: <strong>'+cent(zahlStand(r,reFin(r)).offen)+'</strong>.<br>Bitte überweist den offenen Betrag':'Bitte überweist den Betrag')+' bis '+reDat(r.bis)+' auf das Konto des Vereins:<br>'+esc(v.konto)+(r.nr?'<br>Verwendungszweck: '+esc(r.nr):'')+'</p>')+
 '<p class="vl-klein">'+[v.stnr&&'Steuernummer '+v.stnr,v.ustid&&'USt-IdNr. '+v.ustid,v.reg&&'Vereinsregister '+v.reg].filter(Boolean).map(esc).join(' · ')+'</p></div></div>'}

// Fertigstellen: Nummer vergeben, Angaben des Vereins festhalten, Einnahme je MwSt-Satz und Sphäre bei Finanzen eintragen
function reFertig(r){if(r.st!=='entwurf'||reFehlt(r).length)return false;
 // Datum älter als die letzte Rechnung: nachfragen, damit Nummern und Daten zusammenpassen
 const letzte=REN.filter(x=>x.nr).reduce((m,x)=>!m||x.am>m.am?x:m,null);if(letzte&&r.am<letzte.am&&!frag('Das Rechnungsdatum '+reDat(r.am)+' ist älter als die letzte Rechnung ('+letzte.nr+' vom '+reDat(letzte.am)+'). Trotzdem so fertigstellen?'))return false;
 r.nr=reNr(r.am);r.topf=reTopf(r);r.ver=reVerJetzt();r.st='fertig';
 if(r.va&&FIN[r.va])reZeilen(r).forEach(x=>FIN[r.va].push({art:'Einnahme',p:'Rechnung '+r.nr+' ('+r.name+')',b:x.c/100,topf:r.topf,...(x.sph?{sph:x.sph}:{}),q:'Rechnung '+r.nr+', noch offen',mw:x.s==='0'?'steuerfrei':x.s+' %',re:r.id}));return true}
// „Geld ist da“ bei Rechnung und Verleihgebühr (Geld-Test, Özkan 27.12.2026): nur an der gültigen Buchung, mit Name und Rückgängig.
// o = Rechnung oder v.rechnung, Z = alle Zeilen dazu unter Einnahmen (auch stornierte und wieder gebuchte)
const reFin=r=>Object.values(FIN).flat().filter(x=>x.re===r.id&&!x.stoZu);
const zahlStorno=Z=>Z.filter(x=>x.sto&&!x.neuAls),zahlWeg=Z=>zahlStorno(Z).length>0&&!Z.some(x=>!x.sto),
 // bezahlt, aber eine Zeile ist noch offen: ein Teil-Storno wurde erst nach dem Bezahlen zurückgenommen
 zahlRest=(o,Z)=>!!o.bezahlt&&Z.some(x=>!x.sto&&!x.zd),zahlKnopf=(o,Z)=>!o.stoDurch&&!zahlWeg(Z)&&zahlStand(o,Z).offen>0;
// Was ist da, was ist offen? In Cent, immer als positive Zahl. Bei einer Stornorechnung geht es um die Rückzahlung.
// Steht die Rechnung bei Finanzen, zählen die Buchungen, sonst die hier vermerkten Zahlungen (o.zahl).
function zahlStand(o,Z){const f=o.storno?-1:1,sum=L=>f*L.reduce((s,x)=>s+Math.round(x.b*100),0),soll=o.storno?o.rueck:o.pos?reSumme(o).brutto:Math.round(o.betrag*100);
 if(Z.length){const A=Z.filter(x=>!x.sto);return {da:sum(A.filter(x=>x.zd)),offen:sum(A.filter(x=>!x.zd))}}
 const da=o.bezahlt?soll:(o.zahl||[]).reduce((s,x)=>s+x.c,0);return {da,offen:soll-da}}
const zahlAm=(o,Z)=>o.bezahlt||(Z.length&&zahlStand(o,Z).offen===0?Z.filter(x=>!x.sto).reduce((m,x)=>x.zd>m?x.zd:m,''):'');
function zahlChip(o,Z){const am=zahlAm(o,Z),s=zahlStand(o,Z);return (am?'<span class="chip ok">'+(o.storno?'zurückgezahlt am ':'bezahlt am ')+reDat(am)+(o.bezVon?', vermerkt von '+esc(pn(o.bezVon)):'')+'</span>':s.da>0&&s.offen>0?'<span class="chip warn">'+cent(s.da)+(o.storno?' zurückgezahlt, ':' bezahlt, ')+cent(s.offen)+' offen</span>':'')+(zahlRest(o,Z)?' <span class="chip warn">Rest offen</span>':'')+(zahlStorno(Z).length?' <span class="chip warn">'+(zahlWeg(Z)?'Einnahme storniert':'Einnahme teilweise storniert')+'</span>':'')}
// Zahlung vermerken (Punkt 11, Özkan 27.12.2026): am = Tag, an dem das Geld da war, c = Betrag in Cent. Ohne Angabe: heute und alles, was offen ist.
// Bei einer Teilzahlung wird jede offene Zeile anteilig geteilt: der bezahlte Teil bekommt das Datum, der Rest bleibt als eigene Zeile offen.
function zahlDa(o,Z,am,c){am=am||HEUTE;const f=o.storno?-1:1,offen=zahlStand(o,Z).offen,vor=[o.bezahlt,o.bezVon],weg=zahlStorno(Z),wort=o.storno?'zurückgezahlt':'bezahlt';if(c==null)c=offen;
 if(zahlWeg(Z)){toast('Die Einnahme zu '+o.nr+' ist storniert. Ist das Geld trotzdem gekommen, bitte Finanzen Bescheid geben: Dort das Storno zurücknehmen oder neu eintragen.');return false}
 if(o.stoDurch||!(offen>0))return false;
 if(!/^\d{4}-\d\d-\d\d$/.test(am)||am<'2000'){toast('Bitte das Datum eintragen, an dem das Geld '+(o.storno?'zurückgezahlt wurde.':'da war.'));return false}
 if(am>HEUTE){toast('Das Datum liegt nach heute. Bitte erst eintragen, wenn das Geld '+(o.storno?'zurückgezahlt':'da')+' ist.');return false}
 if(!(c>0)){toast('Bitte einen Betrag über 0 Euro eintragen.');return false}
 if(c>offen){toast('Offen sind nur noch '+cent(offen)+'. Bitte den Betrag prüfen. Zu viel gezahltes Geld bitte mit Finanzen klären.');return false}
 if(weg.length&&!frag('Von '+o.nr+' ist ein Teil storniert. Als Einnahme zählen nur '+cent(offen)+'. '+(c===offen?'Ist genau so viel Geld gekommen?':'Davon jetzt '+cent(c)+' eintragen?')))return false;
 if(am<o.am&&!frag('Das Geld war am '+reDat(am)+' da, also vor dem Rechnungsdatum '+reDat(o.am)+'. Stimmt das?'))return false;
 const L=Z.filter(x=>!x.sto&&!x.zd),B=L.map(x=>f*Math.round(x.b*100)),T=B.map(b=>Math.floor(c*b/offen));let rest=L.length?c-T.reduce((s,t)=>s+t,0):0;
 for(let i=0;rest>0;i=(i+1)%T.length)if(T[i]<B[i]){T[i]++;rest--}
 const alt=[],zahl={am,c,von:S.me,wann:now()};L.forEach((x,i)=>{if(!T[i])return;alt.push([x,x.q]);
  if(T[i]<B[i]){const y={...x,b:f*(B[i]-T[i])/100};delete y.aend;delete y.wieder;FIN[finV(x)].push(y);finAend(x,'b',f*T[i]/100)}
  finAend(x,'zd',am);x.q='Rechnung '+o.nr+', '+wort+' am '+reDat(am)+', vermerkt von '+pn(S.me)});
 (o.zahl=o.zahl||[]).push(zahl);const ganz=c===offen;if(ganz){o.bezahlt=o.zahl.reduce((m,z)=>z.am>m?z.am:m,vor[0]||'');o.bezVon=S.me}
 merke(o.nr+': '+cent(c)+' '+wort,()=>{if(o.stoDurch){toast(o.nr+' ist inzwischen storniert. Die Zahlung bleibt vermerkt.');return false}
  const J=alt.map(([x,q])=>[finAkt(x),q]);if(J.some(([x])=>x.sto||x.zd!==am)){toast('Die Buchung zu '+o.nr+' wurde inzwischen storniert oder geändert. Bitte Finanzen fragen.');return false}
  J.forEach(([x,q])=>{finAend(x,'zd','',true);x.q=q});const i=o.zahl.indexOf(zahl);if(i>=0)o.zahl.splice(i,1);o.bezahlt=vor[0];if(vor[1])o.bezVon=vor[1];else delete o.bezVon;return true});
 toastUndo(ganz?o.nr+' ist als '+wort+' vermerkt.':cent(c)+' zu '+o.nr+' vermerkt. Offen sind noch '+cent(offen-c)+'.');return true}
// Zahlung mit Datum und Betrag eintragen (Druckansicht der Rechnung, nicht auf dem Papier)
function zahlFeld(o,Z){const s=zahlStand(o,Z),L=o.zahl||[];return '<section class="panel noprint" style="margin-bottom:12px"><h2 style="margin-top:0">'+(o.storno?'Rückzahlung':'Zahlung')+'</h2>'+
 (L.length?'<ul class="list">'+L.map(z=>'<li>'+reDat(z.am)+': '+cent(z.c)+', vermerkt von '+esc(pn(z.von))+'</li>').join('')+'</ul>':'')+
 (zahlKnopf(o,Z)?'<p>Noch offen: <strong>'+cent(s.offen)+'</strong></p><div class="vl-grid"><label>'+(o.storno?'Wann zurückgezahlt?':'Wann war das Geld da?')+'<input type="date" id="za-am" value="'+HEUTE+'" max="'+HEUTE+'"></label><label>Betrag (€)<input type="number" id="za-b" min="0.01" step="0.01" inputmode="decimal" value="'+(s.offen/100).toFixed(2)+'"></label></div><p class="muted" style="font-size:.8125rem">Bei einer Teilzahlung nur den Teil eintragen, der Rest bleibt offen. Das Datum bestimmt, in welches Jahr '+(o.storno?'die Rückzahlung':'die Einnahme')+' gehört.</p><button class="primary" data-ract="bezahlt">'+(o.storno?'Geld ist zurückgezahlt':'Geld ist da')+'</button>':'<p>'+zahlChip(o,Z)+'</p>')+'</section>'}
// Rechnung stornieren: Die alte bleibt sichtbar, dazu kommt eine Stornorechnung mit eigener Nummer (Punkt 11, Özkan 27.12.2026).
// Offene Einnahmen werden gegengebucht. Schon bezahltes Geld bleibt gebucht und steht als offene Rückzahlung bei der Stornorechnung.
const reNr=am=>{const a='RE-'+am.slice(0,4)+'-';return a+String(REN.filter(x=>x.nr.startsWith(a)).reduce((m,x)=>Math.max(m,+x.nr.slice(8)),0)+1).padStart(4,'0')};
function reStornieren(r){if(r.st!=='fertig'||r.storno||r.stoDurch)return null;const Z=reFin(r),da=zahlStand(r,Z).da;
 const g=fragGrund(r.nr+' stornieren? Die App schreibt dazu eine Stornorechnung mit eigener Nummer. Das lässt sich nicht zurücknehmen.'+(da>0?' Bezahlt sind schon '+cent(da)+'. Dieses Geld müsst ihr zurückzahlen.':''));if(!g)return null;
 const n={...r,id:reId++,nr:reNr(HEUTE),storno:r.id,stoNr:r.nr,stoAm:r.am,stoGrund:g,rueck:da,am:HEUTE,bis:HEUTE,bezahlt:'',ver:reVerJetzt(),pos:r.pos.map(p=>({...p,m:-(+p.m)}))};delete n.zahl;delete n.bezVon;
 REN.unshift(n);r.stoDurch=n.nr;Z.filter(x=>!x.sto).forEach(x=>{const v=finV(x);if(!x.zd)finGegen(v,x,'Stornorechnung '+n.nr+': '+g);
  else{const y={art:x.art,p:'Rückzahlung '+n.nr+' ('+r.name+')',b:-x.b,kat:katVon(x),q:'Rechnung '+n.nr+', Rückzahlung, noch offen',re:n.id};['mw','sph','topf'].forEach(k=>{if(x[k])y[k]=x[k]});FIN[v].push(y)}});
 toast(r.nr+' ist storniert. '+(da>0?'Bitte '+cent(da)+' zurückzahlen und hier eintragen.':r.va?'Die offene Einnahme ist ausgeglichen.':'Steht die Einnahme schon bei Finanzen, bitte dort auch stornieren.'));return n}
const reVon=x=>x.re!=null&&REN.find(r=>r.id===x.re),reGesperrt=x=>{const r=reVon(x);return !!r&&!!(r.stoDurch||r.storno)};
function reStand(x){if(x.st==='entwurf')return '<span class="chip">Entwurf</span>';const Z=reFin(x),s=zahlStand(x,Z);if(x.stoDurch)return '<span class="chip crit">storniert</span>';
 if(x.storno)return x.rueck>0?(s.offen>0?'<span class="chip warn">Rückzahlung offen: '+cent(s.offen)+'</span>':zahlChip(x,Z)):'<span class="chip">Storno zu '+esc(x.stoNr)+'</span>';
 return zahlChip(x,Z)||(x.bis<HEUTE?'<span class="chip warn">überfällig</span>':'<span class="chip">offen</span>')}

// Die Rechnung in der Form, die das Hilfsprogramm e-invoice-eu versteht
function reDaten(r){const s=reSumme(r),v=reVer(r),vn=v.name.replace(/ \(SGDV\)$/,''),T={'cac:TaxScheme':{'cbc:ID':'VAT'}},E=(k,c)=>({[k]:(c/100).toFixed(2),[k+'@currencyID']:'EUR'}),kat=x=>x==='0'?'E':'S';
 const adr=(st,p,o)=>({'cbc:StreetName':st,'cbc:CityName':o,'cbc:PostalZone':p,'cac:Country':{'cbc:IdentificationCode':'DE'}}),[vs,vo]=v.anschrift.split(', '),iban=(v.konto.match(/DE[\d ]{20,}/)||[''])[0].replace(/ /g,'');
 const st=[];if(v.ustid)st.push({'cbc:CompanyID':v.ustid,...T});if(v.stnr)st.push({'cbc:CompanyID':v.stnr,'cac:TaxScheme':{'cbc:ID':'FC'}});
 return {'ubl:Invoice':{'cbc:CustomizationID':'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0','cbc:ProfileID':'urn:fdc:peppol.eu:2017:poacc:billing:01:1.0',
 'cbc:ID':r.nr,'cbc:IssueDate':r.am,'cbc:DueDate':r.bis,'cbc:InvoiceTypeCode':r.storno?'384':'380',...(reMuster(r)?{'cbc:Note':['MUSTER, keine gültige Rechnung']}:{}),'cbc:DocumentCurrencyCode':'EUR','cbc:BuyerReference':r.ref.trim()||'-',...(r.storno?{'cac:BillingReference':[{'cac:InvoiceDocumentReference':{'cbc:ID':r.stoNr,'cbc:IssueDate':r.stoAm}}]}:{}),
 'cac:AccountingSupplierParty':{'cac:Party':{'cbc:EndpointID':v.mail,'cbc:EndpointID@schemeID':'EM','cac:PartyName':{'cbc:Name':vn},'cac:PostalAddress':adr(vs,vo.slice(0,5),vo.slice(6)),'cac:PartyTaxScheme':st,
  'cac:PartyLegalEntity':{'cbc:RegistrationName':vn,...(v.reg?{'cbc:CompanyID':v.reg}:{})},'cac:Contact':{'cbc:Name':'Finanzen','cbc:Telephone':v.tel,'cbc:ElectronicMail':v.mail}}},
 'cac:AccountingCustomerParty':{'cac:Party':{'cbc:EndpointID':r.mail.trim(),'cbc:EndpointID@schemeID':'EM','cac:PostalAddress':adr(r.str,r.plz,r.ort),'cac:PartyLegalEntity':{'cbc:RegistrationName':r.name}}},
 'cac:Delivery':{'cbc:ActualDeliveryDate':r.leist},
 'cac:PaymentMeans':[{'cbc:PaymentMeansCode':'58','cbc:PaymentID':r.nr,'cac:PayeeFinancialAccount':{'cbc:ID':iban,'cbc:Name':vn}}],'cac:PaymentTerms':{'cbc:Note':r.storno?'Storno zu '+r.stoNr+' vom '+reDat(r.stoAm)+'. Grund: '+r.stoGrund:'Zahlbar bis '+reDat(r.bis)},
 'cac:TaxTotal':[{...E('cbc:TaxAmount',s.steuer),'cac:TaxSubtotal':s.saetze.map(x=>({...E('cbc:TaxableAmount',x.netto),...E('cbc:TaxAmount',x.steuer),'cac:TaxCategory':{'cbc:ID':kat(x.s),'cbc:Percent':x.s,...(x.s==='0'?{'cbc:TaxExemptionReason':r.grund}:{}),...T}}))}],
 'cac:LegalMonetaryTotal':{...E('cbc:LineExtensionAmount',s.netto),...E('cbc:TaxExclusiveAmount',s.netto),...E('cbc:TaxInclusiveAmount',s.brutto),...E('cbc:PayableAmount',s.brutto)},
 'cac:InvoiceLine':r.pos.map((p,i)=>({'cbc:ID':String(i+1),'cbc:InvoicedQuantity':String(+p.m),'cbc:InvoicedQuantity@unitCode':p.e,...E('cbc:LineExtensionAmount',reZeile(p)),'cac:Item':{'cbc:Name':p.n,'cac:ClassifiedTaxCategory':{'cbc:ID':kat(p.s),'cbc:Percent':p.s,...T}},'cac:Price':E('cbc:PriceAmount',Math.round(+p.p*100))}))}}}
// Das Hilfsprogramm ist groß (1,7 MB) und wird deshalb erst beim ersten Mal geladen
let reLib=null;
function reLaden(){return reLib=reLib||new Promise((ja,nein)=>{const s=document.createElement('script');s.src='js/lib/e-invoice-eu.min.js';s.onload=()=>ja(window.eInvoiceEU);s.onerror=()=>{reLib=null;nein(new Error('Hilfsprogramm nicht geladen'))};document.head.appendChild(s)})}
async function reXml(r){const L=await reLaden(),still=()=>{},x=await new L.InvoiceService({log:still,info:still,debug:still,warn:console.warn,error:console.error}).generate(reDaten(r),{format:'XRECHNUNG-CII',lang:'de-de'});return typeof x==='string'?x:new TextDecoder().decode(x)}
async function reHerunter(r){if(!reMailOk(r)){toast('Bitte zuerst die E-Mail des Kunden eintragen.');return}toast('E-Rechnung wird erstellt …');
 try{const x=await reXml(r),u=URL.createObjectURL(new Blob([x],{type:'application/xml'})),l=document.createElement('a');l.href=u;l.download=r.nr+(reMuster()?'_MUSTER':'')+'.xml';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('E-Rechnung '+r.nr+' wird gespeichert.')}
 catch(e){console.error(e);toast('Die E-Rechnung konnte nicht erstellt werden. Bitte die Angaben prüfen.')}}

document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-ract]');if(!el||!darfIn('fi'))return;const a=el.dataset.ract,r=reHol(),ent=r&&r.st==='entwurf';
 const zeig=(view,id)=>{S.reId=id;S._fokus='h1';if(view==='redruck')S.view=view;else Object.assign(S,{view:'bereich',b:'fi',tab:'rechnungen',form:''});render();verlauf('push');scrollTo(0,0)};
 if(a==='neu'){const n={id:reId++,nr:'',st:'entwurf',am:HEUTE,leist:'',bis:dPlus(HEUTE,14),name:'',str:'',plz:'',ort:'',mail:'',ref:'',va:'?',grund:'',pos:[{n:'',m:1,e:'C62',p:'',s:''}]};REN.unshift(n);zeig('bereich',n.id)}
 else if(a==='auf'){const x=REN.find(y=>y.id===+el.dataset.id);if(x)zeig(x.st==='entwurf'?'bereich':'redruck',x.id)}
 else if(a==='liste')zeig('bereich',null);
 else if(!r)return;
 else if(a==='druck')zeig('redruck',r.id);
 else if(a==='papier')window.print();
 else if(a==='erinnmail'&&reErinnGeht(r))r.erinn={am:HEUTE,von:S.me};
 else if(a==='erinnkopie'&&reErinnGeht(r)){r.erinn={am:HEUTE,von:S.me};(navigator.clipboard?navigator.clipboard.writeText(reErinnText(r)):Promise.reject()).then(()=>toast('Text kopiert.'),()=>toast('Kopieren ging nicht. Bitte den Text markieren und kopieren.'))}
 else if(a==='xml')reHerunter(r);
 else if(a==='bezahlt'&&!ent){const w=(k,i)=>el.dataset[k]!=null?el.dataset[k]:(document.getElementById(i)||{}).value,am=w('am','za-am'),b=w('b','za-b');fragQuelle={ract:'bezahlt',am:am||'',b:b||''};const ok=zahlDa(r,reFin(r),am==null?HEUTE:am||'-',b==null?null:Math.round(+String(b).replace(',','.')*100));fragQuelle=null;if(ok){const f=document.getElementById('za-am');if(f)f.value=HEUTE;render()}}
 else if(a==='storno'&&!ent){fragQuelle={ract:'storno'};const n=reStornieren(r);fragQuelle=null;if(n)zeig('redruck',n.id)}
 else if(a==='kopie'&&r.stoDurch){const n={...r,id:reId++,nr:'',st:'entwurf',am:HEUTE,bis:dPlus(HEUTE,14),bezahlt:'',pos:r.pos.map(p=>({...p}))};['stoDurch','zahl','bezVon','ver','erinn'].forEach(k=>delete n[k]);REN.unshift(n);toast('Neuer Entwurf mit denselben Angaben. Bitte berichtigen und fertigstellen.');zeig('bereich',n.id)}
 else if(a==='posneu'&&ent){r.pos.push({n:'',m:1,e:'C62',p:'',s:''});render()}
 else if(a==='posweg'&&ent){r.pos.splice(+el.dataset.i,1);render()}
 else if(a==='fertig'&&ent){fragQuelle={ract:'fertig'};const ok=reFertig(r);fragQuelle=null;if(ok){toast(r.nr+' ist fertig.');zeig('redruck',r.id)}}
 else if(a==='weg'&&ent){const i=REN.indexOf(r);REN.splice(i,1);merke('Rechnungsentwurf gelöscht',()=>{if(!REN.includes(r))REN.splice(i,0,r);return true});toastUndo('Rechnungsentwurf gelöscht.');zeig('bereich',null)}});
// Jede Taste wird sofort gespeichert. Die Seite wird beim Tippen nicht neu aufgebaut, sonst gehen bei schnellem Tippen Eingaben verloren;
// nur Summen, Hinweise und der Fertig-Knopf werden aufgefrischt. Auswahlfelder bauen die Seite neu auf (z. B. Grund bei 0 %).
function reFrisch(){const r=reHol();if(!r||r.st!=='entwurf'||!document.getElementById('re-fehlt'))return;
 const t=document.createElement('template');t.innerHTML=reFormHtml(r);['re-summe','re-zuord','re-fehlt'].concat(r.pos.map((_,i)=>'re-netto-'+i)).forEach(id=>{const a=document.getElementById(id),n=t.content.getElementById(id);if(a&&n&&a.innerHTML!==n.innerHTML)a.innerHTML=n.innerHTML});
 document.getElementById('re-fertig').disabled=!!reFehlt(r).length}
function reEingabe(e){const el=e.target,d=el.dataset||{};if(!(d.re||d.rp)||!darfIn('fi')||(el.tagName==='SELECT'&&e.type==='input'))return;
 {const r=reHol();if(!r||(r.st!=='entwurf'&&d.re!=='mail'))return;if(d.re)r[d.re]=el.value;else if(r.pos[+d.i])r.pos[+d.i][d.rp]=el.value}
 if(el.tagName==='SELECT')render();else reFrisch()}
document.addEventListener('input',reEingabe);document.addEventListener('change',reEingabe);
