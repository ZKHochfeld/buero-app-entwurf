// Fassungen von Belegen und Honorarverträgen (W11 bis W14, Prüfbericht 25.12.2026)
// Beleg: Jede Korrektur ist ein eigener Eintrag in BEL mit derselben Kette (b.kette = Nr. der ersten Fassung). Betrag, Datei und Zahlungsvermerk
// bleiben an ihrer Fassung. Freigegeben sein kann je Kette nur eine Fassung; die Buchung (FIN) zeigt mit x.bel, x.fas und x.datei genau auf sie.
// b.erst / b.bezahlt = Vermerk, dass Geld geflossen ist ({von, am, c in Cent}). Ein Storno ändert ihn nie.
const ganzCent=x=>Math.abs(+x*100-Math.round(+x*100))<1e-6,CENT_TXT='Bitte nur ganze Cent eintragen, also höchstens zwei Stellen nach dem Komma.';
const belVon=id=>BEL.find(b=>b.id===id),belC=b=>Math.round(b.betrag*100),belKt=b=>b.kette||b.id;
const belKette=b=>BEL.filter(x=>belKt(x)===belKt(b)),belFas=b=>belKette(b).indexOf(b)+1;
const belNotiz=(b,t,mehr)=>{const e=Object.assign({am:now(),p:S.me,t},mehr||{});(b.verl=b.verl||[]).push(e);return e};
// Buchungen zu genau dieser Fassung (ohne Gegenbuchungen); aktiv = nicht storniert
const belBuch=b=>Object.keys(FIN).flatMap(v=>FIN[v].filter(x=>x.bel===b.id&&!x.stoZu).map(x=>({v,x}))),belAktiv=b=>belBuch(b).filter(({x})=>!x.sto);
const belStorniert=b=>belBuch(b).length>0&&!belAktiv(b).length;
// Geld: was in allen Fassungen zusammen schon geflossen ist, was die freigegebene Fassung kostet und was noch fehlt (alles in Cent)
const belZahlArt=b=>b.bez.startsWith('Auslage')?'erst':b.bez==='Überweisung (Rechnung)'&&!b.vertrag?'bezahlt':'';
const belEigen=b=>['erst','bezahlt'].reduce((s,k)=>s+(b[k]?(b[k].c!=null?b[k].c:belC(b)):0),0);
const belGezahlt=b=>belKette(b).reduce((s,x)=>s+belEigen(x)-(x.rueck?x.rueck.c:0),0);
const belAng=b=>belAktiv(b).reduce((s,{x})=>s+(x.ang||0),0); // mit einer schon gebuchten Zahlung an die Band verrechnet (gageAng)
// b.vsd = Vorschuss, der nur im Deal steht: Er mindert, was noch zu überweisen ist, nicht die Buchung (zweiter KI-Test 01.01.2027)
const belRest=b=>(belZahlArt(b)?belC(b)-belAng(b)-(b.vsd||0):0)-belGezahlt(b);
// Alle Geldbewegungen einer Kette mit Datum, in Cent; eine Rückzahlung an den Verein ist negativ. Summe = belGezahlt
const belAm=s=>/^\d\d\.\d\d\.\d{4}/.test(s||'')?s.slice(6,10)+'-'+s.slice(3,5)+'-'+s.slice(0,2):'';
const belFluss=b=>belKette(b).flatMap(x=>['erst','bezahlt'].filter(k=>x[k]).map(k=>({d:belAm(x[k].am),c:x[k].c!=null?x[k].c:belC(x),aus:k==='erst'})).concat(x.rueck?[{d:belAm(x.rueck.am),c:-x.rueck.c,rueck:true}]:[])).filter(z=>z.c);
function belGezahltTxt(b){return belKette(b).filter(x=>belEigen(x)>0).map(x=>{const z=x.erst||x.bezahlt;return cent(belEigen(x))+' am '+z.am+' von '+pn(z.von)}).join(', ')}
// Hinweis an stornierten oder korrigierten Belegen: App-Vermerk oder echtes Geld?
function belGeldHtml(b){const g=belGezahlt(b);if(g>0)return '<p style="margin:6px 0"><span class="chip warn">Geld ist schon geflossen: '+esc(belGezahltTxt(b))+'</span> <span class="muted" style="font-size:.8125rem">Storno und Korrektur ändern daran nichts. Bitte klären, ob etwas zurückkommt.</span></p>';
 // Bar aus der Kasse: die Zeile im Kassenbuch bleibt beim Storno stehen (Befund 86, 31.12.2026)
 const kz=belStorniert(b)&&b.st==='zur Klärung'&&KB.find(k=>k.bel===b.id&&!k.storniert&&k.c<0);if(kz)return '<p style="margin:6px 0"><span class="chip warn">Im Kassenbuch steht noch: '+cent(-kz.c)+' ausgezahlt (Nr. '+kz.nr+')</span> <span class="muted" style="font-size:.8125rem">Ist das Geld noch in der Kasse, den Beleg ablehnen. Dann stimmt auch das Kassenbuch wieder. Ist es ausgezahlt, vorher zurückholen.</span></p>';
 return belStorniert(b)?'<p class="muted" style="margin:6px 0;font-size:.8125rem">Buchung storniert, bisher ist keine Zahlung vermerkt. Bitte nicht überweisen, bis der Beleg geklärt und neu übernommen ist.</p>':''}
