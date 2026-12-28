// Ansicht: steuerexport – Tabelle für die Steuerberatung (Nr. 62, Özkan 22.12.2026), Abschnitt unter Finanzen › Geld
// Eine Zeile je Buchung, nur echtes Geld: ohne Geplantes, ohne noch nicht Bezahltes, ohne interne Verbrauchsrechnungen (der Einkauf steht schon als Beleg drin).
// Zahlungsdatum und Zahlweg: x.zd / x.zw an der Geldzeile, sonst aus dem Beleg. Eine Storno-Zeile folgt ihrer Buchung (x.stoVon), damit sich beide im selben Jahr aufheben.
const ZAHLWEG=['bar','Karte des Vereins','Überweisung','Lastschrift','PayPal'];
const stbIntern=x=>/^Verbrauchsrechnung/.test(x.q||'');
function zahlInfo(x){if(x.stoVon)return zahlInfo(x.stoVon);const b=x.bel!=null&&BEL.find(y=>y.id===x.bel);
 if(b){const d=x.zd||belZd(b),aus=b.bez.startsWith('Auslage'),sofort=b.bez==='Barkasse'||b.bez==='Karte des Vereins';
  return {d,w:x.zw||(b.bez==='Barkasse'?'bar':sofort?b.bez:'Überweisung'+(aus?' (Auslage erstattet)':'')),offen:!d&&!sofort}}
 return {d:x.zd||'',w:x.zw||'',offen:!x.zd&&(x.q==='Gage laut Deal'||/, noch offen$/.test(x.q||''))}}
// Fortlaufende Nummer für die PayPal-Gebühr (Regel 12, Özkan 27.12.2026), der Beleg dazu ist der Kontoauszug
function ppNr(j){const a='PayPal '+j+'-';return a+String(Math.max(0,...Object.values(FIN).flat().map(x=>(x.bnr||'').startsWith(a)?+x.bnr.slice(a.length)||0:0))+1).padStart(3,'0')}
function stbNr(x){if(x.stoVon)return stbNr(x.stoVon);if(x.bel!=null)return String(x.bel);if(x.bnr)return x.bnr;const m=/^Rechnung (\S+?),/.exec(x.q||'');return m?m[1]:''}
function stbText(x){const k=katVon(x)+': ';return x.p.indexOf(k)===0?x.p.slice(k.length):x.p}
function stbWo(v,x){const l=/laufender/.test(v),p=x.topf&&(FP[x.topf]||x.re)?fpKurz(x.topf):'';return [l?(p?'':'laufender Betrieb'):vaT(v),p].filter(Boolean).join(' / ')}
// Alle echten Buchungen mit Zahlungsdatum, Zahlweg und Jahr; ohne Datum zählt das Jahr der Veranstaltung, sonst das laufende
function stbAlle(){const L=[];VERANST.forEach((v,i)=>(FIN[v]||[]).forEach((x,j)=>{if(finPlan(x)||stbIntern(x))return;const z=zahlInfo(x);L.push({v,i,j,x,d:z.d,w:z.w,offen:z.offen,jahr:(z.d||vaDatum(v)||HEUTE).slice(0,4)})}));return L}
const stbJahre=()=>[...new Set(stbAlle().map(r=>r.jahr).concat(HEUTE.slice(0,4)))].sort().reverse();
function stbDaten(jahr){const L=stbAlle().filter(r=>r.jahr===jahr),drin=L.filter(r=>!r.offen).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
 return {drin,offen:L.filter(r=>r.offen),luecke:drin.filter(r=>!r.x.stoVon&&!r.x.sto&&(!r.d||!r.w)),ohneSph:drin.filter(r=>!sphVon(r.x)).length,ohneMw:drin.filter(r=>!r.x.stoVon&&!r.x.sto&&!r.x.bei&&!r.x.mw&&!(r.x.kb&&/^(Spenden|Mitgliedsbeiträge)$/.test(r.x.kat)))}}
