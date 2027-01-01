// Ansicht: runde
// Absage in dieser Woche (Montag bis Sonntag)? Der Tag steht im Verlauf der Aufgabe, ohne Eintrag zählt die Frist (01.01.2027)
function absWoche(a){const l=(a.log||[]).find(x=>/abgesagt|^Entfällt/i.test(x.t)),m=l&&/^(\d\d)\.(\d\d)\.(\d{4})?/.exec(l.am||''),d=m?(m[3]||HEUTE.slice(0,4))+'-'+m[2]+'-'+m[1]:a.frist||'',mo=dPlus(HEUTE,-((new Date(HEUTE+'T12:00').getDay()+6)%7));return d>=mo&&d<=dPlus(mo,6)}
function vRunde(){const op=A.filter(open);const sec=(t,arr,f)=>'<section class="panel"><h3>'+t+' ('+arr.length+')</h3>'+(arr.length?'<ul class="list">'+arr.slice(0,5).map(f).join('')+'</ul>'+(arr.length>5?'<details><summary class="muted" style="font-size:.875rem;padding:6px 0">Weitere '+(arr.length-5)+' zeigen</summary><ul class="list">'+arr.slice(5).map(f).join('')+'</ul></details>':''):'<p class="muted">Nichts.</p>')+'</section>';
 const vis=a=>canSee(a.b);
 // „Was hängt gerade?“: was liegen bleibt, für alle sichtbar (keine besondere Rolle, die das auffängt)
 const haengt=op.filter(vis).filter(a=>over(a)||a.blk||(ohneP(a)&&a.frist&&a.frist<=dPlus(HEUTE,3))).sort((x,y)=>(x.frist||'9').localeCompare(y.frist||'9'));
 let h='<div class="wrap"><h1>Büro-Runde</h1><p class="sub">Für Montag, 23.11., 10 Uhr. Die App sammelt das von selbst.</p>'+
  '<section class="panel" style="margin-top:14px"><h3>Was hängt gerade? ('+haengt.length+')</h3><p class="muted" style="font-size:.8125rem;margin-top:0">Hier sammelt die App, was liegen bleibt: überfällig, bald fällig und noch niemand dran oder blockiert. Wer kann, nimmt sich etwas.</p>'+
  (haengt.length?'<ul class="list">'+haengt.slice(0,8).map(a=>aItem(a,true)).join('')+'</ul>'+(haengt.length>8?'<details><summary class="muted" style="font-size:.875rem;padding:6px 0">Weitere '+(haengt.length-8)+' zeigen</summary><ul class="list">'+haengt.slice(8).map(a=>aItem(a,true)).join('')+'</ul></details>':''):'<p class="muted">Gerade hängt nichts.</p>')+'</section>'+prRundeHtml()+dauerHtml()+'<div class="cols" style="margin-top:14px">';
 h+=sec('Absagen dieser Woche',A.filter(a=>a.fs==='abgesagt'&&absWoche(a)).filter(vis),a=>'<li><div class="main"><button class="go" data-act="aufgabe" data-id="'+a.id+'">'+esc(a.t)+'</button><div class="muted" style="font-size:.8125rem">'+esc(bb(a.b).name)+' · '+esc(pn(a.p))+(a.grund?' · Grund: '+esc(a.grund):'')+'</div></div></li>');
 h+=sec('Noch frei',op.filter(ohneP).filter(vis),a=>aItem(a,true));
 h+=sec('KI-Entwürfe noch zu prüfen',KIPL().filter(k=>k.stand==='zu prüfen'&&canSee(k.b)),k=>'<li><div class="main"><button class="link" data-act="nav" data-v="kiprot">'+esc(k.t)+'</button><div class="muted" style="font-size:.8125rem">'+esc(bb(k.b).name)+' · '+esc(k.am)+' Uhr</div></div></li>');
 h+=sec('Bereiche ohne Zuständige',bDa().filter(b=>!M.some(m=>m.b===b.id&&m.status==='aktiv'&&m.r==='zuständig')),b=>'<li><button class="link" data-act="bereich" data-b="'+b.id+'">'+esc(b.name)+'</button></li>');
 const req=M.filter(m=>m.status==='angefragt');
 h+=sec('Beitrittsanfragen (sensible Bereiche)',req,m=>'<li><div class="main">'+esc(pn(m.p))+' möchte zu <strong>'+esc(bb(m.b).name)+'</strong>'+(m.r==='Vertretung'?' (als Vertretung)':'')+'</div>'+(festAdm()?'<button class="small primary" data-act="bestaetigen" data-b="'+m.b+'" data-p="'+m.p+'">Bestätigen</button>':'<span class="muted" style="font-size:.8125rem">'+esc(festWer())+' bestätigt</span>')+'</li>');
 const k=konflikte();
 h+=sec('Mögliche Doppelbelegungen',k,p=>'<li>'+fd(p[0].d)+', '+esc(p[0].o)+': '+esc(ohneRaum(p[0]))+' / '+esc(ohneRaum(p[1]))+ausnHtml(p)+'</li>');
 return h+'</div></div>'}
