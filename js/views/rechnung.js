// Ansicht: Rechnungen an Kund*innen schreiben (Finanzen › Rechnungen), mit E-Rechnung als XRechnung (23.12.2026)
// Daten: REN, RE_VEREIN, reId. Offene Rechnung: S.reId. Druckansicht: Seite „redruck“.
const RE_SATZ=[['','– wählen –'],['19','19 %'],['7','7 %'],['0','0 % (steuerfrei)']],RE_EINH=[['C62','Stück'],['HUR','Stunden'],['DAY','Tage'],['LS','pauschal']];
const RE_NAME=()=>VEREIN.name.replace(/ \(SGDV\)$/,''),reDat=s=>s?s.slice(8,10)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';
const reHol=()=>REN.find(r=>r.id===S.reId),reMuster=()=>/^[0\/ ]+$/.test(RE_VEREIN.stnr)||/^VR 0+$/.test(RE_VEREIN.reg);
const reTitel=r=>r.nr?'Rechnung '+r.nr:'Rechnungsentwurf';
// Rechnen in Cent, damit nichts durch Rundung abweicht. Steuer je Steuersatz, nicht je Zeile (so verlangt es die E-Rechnung).
const reZeile=p=>Math.round((+p.m||0)*Math.round((+p.p||0)*100));
function reSumme(r){const g={};r.pos.forEach(p=>{if(p.s!=='')g[p.s]=(g[p.s]||0)+reZeile(p)});
 const saetze=['19','7','0'].filter(s=>g[s]!=null).map(s=>({s,netto:g[s],steuer:Math.round(g[s]*+s/100)}));
 const netto=r.pos.reduce((a,p)=>a+reZeile(p),0),steuer=saetze.reduce((a,x)=>a+x.steuer,0);return {saetze,netto,steuer,brutto:netto+steuer}}
// Was fehlt noch? Ohne diese Angaben lässt sich die Rechnung nicht fertigstellen
function reFehlt(r){const f=[],v=RE_VEREIN;
 if(!v.stnr&&!v.ustid)f.push('Steuernummer oder Umsatzsteuer-ID des Vereins');if(!v.reg&&!v.ustid)f.push('Vereinsregister-Nummer');
 [['name','Name des Kunden'],['str','Straße'],['plz','Postleitzahl'],['ort','Ort'],['am','Rechnungsdatum'],['leist','Datum der Leistung'],['bis','Zahlbar bis']].forEach(([k,n])=>{if(!String(r[k]||'').trim())f.push(n)});
 if(r.am&&r.bis&&r.bis<r.am)f.push('„Zahlbar bis“ liegt vor dem Rechnungsdatum');
 if(!r.pos.length)f.push('mindestens ein Posten');
 r.pos.forEach((p,i)=>{const w=[!p.n.trim()&&'Bezeichnung',!(+p.m>0)&&'Menge',!(+p.p>0)&&'Preis',p.s===''&&'MwSt'].filter(Boolean);if(w.length)f.push('Posten '+(i+1)+': '+w.join(', '))});
 if(r.pos.some(p=>p.s==='0')&&!r.grund.trim())f.push('Grund für 0 % MwSt');return f}
const reMailOk=r=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((r.mail||'').trim());
const reFeld=(k,l,r,x)=>'<label>'+l+'<input data-re="'+k+'" value="'+esc(r[k]||'')+'" '+(x||'')+'></label>';
const reWahl=(L,w)=>L.map(([v,n])=>'<option value="'+esc(v)+'"'+(v===w?' selected':'')+'>'+esc(n)+'</option>').join('');
function reSummeHtml(r){const s=reSumme(r);return '<table class="vl-tab vl-summe"><tbody><tr><td>Summe netto</td><td>'+eur(s.netto/100)+'</td></tr>'+s.saetze.map(x=>'<tr><td>'+(x.s==='0'?'0 % steuerfrei':'MwSt '+x.s+' %')+' auf '+eur(x.netto/100)+'</td><td>'+eur(x.steuer/100)+'</td></tr>').join('')+'<tr><th>Gesamtbetrag</th><th>'+eur(s.brutto/100)+'</th></tr></tbody></table>'}

