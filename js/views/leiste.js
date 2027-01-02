// Leiste „Alles zu dieser Veranstaltung“ (Özkan 29.12.2026, Vorbild: Menü zu einem Event). Oben auf jeder Seite zur Veranstaltung gleich:
// Aufgaben, Team, Deal, Kasse, GEMA, Webseite, jeweils mit Stand. Jede Person sieht nur die Felder, die sie auch öffnen darf.
// Team, Kasse, GEMA und Webseite haben eine eigene Ansicht je Veranstaltung (S.view 'evteil', S.et). Ersetzt den Kasten „Auf einen Blick“.
const lsVg=e=>{const L=A.filter(x=>!x.parent&&x.ev===e.i&&x.gageUeb==null&&!x.kasse);return L.find(x=>A.some(k=>k.parent===x.id))||L[0]||null};
const lsTitel=e=>{const p=lsVg(e);return p&&canSee(p.b)?p.t:e.t};
const lsBel=e=>BEL.filter(b=>b.st!=='ersetzt'&&b.teile.some(t=>t.va===vaId(e)));
// Stand der Foodtruck-Anfrage zu dieser Veranstaltung (Özkan 29.12.2026): Einzelheiten sieht nur der Foodtruck, den Stand alle auf dieser Seite
function lsFt(e){const p=lsVg(e),f=p&&!modAus('ft')&&E.filter(x=>x.b==='ft'&&x!==e&&x.anf===p.id).pop();return !f?'':f.weg||f.st==='abgesagt'?(f.antwVon?'abgesagt':''):f.st==='angefragt'?'angefragt':'zugesagt'}
function leisteTeile(e){const r=[],par=lsVg(e),va=e.cal==='va',v=va?vaId(e):null,ft=e.b==='ft'&&!modAus('ft')&&canFt();
 if(par&&canSee(par.b)&&!modAus(par.b)){const au=A.filter(x=>x.parent===par.id&&x.fs!=='abgesagt'&&!isEinsatz(x)&&open(x)),bl=au.filter(x=>x.blk).length;
  r.push({k:'auf',t:'Aufgaben',s:au.length?au.length+' offen'+(bl?', '+bl+' blockiert':''):lsFt(e)==='angefragt'?'wartet auf Foodtruck':'alles erledigt',c:au.length||lsFt(e)==='angefragt'?'w':'g'});
  if(pbHtml(par)){const g=pbGruppen(par),fe=g.reduce((s,x)=>s+x.fehlt,0),an=g.reduce((s,x)=>s+x.angN,0);r.push({k:'team',t:'Team',s:!g.length?'nichts geplant':fe?fe+(fe===1?' Platz frei':' Plätze frei'):an?'Zusage offen':'besetzt',c:!g.length?'':fe||an?'w':'g'})}}
 if(ft)r.push({k:'ft',t:'Speisekarte',s:'mit Einkauf und Kasse',c:''});
 if((va||e.miete)&&e.b!=='ft'&&canDeal(e)){const d=DEAL[e.i],ae=d&&d.vstat==='unterschrieben'&&vtAend(e,d).length;
  r.push({k:'deal',t:'Deal',s:!d?'fehlt noch':ae?'geändert seit Unterschrift':d.vstat==='unterschrieben'?'unterschrieben':d.vstat==='keiner'?'kein Vertrag':VSTAT[d.vstat],c:!d||ae?'w':d.vstat==='unterschrieben'?'g':''})}
 if(va&&!ft&&VERANST.includes(v)&&kDarf(v)){const k=KASSE[v];r.push({k:'kasse',t:'Kasse',s:k&&k.fertig?'abgerechnet':KKEINE[v]?'keine Kasse':e.d>HEUTE?'nach dem Abend':'noch offen',c:k&&k.fertig?'g':!KKEINE[v]&&e.d<=HEUTE?'w':''})}
 if(va&&VD[v]&&VERANST.includes(v)&&(darfIn('va')||darfIn('fi'))){const x=VD[v];r.push({k:'gema',t:'GEMA',s:!x.gema||vaAbg(v)?'nicht nötig':x.setlist==='eingereicht'?'eingereicht':x.setlist==='da'?'Setlist liegt vor':x.setlist==='angefordert'?'Setlist angefordert':'Setlist offen',c:!x.gema||vaAbg(v)?'':x.setlist==='eingereicht'?'g':'w'})}
 if((va&&par&&canSee(par.b)||va&&canWeb())&&(e.web||!webAbg(e)))r.push({k:'web',t:'Webseite',s:e.web&&webAbg(e)?'abgesagt':e.web?(webFehlt(e).length?'unvollständig':'online'):'noch nicht drauf',c:e.web&&!webFehlt(e).length?'g':'w'});
 return r}