// Vertrag zur Rechnung: ist er storniert, gilt sein Ersatzvertrag (falls einer angelegt ist)
const hvNach=v=>{let r=null;fpListe().forEach(k=>(FP[k].hv||[]).forEach(x=>{if(x.ersetzt===v.id&&!r)r=x}));return r};
const hvGilt=v=>{let x=v;while(x&&x.storno)x=hvNach(x);return x||null};
// alle Vertragsnummern, deren Rechnungen auf diesen Vertrag zählen (er selbst und die Verträge, die er ersetzt)
const hvRe=v=>BEL.some(b=>b.hon&&b.hon.hv&&hvIds(v).includes(b.hon.hv)),hvBleibt=v=>!!(hvRe(v)||v.unt||v.ersetzt||v.nachtrag||(v.fass||[]).length);
const hvIds=v=>{const r=[v.id];let a=v.ersetzt&&hvFind(v.ersetzt);while(a&&!r.includes(a.v.id)){r.push(a.v.id);a=a.v.ersetzt&&hvFind(a.v.ersetzt)}return r};
// schon freigegeben oder bezahlt auf diesen Vertrag, je Rechnung nur einmal, ohne die Kette „ohne“
function hvVerbraucht(v,ohne){const ids=hvIds(v),kt=[...new Set(BEL.filter(b=>b.hon&&b.hon.hv&&ids.includes(b.hon.hv)).map(belKt))].filter(k=>!ohne||k!==belKt(ohne));
 return kt.reduce((s,k)=>{const L=BEL.filter(b=>belKt(b)===k),f=L.find(b=>b.st==='geprüft');return s+Math.max(f?belC(f):0,belGezahlt(L[0]))},0)}
// Honorarverträge einer Position zusammen über ihrem Budget? '' = nein. „ohne“ ist die alte Fassung beim Ändern
function hvUeber(f,w,ohne){const q=w.pos?f.pos.find(z=>z.n===w.pos):f.pos.find(z=>posArt(z)==='Honorare');if(!q||!(+q.b>0))return '';
 const su=(f.hv||[]).filter(o=>o!==ohne&&!o.storno&&(o.pos||'')===(w.pos||'')).reduce((s,o)=>s+hvSum(o),0)+hvSum(w);return su>Math.round(q.b*100)?'Die Honorarverträge auf „'+q.n+'“ ergeben damit '+cent(su)+', das Budget der Position ist '+cent(Math.round(q.b*100))+'.':''}
// Regel „Nie mehr ausgeben als Budget oder Honorarvertrag“
const hvBudgetStopp=u=>{if(!u||!regel('budget'))return false;toast(u+' Mehr als das Budget ist in den Regeln des Vereins ausgeschaltet.');return true},
 hvMehr=(f,v,n)=>hvSum(n)>hvSum(v)||(n.pos||'')!==(v.pos||'')?hvUeber(f,n,v):'';
function hvSperre(b){const h=b.hon&&b.hon.hv?hvFind(b.hon.hv):null;if(!h)return '';const v=hvGilt(h.v);
 if(!v)return 'Der Vertrag „'+h.v.leist+'“ ist storniert. Bitte zuerst einen Ersatzvertrag anlegen oder die Rechnung ablehnen.';
 if(v.ersetzt||(v.fass||[]).length||regel('budget')){const g=hvVerbraucht(v,b);if(g+belC(b)>hvSum(v))return 'Auf den Vertrag „'+v.leist+'“ ('+cent(hvSum(v))+') sind schon '+cent(g)+' freigegeben oder bezahlt, auch aus früheren Fassungen. Mit dieser Rechnung wären es '+cent(g+belC(b))+'. Bitte klären oder einen Nachtrag anlegen.'}return ''}

// B06 (Stresstest 28.12.2026): gleicher Betrag, gleicher Tag, gleiches Geschäft in einer anderen Einreichung, egal von wem
function belGleich(b,ohne){const em=x=>(x.empf||'').trim().toLowerCase(),kt=ohne&&belKt(ohne),L=BEL.filter(x=>x!==b&&(!kt||belKt(x)!==kt)&&!['ersetzt','abgelehnt'].includes(x.st)&&Math.abs(x.betrag-b.betrag)<0.005&&(x.rdat||'')===(b.rdat||'')&&!!em(b)&&em(x)===em(b));return L.find(x=>x.von===b.von)||L[0]||null}
// K1 (Konzert durchgespielt 28.12.2026): Rechnung der Band laut Deal erkennen. Mit b.vertrag läuft die Zahlung nur über die Aufgabe „Gage überweisen“, nicht noch einmal über die Rechnungsliste
function belGageDeal(b){if(b.vertrag||b.hon||b.eap||b.honorar||b.teile.length!==1||belVorsch(b,b.teile[0].va))return null;const v=b.teile[0].va,e=VA_E[v],d=e&&dealVon(v);if(!d||d.art!=='band'||!d.partner||d.dtyp==='ohne'||b.bez!==(d.zweg==='bar'?'Barkasse':'Überweisung (Rechnung)'))return null;
 return BEL.some(x=>x!==b&&x.vertrag&&!['ersetzt','abgelehnt'].includes(x.st)&&x.teile.some(t=>t.va===v))?null:{e,d}}
function belVonBand(b,d){const n=s=>(s||'').trim().toLowerCase(),em=n(b.empf);return em.length>2&&[d.partner,d.firma,d.kinh,d.ansprech].map(n).some(x=>x.length>2&&(x===em||x.includes(em)||em.includes(x)))}
function belIstGage(b,g){b.vertrag=true;if(g.d.zweg!=='bar'&&!g.d.rdat){g.d.rdat=b.rdat||HEUTE;gageAufg(g.e)}}
// PT-03: Förderpositionen, die mit diesem Beleg über dem Budget liegen (nur schon übernommene Belege zählen mit)
function belUeber(b){const m={};b.teile.forEach(t=>{const p=FP[t.zweck]&&t.fpos&&FP[t.zweck].pos.find(q=>q.n===t.fpos);if(!p)return;const k=t.zweck+'|'+p.n,e=m[k]=m[k]||{p,k:t.zweck,c:fpTeile(t.zweck).filter(x=>x.b.st==='geprüft'&&x.t.fpos===p.n&&belKt(x.b)!==belKt(b)).reduce((s,x)=>s+x.c,0)};e.c+=Math.round(teilB(b,t)*100)});
 return Object.values(m).filter(e=>e.c>Math.round(e.p.b*100)).map(e=>'„'+e.p.n+'“ bei „'+fpKurz(e.k)+'“ um '+cent(e.c-Math.round(e.p.b*100)))}