function rechnungenHtml(){if(!darfIn('fi'))return '<p>Rechnungen sind nur für Finanzen sichtbar.</p>';const r=reHol();if(r&&r.st==='entwurf')return reFormHtml(r);
 let h=hilfe('rechn','<p class="sub">Hier schreibst du Rechnungen an andere: für Vermietung, Technik, Essen und alles Weitere. Jeder Posten hat seinen eigenen MwSt-Satz. Aus einer fertigen Rechnung macht die App eine E-Rechnung, also eine Datei, die das Buchhaltungsprogramm des Kunden direkt einlesen kann. <span class="nurentw">Nur im Entwurf</span> Die Beispielrechnung ist erfunden.</p>');
 h+='<div class="row" style="margin:12px 0"><button class="primary" data-ract="neu">Rechnung schreiben</button></div>';
 h+='<h2>Rechnungen</h2>'+(REN.length?'<section class="panel scroll"><table><thead><tr><th>Rechnung</th><th>Kunde</th><th>Datum</th><th>Betrag</th><th>Stand</th></tr></thead><tbody>'+REN.map(x=>'<tr><td><button class="go" data-ract="auf" data-id="'+x.id+'">'+esc(x.nr||'Entwurf')+'</button></td><td>'+esc(x.name||'–')+'</td><td>'+reDat(x.am)+'</td><td>'+eur(reSumme(x).brutto/100)+'</td><td>'+(x.st==='entwurf'?'<span class="chip">Entwurf</span>':x.bezahlt||zahlWeg(reFin(x))?zahlChip(x,reFin(x)):x.bis<HEUTE?'<span class="chip warn">überfällig</span>':'<span class="chip">offen</span>')+'</td></tr>').join('')+'</tbody></table></section>':'<p class="muted">Noch keine Rechnung geschrieben.</p>');
 const v=RE_VEREIN,vf=(k,l)=>'<label>'+l+'<input data-rv="'+k+'" value="'+esc(v[k])+'"></label>';
 h+='<h2>Angaben des Vereins</h2><section class="panel"><div id="re-musterbox" class="box warn"'+(reMuster()?'':' hidden')+'><strong>Hier stehen noch Musterwerte.</strong> Bis die echten Nummern eingetragen sind, steht auf jeder Rechnung „MUSTER“.</div><div class="vl-grid">'+vf('stnr','Steuernummer')+vf('ustid','Umsatzsteuer-ID (falls vorhanden)')+vf('reg','Vereinsregister-Nummer')+'</div><p class="muted" style="font-size:.8125rem">Eine E-Rechnung braucht die Steuernummer und die Registernummer, oder die Umsatzsteuer-ID.</p></section>';return h}

// Topf (Kostenstelle) je Rechnung, Sphäre je Posten (Özkan 23.12.2026). Nur für den Verein: steht weder auf der Rechnung noch in der E-Rechnung.
const reTopf=r=>r.topf&&!ksZu(r.topf)?r.topf:ksVorschlag({va:r.va});
function reZuordHtml(r){const t=reTopf(r),L=KS.filter(k=>k!=='–'&&!ksZu(k));
 return '<div class="vl-grid" style="margin-top:12px"><label>Topf (Kostenstelle)'+(r.topf===t?'':' <span class="chip">Vorschlag</span>')+'<select data-re="topf">'+reWahl(L.map(k=>[k,k]),t)+'</select></label></div>'+
 (r.pos.length?'<h4 style="margin:14px 0 6px">Sphäre je Posten</h4><div class="vl-grid">'+r.pos.map((p,i)=>'<label>'+esc(p.n.trim()||'Posten '+(i+1))+'<select data-rp="sph" data-i="'+i+'" aria-label="Sphäre für '+esc(p.n.trim()||'Posten '+(i+1))+'">'+reWahl([['','– noch offen –']].concat(SPH.map(s=>[s,s])),p.sph||'')+'</select></label>').join('')+'</div>':'')+
 '<p class="muted" style="font-size:.8125rem">'+(r.va?'':'Topf und Sphäre werden nur übernommen, wenn oben eine Veranstaltung oder der laufende Betrieb gewählt ist. ')+'Beides ist nur für euch, der Kunde sieht es nicht. Die Sphäre lässt sich später unter „Geld“ noch ändern, der Topf nach dem Fertigstellen nicht mehr.</p>'+SPH_HILFE}
