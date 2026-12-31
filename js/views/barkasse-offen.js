// Ansicht: barkasse-offen – Liste „Bar, noch nicht im Kassenbuch“ (M24, Befunde 67 und 68, Özkan 31.12.2026)
// Wer unter Finanzen oder Mitglieder „bar“ einträgt, hat die Kasse oft nicht zur Hand. Darum wartet die Zahlung hier, bis Finanzen sie an der Kasse bestätigt.
// Erst dann kommt eine Zeile ins Kassenbuch, mit dem Datum dieses Tages.
// x.kz = Vermerk an der Buchung: {w,nr} Zeile im Kassenbuch, {weg:'schon'|'nicht',von,am} ohne neue Zeile erledigt ('schon' mit w/nr, wenn die Zeile eindeutig ist).
// Wird die Zeile im Kassenbuch storniert, steht die Zahlung von selbst wieder in der Liste.
const kzC=x=>(x.art==='Einnahme'?1:-1)*Math.round(x.b*100),
 kzZeile=x=>x.kz&&x.kz.nr?kbW(x.kz.w).kb.find(k=>k.nr===x.kz.nr):null,
 kzErledigt=x=>{if(!x.kz)return false;const k=kzZeile(x);return k?!k.storniert:!!x.kz.weg};
// Gehört das Bargeld in diese Liste? Nicht dabei: Belege „Barkasse“ (kbSync), Kassenabrechnungen, Gage aus der Abrechnung und Zeilen, die im Kassenbuch selbst entstanden sind
const kzGilt=x=>x.zw==='bar'&&!!x.zd&&x.bel==null&&!x.kb&&!x.band&&!/^Kasse /.test(x.bnr||'')&&!x.sto&&!x.stoZu&&!finPlan(x)&&kzC(x)!==0;
function kzListe(erl){const L=[];VERANST.forEach((v,i)=>(FIN[v]||[]).forEach((x,j)=>{if(kzGilt(x)&&(erl?!!(x.kz&&x.kz.weg)&&kzErledigt(x):!kzErledigt(x)))L.push({v,i,j,x})}));return L.sort((a,b)=>a.x.zd<b.x.zd?-1:a.x.zd>b.x.zd?1:0)}
const kzWo=v=>/laufender/.test(v)?'':' · '+vaT(v);
function kzHtml(w){const L=kzListe(),E1=kzListe(true);if(!L.length&&!E1.length)return '';
 const zl=({v,i,j,x},kn)=>{const c=kzC(x);return '<li><div class="main"><strong>'+fdJ(x.zd)+' · '+esc(x.p+kzWo(v))+' · '+(c>0?'+ ':'− ')+cent(Math.abs(c))+'</strong><div class="muted" style="font-size:.8125rem">'+esc(x.q||'')+(x.kz&&x.kz.weg&&kn==='erl'?' · '+(x.kz.weg==='schon'?'steht schon im Kassenbuch'+(x.kz.nr?' '+kbW(x.kz.w).n+' Nr. '+x.kz.nr:''):'nicht aus unserer Kasse')+', vermerkt von '+esc(pn(x.kz.von))+', '+esc(x.kz.am):'')+'</div></div>'+
  '<div class="row" style="flex-wrap:wrap;gap:6px">'+(kn==='erl'?kzKn('kzzur',i,j,w,'Zurück in die Liste'):
   (c>0?kzKn('kzja',i,j,w,'Liegt jetzt in der Kasse',1):w==='buero'?kzKn('kzja',i,j,w,'Aus der Kasse genommen',1):'<button type="button" class="small" data-act="kassenbuch" data-w="buero">Zur Bürokasse</button>')+
   kzKn('kzschon',i,j,w,'Steht schon im Kassenbuch')+(c<0?kzKn('kznicht',i,j,w,'Nicht aus unserer Kasse'):''))+'</div></li>'};
 return '<section class="panel" id="kz-liste"><h3>Bar, noch nicht im Kassenbuch ('+L.length+')</h3>'+
  (L.length?'<p class="muted" style="margin:0 0 6px;font-size:.875rem">Bitte erst bestätigen, wenn du an der Kasse bist. Gebucht wird mit dem heutigen Datum in die '+kbW(w).n+'.'+(w==='ein'&&L.some(z=>kzC(z.x)<0)?' Ausgaben bitte in der Bürokasse bestätigen.':'')+'</p><ul class="list">'+L.map(z=>zl(z,'')).join('')+'</ul>':'<p class="muted" style="margin:0">Nichts offen.</p>')+
  (E1.length?'<details style="margin-top:8px"><summary>Ohne neue Zeile erledigt ('+E1.length+')</summary><ul class="list">'+E1.map(z=>zl(z,'erl')).join('')+'</ul></details>':'')+'</section>'}