// ---- Freigabe und Zahlung: Grund, warum es nicht geht ('' = erlaubt) ----
function belFreiSperre(b){if(!darfIn('fi'))return 'Belege übernehmen darf nur Finanzen.';
 if(b.st==='ersetzt')return 'Diese Fassung ist durch eine Korrektur ersetzt. Bitte die neue Fassung prüfen.';
 if(b.st==='geprüft'||belAktiv(b).length)return 'Dieser Beleg ist schon übernommen.';
 if(belKette(b).some(x=>x!==b&&x.st==='geprüft'))return 'Eine andere Fassung dieses Belegs ist schon übernommen. Zwei Fassungen gehen nicht.';
 if(b.st!=='zu prüfen')return b.st==='zur Klärung'?'Der Beleg ist noch in Klärung. Bitte zuerst auf „Geklärt“ setzen.':'Dieser Beleg ist abgelehnt.';if(b.von===S.me&&belZahlArt(b)==='erst'&&!regel('eigen'))return 'Deine eigene Auslage muss eine andere Person aus Finanzen freigeben.';if(!b.datei&&regel('quit'))return 'Die Quittung fehlt. Übernehmen geht erst, wenn sie eingereicht ist.';return hvSperre(b)}
// Aufteilen, Topf, Kategorie und Teilbeträge ändern: nur Finanzen und nur, solange der Beleg zu prüfen ist
const belTeilZu=b=>!b||b.st!=='zu prüfen'||!darfIn('fi');
function belZahlSperre(b,art){if(!darfIn('fi'))return 'Zahlungen vermerken darf nur Finanzen.';if(belZahlArt(b)!==art)return 'Dieser Beleg wird nicht auf diesem Weg bezahlt.';
 if(b.st==='ersetzt')return 'Diese Fassung ist durch eine Korrektur ersetzt. Bitte nicht überweisen.';
 if(b.st!=='geprüft'||belStorniert(b))return 'Die Freigabe fehlt oder die Buchung ist storniert. Bitte erst klären und neu übernehmen.';
 if(b[art]||belRest(b)<=0)return 'Dieser Beleg ist schon bezahlt.';if(b.prVon===S.me&&regel('trenn'))return 'Du hast diesen Beleg übernommen. Auszahlen muss ihn eine andere Person aus Finanzen.';const h=b.hon&&b.hon.hv?hvFind(b.hon.hv):null;
 return h&&!hvGilt(h.v)?'Der Vertrag zu dieser Rechnung ist storniert. Bitte erst klären.':''}
// Zahlung vermerken. Zurücknehmen heißt: Der Vermerk war falsch. Beides bleibt im Verlauf, beim zweiten Mal fragt die App nach.
function belZahlen(b,art,am){const s=belZahlSperre(b,art);if(s){toast(s);render();return false}const c=belRest(b),wort=art==='erst'?'Erstattet':'Überwiesen',zr=(b.verl||[]).filter(e=>e.zr).pop();
 if(zr&&!frag('Bei „'+b.n+'“ war schon einmal eine Zahlung vermerkt, der Vermerk wurde am '+zr.am+' von '+pn(zr.p)+' zurückgenommen. Ist beim ersten Mal wirklich kein Geld geflossen?'))return false;
 b[art]={von:S.me,am,c};belNotiz(b,wort+': '+cent(c)+' (Zahlung vom '+am+')'+(belDoppel(b)?', '+DOPPEL_B:''));const alt=[];
 if(art==='erst')belAktiv(b).forEach(({x})=>{alt.push([x,x.q]);x.q=x.q.replace(/Auslagenerstattung an .* offen$/,'Auslagenerstattung an '+pn(b.von)+' überwiesen am '+am+' von '+pn(S.me)+(belDoppel(b)?' ('+DOPPEL_B+')':''))});
 merke(wort+': '+(art==='erst'?pn(b.von)+', '+zahl(c/100)+' €':b.n),()=>{if(b.ersetztDurch){toast('Es gibt schon eine neuere Fassung, die mit dieser Zahlung rechnet. Bitte dort klären.');return false}delete b[art];alt.forEach(([x,q])=>x.q=q);belNotiz(b,'Vermerk „'+wort+'“ ('+cent(c)+') zurückgenommen, es war keine Zahlung',{zr:1});return true},()=>JSON.stringify([b.st,b.erst,b.bezahlt,belStorniert(b)]));return true}

// ---- Storno ----
// Punkt 10 (Özkan 27.12.2026): „Rückgängig“ löscht keine Buchung. finZurueck bucht gegen, finWieder bucht nach einem zurückgenommenen Storno neu ein.
// finAkt(x): die Buchung, die heute gilt (x selbst oder ihre Wiederbuchung). Stornierte Kartenzahlungen zählen nicht mehr zur offenen PayPal-Auszahlung.
const finV=x=>Object.keys(FIN).find(v=>FIN[v].includes(x)),finAkt=x=>{while(x&&x.neuAls)x=x.neuAls;return x};
// Änderung an einer gebuchten Zeile immer mit Vermerk (wer, wann, vorher, nachher), auch beim Rückgängig (Geld-Test 27.12.2026)
const FIN_NAM={b:'Betrag (Teilzahlung)',zd:'Zahlungsdatum',zw:'Zahlweg',mw:'MwSt-Satz',sph:'Sphäre'};
function finAend(x,f,neu,zur){const alt=x[f]||'';neu=neu||'';if(alt===neu)return;(x.aend=x.aend||[]).push({f,von:alt,auf:neu,p:S.me,am:now(),zur:!!zur});if(neu)x[f]=neu;else delete x[f]}
function finAendUndo(x,f,alt){const neu=x[f]||'';return ()=>{const y=finAkt(x);if(y.sto||(y[f]||'')!==neu){toast(y.sto?'Die Buchung ist inzwischen storniert und bleibt, wie sie ist.':FIN_NAM[f]+' wurde inzwischen noch einmal geändert.');return false}finAend(y,f,alt,true);return true}}
function finAendHtml(x){if(!x.aend||!x.aend.length)return '';const w=(f,s)=>s?(f==='zd'?fdJ(s):f==='b'?eur(s):s):'leer';
 return '<details style="font-size:.8125rem;margin-top:4px;text-decoration:none"><summary>Geändert ('+x.aend.length+')</summary>'+x.aend.map(a=>'<div>'+esc(FIN_NAM[a.f]+': '+w(a.f,a.von)+' → '+w(a.f,a.auf)+', '+pn(a.p)+', '+a.am+(a.zur?' (Rückgängig)':''))+'</div>').join('')+'</details>'}
