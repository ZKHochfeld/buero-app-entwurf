// Breiten-Prüfung (M07, 23.12.2026): Öffnet jede Seite in einem unsichtbaren Rahmen bei mehreren Breiten und meldet alles, was rechts herausragt.
// Start im Browser: (0,eval)(await (await fetch('pruefung/breite-pruefen.js')).text()) – danach window.BP lesen, sobald BP.fertig wahr ist.
(async () => {
  const BP = window.BP = { fertig: false, seiten: 0, gemessen: 0, zuBreit: {} }, opt = window.BP_OPT || {};
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;height:900px;border:0;visibility:hidden';
  f.src = location.pathname; document.body.append(f); await new Promise(r => f.onload = r);
  const W = f.contentWindow, D = f.contentDocument, ev = t => W.eval(t);
  if (opt.css) { const s = D.createElement('style'); s.textContent = opt.css; D.head.append(s) }
  W.lauf = t => W.eval(t);
  for (const wer of opt.wer || ['alex', 'nele']) {
    ev(`S.me='${wer}';go('start')`);
    const ziele = ev(`(()=>{const s=[];Object.keys(VON_N).forEach(v=>s.push([v,"go('"+v+"')"]));
      B.forEach(b=>{go('bereich',{b:b.id});const t=[...document.querySelectorAll('#app [data-act="tab"]')].map(x=>x.dataset.t);(t.length?t:['']).forEach(x=>s.push(['bereich '+b.id+' '+x,"go('bereich',{b:'"+b.id+"'"+(x?",tab:'"+x+"'":"")+"})"]))});
      E.forEach(e=>{if(canDeal(e))s.push(['deal '+e.i,"go('deal',{ev:"+e.i+"})"])});A.forEach(a=>s.push(['aufgabe '+a.id,"go('aufgabe',{a:"+a.id+"})"]));return s})()`);
    for (const [name, hin] of ziele) {
      try { ev(hin) } catch (e) { continue }
      BP.seiten++;
      D.querySelectorAll('#app details').forEach(d => d.open = true);
      for (const w of opt.breiten || [320, 360, 390, 412, 768, 1280]) {
        f.style.width = w + 'px'; const ist = D.documentElement.scrollWidth; BP.gemessen++;
        if (ist > w) {
          const raus = [...D.querySelectorAll('#app *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + .5 && !e.closest('.scroll') })
            .filter((e, i, L) => !L.some(x => x !== e && e.contains(x))).slice(0, 2).map(e => e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 30) + ' bis ' + Math.round(e.getBoundingClientRect().right));
          (BP.zuBreit[wer + ' ' + name] = BP.zuBreit[wer + ' ' + name] || []).push([w, ist, raus]);
        }
      }
      if (BP.seiten % 10 === 0) await new Promise(r => setTimeout(r));
    }
  }
  f.remove(); BP.fertig = true;
})();
