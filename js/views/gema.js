// Ansicht: gema

// ---- GEMA, KSK und Gage je Veranstaltung ----
const VD={};const VA_E={};
const SETL={nicht:'nicht nötig',offen:'offen',angefordert:'bei der Band angefordert',da:'liegt vor',eingereicht:'bei der GEMA eingereicht'};
const GTYP={'':'– noch offen –',ohne:'ohne Gage',fest:'feste Gage',eintritt:'Band bekommt den Eintritt',anteil:'Anteil am Eintritt'};
function vdInit(){E.filter(e=>e.cal==='va').forEach(e=>VA_E[vaId(e)]=e);
 const seed={'Kiezabend':{gema:true,setlist:'angefordert',preis:'5',ksk:true,gtyp:'eintritt',kuenstler:'Die Hochfelder'},
  'Lesung':{gema:false,setlist:'nicht',preis:'0',ksk:true,gtyp:'fest',gage:'150',kuenstler:'Autorin'},
  'Nachbarschaftsfest':{gema:true,setlist:'offen',preis:'0',ksk:false,gtyp:'ohne',kuenstler:''},
  'Konzert: Latin Night':{gema:true,setlist:'offen',preis:'13',ksk:true,gtyp:'anteil',gage:'900',kuenstler:'Banda Ejemplo'},
  'Soli-Café':{gema:false,setlist:'nicht',preis:'0',ksk:false,gtyp:'ohne',kuenstler:''}};
 VERANST.filter(v=>!/laufender/.test(v)).forEach(v=>{if(VD[v])return;const k=Object.keys(seed).find(s=>vaT(v).indexOf(s)===0);VD[v]=Object.assign({gema:false,setlist:'offen',gaeste:'',preis:'',ksk:false,gtyp:'',gage:'',kuenstler:''},k?seed[k]:{})})}