function finZurueck(x,g){x=finAkt(x);const v=x&&finV(x);if(v&&!x.sto)return finGegen(v,x,g)}
function finWieder(x){x=finAkt(x);const v=x&&finV(x);if(!v||!x.sto)return x;const y={...x,kat:katVon(x),wieder:{von:S.me,am:now()}};if(x.sto.pp)y.pp=x.sto.pp;if(x.aend)y.aend=x.aend.slice();delete y.sto;kzWieder(x,y);FIN[v].push(y);x.neuAls=y;return y}
function finGegen(v,x,g){x.sto={von:S.me,am:now(),grund:g};if(x.pp==='offen'){x.sto.pp=x.pp;delete x.pp}const y={art:x.art,p:'Storno: '+x.p,b:-x.b,kat:katVon(x),q:'Gegenbuchung von '+pn(S.me)+', '+now()+', Grund: '+g,stoZu:true,stoVon:x};
 if(x.mw)y.mw=x.mw;if(x.sph)y.sph=x.sph;if(x.topf)y.topf=x.topf;if(finPlan(x))y.plan=true;kzGegen(x);FIN[v].push(y);return y}
// Gagen werden über die Aufgabe „Gage überweisen“ bezahlt: dort steht dann der Hinweis
function gageNotiz(b,txt){if(!b.vertrag)return [];return A.filter(t=>open(t)&&/Gage.*überweisen/.test(t.t)&&t.ev!=null&&E[t.ev]&&b.teile.some(x=>x.va===vaId(E[t.ev]))).map(t=>{const n=[t,t.notiz];t.notiz=txt;return n})}
// Storno einer Buchung aus einem Beleg: die ganze Freigabe fällt weg (alle Teile), der Beleg geht zurück in die Klärung. Vermerktes Geld bleibt stehen.
function belStorno(b,g){const L=belAktiv(b);L.forEach(({v,x})=>finGegen(v,x,g));if((b.bezahlt||{}).gage)delete b.bezahlt;new Set(L.map(z=>z.v)).forEach(gageAng);const alt={st:b.st,kl:b.kl,vorSt:b.vorSt,zb:b.zb,vsd:b.vsd},gz=belGezahlt(b),ed=b.ersetztDurch;let na=null;const nt=gageNotiz(b,'Buchung storniert ('+g+'). Bitte nicht überweisen, bis die Rechnung geklärt und neu übernommen ist.');
 delete b.zb;delete b.vsd;if(b.st==='geprüft'){b.st='zur Klärung';b.kl={am:now(),p:S.me,grund:'Buchung storniert: '+g,sto:1};
  if(b.von&&b.von!==S.me){na={id:++naNr,von:S.me,an:{alle:false,b:[],p:[b.von]},t:'Rückfrage zu deinem Beleg: '+b.n,text:'Finanzen hat die Buchung zu deinem Beleg „'+b.n+'“ ('+eur(b.betrag)+') storniert. Grund: '+g+(/[.!?]$/.test(g)?'':'.')+' Der Beleg wird neu geprüft.'+(gz>0?' Eine schon vermerkte Zahlung bleibt eingetragen.':''),am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}};NA.unshift(na)}}
 else if(b.vorSt)b.vorSt='zur Klärung';
 belNotiz(b,'Buchung storniert: '+g+(gz>0?'. Schon gezahlt bleibt: '+belGezahltTxt(b):'. Keine Zahlung vermerkt'));
 merke('Storno: '+b.n,()=>{if(belAktiv(b).length||b.ersetztDurch!==ed||b.st==='abgelehnt'||belKette(b).some(x=>x!==b&&belAktiv(x).length)){toast('Der Beleg wurde inzwischen neu übernommen, korrigiert oder abgelehnt. Rückgängig geht nicht mehr.');return false}L.forEach(({x})=>finWieder(x));if(alt.zb!=null)b.zb=alt.zb;if(alt.vsd)b.vsd=alt.vsd;new Set(L.map(z=>z.v)).forEach(gageAng);b.st=alt.st;if(alt.kl)b.kl=alt.kl;else delete b.kl;if(alt.vorSt)b.vorSt=alt.vorSt;nt.forEach(([t,n])=>t.notiz=n);if(na)ausListe(NA,na);belNotiz(b,'Storno zurückgenommen');return true},()=>JSON.stringify([b.st,b.kl,b.vorSt,b.ersetztDurch,b.erst,b.bezahlt]));
 return L.length}