// Einnahmen für Finanzen: je MwSt-Satz und Sphäre eine Zeile. Die letzte Zeile eines Satzes nimmt den Rest der Steuer, damit die Summe auf den Cent stimmt.
function reZeilen(r){return reSumme(r).saetze.flatMap(x=>{const g={};r.pos.filter(p=>p.s===x.s).forEach(p=>{const k=p.sph||'';g[k]=(g[k]||0)+reZeile(p)});
 let rest=x.steuer;const K=Object.keys(g);return K.map((k,i)=>{const st=i===K.length-1?rest:Math.round(g[k]*+x.s/100);rest-=st;return {s:x.s,sph:k,c:g[k]+st}})})}

function reFormHtml(r){const f=reFehlt(r),null0=r.pos.some(p=>p.s==='0');
 return '<div class="row" style="margin:12px 0"><button data-ract="liste">Zurück zu den Rechnungen</button></div><h2>Rechnung schreiben</h2><div class="re-form">'+
 '<section class="panel"><h3>An wen?</h3><div class="vl-grid">'+reFeld('name','Name oder Firma',r)+reFeld('str','Straße und Hausnummer',r)+reFeld('plz','Postleitzahl',r,'inputmode="numeric"')+reFeld('ort','Ort',r)+reFeld('mail','E-Mail (für die E-Rechnung nötig)',r,'type="email"')+reFeld('ref','Leitweg-ID oder Bestellnummer (falls genannt)',r)+'</div><p class="muted" style="font-size:.8125rem">Behörden wie die Stadt nennen euch eine Leitweg-ID. Sie muss dann mit auf die Rechnung.</p></section>'+
 '<section class="panel"><h3>Wann?</h3><div class="vl-grid">'+reFeld('am','Rechnungsdatum',r,'type="date"')+reFeld('leist','Datum der Leistung',r,'type="date"')+reFeld('bis','Zahlbar bis',r,'type="date"')+'</div></section>'+
 '<section class="panel"><h3>Wofür?</h3><p class="muted" style="margin-top:0">Preise ohne MwSt eintragen, die App rechnet sie dazu.</p>'+
 r.pos.map((p,i)=>{const a=(k,l,x)=>'<label>'+l+'<input data-rp="'+k+'" data-i="'+i+'" value="'+esc(p[k])+'" '+(x||'')+'></label>';
  return '<fieldset class="re-pos"><legend>Posten '+(i+1)+'</legend><div class="vl-grid">'+a('n','Bezeichnung')+a('m','Menge','type="number" min="0" step="any"')+'<label>Einheit<select data-rp="e" data-i="'+i+'">'+reWahl(RE_EINH,p.e)+'</select></label>'+a('p','Einzelpreis netto (€)','type="number" min="0" step="0.01"')+'<label>MwSt<select data-rp="s" data-i="'+i+'">'+reWahl(RE_SATZ,p.s)+'</select></label></div><div class="row" style="justify-content:space-between;margin-top:8px"><span>Netto: <strong id="re-netto-'+i+'">'+eur(reZeile(p)/100)+'</strong></span><button class="small" data-ract="posweg" data-i="'+i+'" aria-label="Posten '+(i+1)+' entfernen">Entfernen</button></div></fieldset>'}).join('')+
 '<button data-ract="posneu">Posten hinzufügen</button>'+
 (null0?'<div style="margin-top:12px"><label>Grund für 0 % MwSt (steht auf der Rechnung)<input data-re="grund" value="'+esc(r.grund)+'"></label><p class="muted" style="font-size:.8125rem">Welcher Grund gilt, legt die Steuerberatung fest.</p></div>':'')+'<div id="re-summe">'+reSummeHtml(r)+'</div></section>'+
 '<section class="panel"><h3>Bei Finanzen eintragen</h3><label>Einnahme gehört zu<select data-re="va">'+reWahl([['','Nicht eintragen (steht schon bei Finanzen)']].concat(VERANST.map(v=>[v,vaT(v)])),r.va)+'</select></label><div id="re-zuord">'+reZuordHtml(r)+'</div></section><div id="re-fehlt">'+
 (f.length?'<div class="box warn"><strong>Es fehlt noch:</strong><ul style="margin:4px 0 0">'+f.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'<div class="box"><strong>Alle Pflichtangaben sind da.</strong> Beim Fertigstellen bekommt die Rechnung ihre Nummer. Danach lässt sie sich nicht mehr ändern.</div>')+
 '</div><div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="primary" id="re-fertig" data-ract="fertig"'+(f.length?' disabled':'')+'>Rechnung fertigstellen</button><button data-ract="druck">Vorschau</button><button data-ract="weg">Entwurf löschen</button></div></div>'}