const kzKn=(act,i,j,w,t,p)=>'<button type="button" class="small'+(p?' primary':'')+'" data-act="'+act+'" data-va="'+i+'" data-j="'+j+'" data-w="'+w+'">'+t+'</button>';
// Hinweis vor dem Kassensturz
const kzSturz=()=>{const n=kzListe().length;return n?'<div class="box" style="margin:0 0 8px"><strong>'+(n===1?'Eine Barzahlung wartet':n+' Barzahlungen warten')+' noch oben in der Liste.</strong> Bitte vor dem Zählen klären, sonst stimmt die Kasse vielleicht nicht mit dem Kassenbuch überein.</div>':''};
// Zeile ins Kassenbuch, Buchungstag heute (oder der erste offene Monat danach)
function kzBuchen(v,x,w){const K=kbW(w),nr=kbNr(w),d=kbTag(HEUTE,w),c=kzC(x);K.kb.push({nr,d,art:c>0?'ein':'aus',t:x.p+kzWo(v)+(x.zd!==d?' – bezahlt am '+fdJ(x.zd):''),c,beleg:x.bnr||'',von:S.me});x.kz={w,nr};return nr}
function kzAkt(act,d){if(!wz())return;const v=VERANST[+d.va],x=FIN[v]&&FIN[v][+d.j],w=d.w==='ein'?'ein':'buero',K=kbW(w);if(!x||!kzGilt(x))return;const c=kzC(x);
 if(act==='kzzur'){if(!x.kz||!x.kz.weg)return;delete x.kz;toast('Steht wieder in der Liste.');render();return}
 if(kzErledigt(x))return;kbSync();
 if(act==='kzja'){if(c<0&&w!=='buero')return;const tag=kbTag(HEUTE,w);
  if(c<0&&kbMin(tag,w)+c<0){toast('In der '+K.n+' sind laut Kassenbuch nur '+cent(kbMin(tag,w))+'. Bitte prüfen, ob das Geld wirklich aus dieser Kasse kam oder ob eine Einnahme fehlt.');return}
  const nr=kzBuchen(v,x,w);
  merke('Im Kassenbuch: '+x.p,()=>{const y=finAkt(x),k=kzZeile(y);if(y.sto||!k||k.storniert||k.nr!==nr){toast('Diese Zeile ist inzwischen storniert.');return false}
   if(kbZu(k.d.slice(0,7),w)){toast('Der Monat ist schon abgeschlossen. Rückgängig geht nicht mehr.');return false}
   if(k.c>0&&kbMin(kbGegenTag(k,w),w)<k.c){toast('Danach wäre weniger als 0 € in der '+K.n+'. Bitte zuerst die Ausgaben prüfen.');return false}
   kbGegen(k,w);return true});
  toastUndo('Gebucht in der '+K.n+' als Nr. '+nr+'.');render();return}
 if(act==='kzschon'){const Z=kzPasst(c);
  if(!Z.length){const e=['buero','ein'].map(q=>[q,kbW(q).kb.find(k=>k.c===c&&k.fin&&!k.storniert)]).find(q=>q[1]);
   if(!frag(e?'Nr. '+e[1].nr+' in der '+kbW(e[0]).n+' hat denselben Betrag, steht aber schon mit einer eigenen Buchung unter Einnahmen/Ausgaben. Ist es dasselbe Geld, dann ist es dort doppelt: Bitte eine der beiden Buchungen stornieren. Trotzdem als erledigt vermerken?':'In beiden Kassenbüchern steht keine einzelne Zeile über '+cent(Math.abs(c))+'. Ist das Geld wirklich schon eingetragen, zum Beispiel in einer Kassenabrechnung?'))return}
  x.kz={weg:'schon',von:S.me,am:now(),...(Z.length===1?{w:Z[0].w,nr:Z[0].k.nr}:{})}}
 else if(act==='kznicht'){if(c>0)return;x.kz={weg:'nicht',von:S.me,am:now()}}else return;
 const z0=x.kz;merke('Barzahlung erledigt: '+x.p,()=>{const y=finAkt(x);if(y.kz!==z0){toast('Das wurde inzwischen geändert.');return false}delete y.kz;return true});
 toastUndo(act==='kznicht'?'Vermerkt: nicht aus unserer Kasse.':'Vermerkt: steht schon im Kassenbuch'+(z0.nr?' ('+kbW(z0.w).n+' Nr. '+z0.nr+')':'')+'.');render()}