// ---- Korrektur ----
const belKorrDarf=b=>!!b&&b.von===S.me&&!b.hon&&!b.eap&&(belOffen(b)||b.st==='geprüft');
function belKorrStart(b){if(!belKorrDarf(b)){toast(b&&b.hon?'Honorarrechnungen korrigierst du unter „Meine Rechnungen“: neue Datei mit derselben Rechnungsnummer. Ist sie schon übernommen, melde dich bitte bei Finanzen.':'Dieser Beleg lässt sich nicht mehr korrigieren.');render();return}
 S.bel={key:'frei',korr:b.id,kgr:'',n:b.n,betrag:b.betrag,bez:b.bez,rdat:b.rdat,empf:b.empf,datei:b.datei,url:b.url,typ:b.typ,pos:b.pos,aufgabe:b.aufgabe,teile:b.teile.map(t=>Object.assign({},t))};if(S.view!=='einkauf')go('einkauf');else render();
 const x=document.getElementById('bl-gr');if(x)x.closest('form').scrollIntoView({block:'center'})}
// neue Fassung ablegen; die alte bleibt mit Betrag und Datei erhalten. War sie freigegeben, tauscht erst die neue Freigabe die Buchung aus.
function belKorrAblegen(neu,altId,grund){const alt=belVon(altId);if(!belKorrDarf(alt)){toast('Zu diesem Beleg gibt es schon eine neuere Fassung oder er ist abgeschlossen.');return false}if(!grund){toast('Bitte kurz eintragen, was korrigiert wurde.');return false}
 ['vertrag','rk','honorar','konto'].forEach(k=>{if(alt[k]!=null&&neu[k]==null)neu[k]=alt[k]});belErsetzen(neu,alt,grund);BEL.push(neu);return true}
function belErsetzen(neu,alt,grund){const war=alt.st;neu.kette=belKt(alt);neu.korrVon=alt.id;if(war==='geprüft')alt.vorSt=war;alt.st='ersetzt';alt.ersetztDurch=neu.id;
 belNotiz(alt,'Ersetzt durch Einreichung '+neu.id+(grund?': '+grund:''));belNotiz(neu,'Korrektur von Einreichung '+alt.id+' ('+eur(alt.betrag)+(alt.datei?', '+alt.datei:'')+')'+(grund?': '+grund:'')+(war==='geprüft'?'. War schon übernommen, muss neu geprüft werden':''));
 if(war!=='geprüft')belKbRaus(alt,'Beleg korrigiert');else gageNotiz(alt,'Die Rechnung wurde korrigiert und wird neu geprüft. Bitte bis dahin nicht überweisen.')}
function belKbRaus(b,g){const z=KB.find(x=>x.bel===b.id&&!x.storniert);if(z)kbGegen(z,'buero',' ('+g+')')}
// solange eine schon freigegebene Fassung auf den Austausch wartet, kommt die neue noch nicht ins Kassenbuch
const belTauschOffen=b=>belKette(b).some(x=>x!==b&&x.vorSt);
// bei der Freigabe: Buchungen früherer Fassungen gegenbuchen. Rückgabe: wie viele es waren
function belTausch(b){let n=0;belKette(b).filter(x=>x!==b).forEach(x=>{const L=belAktiv(x);L.forEach(({v,x:f})=>finGegen(v,f,'ersetzt durch Fassung '+belFas(b)));n+=L.length;if(x.vorSt){delete x.vorSt;belKbRaus(x,'Beleg korrigiert')}});return n}
// nach der Freigabe: schon geflossenes Geld früherer Fassungen anrechnen. Nichts mehr offen = als bezahlt führen, zu viel gezahlt = zur Klärung zeigen
function belAnrechnen(b){const g=belGezahlt(b);if(g<=0)return 0;const art=belZahlArt(b),r=belRest(b),alt=belKette(b).filter(x=>belEigen(x)>0).pop(),z=alt&&(alt.erst||alt.bezahlt);
 if(r<=0&&art&&z){if(!b[art])b[art]={von:z.von,am:z.am,c:0,ueber:alt.id};belAktiv(b).forEach(({x})=>x.q=x.q.replace(/Auslagenerstattung an .* offen$/,'Auslagenerstattung an '+pn(b.von)+' schon überwiesen am '+z.am))}
 b.zuviel=r<0?-r:0;belNotiz(b,'Schon gezahlt: '+belGezahltTxt(b)+'. '+(r>0?'Noch offen: '+cent(r):r<0?'Zu viel gezahlt: '+cent(-r):'Nichts mehr offen'));return g}
// Ablehnung der neuen Fassung: Eine frühere, schon freigegebene Fassung gilt wieder. Rückgabe: Funktion zum Zurücknehmen
function belAblKette(b){const v=belKette(b).find(x=>x!==b&&x.vorSt),z0=b.zuviel;if(v){const alt={st:v.st,vorSt:v.vorSt,ed:v.ersetztDurch};v.st=v.vorSt;delete v.vorSt;delete v.ersetztDurch;const e=belNotiz(v,'Korrektur (Einreichung '+b.id+') abgelehnt, diese Fassung gilt wieder');return ()=>{if(v.ersetztDurch!=null){toast('Die frühere Fassung wurde inzwischen neu korrigiert. Rückgängig geht nicht mehr.');return false}v.st=alt.st;v.vorSt=alt.vorSt;v.ersetztDurch=alt.ed;ausListe(v.verl,e)}}
 const g=belGezahlt(b);if(g>0)b.zuviel=g;return ()=>{if(z0==null)delete b.zuviel;else b.zuviel=z0}}
function belZuvielHtml(){const L=BEL.filter(b=>b.zuviel>0&&!b.rueck&&b.st!=='ersetzt');return L.length?'<h3>Zu viel gezahlt <span class="chip warn">'+L.length+'</span></h3><ul class="list">'+L.map(b=>'<li><div class="main"><strong>'+esc(pn(b.von))+' · '+cent(b.zuviel)+'</strong><div class="muted" style="font-size:.8125rem">'+esc(b.n)+' · gezahlt: '+esc(belGezahltTxt(b))+' · gültig: '+(b.st==='geprüft'?eur(b.betrag):'nichts, Beleg abgelehnt')+'</div></div><button class="small" data-act="belrueck" data-id="'+b.id+'">Zurückbekommen</button></li>').join('')+'</ul>':''}