function vReDruck(){const r=reHol();if(!darfIn('fi')||!r)return '<div class="wrap"><h1>Rechnung nicht gefunden</h1><button data-act="bereich" data-b="fi" data-t="rechnungen">Zu den Rechnungen</button></div>';
 const ent=r.st==='entwurf',v=RE_VEREIN,eh=k=>(RE_EINH.find(x=>x[0]===k)||['',''])[1];
 let h='<div class="wrap zettel"><div class="crumb noprint"><button class="link" data-act="nav" data-v="bereiche">Bereiche</button> › <button class="link" data-ract="liste">Rechnungen</button></div><div class="row noprint" style="margin:12px 0;gap:8px;flex-wrap:wrap">'+
 (ent?'<button class="primary" data-ract="auf" data-id="'+r.id+'">Weiter bearbeiten</button>':'<button class="primary" data-ract="xml">E-Rechnung herunterladen</button><button data-ract="papier">Drucken / als PDF</button>'+(zahlChip(r,reFin(r))+(!zahlKnopf(r,reFin(r))?'':'<button data-ract="bezahlt">Geld ist da</button>')))+'</div>';
 if(!ent&&!reMailOk(r))h+='<div class="box warn noprint"><label>Für die E-Rechnung fehlt die E-Mail des Kunden<input type="email" data-re="mail" value="'+esc(r.mail)+'"></label></div>';
 if(!ent)h+='<p class="muted noprint" style="font-size:.8125rem">Die E-Rechnung ist eine XML-Datei (Format XRechnung). Sie ist für das Buchhaltungsprogramm gedacht und sieht beim Öffnen wie Code aus. Das PDF zeigt dasselbe lesbar.</p>';
 return h+'<div class="vl-brief re-brief">'+vlKopf()+(ent||reMuster()?'<p class="re-muster">'+(ent?'ENTWURF':'MUSTER')+' – keine gültige Rechnung</p>':'')+
 '<div class="vl-an">'+[r.name,r.str,(r.plz+' '+r.ort).trim()].filter(Boolean).map(esc).join('<br>')+'</div><p class="vl-ort">Duisburg, '+reDat(r.am)+'</p><h1>'+esc(reTitel(r))+'</h1><p>Datum der Leistung: '+reDat(r.leist)+(r.ref?'<br>Eure Referenz: '+esc(r.ref):'')+'</p>'+
 '<div class="scroll"><table class="vl-tab"><thead><tr><th>Leistung</th><th>Menge</th><th>Einzelpreis</th><th>MwSt</th><th>Netto</th></tr></thead><tbody>'+r.pos.map(p=>'<tr><td>'+esc(p.n)+'</td><td>'+esc(String(p.m).replace('.',','))+' '+eh(p.e)+'</td><td>'+eur(+p.p||0)+'</td><td>'+(p.s===''?'–':p.s+' %')+'</td><td>'+eur(reZeile(p)/100)+'</td></tr>').join('')+'</tbody></table></div>'+reSummeHtml(r)+
 (r.pos.some(p=>p.s==='0')?'<p>Zu 0 % MwSt: '+esc(r.grund)+'</p>':'')+
 (r.bezahlt?'<p>Der Betrag wurde am '+reDat(r.bezahlt)+' bezahlt. Vielen Dank!</p>':'<p>Bitte überweist den Betrag bis '+reDat(r.bis)+' auf das Konto des Vereins:<br>'+esc(VEREIN.konto)+(r.nr?'<br>Verwendungszweck: '+esc(r.nr):'')+'</p>')+
 '<p class="vl-klein">'+[v.stnr&&'Steuernummer '+v.stnr,v.ustid&&'USt-IdNr. '+v.ustid,v.reg&&'Vereinsregister '+v.reg].filter(Boolean).map(esc).join(' · ')+'</p></div></div>'}