// Von Hand gebuchte Zeilen mit genau diesem Betrag, die noch zu keiner Zahlung gehören
function kzPasst(c){const zu=new Set(Object.values(FIN).flat().filter(x=>x.kz&&x.kz.nr&&!x.sto).map(x=>x.kz.w+x.kz.nr));
 return ['buero','ein'].flatMap(w=>kbW(w).kb.filter(k=>k.c===c&&['ein','aus'].includes(k.art)&&!k.fin&&!k.storniert&&!zu.has(w+k.nr)).map(k=>({w,k})))}
// Von Hand im Kassenbuch gebucht mit „Steht schon unter Einnahmen/Ausgaben“: gehört dazu genau eine wartende Zahlung, ist sie damit erledigt
function kzVonHand(w,k){const L=kzListe().filter(z=>kzC(z.x)===k.c);if(L.length!==1)return false;L[0].x.kz={weg:'schon',von:S.me,am:now(),w,nr:k.nr};return true}
// Vor dem Storno (oder dem Zurücknehmen eines Stornos): Wäre danach weniger als 0 € in der Kasse? Dann erst die Kasse klären.
const kzMinus=(w,wort)=>{toast(wort+' geht so nicht: In der '+kbW(w).n+' wäre danach weniger als 0 €. Fehlt eine Einnahme? Bitte zuerst eintragen.');return true};
function kzStoSperre(x){const k=x&&kzZeile(x);if(!k||x.kz.weg||k.storniert||k.c<0)return false;kbSync();return kbMin(kbGegenTag(k,x.kz.w),x.kz.w)<k.c&&kzMinus(x.kz.w,'Storno')}
function kzZurSperre(x){x=finAkt(x);const k=x&&x.sto&&x.sto.kz&&kzZeile(x);if(!k||k.c>0)return false;kbSync();return kbMin(kbTag(k.d,x.kz.w),x.kz.w)+k.c<0&&kzMinus(x.kz.w,'Rückgängig')}
// Storno der Buchung unter Einnahmen/Ausgaben: Die Zeile, die aus dieser Liste kam, wird im Kassenbuch gegengebucht. Rückgängig bucht beide wieder ein.
function kzGegen(x){const k=kzZeile(x);if(!k||x.kz.weg||k.storniert)return;kbGegen(k,x.kz.w,' (Buchung unter Einnahmen/Ausgaben storniert)');x.sto.kz=true}
function kzWieder(x,y){if(!x.sto.kz)return;const k=kzZeile(x);if(k)y.kz={w:x.kz.w,nr:kbWieder(k,x.kz.w)}}