// ---- Quittung ----
// einreichen, wenn sie fehlt; austauschen nur, solange nichts freigegeben ist. Die frühere Datei bleibt im Verlauf.
function belDateiSetzen(b,fl){if(!b||(b.von!==S.me&&!darfIn('fi')))return false;if(b.st==='ersetzt'||b.st==='abgelehnt'){toast('Diese Fassung ist abgeschlossen.');return false}
 if(b.datei&&(b.st==='geprüft'||belBuch(b).length)){toast('Die Quittung ist geprüft und bleibt bei der Buchung. Bitte „Korrigieren“ benutzen, dann wird neu geprüft.');return false}
 if(b.datei)(b.dateien=b.dateien||[]).push({datei:b.datei,url:b.url,typ:b.typ,bis:now()});belNotiz(b,b.datei?'Quittung ersetzt: '+b.datei+' → '+fl.name:'Quittung eingereicht: '+fl.name+(b.st==='geprüft'?' (nach der Übernahme, vorher fehlte sie)':''));
 belAktiv(b).forEach(({x})=>{x.datei=fl.name;x.q=x.q.replace('(Quittung fehlt)','('+fl.name+', nachgereicht am '+now()+')')});
 b.datei=fl.name;b.typ=fl.type;b.url=URL.createObjectURL(fl);return true}
// frühere Fassungen und Dateien an der Prüfkarte und bei „Meine Belege“
function belFassHtml(b){const L=belKette(b).filter(x=>x!==b&&belFas(x)<belFas(b)),D=b.dateien||[];if(!L.length&&!D.length)return '';
 return '<details style="margin-top:6px"'+(L.some(x=>S.belZeig===x.id)?' open':'')+'><summary style="font-size:.8125rem;cursor:pointer">'+(L.length?'Fassung '+belFas(b)+', frühere Fassungen ('+L.length+')':'Frühere Dateien ('+D.length+')')+'</summary><ul class="list" style="margin:4px 0 0">'+
 L.map(x=>'<li style="display:block"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><span>Fassung '+belFas(x)+' (Einreichung '+x.id+'): <strong>'+eur(x.betrag)+'</strong> · '+esc(x.datei||'ohne Quittung')+(x.vorSt==='geprüft'?' <span class="chip warn">war übernommen, wird bei Freigabe ersetzt</span>':'')+'</span>'+(x.datei?'<button type="button" class="small" data-act="belzeig" data-id="'+x.id+'">'+(S.belZeig===x.id?'Schließen':'Ansehen')+'</button>':'')+'</div>'+(S.belZeig===x.id?quittungHtml(x):'')+'</li>').join('')+
 D.map(x=>'<li>'+esc(x.datei)+' <span class="muted" style="font-size:.8125rem">bis '+esc(x.bis)+'</span></li>').join('')+'</ul></details>'}
function belStandTxt(b){return b.st==='ersetzt'?'ersetzt durch Einreichung '+b.ersetztDurch:b.st==='abgelehnt'?'abgelehnt'+(b.abl?': '+b.abl.grund:''):b.st==='zur Klärung'?'Rückfrage von Finanzen: '+(b.kl?b.kl.grund:''):b.st!=='geprüft'?'Finanzen prüft':b.erst?'Geld zurück am '+b.erst.am:'von Finanzen übernommen'}

// ---- Honorarvertrag: Korrektur, Nachtrag, Unterschrift ----
const HV_FELD={p:'Honorarkraft',leist:'Leistung',von:'Beginn',bis:'Ende',rh:'Rechnung',pos:'Position',art:'Vergütung',betrag:'Pauschale',satz:'Satz',einh:'Einheiten',einhArt:'Einheit'};
const hvBild=v=>{const r={};Object.keys(HV_FELD).forEach(k=>r[k]=v[k]==null?'':v[k]);return r},hvFasNr=v=>(v.fass||[]).length+1;
const hvDiff=(a,b)=>Object.keys(HV_FELD).filter(k=>String(a[k]==null?'':a[k])!==String(b[k]==null?'':b[k])).map(k=>{const w=x=>x[k]===''||x[k]==null?'leer':k==='p'?pn(x[k]):k==='von'||k==='bis'?hvFd(x[k]):k==='betrag'||k==='satz'?eur(+x[k]):k==='art'?(x[k]==='satz'?'Satz × Einheiten':'Pauschale'):x[k];return HV_FELD[k]+': '+w(a)+' → '+w(b)});
const hvFest=v=>!!v.unt||(v.fass||[]).some(x=>x.unt)||hvRe(v);
function hvLog(f,t,grund){(f.verlauf=f.verlauf||[]).push(Object.assign({am:now(),p:S.me,t},grund?{grund}:{}))}
function hvNachricht(p,t,text){if(p&&p!==S.me)NA.unshift({id:++naNr,von:S.me,an:{alle:false,b:[],p:[p]},t,text,am:HEUTE,best:false,frist:'',datei:'',ges:{},gel:{}})}
function hvAnwenden(f,v,neu,grund,erf,pr){(v.fass=v.fass||[]).push({nr:hvFasNr(v),w:hvBild(v),am:now(),p:erf,pr:pr||'',grund,unt:v.unt||null});Object.assign(v,neu);delete v.unt;delete v.nachtrag}
// Korrektur speichern: ohne Unterschrift und Rechnung gilt sie sofort, sonst wartet sie als Nachtrag auf die Prüfung. Die Vertragsnummer bleibt, damit bleiben auch die Rechnungen zugeordnet.
function hvKorrSpeichern(k,j,neu,grund){const f=FP[k],v=f&&(f.hv||[])[j];if(!v||!fpAnlDarf())return false;if(f.ab||v.storno){toast(v.storno?'Der Vertrag ist storniert und lässt sich nicht mehr ändern.':'Das Projekt ist abgeschlossen.');return false}
 if(v.nachtrag){toast('Es wartet schon ein Nachtrag auf die Prüfung. Bitte zuerst übernehmen oder verwerfen.');return false}if(!grund){toast('Bitte den Grund der Änderung eintragen.');return false}
 const n=Object.assign(hvBild(v),neu);if(!n.p||!String(n.leist).trim()||!n.von||!n.bis)return false;if(n.bis<n.von){toast('Das Vertragsende liegt vor dem Beginn.');return false}
 if(n.art==='satz'?!(+n.satz>0&&+n.einh>0):!(+n.betrag>0)){toast('Bitte die Vergütung vollständig eintragen.');return false}
 if(n.p!==v.p&&(hvRe(v)||v.ersetzt)){toast('Der Vertrag hat schon eine Rechnung von '+pn(v.p)+'. Die Person lässt sich nicht mehr ändern.');return false}
 const df=hvDiff(hvBild(v),n);if(!df.length){toast('Es wurde nichts geändert.');return false}if(hvBudgetStopp(hvMehr(f,v,n)))return false;
 if(hvFest(v)){v.nachtrag={nr:hvFasNr(v)+1,w:n,am:now(),p:S.me,grund};hvLog(f,'Nachtrag angelegt zu '+pn(v.p)+', '+v.leist+': '+df.join('; '),grund);toast('Als Nachtrag gespeichert. Er gilt erst, wenn er geprüft und übernommen ist.')}
 else{const alt=v.leist;hvAnwenden(f,v,n,grund,S.me);hvLog(f,'Honorarvertrag korrigiert (Fassung '+hvFasNr(v)+'): '+pn(v.p)+', '+alt+': '+df.join('; '),grund);hvNachricht(v.p,'Dein Honorarvertrag wurde korrigiert','„'+v.leist+'“: '+df.join('; ')+'. Grund: '+grund);toast('Vertrag korrigiert. Die alte Fassung bleibt im Verlauf.')}
 S.hvKorr=null;return true}