// Fertigstellen: Nummer vergeben, Angaben des Vereins festhalten, Einnahme je MwSt-Satz und Sphäre bei Finanzen eintragen
function reFertig(r){if(r.st!=='entwurf'||reFehlt(r).length)return false;const j=r.am.slice(0,4),n=REN.filter(x=>x.nr.startsWith('RE-'+j+'-')).reduce((m,x)=>Math.max(m,+x.nr.slice(8)),0)+1;
 r.nr='RE-'+j+'-'+String(n).padStart(4,'0');r.topf=reTopf(r);r.st='fertig';
 if(r.va&&FIN[r.va])reZeilen(r).forEach(x=>FIN[r.va].push({art:'Einnahme',p:'Rechnung '+r.nr+' ('+r.name+')',b:x.c/100,topf:r.topf,...(x.sph?{sph:x.sph}:{}),q:'Rechnung '+r.nr+', noch offen',mw:x.s==='0'?'steuerfrei':x.s+' %',re:r.id}));return true}
// „Geld ist da“ bei Rechnung und Verleihgebühr (Geld-Test, Özkan 27.12.2026): nur an der gültigen Buchung, mit Name und Rückgängig.
// o = Rechnung oder v.rechnung, Z = alle Zeilen dazu unter Einnahmen (auch stornierte und wieder gebuchte)
const reFin=r=>Object.values(FIN).flat().filter(x=>x.re===r.id&&!x.stoZu);
const zahlStorno=Z=>Z.filter(x=>x.sto&&!x.neuAls),zahlWeg=Z=>zahlStorno(Z).length>0&&!Z.some(x=>!x.sto),
 // bezahlt, aber eine Zeile ist noch offen: ein Teil-Storno wurde erst nach dem Bezahlen zurückgenommen
 zahlRest=(o,Z)=>!!o.bezahlt&&Z.some(x=>!x.sto&&!x.zd),zahlKnopf=(o,Z)=>(!o.bezahlt||zahlRest(o,Z))&&!zahlWeg(Z);