// Löhne rechnet das Lohnbüro ab (Frage F3, Özkan 27.12.2026): Die App bucht sie nicht, sie weist nur darauf hin. Bar bezahlte Löhne stehen als Barausgabe der Kasse im Export und werden gekennzeichnet.
function stbLohn(jahr){const L=Object.values(ZETTEL).filter(z=>z.aus&&z.aus.b>0&&(z.aus.d||z.mon).slice(0,4)===jahr);return {n:L.length,c:L.reduce((s,z)=>s+Math.round(z.aus.b*100),0)}}
const stbLohnBar=x=>/Lohn bar: /.test(x.p||'');
const stbLohnText=(l,jahr)=>'Löhne per Überweisung sind hier nicht dabei, die rechnet das Lohnbüro ab. '+jahr+' als ausgezahlt vermerkt: '+l.n+' Stundenzettel, '+cent(l.c)+'.';
function stbHtml(){const jahre=stbJahre(),J=jahre.includes(S.stbJ)?S.stbJ:jahre[0],D=stbDaten(J),n=D.drin.length,nv=D.drin.filter(r=>sphStand(r.x)==='Vorschlag').length;
 let h='<h2 id="fi-z-stb">Export für die Steuerberatung'+(D.luecke.length?' <span class="chip warn">'+D.luecke.length+' unvollständig</span>':'')+'</h2><section class="panel"><p class="muted" style="margin-top:0;font-size:.8125rem">Eine Zeile je Buchung, nur Geld, das wirklich geflossen ist. Geplantes, noch nicht Bezahltes und die internen Verbrauchsrechnungen sind nicht dabei.</p>'+
  '<div class="row" style="align-items:flex-end"><label>Jahr<select data-act="stbjahr" id="stb-j">'+jahre.map(j=>'<option'+(j===J?' selected':'')+'>'+j+'</option>').join('')+'</select></label><button class="primary" data-act="stbcsv" data-j="'+J+'"'+(n?'':' disabled')+'>Als Excel (CSV) herunterladen</button></div>'+
  '<p style="margin:10px 0 0">'+(n===1?'1 Buchung':n+' Buchungen')+' in der Tabelle'+(D.ohneSph?' · '+D.ohneSph+' ohne Sphäre':'')+(nv?' · bei '+nv+' ist die Sphäre nur ein Vorschlag der App, das steht in der letzten Spalte':'')+(D.ohneMw.length?' · '+D.ohneMw.length+' ohne MwSt-Satz':'')+'</p>';
 const lo=stbLohn(J),lb=D.drin.filter(r=>stbLohnBar(r.x)&&!r.x.stoVon&&!r.x.sto).length;
 if(lo.n||lb)h+='<div class="box" style="margin-top:10px">'+(lo.n?'<p style="margin:0">'+esc(stbLohnText(lo,J))+'</p>':'')+(lb?'<p style="margin:'+(lo.n?'6px':'0')+' 0 0"><strong>Lohn bar:</strong> '+(lb===1?'1 Barzahlung ist':lb+' Barzahlungen sind')+' als Ausgabe dabei. Bitte mit dem Lohnbüro abgleichen, damit nichts doppelt zählt.</p>':'')+'</div>';
 if(D.luecke.length)h+='<h3 style="margin-top:14px">Hier fehlt noch etwas</h3><p class="muted" style="font-size:.8125rem;margin-top:0">Die Zeilen stehen trotzdem in der Tabelle, das Feld bleibt dort leer.</p><ul class="list">'+D.luecke.map(r=>'<li><div class="main">'+esc(r.x.p)+' · '+finBetr(r.x)+'<div class="muted" style="font-size:.8125rem">'+esc(vaT(r.v))+'</div></div><div class="row" style="align-items:flex-end">'+
  (r.d?'':'<label>Zahlungsdatum<input type="date" id="stb-d-'+r.i+'-'+r.j+'" data-act="stbzd" data-va="'+r.i+'" data-j="'+r.j+'" max="'+HEUTE+'"></label>')+(r.w?'':'<label>Zahlweg<select id="stb-w-'+r.i+'-'+r.j+'" data-act="stbzw" data-va="'+r.i+'" data-j="'+r.j+'"><option value="">– bitte wählen –</option>'+ZAHLWEG.map(w=>'<option>'+w+'</option>').join('')+'</select></label>')+'</div></li>').join('')+'</ul>';
 if(D.ohneMw.length)h+='<details data-finauf="stbmw"'+((S.finAuf||{}).stbmw?' open':'')+' style="margin-top:10px"><summary>MwSt-Satz nachtragen ('+D.ohneMw.length+')</summary><p class="muted" style="font-size:.8125rem;margin:6px 0 0">Der Satz steht auf dem Beleg. Wo es keinen gibt, z. B. bei Ehrenamtspauschalen, bleibt das Feld leer.</p><ul class="list">'+D.ohneMw.map(r=>'<li><div class="main">'+esc(r.x.p)+' · '+finBetr(r.x)+'<div class="muted" style="font-size:.8125rem">'+esc(vaT(r.v))+'</div></div><select id="stb-m-'+r.i+'-'+r.j+'" data-act="stbmw" data-va="'+r.i+'" data-j="'+r.j+'" aria-label="MwSt-Satz für '+esc(r.x.p)+'">'+mwOpt('')+'</select></li>').join('')+'</ul></details>';
 if(D.offen.length)h+='<details style="margin-top:10px"><summary>Noch nicht bezahlt, deshalb nicht dabei ('+D.offen.length+')</summary><ul class="list">'+D.offen.map(r=>'<li><div class="main">'+esc(r.x.p)+'</div><span>'+finBetr(r.x)+'</span></li>').join('')+'</ul></details>';
 return h+'</section>'}
function stbCsv(J){const rows=[['Datum der Zahlung','Einreichung / Rechnungs-Nr.','Einnahme / Ausgabe','Kategorie','Text','Betrag brutto (EUR)','MwSt-Satz','Sphäre','Zahlweg','Veranstaltung / Projekt','Sphäre: Stand']];
 stbDaten(J).drin.forEach(r=>rows.push([fdJ(r.d),stbNr(r.x),r.x.art,katVon(r.x),stbText(r.x)+(stbLohnBar(r.x)?' – bitte mit dem Lohnbüro abgleichen':''),zahl(r.x.b),(r.x.stoVon||r.x).mw||'',sphVon(r.x)||'offen',r.w,stbWo(r.v,r.x),sphStand(r.x)]));
 const lo=stbLohn(J);if(lo.n)rows.push(['','','','','Hinweis: '+stbLohnText(lo,J),'','','','','','']);csvDl('Steuerberatung_'+J+'.csv',rows)}