function hvNachtragOk(k,j){const f=FP[k],v=f&&(f.hv||[])[j],n=v&&v.nachtrag;if(!n||!fpAnlDarf()||v.storno||f.ab)return;const g=hvVerbraucht(v),neuSum=hvSum(n.w);
 if(neuSum<g){toast('Auf diesen Vertrag sind schon '+cent(g)+' freigegeben oder bezahlt. Der Nachtrag ('+cent(neuSum)+') liegt darunter. Bitte erst die Rechnungen klären.');return}
 if(hvBudgetStopp(hvMehr(f,v,n.w)))return;
 if(!frag('Nachtrag übernehmen? '+hvDiff(hvBild(v),n.w).join('; ')+'. Die Rechnungen bleiben zugeordnet.'+(v.unt?' Die neue Fassung muss neu unterschrieben werden.':'')))return;
 const df=hvDiff(hvBild(v),n.w),d=n.p===S.me?', angelegt und geprüft von derselben Person':'';hvAnwenden(f,v,n.w,n.grund,n.p,S.me);hvLog(f,'Nachtrag übernommen (Fassung '+hvFasNr(v)+'): '+pn(v.p)+', '+v.leist+': '+df.join('; ')+d,n.grund);hvNachricht(v.p,'Nachtrag zu deinem Honorarvertrag','„'+v.leist+'“: '+df.join('; ')+'. Grund: '+n.grund);toast('Nachtrag übernommen'+d+'.');render()}