function vaDatum(v){const e=VA_E[v]||E.find(x=>x.b==='ft'&&!x.weg&&vaId(x)===v);return e?e.d:''}
// GEMA-Monatsliste: gewaehlter Monat (JJJJ-MM) und die Veranstaltungen genau dieses Monats, fuer Anzeige und CSV
const gemaMon=()=>S.gm||HEUTE.slice(0,7),gemaMonName=m=>MONATE[+m.slice(5,7)-1]+' '+m.slice(0,4);
// KSK-Jahresliste: massgeblich ist das Zahlungsdatum der Gage (gbez); fehlt es, zaehlt vorlaeufig das Veranstaltungsdatum (Entscheidung Oezkan 11.12.2026)
const fdJ=d=>d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'',kskDat=v=>VD[v].gbez||vaDatum(v),kskJahr=()=>S.ky||HEUTE.slice(0,4);
// Abgesagt zählt nur, wenn trotzdem Gage gezahlt wurde (01.01.2027)
function kskListe(j){return VERANST.filter(v=>VD[v]&&VD[v].ksk&&(!vaAbg(v)||VD[v].gbez)&&kskDat(v).slice(0,4)===j).sort((p,q)=>kskDat(p).localeCompare(kskDat(q)))}
// Nr. 48 (R4-FP-08, Özkan 20.12.2026, b): geprüfte Honorarrechnungen, deren Vertrag „künstlerisch“ angehakt hat. Jahr nach Zahlung, sonst vorläufig nach Rechnungsdatum
function kskHon(j){return BEL.filter(b=>b.hon&&b.st==='geprüft').map(b=>({b,h:hvFind(b.hon.hv)})).filter(x=>x.h&&x.h.v.kuenst).map(({b,h})=>{const z=belZd(b),r=belRd(b);return {z,r,d:z||r,wer:pn(h.v.p),was:h.v.leist+' ('+fpKurz(h.k)+')',b:b.betrag}}).filter(x=>x.d.slice(0,4)===j).sort((p,q)=>p.d.localeCompare(q.d))}
// Aufgabe „Setlist einreichen“ erledigt: der Stand bei GEMA zieht mit (Befund 33, 31.12.2026). Gibt die Rücknahme zurück
// Frist 3 Wochen (31.12.2026): Tarif U-K verlangt 21 Arbeitstage ab dem Vortag; 3 Wochen sind immer rechtzeitig, auch für andere Abende (dort 6 Wochen)
function setlFertig(a){const e=/Setlist.*(einreichen|bei der GEMA melden)/.test(a.t)&&a.fs==='erledigt'?aufgEv(a)||evTermin(a):null,x=e&&e.cal==='va'&&VD[vaId(e)];if(!x||!x.gema||x.setlist==='eingereicht')return ()=>{};if(x.setlist!=='da'&&!x.setl)return Object.assign(()=>{},{msg:' Die Setlist fehlt noch, bei der GEMA bleibt der Termin offen.'});const alt=x.setlist;x.setlist='eingereicht';slEin(x);return ()=>{if(x.setlist==='eingereicht'){x.setlist=alt;delete x.setlE}}}
// Veranstaltung abgesagt? Dann keine Setlist, keine GEMA-Liste, keine offene Kasse (M14, 31.12.2026)
function vaAbg(v){const L=E.filter(e=>(e.cal==='va'||e.b==='ft')&&vaId(e)===v);return L.length>0&&L.every(e=>e.st==='abgesagt')}
function gemaListe(m){return VERANST.filter(v=>VD[v]&&VD[v].gema&&!vaAbg(v)&&vaDatum(v).slice(0,7)===m).sort((p,q)=>vaDatum(p).localeCompare(vaDatum(q)))}
// Prüfbericht F16: Text, der mit = + - @ beginnt, bekommt ein ' davor, sonst rechnet Excel ihn als Formel aus. Zahlen bleiben Zahlen.
function csvDl(name,rows){const s='﻿'+rows.map(r=>r.map(c=>{c=c==null?'':String(c);if(/^[=+\-@\t\r]/.test(c)&&!/^[+-]?[\d\s.,]+$/.test(c))c="'"+c;return /[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(';')).join('\r\n');
 const u=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Excel-Datei (CSV) wird gespeichert.')}
const zahl=x=>(Math.round((+x||0)*100)/100).toFixed(2).replace('.',',');
// Reiter „GEMA & KSK“ in den Bereichen Finanzen und Veranstaltungen (kein eigener Menüpunkt mehr)
// Setlist der Band als Datei (Özkan 01.01.2027): anhängen statt Lieder abtippen. Auch ohne GEMA-Haken, dann belegt sie, dass nur freie Musik lief
const SL_VORL='vorlagen/GEMA-Setlist_Vorlage_Band.xlsx',slEin=x=>{x.setlE={von:S.me,am:HEUTE}};
function slHtml(v){const x=VD[v],f=x.setl,ein=x.gema&&x.setlist==='eingereicht',e=ein&&x.setlE?'bei der GEMA eingereicht von '+esc(pn(x.setlE.von))+', '+fd(x.setlE.am):'';if(!f&&vaAbg(v))return '';
 return '<div class="row" style="align-items:center;margin-top:10px">'+(f?'<span><strong>Setlist:</strong> <a style="color:inherit" href="'+f.url+'" target="_blank" rel="noopener"'+(/\.(pdf|jpe?g|png|webp)$/i.test(f.n)?'':' download="'+esc(f.n)+'"')+'>'+esc(f.n)+'</a> <span class="muted" style="font-size:.8125rem">von '+esc(pn(f.von))+', '+fd(f.am)+(e?' · '+e:'')+(!ein&&x.setlV?' · vorher eingereicht: '+esc(x.setlV.n)+(x.setlV.am?', '+fd(x.setlV.am):''):'')+'</span></span>':e?'<span class="muted" style="font-size:.8125rem">'+e.replace(/^b/,'B')+'</span>':'')+
  '<label class="btn iv-datei">'+(f?'Ersetzen':'Setlist anhängen')+'<input type="file" class="sr-only" accept=".pdf,.xlsx,.xls,.ods,.csv,image/*" data-setl="'+VERANST.indexOf(v)+'"></label>'+(f||ein?'':'<a style="color:inherit" href="'+SL_VORL+'" download>Leere Vorlage für die Band</a>')+'</div>'}
function slDatei(v,fl){const x=VD[v];if(!x||zg()!=='team')return;
 if(fl.size>15e6){toast('Die Datei ist zu groß (höchstens 15 MB).');return}
 // Nach dem Einreichen ersetzt: Die neue Fassung muss noch einmal zur GEMA (02.01.2027)
 const neu=x.setl&&x.gema&&x.setlist==='eingereicht';if(neu){x.setlV=Object.assign({n:x.setl.n},x.setlE);x.setlist='da';delete x.setlE}
 x.setl={n:fl.name,url:URL.createObjectURL(fl),von:S.me,am:HEUTE};if(x.gema&&['offen','angefordert'].includes(x.setlist))x.setlist='da';const a=S.view==='aufgabe'&&A.find(t=>t.id===S.a);if(a)logA(a,'Setlist angehängt: '+fl.name);toast(neu?'Neue Setlist angehängt. Sie steht wieder auf „liegt vor“, bitte noch einmal bei der GEMA einreichen.':'Setlist angehängt.');render()}
// Felder einer Veranstaltung für GEMA und KSK: im Reiter „GEMA & KSK“ und in der Leiste der Veranstaltung
function gemaFelder(v){const fin=darfIn('fi'),x=VD[v],i=VERANST.indexOf(v),inp=(k,t,extra)=>'<input data-vd="'+k+'" data-va="'+i+'" value="'+esc(x[k]||'')+'" '+(t||'')+' '+(extra||'')+'>';
  return '<div class="row" style="align-items:flex-end;margin-top:10px">'+
  '<label style="flex-direction:row;gap:6px;align-items:center;color:var(--fg)"><input type="checkbox" data-vd="gema" data-va="'+i+'"'+(x.gema?' checked':'')+'> GEMA-pflichtig</label>'+
  (x.gema?'<label>Setlist<select data-vd="setlist" data-va="'+i+'">'+Object.keys(SETL).filter(s=>s!=='nicht').map(s=>'<option value="'+s+'"'+(x.setlist===s?' selected':'')+'>'+SETL[s]+'</option>').join('')+'</select></label>':'')+
  '<label>Zahlende Gäste'+inp('gaeste','type="number" min="0" style="width:130px"','placeholder="Strichliste"')+'</label>'+
  '<label>Eintritt (€)'+inp('preis','type="number" min="0" step="0.5" style="width:100px"')+'</label></div>'+slHtml(v)+
  '<div class="row" style="align-items:flex-end;margin-top:10px"><label style="flex-direction:row;gap:6px;align-items:center;color:var(--fg)"><input type="checkbox" data-vd="ksk" data-va="'+i+'"'+(x.ksk?' checked':'')+'> KSK: Gage an Künstler*innen</label>'+
  '<label class="grow">Künstler*in / Band'+inp('kuenstler','','placeholder="Name"')+'</label>'+
  '<label>Gage-Art<select data-vd="gtyp" data-va="'+i+'">'+Object.keys(GTYP).map(g=>'<option value="'+g+'"'+(x.gtyp===g?' selected':'')+'>'+GTYP[g]+'</option>').join('')+'</select></label>'+
  (fin?'<label>Gage (€)'+inp('gage','type="number" min="0" step="0.01" style="width:110px"')+'</label><label>Gage bezahlt am'+inp('gbez','type="date"')+'</label>':'')+'</div>'+
  (x.gema&&x.setlist!=='eingereicht'?'<p class="muted" style="font-size:.8125rem">Setlist und Einnahmen spätestens 3 Wochen nach der Veranstaltung bei der GEMA melden'+(vaDatum(v)?': bis '+fd(new Date(Date.parse(vaDatum(v))+21*864e5).toISOString().slice(0,10)):'.')+'</p>':'')+
  '<div class="row" style="margin-top:8px"><button class="small" data-act="zettel" data-va="'+i+'">Abendzettel drucken</button>'+(VA_E[v]&&S.view!=='evteil'?'<button class="small" data-act="deal" data-ev="'+VA_E[v].i+'">Deal und Vertrag</button>':'')+'</div>'}
function gemaHtml(){const fin=darfIn('fi');if(!(darfIn('va')||fin))return '<div class="box"><p>Diesen Reiter sehen Veranstaltungen und Finanzen.</p></div>';
 const vs=VERANST.filter(v=>VD[v]).sort((p,q)=>vaDatum(p).localeCompare(vaDatum(q)));
 let h='<p class="sub">Je Veranstaltung: Ist sie GEMA-pflichtig, wie viele zahlende Gäste, wo steht die Setlist? Gibt es eine Gage, die für die Künstlersozialkasse (KSK) zählt? Veranstaltungen kümmert sich um die GEMA, Finanzen um Gagen und Zahlung. Beträge sieht nur Finanzen.</p>';
 vs.forEach(v=>{const x=VD[v],i=VERANST.indexOf(v);
  const auf=(S.gemaOffen=S.gemaOffen||{})[i],stand=vaAbg(v)?'<span class="chip crit">abgesagt</span>':(x.gema?'<span class="chip">GEMA</span> <span class="chip'+(x.setlist==='eingereicht'?'':' warn')+'">Setlist: '+SETL[x.setlist]+'</span>'+(x.gaeste?'':' <span class="chip warn">Gäste fehlt</span>'):'<span class="chip">ohne GEMA</span>')+(x.ksk?' <span class="chip">KSK</span>':'');
  h+='<details class="panel" style="margin-bottom:10px" data-gemaauf="'+i+'"'+(auf?' open':'')+'><summary style="cursor:pointer"><strong>'+esc(vaT(v))+'</strong><div style="margin-top:4px">'+stand+'</div></summary>'+gemaFelder(v)+'</details>'});
 const gm=gemaMon(),gl=gemaListe(gm);
 h+='<h2>GEMA-Liste '+gemaMonName(gm)+'</h2><div class="row" style="margin:-4px 0 8px"><button class="small" data-act="gemaM" data-n="-1" aria-label="Monat davor">‹ Monat davor</button><button class="small" data-act="gemaM" data-n="1" aria-label="Monat danach">Monat danach ›</button></div><section class="panel"><div class="scroll"><table><thead><tr><th>Datum</th><th>Veranstaltung</th><th>Ort</th><th>Eintritt</th><th>Zahlende Gäste</th><th>Setlist</th></tr></thead><tbody>'+
  gl.map(v=>{const x=VD[v],e=VA_E[v]||{};return '<tr><td>'+fd(vaDatum(v))+'</td><td>'+esc(vaT(v).replace(/ \(.*\)$/,''))+'</td><td>'+esc(e.o||'')+'</td><td>'+(x.preis&&+x.preis?eur(+x.preis):'frei')+'</td><td>'+(x.gaeste||'<span class="chip warn">fehlt</span>')+'</td><td>'+SETL[x.setlist]+'</td></tr>'}).join('')+(gl.length?'':'<tr><td colspan="6" class="muted">Keine GEMA-pflichtige Veranstaltung im '+gemaMonName(gm)+'.</td></tr>')+'</tbody></table></div>'+
  '<div class="row" style="margin-top:8px"><button data-act="monat">Monatsübersicht</button><button data-act="gemacsv">Als Excel (CSV) herunterladen</button></div><p class="muted" style="font-size:.8125rem">Für die Monatsmeldung mit der Excel-Tabelle aus dem GEMA-Portal (bis 80 Konzerte je Tabelle). Auch GEMA-freie Livemusik wird angemeldet.</p></section>';
 if(fin){const kj=kskJahr(),kl=kskListe(kj),kh=kskHon(kj),sum=kl.reduce((s,v)=>s+(+VD[v].gage||0),0)+kh.reduce((s,x)=>s+x.b,0);
  h+='<h2>KSK-Liste '+kj+' (nur Finanzen)</h2><div class="row" style="margin:-4px 0 8px"><button class="small" data-act="kskJ" data-n="-1" aria-label="Jahr davor">‹ Jahr davor</button><button class="small" data-act="kskJ" data-n="1" aria-label="Jahr danach">Jahr danach ›</button></div><section class="panel"><div class="scroll"><table><thead><tr><th>Veranstaltung am</th><th>Veranstaltung</th><th>Künstler*in</th><th>Gage-Art</th><th>Gage bezahlt am</th><th>Gage</th></tr></thead><tbody>'+
  kl.map(v=>{const x=VD[v];return '<tr><td>'+fdJ(vaDatum(v))+'</td><td>'+esc(vaT(v).replace(/ \(.*\)$/,''))+'</td><td>'+esc(x.kuenstler||'–')+'</td><td>'+GTYP[x.gtyp]+'</td><td>'+(x.gbez?fdJ(x.gbez):'<span class="chip warn">noch offen</span>')+'</td><td>'+(x.gage!==''?eur(+x.gage):'<span class="chip warn">fehlt</span>')+'</td></tr>'}).join('')+
  kh.map(x=>'<tr><td>–</td><td>'+esc(x.was)+'</td><td>'+esc(x.wer)+'</td><td>Honorarvertrag</td><td>'+(x.z?fdJ(x.z):'<span class="chip warn">noch offen</span>')+'</td><td>'+eur(x.b)+'</td></tr>').join('')+
  (kl.length||kh.length?'':'<tr><td colspan="6" class="muted">Keine KSK-pflichtige Gage im Jahr '+kj+'.</td></tr>')+'<tr><td colspan="5"><strong>Summe '+kj+'</strong></td><td><strong>'+eur(sum)+'</strong></td></tr></tbody></table></div><div class="row" style="margin-top:8px"><button data-act="kskcsv">Als Excel (CSV) herunterladen</button></div>'+
  '<p class="muted" style="font-size:.8125rem">Grundlage für die jährliche Meldung an die Künstlersozialkasse. Das Jahr richtet sich nach dem Tag, an dem die Gage bezahlt wurde. Steht dort „noch offen“, zählt vorläufig der Tag der Veranstaltung (bei Honoraren das Rechnungsdatum). Honorare aus Förderprojekten stehen hier, wenn am Honorarvertrag „künstlerisch“ angehakt ist. Nicht geprüft: ab wann der Verein abgabepflichtig ist, welcher Satz gilt und ob der an die Band ausgezahlte Eintritt mitzählt. Bitte mit der Steuerberatung oder der KSK klären.</p></section>'}
 return h}
// Fotos vom ausgefuellten Abendzettel (je Veranstaltung und Person eine Liste, seit 31.12.2026 hat der Zettel ein Blatt je Kasse). Papier bleibt in der Barkasse und geht spaeter an Finanzen (Entscheidung Oezkan 07.12.2026)
const AZFOTO={};
// Sicherheit braucht den Abendzettel nicht, darauf steht das Wechselgeld (Özkan 31.12.2026). Ausnahme: Die Kasse wurde genau dieser Person übergeben.
const azSicher=a=>a.fach==='Sicherheit'||(!a.fach&&/Sicherheit/.test(a.t));
function azDarf(v){const k=KASSE[v];return zg()!=='einsatz'||A.some(a=>a.p===S.me&&isEinsatz(a)&&!azSicher(a)&&einsVa(a)===v)||!!k&&['abend','theke','ft'].some(s=>k[s]&&k[s].ueb&&k[s].ueb.an===S.me)}
function azBtn(a){const v=einsVa(a);if(!v||!azDarf(v))return '';const f=((AZFOTO[v]||{})[S.me]||[]).length;
 return '<button class="small" data-act="azoffen" data-v="'+esc(v)+'">Abendzettel</button>'+(a.datum!==HEUTE&&a.datum!==dPlus(HEUTE,-1)?'':(f?'<span class="chip ok">'+(f>1?f+' Fotos':'Foto')+' vom Zettel hochgeladen</span>':'')+'<label class="small" style="flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px;font-size:.8125rem">'+(f?'Noch ein Foto, z. B. zweites Blatt':'Foto vom ausgefüllten Zettel')+'<input type="file" style="max-width:100%" accept="image/*" capture="environment" data-azfoto="'+esc(v)+'" aria-label="Foto vom ausgefüllten Abendzettel hochladen"></label>')}
function azFotoHtml(v){const o=AZFOTO[v];if(!o||!Object.keys(o).length)return '';
 return '<section class="panel" style="margin-bottom:12px"><h3 style="margin-top:0">Foto vom Abendzettel</h3>'+Object.keys(o).flatMap(p=>o[p].map(f=>'<figure style="margin:8px 0"><img src="'+f.foto+'" alt="Foto vom Abendzettel, hochgeladen von '+esc(pn(p))+'" style="max-width:100%;border:1px solid var(--line);border-radius:8px"><figcaption class="muted" style="font-size:.8125rem">Hochgeladen von '+esc(pn(p))+' am '+esc(f.am)+'. Der Papierzettel liegt in der Barkasse.</figcaption></figure>')).join('')+'</section>'}
