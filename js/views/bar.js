// Ansicht: bar
// Bar: Getränkekarte mit Rezepten (alle sehen und drucken), Lager -> Einkaufsliste, Kalkulation je Getränk.
function barEdit(){return darfIn('bg')||darfIn('fi')}
// Thekenkräfte (Zugang Einsatz, Fach Theke): Menüpunkt „Theke“ – Karte lesen, Bestand zählen, Fehlbestand auf die Einkaufsliste, eigene neue Getränke anlegen
function barTheke(){return zg()==='einsatz'&&pp().fach==='Theke'}
function gkG(id){return GK.find(g=>g.id===+id)}
function zTxt(z){return !z.m?z.n:z.e==='Stück'?menge(z.m)+' '+z.n:menge(z.m)+' '+z.e+' '+z.n}
function gkKopf(g){return esc(g.n)+(g.zs?' <sup>'+esc(g.zs)+'</sup>':'')}
function lagFehl(l){return l.soll!==''&&l.ist!==''?Math.max(0,(+l.soll)-(+l.ist)):null}
// Inhalt einer Einheit: Anzahl Flaschen und cl je Flasche (aus dem Gebinde oder dem Namen, z. B. „24×0,33 l“, „0,7 l“, „Club-Mate 0,5“)
function lagInh(l){const t=(l.geb||'').replace(/\s/g,''),m=t.match(/^(?:(\d+)×)?(\d+(?:,\d+)?)l$/)||(' '+l.n).match(/\s()(\d,\d+)$/);return m?{st:+(m[1]||1),cl:Math.round(parseFloat(m[2].replace(',','.'))*100)}:null}
// Der Verein ist in der Gastronomie umsatzsteuerpflichtig: kalkuliert wird mit dem Einkaufspreis ohne Mehrwertsteuer (wie in der Kalkulationstabelle)
const UST_GETR=1.19;
function lagEkN(l){return l.ek===''||l.ek==null?null:(l.st==='netto'?+l.ek:l.ek/UST_GETR)}
// Kalkulation Schritt 2: Zutat bzw. Einzelgetränk zeigt auf sein Lager-Produkt (lag = id, 0 = nicht aus dem Lager, null = noch offen)
function lagTok(n){return new Set((n||'').toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9' ]/g,' ').split(' ').filter(t=>t&&!/^\d+$/.test(t)&&!['oder','und','der','die','das','mit','von','ersatz','karte','l','cl'].includes(t)))}
// Vorschlag nach Namen: alle Wörter des kürzeren Namens stecken im längeren, oder mindestens zwei gemeinsame Wörter
function lagAuto(n){const a=lagTok(n);let best=null,bk=[0,0];
 LAG.forEach(l=>{const b=lagTok(l.n),sh=[...a].filter(t=>b.has(t)).length;if(!sh)return;const sc=sh/Math.min(a.size,b.size),j=sh/(a.size+b.size-sh);
  if(sc<1&&sh<2)return;if(sc>bk[0]||(sc===bk[0]&&j>bk[1])){bk=[sc,j];best=l.id}});
 return best}
// Eis, Garnitur und Gewürze kosten nichts aus dem Lager (wie in der Tabelle): gleich auf „nicht aus dem Lager“ (0)
function lagAutoZ(n){return /^(eiswürfel|crushed ice|salz|pfeffer|tabasco)$|zeste|scheibe|stücke/i.test((n||'').trim())?0:lagAuto(n)}
// Kalkulation je Getränk wie in der Tabelle: Wareneinsatz ohne MwSt., Ist-Faktor = (Kartenpreis / 1,19) / Wareneinsatz,
// Preisvorschlag = Wareneinsatz × Faktor × 1,19. Faktor je Art (Excel: 5; Specials stehen dort bei den Shots). Bier: nur Ist-Faktor, Softdrinks: kein Faktor.
const KFAK={'Cocktails':5,'Longdrinks':5,'Shots':5,'Specials':5,'Wein und Sekt':5};
function clAus(m,e){m=+m;return !m?null:e==='cl'?m:e==='ml'?m/10:e==='l'?m*100:null}
function gkKalk(g){const r={we:0,n:0,ohne:[],offen:[],fehlt:[]};
 const teil=(lag,cl,name)=>{const l=lag?LAG.find(x=>x.id===lag):null;if(lag===0)return r.ohne.push(name);if(!l)return r.offen.push(name);
  const i=lagInh(l),n=lagEkN(l);if(cl==null)return r.fehlt.push(name+' (Menge in cl)');if(!i||n==null)return r.fehlt.push(name+' (Einkaufspreis im Lager)');r.we+=cl*n/i.st/i.cl;r.n++};
 if(BOHNE.includes(g.k)){const mm=(g.m||'').match(/(\d+(?:,\d+)?)\s*(cl|ml|l)\b/);teil(g.lag,mm?clAus(parseFloat(mm[1].replace(',','.')),mm[2]):null,g.n)}
 else g.z.forEach(z=>teil(z.lag,clAus(z.m,z.e),z.n));
 return r}
function gkKalkHtml(g){const r=gkKalk(g),netto=g.vk/UST_GETR,fak=KFAK[g.k],ist=r.we>0?netto/r.we:null,f1=x=>x.toFixed(1).replace('.',','),
  hin=(t,a)=>a.length?'<p class="muted" style="font-size:.8125rem;margin:4px 0 0">'+t+': '+esc(a.join(', '))+'</p>':'';
 return '<div class="box" style="margin-top:10px"><p style="margin:0 0 4px"><strong>Kalkulation</strong> <span class="muted">(ohne MwSt.)</span></p>'+
  (r.n?'<p style="margin:0">Wareneinsatz'+(r.offen.length||r.fehlt.length?' (vorläufig)':'')+' <strong>'+eur(r.we)+'</strong> · Kartenpreis ohne MwSt. '+eur(netto)+' · Rohgewinn <strong>'+eur(Math.round(netto*100)/100-Math.round(r.we*100)/100)+'</strong>'+(g.k!=='Softdrinks und Säfte'?' · Ist-Faktor '+f1(ist):'')+'</p>'+
   (fak?'<p style="margin:4px 0 0">Preisvorschlag mit Faktor '+fak+': <strong>'+eur(r.we*fak*UST_GETR)+'</strong> (auf der Karte: '+eur(g.vk)+')</p>':'')
   :'<p class="muted" style="margin:0">Noch nicht zu rechnen: erst die Zutaten mit dem Lager verbinden.</p>')+
  hin('Nicht gerechnet (nicht aus dem Lager)',r.ohne)+hin('Noch mit dem Lager verbinden',r.offen)+hin('Es fehlt',r.fehlt)+'</div>'}
function gkLagTxt(v){const l=v?LAG.find(x=>x.id===v):null;return v===0?'<span class="muted" style="font-size:.75rem">nicht aus dem Lager</span>':l?'<span class="muted" style="font-size:.75rem">Lager: '+esc(l.n+(l.geb?' ('+l.geb+')':''))+'</span>':'<span class="chip warn">Lager: noch offen</span>'}
function gkLagSel(v,g,j){const l=v?LAG.find(x=>x.id===v):null;
 return '<label style="display:block;margin:6px 0 8px">Aus dem Lager<select data-gklag="1" data-id="'+g.id+'" data-j="'+(j==null?'':j)+'">'+
  '<option value=""'+(v==null||(v&&!l)?' selected':'')+'>noch offen</option><option value="0"'+(v===0?' selected':'')+'>nicht aus dem Lager (z. B. Eis, Garnitur, Salz)</option>'+
  LAG.map(x=>'<option value="'+x.id+'"'+(x.id===v?' selected':'')+'>'+esc(x.n+(x.geb?' ('+x.geb+')':''))+'</option>').join('')+'</select></label>'}
function lagEkHint(l){const i=lagInh(l),n=lagEkN(l);return '<br><span class="muted" style="font-size:.75rem">'+(n!=null&&i?'ohne MwSt.: '+(i.st>1?eur(n/i.st)+' je Flasche · ':'')+(n/i.st/i.cl).toFixed(3).replace('.',',')+' € je cl':'')+(l.stand?(n!=null&&i?' · ':'')+'Stand '+esc(l.stand):'')+'</span>'+(l.pst?' <span class="chip warn">'+esc(l.pst)+'</span>':'')}
function vBar(){const ed=barEdit(),th=barTheke(),t=S.bt||'karte';
 return '<div class="wrap"><div class="crumb"><button class="link" data-act="bereich" data-b="bg">Bar und Gastronomie</button> › Getränke</div><h1>Getränke: Karte, Rezepte, Lager</h1>'+
 '<p class="sub">Die Rezepte stehen hier, damit niemand sie auswendig wissen muss. Jedes Rezept lässt sich sofort drucken, auch wenn der Zettel an der Theke wieder weg ist. '+(ed?'Getränke anlegen, ändern und löschen können die Leute aus Bar und Gastronomie und Finanzen.':th?'Du kannst den Bestand zählen, Fehlbestand auf die Einkaufsliste setzen und neue Getränke mit Rezept anlegen. Bestehende Getränke ändern die Leute aus Bar und Gastronomie.':'Ändern können die Leute aus Bar und Gastronomie.')+'</p>'+
 '<div class="row"><button class="'+(t==='karte'?'primary':'')+'" data-act="bt" data-t="karte" aria-pressed="'+(t==='karte')+'">Karte und Rezepte</button>'+(wz()||th||ed?'<button class="'+(t==='lager'?'primary':'')+'" data-act="bt" data-t="lager" aria-pressed="'+(t==='lager')+'">Lager</button>':'')+''+(ed?'<button class="'+(t==='kalk'?'primary':'')+'" data-act="bt" data-t="kalk" aria-pressed="'+(t==='kalk')+'">Kalkulation</button><button class="'+(t==='betrieb'?'primary':'')+'" data-act="bt" data-t="betrieb" aria-pressed="'+(t==='betrieb')+'">Betrieb & Hygiene</button>':'')+'</div>'+
 (t==='lager'&&(wz()||th||ed)?barLager(ed):t==='kalk'&&ed?barKalk():t==='betrieb'&&ed?vGastroBetrieb():barKarte(ed))+'</div>'}
function barKarte(ed){let h='<div class="row" style="margin:12px 0"><button class="primary" data-act="bardruck" data-d="alle">Alle Rezepte drucken</button><button data-act="bardruck" data-d="karte">Getränkekarte drucken</button>'+(ed||barTheke()?'<button data-act="form" data-f="gkneu">Neues Getränk</button>':'')+'</div>';
 if((ed||barTheke())&&S.form==='gkneu')h+=gkForm(null);
 BKAT.concat([...new Set(GK.map(g=>g.k))].filter(k=>!BKAT.includes(k))).forEach(k=>{const gs=GK.filter(g=>g.k===k);if(!gs.length)return;
  h+='<h2>'+esc(k)+' <span class="muted" style="font-size:.875rem;font-weight:400">('+gs.length+')</span></h2>'+gs.map(g=>gkHtml(g,ed||(barTheke()&&g.von===S.me))).join('')});
 if(ed||barTheke())h+='<datalist id="gk-liste">'+[...new Set(GK.flatMap(g=>g.z.map(z=>z.n)).concat(LAG.map(l=>l.n)))].map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>';
 return h}
function gkHtml(g,ed){const f=S.form,rz=!BOHNE.includes(g.k),be=barEdit();
 return '<details class="panel" style="margin-bottom:8px"'+(S.gkOffen===g.id?' open':'')+'><summary><strong>'+gkKopf(g)+'</strong>'+(g.m?' · '+esc(g.m):'')+' · '+eur(g.vk)+(g.z.length?' · <span class="chip">Rezept</span>':'')+'</summary>'+
  (g.b?'<p class="muted" style="margin:8px 0 0">Auf der Karte: '+esc(g.b)+'</p>':'')+
  (!rz&&be?'<p class="row" style="margin:8px 0 0">'+gkLagTxt(g.lag)+'<button class="small" data-act="form" data-f="gkl'+g.id+'">Lager-Produkt wählen</button></p>'+(f==='gkl'+g.id?gkLagSel(g.lag,g,null):''):'')+
  (!rz?'':g.z.length?'<p style="margin:10px 0 4px"><strong>Rezept</strong></p><ul class="list">'+g.z.map((z,j)=>'<li class="row" style="justify-content:space-between"><span>'+esc(zTxt(z))+(z.m?'':' <span class="muted">· Menge noch offen</span>')+(be?'<br>'+gkLagTxt(z.lag):'')+'</span><span class="row">'+(be?'<button class="small" data-act="form" data-f="gkl'+g.id+'-'+j+'">Lager-Produkt</button>':'')+(ed?'<button class="small" data-act="gkzdel" data-id="'+g.id+'" data-j="'+j+'">Entfernen</button>':'')+'</span></li>'+(be&&f==='gkl'+g.id+'-'+j?'<li style="display:block">'+gkLagSel(z.lag,g,j)+'</li>':'')).join('')+'</ul>':'<p class="muted" style="margin:8px 0 0">Kein Rezept eingetragen.</p>')+
  (g.zub?'<p style="margin:10px 0 4px"><strong>Zubereitung</strong></p><p style="margin:0;white-space:pre-line">'+esc(g.zub)+'</p>':'')+
  (g.hin?'<p class="muted" style="margin:8px 0 0">'+esc(g.hin)+'</p>':'')+
  (be?gkKalkHtml(g):'')+
  (ed&&rz?'<form class="inline" data-form="gkz" data-id="'+g.id+'" style="margin-top:8px"><label class="grow">Zutat<input id="gkz-n-'+g.id+'" required list="gk-liste" placeholder="z. B. Limettensaft"></label><label>Menge<input id="gkz-m-'+g.id+'" type="number" step="0.5" min="0" style="width:80px"></label><label>Einheit<select id="gkz-e-'+g.id+'">'+['cl','ml','Stück','TL','Spritzer'].map(x=>'<option>'+x+'</option>').join('')+'</select></label><button>Zutat dazu</button></form>':'')+
  '<div class="row" style="margin-top:10px">'+(rz?'<button class="small primary" data-act="bardruck" data-d="'+g.id+'">Rezept drucken</button>':'')+(ed?'<button class="small" data-act="form" data-f="gk'+g.id+'">Ändern</button><button class="small" data-act="form" data-f="gkdel'+g.id+'">Löschen</button>':'')+'</div>'+
  (ed&&f==='gk'+g.id?gkForm(g):'')+
  (ed&&f==='gkdel'+g.id?'<div class="box" style="margin-top:10px"><p style="margin:0 0 8px"><strong>„'+esc(g.n)+'“ von der Karte löschen?</strong> Das Rezept ist dann auch weg.</p><div class="row"><button class="primary" data-act="gkdel" data-id="'+g.id+'">Ja, löschen</button><button data-act="form" data-f="gkdel'+g.id+'">Abbrechen</button></div></div>':'')+
  '</details>'}
function gkForm(g){const x=g||{n:'',k:'Cocktails',m:'',vk:'',b:'',zub:'',hin:'',zs:''},p=g?g.id:'neu';
 return '<form class="panel" data-form="gk" data-id="'+(g?g.id:'')+'" style="margin:10px 0"><p style="margin:0 0 8px"><strong>'+(g?'Getränk ändern':'Neues Getränk')+'</strong></p><div class="row" style="align-items:flex-end">'+
 '<label class="grow">Name<input id="gk-n-'+p+'" required value="'+esc(x.n)+'" placeholder="z. B. Aperol Spritz"></label>'+
 '<label>Art<select id="gk-k-'+p+'">'+BKAT.map(k=>'<option'+(k===x.k?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'+
 '<label>Menge<input id="gk-m-'+p+'" value="'+esc(x.m)+'" placeholder="z. B. 0,3 l" style="width:100px"></label>'+
 '<label>Preis auf der Karte (€)<input id="gk-vk-'+p+'" type="number" step="0.01" min="0" required value="'+esc(x.vk)+'" style="width:110px"></label></div>'+
 '<p class="muted" style="font-size:.8125rem;margin:4px 0 8px">Den Preis legt ihr hier für die Karte fest. Einen Vorschlag aus Wareneinsatz × Faktor zeigt die Kalkulation beim Getränk.</p>'+
 '<label>Text auf der Karte<input id="gk-b-'+p+'" value="'+esc(x.b)+'" placeholder="z. B. Aperol, Prosecco, Soda, Orange"></label>'+
 '<label>Zubereitung<textarea id="gk-zub-'+p+'" rows="3" placeholder="z. B. Glas mit Eis füllen, Spirituose dazu, auffüllen, garnieren.">'+esc(x.zub)+'</textarea></label>'+
 '<div class="row" style="align-items:flex-end"><label class="grow">Hinweis<input id="gk-hin-'+p+'" value="'+esc(x.hin)+'" placeholder="z. B. Mit Absolut +1,00 €"></label><label>Zusatzstoffe (Nummern)<input id="gk-zs-'+p+'" value="'+esc(x.zs)+'" placeholder="z. B. 2,11" style="width:110px"></label></div>'+
 '<div class="row" style="margin-top:8px"><button class="primary">'+(g?'Speichern':'Getränk anlegen')+'</button><button type="button" data-act="form" data-f="'+(g?'gk'+g.id:'gkneu')+'">Abbrechen</button></div>'+(g?'':'<p class="muted" style="font-size:.8125rem;margin:8px 0 0">Die Zutaten trägst du danach beim Getränk ein. Wareneinsatz und Rohgewinn rechnet die App dann selbst.</p>')+'</form>'}
// Reiter „Kalkulation“: alle Getränke auf einen Blick, ersetzt die Tabelle „Kalkulation Getränke“; sehen Bar und Gastronomie und Finanzen
function barKalk(){const f1=x=>x.toFixed(1).replace('.',','),SD='Softdrinks und Säfte';
 let h='<p class="sub" style="margin-top:12px">Gerechnet wird wie in der bisherigen Tabelle „Kalkulation Getränke“, ohne Mehrwertsteuer, weil der Verein in der Gastronomie umsatzsteuerpflichtig ist. <strong>Wareneinsatz:</strong> Einkaufspreis aus dem Lager je cl mal Menge im Rezept. <strong>Ist-Faktor:</strong> Kartenpreis ohne MwSt. geteilt durch Wareneinsatz. <strong>Vorschlag:</strong> Wareneinsatz × Faktor × 1,19. Faktor 5 bei Cocktails, Longdrinks, Shots, Specials, Wein und Sekt; bei Bier nur der Ist-Faktor, bei Softdrinks keiner. Eis und Garnitur werden nicht gerechnet. Was ein Getränk enthält und woher es im Lager kommt, steht beim Getränk unter „Karte und Rezepte“.</p>';
 BKAT.concat([...new Set(GK.map(g=>g.k))].filter(k=>!BKAT.includes(k))).forEach(k=>{const gs=GK.filter(g=>g.k===k),fak=KFAK[k];if(!gs.length)return;
  h+='<h2>'+esc(k)+(fak?' <span class="muted" style="font-size:.875rem;font-weight:400">(Faktor '+fak+')</span>':'')+'</h2><section class="panel"><div class="scroll"><table><thead><tr><th>Getränk</th><th>Wareneinsatz</th><th>Karte</th><th>Rohgewinn</th>'+(k!==SD?'<th>Ist-Faktor</th>':'')+(fak?'<th>Vorschlag</th>':'')+'<th>Hinweis</th></tr></thead><tbody>'+
  gs.map(g=>{const r=gkKalk(g),n=g.vk/UST_GETR,ok=r.n>0&&r.we>0,ist=ok?n/r.we:0;
   return '<tr><td>'+gkKopf(g)+(g.m?' <span class="muted">'+esc(g.m)+'</span>':'')+'</td><td>'+(ok?eur(r.we):'–')+'</td><td>'+eur(g.vk)+'</td><td>'+(ok?eur(n-r.we):'–')+'</td>'+
    (k!==SD?'<td>'+(!ok?'–':fak&&ist<fak?'<span class="chip warn">'+f1(ist)+'</span>':f1(ist))+'</td>':'')+(fak?'<td>'+(ok?eur(r.we*fak*UST_GETR):'–')+'</td>':'')+
    '<td>'+(r.fehlt.length?'<span class="chip warn">Preis oder Menge fehlt</span> ':r.n>0&&!(r.we>0)?'<span class="chip warn">Einkaufspreis fehlt</span> ':'')+(r.offen.length?'<span class="chip">'+r.offen.length+' noch mit dem Lager verbinden</span>':'')+'</td></tr>'}).join('')+'</tbody></table></div></section>'});
 return h}
function barLager(ed){const fehl=LAG.filter(l=>lagFehl(l)>0),ohne=LAG.filter(l=>l.soll==='').length;
 let h='<p class="sub" style="margin-top:12px">Nach dem Abend oder vor dem Einkauf zählen und bei „Ist“ eintragen. Was unter „Soll“ liegt, steht automatisch auf der Einkaufsliste und verschwindet dort, sobald wieder genug da ist. Zuletzt gezählt: '+esc(lagGez||'noch nie')+'.'+(ed?' Den Einkaufspreis je Einheit (Flasche, Kiste, Packung) sehen nur Bar und Gastronomie und Finanzen. Gerechnet wird ohne Mehrwertsteuer, weil der Verein in der Gastronomie umsatzsteuerpflichtig ist. Die Preise kommen aus der Kalkulationstabelle vom 29.10.2026 und sind recherchiert (Prospekte, Online-Preise): vor dem Einkauf beim Händler bestätigen. Wer einen Preis ändert, setzt den Stand auf heute.':'')+' <span class="nurentw">Nur im Entwurf</span> Die Zählstände sind erfunden.</p>'+
 '<div class="row" style="margin-bottom:10px"><span class="chip'+(fehl.length?' warn':' ok')+'">'+(fehl.length?fehl.length+' Produkte unter Soll stehen auf der Einkaufsliste':'Alles über Soll')+'</span>'+(zg()==='einsatz'?'':'<button class="small" data-act="nav" data-v="einkauf">Zur Einkaufsliste</button>')+(ohne?'<span class="chip warn">'+ohne+' ohne Soll</span>':'')+'</div>'+
 // Freie Dinge ohne Lager-Produkt (z. B. Strohhalme, Gläser, Untersetzer) direkt auf die Einkaufsliste
 '<form class="inline panel" data-form="lagfrei" style="margin-bottom:10px"><label class="grow">Etwas anderes auf die Einkaufsliste<input id="lf-n" required placeholder="z. B. Strohhalme, Gläser, Untersetzer"></label><label>Menge<input id="lf-m" type="number" min="1" value="1" style="width:80px"></label><button>Auf die Einkaufsliste</button></form>'+
 (ed?lagNeuForm():'')+
 '<div class="scroll"><table><thead><tr><th>Produkt</th><th>Gebinde</th><th>Lieferant</th>'+(ed?'<th>Einkauf je Einheit</th>':'')+'<th>Soll</th><th>Ist</th><th>Fehlt</th>'+(ed?'<td></td>':'')+'</tr></thead><tbody>'+
 LAG.map(l=>{const f=lagFehl(l);return '<tr><td>'+esc(l.n)+'</td><td>'+esc(l.geb)+'</td><td>'+esc(l.lf)+'</td>'+(ed?'<td style="white-space:nowrap"><input type="number" min="0" step="0.01" style="width:80px" data-lag="ek" data-id="'+l.id+'" value="'+esc(l.ek==null?'':l.ek)+'" aria-label="Einkaufspreis '+esc(l.n)+'"> € <select data-lag="st" data-id="'+l.id+'" aria-label="Preis mit oder ohne MwSt. '+esc(l.n)+'"><option value="brutto"'+(l.st!=='netto'?' selected':'')+'>mit MwSt.</option><option value="netto"'+(l.st==='netto'?' selected':'')+'>ohne MwSt.</option></select>'+lagEkHint(l)+'</td>':'')+'<td>'+(ed?'<input type="number" min="0" style="width:70px" data-lag="soll" data-id="'+l.id+'" value="'+esc(l.soll)+'" aria-label="Soll '+esc(l.n)+'">':esc(l.soll))+'</td><td><input type="number" min="0" style="width:70px" data-lag="ist" data-id="'+l.id+'" value="'+esc(l.ist)+'" aria-label="Ist '+esc(l.n)+'"></td><td>'+(f===null?'<span class="muted">–</span>':f>0?'<strong>'+f+' '+esc(l.e)+'</strong>':'<span class="chip ok">reicht</span>')+'</td>'+(ed?'<td><button class="small" data-act="lagdel" data-id="'+l.id+'">Entfernen</button></td>':'')+'</tr>'}).join('')+'</tbody></table></div>';
 return h}
// Neues Produkt im Lager (nur Bar und Gastronomie und Finanzen); steht oben im Reiter Lager
function lagNeuForm(){return '<form class="inline panel" data-form="lag" style="margin-bottom:10px"><label class="grow">Neues Produkt<input id="lag-n" required placeholder="z. B. Aperol"></label><label>Gebinde<input id="lag-g" placeholder="z. B. 0,7 l" style="width:100px"></label><label>Lieferant<input id="lag-l" style="width:120px"></label><label>Einkauf je Einheit (€)<input id="lag-ek" type="number" min="0" step="0.01" style="width:90px"></label><label>Preis<select id="lag-st"><option value="brutto">mit MwSt.</option><option value="netto">ohne MwSt.</option></select></label><label>Soll<input id="lag-s" type="number" min="0" style="width:70px"></label><label>Einheit<select id="lag-e"><option>Flaschen</option><option>Kisten</option><option>Packungen</option></select></label><button>Dazu</button></form>'}
// Unter Soll automatisch auf die Einkaufsliste: je Lager-Produkt ein Eintrag (quelle Bar), Menge = Fehlbestand; reicht der Bestand, verschwindet er
function lagSync(l,von,am){const i=EK.findIndex(x=>x.quelle==='Bar'&&x.lag===l.id),f=lagFehl(l);
 if(f>0){const n=l.n+(l.geb?' ('+l.geb+')':''),g='Bar: unter Soll'+(l.lf?' · bei '+l.lf:'');if(i>=0)Object.assign(EK[i],{n,m:f,e:l.e,grund:g});else EK.push({id:ekId++,lag:l.id,n,m:f,e:l.e,grund:g,quelle:'Bar',o:'',von,am:am||now().split(',')[0]})}
 else if(i>=0)EK.splice(i,1)}
function rzHtml(g){return '<div class="rz"><h2>'+esc(g.n)+'</h2><p style="margin:0 0 6px">'+esc(g.k)+(g.m?' · '+esc(g.m):'')+' · '+eur(g.vk)+'</p>'+(g.z.length?'<ul>'+g.z.map(z=>'<li>'+esc(zTxt(z))+'</li>').join('')+'</ul>':'<p>Kein Rezept eingetragen.</p>')+(g.zub?'<p style="white-space:pre-line;margin:0 0 4px">'+esc(g.zub)+'</p>':'')+(g.hin?'<p style="margin:0">'+esc(g.hin)+'</p>':'')+'</div>'}
function vBarDruck(){const d=S.bd,one=d!=='alle'&&d!=='karte'?gkG(d):null;
 let h='<div class="wrap zettel"><div class="row noprint" style="margin-bottom:12px"><button class="primary" onclick="window.print()">Drucken</button><button data-act="nav" data-v="bar">Zurück</button><span class="muted" style="font-size:.8125rem">'+(d==='karte'?'Die Karte für die Gäste. Die Zusatzstoff-Angaben stammen aus der Excel-Datei und sind noch nicht geprüft.':'Für die Theke. Ist der Zettel weg: einfach neu drucken.')+'</span></div>';
 if(d==='karte'){h+='<h1>Getränkekarte</h1>'+BKAT.map(k=>{const gs=GK.filter(g=>g.k===k);return gs.length?'<h2>'+esc(k)+'</h2><table style="width:100%;border-collapse:collapse">'+gs.map(g=>'<tr><td>'+gkKopf(g)+(g.b?'<br><span style="font-size:.75rem">'+esc(g.b)+'</span>':'')+(g.hin?'<br><span style="font-size:.75rem">'+esc(g.hin)+'</span>':'')+'</td><td style="white-space:nowrap">'+esc(g.m)+'</td><td style="white-space:nowrap;text-align:right">'+eur(g.vk)+'</td></tr>').join('')+'</table>':''}).join('');
  const nums=[...new Set(GK.flatMap(g=>g.zs?g.zs.split(','):[]))].map(Number).filter(n=>n).sort((a,b)=>a-b);
  if(nums.length)h+='<h2>Zusatzstoffe</h2><p style="font-size:.75rem">'+nums.map(n=>n+' '+esc(ZS[n]||'')).join(' · ')+'</p>'}
 else{const gs=one?[one]:GK.filter(g=>g.z.length);h+=(one?'':'<h1>Rezepte</h1>')+gs.map(rzHtml).join('')}
 return h+'</div>'}