function hvNachtragWeg(k,j){const f=FP[k],v=f&&(f.hv||[])[j];if(!v||!v.nachtrag||!fpAnlDarf()||f.ab)return;if(!frag('Nachtrag verwerfen? Der Vertrag bleibt, wie er ist.'))return;hvLog(f,'Nachtrag verworfen: '+pn(v.p)+', '+v.leist+': '+hvDiff(hvBild(v),v.nachtrag.w).join('; '),v.nachtrag.grund);delete v.nachtrag;toast('Nachtrag verworfen.');render()}
function hvUnterschrift(k,j){const f=FP[k],v=f&&(f.hv||[])[j];if(!v||v.unt||v.storno||v.nachtrag||!fpAnlDarf()||f.ab)return;if(!frag('Ist Fassung '+hvFasNr(v)+' von beiden Seiten unterschrieben? Danach sind Änderungen nur noch als Nachtrag möglich.'))return;v.unt={am:HEUTE,p:S.me};hvLog(f,'Vertrag als unterschrieben vermerkt (Fassung '+hvFasNr(v)+'): '+pn(v.p)+', '+v.leist);toast('Als unterschrieben vermerkt.');render()}
// Storno: offene Rechnungen des Vertrags gehen in die Klärung, damit sie nicht nebenbei freigegeben werden
function hvStoRechnungen(v,grund){const L=BEL.filter(b=>b.hon&&b.hon.hv===v.id&&b.st==='zu prüfen');L.forEach(b=>{b.st='zur Klärung';b.kl={am:now(),p:S.me,grund:'Vertrag storniert: '+grund};belNotiz(b,'Zur Klärung: Vertrag storniert ('+grund+')')});return L.length}
// stornierte Verträge derselben Person ohne Nachfolger: beim neuen Vertrag muss man sagen, ob er einen davon ersetzt
const hvErsKand=(f,p)=>(f.hv||[]).filter(o=>o.storno&&(!p||o.p===p)&&!hvNach(o));
function hvErsSel(f){const L=hvErsKand(f);return L.length?'<label style="margin-top:8px">Ersetzt der Vertrag einen stornierten?<select id="hv-ers"><option value="">– bitte wählen –</option>'+L.map(o=>'<option value="'+esc(o.id)+'">Ja: '+esc(pn(o.p))+', '+esc(o.leist)+' ('+cent(hvSum(o))+')</option>').join('')+'<option value="nein">Nein, andere Leistung</option></select></label><p class="muted" style="font-size:.75rem;margin:4px 0 0">Bei „Ja“ zählen die Rechnungen des alten Vertrags mit. So wird nichts doppelt bezahlt.</p>':''}
function hvZusatzHtml(f,v,i,j,ed){const a='data-k="'+i+'" data-j="'+j+'"',F=v.fass||[],n=v.nachtrag,er=v.ersetzt&&hvFind(v.ersetzt);let h='<div style="font-size:.8125rem;margin-top:4px">'+(v.unt?'<span class="chip ok">unterschrieben, vermerkt am '+hvFd(v.unt.am)+'</span>':F.some(x=>x.unt)?'<span class="chip warn">Fassung '+hvFasNr(v)+' noch nicht unterschrieben</span>':'')+(er?' <span class="chip">ersetzt „'+esc(er.v.leist)+'“ (storniert)</span>':'')+'</div>';
 if(n)h+='<div class="box warn" style="margin-top:4px;font-size:.8125rem"><strong>Nachtrag wartet auf Prüfung</strong><br>'+hvDiff(hvBild(v),n.w).map(esc).join('<br>')+'<br>Grund: '+esc(n.grund)+' ('+esc(pn(n.p))+', '+esc(n.am)+')'+(ed?'<div class="row" style="margin-top:4px"><button class="small primary" data-act="hvnok" '+a+'>Prüfen und übernehmen</button><button class="small" data-act="hvnweg" '+a+'>Verwerfen</button></div>':'')+'</div>';
 if(F.length)h+='<details style="margin-top:4px"><summary style="font-size:.8125rem;cursor:pointer">Frühere Fassungen ('+F.length+')</summary><ul style="font-size:.8125rem;margin:4px 0 0;padding-left:18px">'+F.map(x=>'<li>Fassung '+x.nr+': '+esc(x.w.leist)+', '+hvFd(x.w.von)+' bis '+hvFd(x.w.bis)+', '+cent(hvSum(x.w))+(x.unt?', unterschrieben':'')+'<br>geändert am '+esc(x.am)+' von '+esc(pn(x.p))+(x.pr?', geprüft von '+esc(pn(x.pr)):'')+' · Grund: '+esc(x.grund)+'</li>').join('')+'</ul></details>';
 if(ed&&!n)h+='<div class="row" style="margin-top:4px"><button class="small" data-act="hvkorr" '+a+'>'+(S.hvKorr===v.id?'Schließen':hvFest(v)?'Nachtrag anlegen':'Korrigieren')+'</button>'+(v.unt?'':'<button class="small" data-act="hvunt" '+a+'>Unterschrieben</button>')+'</div>';return h}
function hvKorrForm(k,i){const f=FP[k],j=(f.hv||[]).findIndex(v=>v.id===S.hvKorr),v=f.hv&&f.hv[j];if(!v||v.storno||v.nachtrag)return '';const o=(L,w)=>L.map(([x,n])=>'<option value="'+esc(x)+'"'+(x===w?' selected':'')+'>'+esc(n)+'</option>').join(''),fd1=(id,l,x,w)=>'<label>'+l+'<input id="'+id+'" '+x+' value="'+esc(w==null?'':w)+'"></label>',hk=P.filter(q=>q.id===v.p||(machtProj(q.id)&&(q.proj||[]).includes(k)));
 return '<form data-form="hvkorr" data-k="'+i+'" data-j="'+j+'" class="panel" style="background:var(--bg);margin-top:8px"><h4 style="margin:0 0 6px">'+(hvFest(v)?'Nachtrag zu':'Korrektur von')+' „'+esc(v.leist)+'“</h4><p class="muted" style="font-size:.8125rem;margin:0 0 8px">'+(hvFest(v)?'Der Vertrag ist unterschrieben oder hat schon eine Rechnung. Die Änderung gilt erst nach der Prüfung, die Rechnungen bleiben zugeordnet.':'Die Änderung gilt sofort, die alte Fassung bleibt im Verlauf.')+'</p><div class="row" style="flex-wrap:wrap;align-items:flex-end"><label>Honorarkraft<select id="hk-p"'+(hvRe(v)||v.ersetzt?' disabled':'')+'>'+o(hk.map(q=>[q.id,q.name]),v.p)+'</select></label>'+fd1('hk-l','Leistung (kurz)','required',v.leist)+fd1('hk-von','von','type="date" required',v.von)+fd1('hk-bis','bis','type="date" required',v.bis)+'<label>Rechnung<select id="hk-rh">'+o(HV_RH.map(x=>[x,x]),v.rh)+'</select></label><label>Position im Finanzplan<select id="hk-pos">'+o([['','– keine –']].concat(f.pos.map(x=>[x.n,x.n])),v.pos||'')+'</select></label></div><div class="row" style="flex-wrap:wrap;align-items:flex-end;margin-top:8px"><label>Vergütung<select id="hk-art">'+o([['pauschal','Pauschale'],['satz','Satz × Einheiten']],v.art)+'</select></label>'+fd1('hk-b','Pauschale (€)','type="number" step="0.01" min="0" style="width:110px"',v.betrag)+fd1('hk-s','Satz (€)','type="number" step="0.01" min="0" style="width:90px"',v.satz)+fd1('hk-e','× Einheiten','type="number" step="0.5" min="0" style="width:80px"',v.einh)+'<label>Einheit<select id="hk-ea">'+o(HV_EINH.map(x=>[x,x]),v.einhArt)+'</select></label></div><label style="margin-top:8px">Grund der Änderung<input id="hk-g" required placeholder="z. B. Tippfehler im Betrag"></label><div class="row" style="margin-top:8px"><button class="primary">'+(hvFest(v)?'Nachtrag speichern':'Korrektur speichern')+'</button><button type="button" data-act="hvkorr" data-k="'+i+'" data-j="'+j+'">Abbrechen</button></div></form>'}