function zahlChip(o,Z){return (o.bezahlt?'<span class="chip ok">bezahlt am '+reDat(o.bezahlt)+(o.bezVon?', vermerkt von '+esc(pn(o.bezVon)):'')+'</span>':'')+(zahlRest(o,Z)?' <span class="chip warn">Rest offen</span>':'')+(zahlStorno(Z).length?' <span class="chip warn">'+(zahlWeg(Z)?'Einnahme storniert':'Einnahme teilweise storniert')+'</span>':'')}
function zahlDa(o,Z){if(o.bezahlt&&!zahlRest(o,Z))return false;const L=Z.filter(x=>!x.sto&&!x.zd),vor=[o.bezahlt,o.bezVon],weg=zahlStorno(Z);
 if(zahlWeg(Z)){toast('Die Einnahme zu '+o.nr+' ist storniert. Ist das Geld trotzdem gekommen, bitte Finanzen Bescheid geben: Dort das Storno zurücknehmen oder neu eintragen.');return false}
 if(weg.length&&!frag('Von '+o.nr+' ist ein Teil storniert. Als Einnahme zählen nur '+cent(L.reduce((s,x)=>s+Math.round(x.b*100),0))+'. Ist genau so viel Geld gekommen?'))return false;
 const am=HEUTE,alt=L.map(x=>[x,x.zd||'',x.q]);o.bezahlt=am;o.bezVon=S.me;L.forEach(x=>{finAend(x,'zd',am);x.q='Rechnung '+o.nr+', bezahlt am '+reDat(am)+', vermerkt von '+pn(S.me)});
 merke(o.nr+' bezahlt',()=>{const J=alt.map(([x,zd,q])=>[finAkt(x),zd,q]);if(J.some(([x])=>x.sto||x.zd!==am)){toast('Die Buchung zu '+o.nr+' wurde inzwischen storniert oder geändert. Bitte Finanzen fragen.');return false}
  J.forEach(([x,zd,q])=>{finAend(x,'zd',zd,true);x.q=q});o.bezahlt=vor[0];if(vor[1])o.bezVon=vor[1];else delete o.bezVon;return true});
 toastUndo(o.nr+' ist als bezahlt vermerkt.');return true}