function leisteHtml(e,aktiv){const L=leisteTeile(e),fs=lsFt(e);
 const kf=e.von?konflikte().filter(p=>p.some(x=>x.o===e.o&&ueberlapp(x,e))):[];
 return '<p class="muted ls-kopf">'+fd(e.d)+(e.von?', '+zeitE(e)+' Uhr':'')+' · '+(e.o?esc(e.o):'noch kein Raum eingetragen')+(kf.length?' <span class="chip warn">Raum doppelt belegt</span>'+ausnHtml(kf[0]):'')+(fs?' <span class="chip '+(fs==='zugesagt'?'ok':'warn')+'">Foodtruck: '+fs+(fs==='angefragt'?', noch keine Antwort':'')+'</span>':'')+'</p>'+
  (L.length>1?'<nav class="ls" style="--n:'+L.length+'" aria-label="Alles zu dieser Veranstaltung">'+L.map(x=>'<button data-act="leiste" data-ev="'+e.i+'" data-z="'+x.k+'"'+(x.k===aktiv?' aria-current="page"':'')+'><strong>'+x.t+'</strong><span class="'+x.c+'">'+esc(x.s)+'</span></button>').join('')+'</nav>':'')}
// Wechsel in der Leiste: Der Weg zurück (Brotkrumen) bleibt der, über den man zur Veranstaltung gekommen ist
function leisteGeh(e,z){if(!e||!leisteTeile(e).some(x=>x.k===z))return;const par=lsVg(e);
 let von={aufgabe:S.aufVon,deal:S.dealVon,evteil:S.etVon}[S.view];if(von&&(von.v==='evteil'||(von.v==='deal'&&von.ev===e.i)||(von.v==='aufgabe'&&par&&von.a===par.id)))von=undefined;
 S.aufVon=S.dealVon=S.etVon=von;S.form='';perPfad=true;
 if(z==='auf')go('aufgabe',{a:par.id});else if(z==='deal')go('deal',{ev:e.i});else if(z==='ft')go('foodtruck',{ftv:e.i});
 else{if(z==='web'&&canWeb()&&(e.web||evKommt(e)))S.webEd=e.i;go('evteil',{ev:e.i,et:z,a:par?par.id:S.a})}}
function vEvTeil(){const e=E[S.ev],z=S.et;if(!e||!leisteTeile(e).some(x=>x.k===z))return '<div class="wrap"><h1>Hier gibt es nichts zu sehen</h1><p>Diese Seite gibt es nicht mehr, oder sie gehört zu einem Bereich, in dem du nicht mitmachst.</p><button data-act="nav" data-v="start">Zu den Aufgaben</button></div>';
 const par=lsVg(e),v=e.cal==='va'?vaId(e):'',i=VERANST.indexOf(v);let h='<div class="wrap"><div class="crumb">'+vonCrumb(S.etVon,par&&canSee(par.b)?par.b:null)+'</div><h1>'+esc(lsTitel(e))+'</h1>'+leisteHtml(e,z);
 if(z==='team')h+=pbHtml(par);
 if(z==='web')h+='<section class="panel"><h2 style="margin-top:0">Webseite</h2><div class="chips">'+webChip(e)+'</div>'+webForm(e)+'</section>';
 if(z==='gema')h+='<section class="panel"><h2 style="margin-top:0">GEMA und KSK</h2>'+gemaFelder(v)+'</section>';
 if(z==='kasse'){const k=KASSE[v];h+=(k&&k.fertig)||S.kasse===v||KKEINE[v]?kasseHtml(v):'<section class="panel"><h2 style="margin-top:0">Kasse</h2>'+(e.d>HEUTE?'<p>Die Kasse wird nach dem Abend abgerechnet. Den Abendzettel zum Mitzählen kannst du jetzt schon drucken.</p>':'')+'<p class="row"><button class="'+(e.d>HEUTE?'':'primary')+'" data-act="kopen" data-va="'+i+'">Kasse abrechnen (Zählprotokoll)</button>'+(darfIn('fi')?'<button data-act="kkeine" data-vn="'+esc(v)+'">Es gab keine Kasse</button>':'')+'<button data-act="zettel" data-va="'+i+'">Abendzettel drucken</button></p></section>';
  const B=lsBel(e),zp=B.filter(belOffen).length,oq=B.filter(b=>!b.datei&&!b.eap).length;h+='<section class="panel"><h2 style="margin-top:0">Belege</h2><p>'+(B.length?B.length+(B.length===1?' Beleg':' Belege')+(zp?', '+zp+' noch offen':', alle geprüft')+(oq?', '+oq+' ohne Quittung':'')+'.':'Noch keine Belege.')+'</p>'+(darfIn('fi')?'<button data-act="bereich" data-b="fi" data-t="geld">Zu Finanzen: Geld</button>':'')+'</section>'}
 return h+'</div>'}