// Die Rechnung in der Form, die das Hilfsprogramm e-invoice-eu versteht
function reDaten(r){const s=reSumme(r),v=RE_VEREIN,T={'cac:TaxScheme':{'cbc:ID':'VAT'}},E=(k,c)=>({[k]:(c/100).toFixed(2),[k+'@currencyID']:'EUR'}),kat=x=>x==='0'?'E':'S';
 const adr=(st,p,o)=>({'cbc:StreetName':st,'cbc:CityName':o,'cbc:PostalZone':p,'cac:Country':{'cbc:IdentificationCode':'DE'}}),[vs,vo]=VEREIN.anschrift.split(', '),iban=(VEREIN.konto.match(/DE[\d ]{20,}/)||[''])[0].replace(/ /g,'');
 const st=[];if(v.ustid)st.push({'cbc:CompanyID':v.ustid,...T});if(v.stnr)st.push({'cbc:CompanyID':v.stnr,'cac:TaxScheme':{'cbc:ID':'FC'}});
 return {'ubl:Invoice':{'cbc:CustomizationID':'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0','cbc:ProfileID':'urn:fdc:peppol.eu:2017:poacc:billing:01:1.0',
 'cbc:ID':r.nr,'cbc:IssueDate':r.am,'cbc:DueDate':r.bis,'cbc:InvoiceTypeCode':'380',...(reMuster()?{'cbc:Note':['MUSTER, keine gültige Rechnung']}:{}),'cbc:DocumentCurrencyCode':'EUR','cbc:BuyerReference':r.ref.trim()||'-',
 'cac:AccountingSupplierParty':{'cac:Party':{'cbc:EndpointID':'kontakt@sgdv.org','cbc:EndpointID@schemeID':'EM','cac:PartyName':{'cbc:Name':RE_NAME()},'cac:PostalAddress':adr(vs,vo.slice(0,5),vo.slice(6)),'cac:PartyTaxScheme':st,
  'cac:PartyLegalEntity':{'cbc:RegistrationName':RE_NAME(),...(v.reg?{'cbc:CompanyID':v.reg}:{})},'cac:Contact':{'cbc:Name':'Finanzen','cbc:Telephone':'0000 0000000','cbc:ElectronicMail':'kontakt@sgdv.org'}}},
 'cac:AccountingCustomerParty':{'cac:Party':{'cbc:EndpointID':r.mail.trim(),'cbc:EndpointID@schemeID':'EM','cac:PostalAddress':adr(r.str,r.plz,r.ort),'cac:PartyLegalEntity':{'cbc:RegistrationName':r.name}}},
 'cac:Delivery':{'cbc:ActualDeliveryDate':r.leist},
 'cac:PaymentMeans':[{'cbc:PaymentMeansCode':'58','cbc:PaymentID':r.nr,'cac:PayeeFinancialAccount':{'cbc:ID':iban,'cbc:Name':RE_NAME()}}],'cac:PaymentTerms':{'cbc:Note':'Zahlbar bis '+reDat(r.bis)},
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
 if(a==='neu'){const n={id:reId++,nr:'',st:'entwurf',am:HEUTE,leist:'',bis:dPlus(HEUTE,14),name:'',str:'',plz:'',ort:'',mail:'',ref:'',va:'',grund:'',pos:[{n:'',m:1,e:'C62',p:'',s:''}]};REN.unshift(n);zeig('bereich',n.id)}
 else if(a==='auf'){const x=REN.find(y=>y.id===+el.dataset.id);if(x)zeig(x.st==='entwurf'?'bereich':'redruck',x.id)}
 else if(a==='liste')zeig('bereich',null);
 else if(!r)return;
 else if(a==='druck')zeig('redruck',r.id);
 else if(a==='papier')window.print();
 else if(a==='xml')reHerunter(r);
 else if(a==='bezahlt'&&!ent){fragQuelle={ract:'bezahlt'};zahlDa(r,reFin(r));fragQuelle=null;render()}
 else if(a==='posneu'&&ent){r.pos.push({n:'',m:1,e:'C62',p:'',s:''});render()}
 else if(a==='posweg'&&ent){r.pos.splice(+el.dataset.i,1);render()}
 else if(a==='fertig'&&ent){if(reFertig(r)){toast(r.nr+' ist fertig.');zeig('redruck',r.id)}}
 else if(a==='weg'&&ent){const i=REN.indexOf(r);REN.splice(i,1);merke('Rechnungsentwurf gelöscht',()=>{if(!REN.includes(r))REN.splice(i,0,r);return true});toastUndo('Rechnungsentwurf gelöscht.');zeig('bereich',null)}});
// Jede Taste wird sofort gespeichert. Die Seite wird beim Tippen nicht neu aufgebaut, sonst gehen bei schnellem Tippen Eingaben verloren;
// nur Summen, Hinweise und der Fertig-Knopf werden aufgefrischt. Auswahlfelder bauen die Seite neu auf (z. B. Grund bei 0 %).
function reFrisch(){const r=reHol(),mb=document.getElementById('re-musterbox');if(mb)mb.hidden=!reMuster();if(!r||r.st!=='entwurf'||!document.getElementById('re-fehlt'))return;
 const t=document.createElement('template');t.innerHTML=reFormHtml(r);['re-summe','re-zuord','re-fehlt'].concat(r.pos.map((_,i)=>'re-netto-'+i)).forEach(id=>{const a=document.getElementById(id),n=t.content.getElementById(id);if(a&&n&&a.innerHTML!==n.innerHTML)a.innerHTML=n.innerHTML});
 document.getElementById('re-fertig').disabled=!!reFehlt(r).length}
function reEingabe(e){const el=e.target,d=el.dataset||{};if(!(d.re||d.rv||d.rp)||!darfIn('fi')||(el.tagName==='SELECT'&&e.type==='input'))return;
 if(d.rv)RE_VEREIN[d.rv]=el.value.trim();else{const r=reHol();if(!r||(r.st!=='entwurf'&&d.re!=='mail'))return;if(d.re)r[d.re]=el.value;else if(r.pos[+d.i])r.pos[+d.i][d.rp]=el.value}
 if(el.tagName==='SELECT')render();else reFrisch()}
document.addEventListener('input',reEingabe);document.addEventListener('change',reEingabe);
