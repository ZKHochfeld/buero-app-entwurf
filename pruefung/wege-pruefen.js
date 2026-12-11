// Wege-Prüfung für den Klick-Entwurf (angelegt 07.12.2026 nach Özkans Fund:
// „einige Fehler, die wir auch mit dem Rollenspiel nicht gefunden haben").
//
// Was es tut: Es meldet sich nacheinander als Alex (Finanzen, sieht alles) und Mira an.
// Dann öffnet es jede Startseite: alle Menüseiten, jeden Bereich mit jedem Reiter,
// den Kalender in jedem Monat (Liste), jede „Deal und Vertrag"-Seite und jeden Vorgang.
// Auf jeder Seite klickt es jeden Link, der zu einer Aufgabe, einem Deal, einem
// Bereich oder einem Vertrag führt, und prüft den Pfad oben:
//   R1  Es gibt einen Pfad.
//   R2  Der Pfad beginnt dort, wo man herkam (z. B. „Kalender", „Bereiche › Vermietung").
//   R3  Im Pfad steht nirgends „Start".
//   R4  Das erste Stück des Pfads führt zurück zur Startseite.
//   R5  Die Zielseite hat eine Überschrift.
//   R6  Kein sichtbarer Link führt zu „Kein Zugriff“ (Sackgasse).
//   R7  Wer im Pfad zurückklickt, sieht dort wieder denselben Pfad-Anfang.
// Benutzen: index.html im Browser öffnen, diese Datei in die Konsole einfügen
// (oder Claude lässt sie laufen). Danach die Seite neu laden: Das Skript verändert
// den Zustand der App.
(() => {
  const NAMEN = ['alex', 'mira', 'nele']; // Nele = Thekenkraft (Zugang nur für Einsätze)
  const ZIELE = ['aufgabe', 'deal', 'bereich', 'vertrag', 'na']; // Klick-Arten
  const SEITEN = ['aufgabe', 'deal', 'bereich', 'vertrag', 'nachricht']; // Zielseiten
  const SEL = ZIELE.map(a => '[data-act="' + a + '"]').join(',');
  const fehler = [];
  let klicks = 0;

  const pfadStuecke = () => {
    const c = document.querySelector('#app .crumb');
    return c ? c.innerText.split('›').map(t => t.trim()).filter(Boolean) : null;
  };
  const schluessel = el => el.dataset.act + ':' + (el.dataset.id || el.dataset.ev || el.dataset.b || '');
  const finde = k => [...document.querySelectorAll('#app ' + SEL.split(',').join(',#app '))]
    .find(el => !el.closest('.crumb') && schluessel(el) === k);

  function startSeiten() {
    const s = [];
    Object.keys(VON_N).forEach(v => s.push({ name: VON_N[v], hin: () => go(v), v, erwartet: [VON_N[v]] }));
    [...new Set(E.map(e => e.d.slice(0, 7)))].sort().forEach(ym => s.push({
      name: 'Kalender ' + ym, v: 'kalender', erwartet: ['Kalender'],
      hin: () => go('kalender', { calView: 'liste', calM: { y: +ym.slice(0, 4), m: +ym.slice(5, 7) - 1 } })
    }));
    B.forEach(b => {
      go('bereiche'); go('bereich', { b: b.id });
      const tabs = [...document.querySelectorAll('#app [data-act="tab"]')].map(t => t.dataset.t);
      (tabs.length ? tabs : [undefined]).forEach(t => s.push({
        name: 'Bereich ' + b.name + (t ? ' / ' + t : ''), v: 'bereich', b: b.id,
        erwartet: zg() === 'einsatz' ? [b.name] : ['Bereiche', b.name], hin: () => { go('bereiche'); go('bereich', { b: b.id, tab: t }) }
      }));
    });
    E.forEach(e => { if (typeof canDeal === 'function' && canDeal(e)) s.push({
      name: 'Deal ' + e.t + ' (' + e.d + ')', v: 'deal', erwartet: ['Deal und Vertrag'],
      hin: () => { go('kalender'); go('deal', { ev: e.i }) }
    }) });
    A.filter(a => !a.parent).forEach(a => s.push({
      name: 'Vorgang ' + a.t, v: 'aufgabe', a: a.id, erwartet: [a.t],
      hin: () => { go('start'); go('aufgabe', { a: a.id }) }
    }));
    return s;
  }

  function pruefe(st) {
    st.hin();
    if (S.view !== st.v) return; // Seite für diese Person nicht erreichbar
    const ks = [...new Set([...document.querySelectorAll('#app ' + SEL.split(',').join(',#app '))]
      .filter(el => !el.closest('.crumb')).map(schluessel))];
    ks.forEach(k => {
      st.hin();
      const el = finde(k); if (!el) return;
      const txt = el.textContent.trim().slice(0, 60);
      el.click(); klicks++;
      const ziel = S.view, p = pfadStuecke();
      const melde = (r, was) => fehler.push({ person: S.me, von: st.name, klick: txt, landet: ziel, pfad: p ? p.join(' › ') : '(kein Pfad)', regel: r, was });
      if (!SEITEN.includes(ziel)) return; // z. B. Rückfrage „Vorgang anlegen?" im Kalender
      const h = document.querySelector('#app h1');
      if (h && /Kein Zugriff/.test(h.innerText)) { melde('R6', 'Link führt zu „Kein Zugriff“'); return; }
      if (!p) { melde('R1', 'kein Pfad'); return; }
      const n = document.querySelectorAll('#app .crumb button').length; // Pfad-Knöpfe der Zielseite (für R7)
      if (p.some(t => /^Start$/.test(t))) melde('R3', '„Start" im Pfad');
      if (!document.querySelector('#app h1,#app h2')) melde('R5', 'keine Überschrift');
      if (ziel === st.v && (ziel !== 'bereich' || S.b === st.b)) return; // gleiche Seitenart: eigene Regel (Unteraufgabe)
      // Von Bereich zu Bereich ist ein Wechsel zwischen Geschwistern: Pfad „Bereiche › Ziel“ ist richtig.
      if (ziel === 'bereich' && st.v === 'bereich') { if (p[0] !== 'Bereiche') melde('R2', 'erwartet Anfang „Bereiche“'); return; }
      const passt = st.erwartet.every((t, i) => p[i] === t);
      if (!passt) { melde('R2', 'erwartet Anfang „' + st.erwartet.join(' › ') + '“'); return; }
      // Das Pfad-Stück der Startseite (z. B. „Vermietung“ in „Bereiche › Vermietung › …“) muss zurückführen.
      const zur = document.querySelectorAll('#app .crumb button')[st.erwartet.length - 1];
      if (zur) {
        zur.click();
        if (S.view !== st.v || (st.b && S.b !== st.b)) melde('R4', 'Pfad-Stück „' + st.erwartet[st.erwartet.length - 1] + '“ führt nach „' + S.view + '“');
      }
      // R7: Jedes weitere Pfad-Stück anklicken; dort muss der Pfad wieder gleich beginnen
      // (z. B. „Aufgaben › Finanzen › Aufgabe“ → „Finanzen“ zeigt „Aufgaben › Finanzen“, nicht „Aufgabe › Finanzen“).
      for (let i = 1; i < n; i++) {
        st.hin(); const el2 = finde(k); if (!el2) break; el2.click();
        const bt = document.querySelectorAll('#app .crumb button')[i]; if (!bt) break;
        const name = bt.textContent.trim(); bt.click(); klicks++;
        const q = pfadStuecke();
        if (q && q[0] !== p[0]) melde('R7', 'Zurück über „' + name + '“: Pfad beginnt dann mit „' + q[0] + '“');
      }
    });
  }

  NAMEN.forEach(n => { S.me = n; startSeiten().forEach(pruefe) });
  // gleiche Fehler zusammenfassen
  const gruppen = {};
  fehler.forEach(f => { const g = f.regel + ' | ' + f.von.replace(/\d{4}-\d{2}/, 'MM') + ' → ' + f.landet + ' | ' + f.pfad.split(' › ')[0];
    (gruppen[g] = gruppen[g] || { anzahl: 0, beispiel: f }).anzahl++ });
  const ergebnis = { klicks, fehler: fehler.length, gruppen: Object.entries(gruppen).map(([g, v]) => ({ g, anzahl: v.anzahl, beispiel: v.beispiel })) };
  console.table(ergebnis.gruppen.map(x => ({ Art: x.g, Anzahl: x.anzahl, Beispiel: x.beispiel.person + ': ' + x.beispiel.von + ' › ' + x.beispiel.klick + ' → ' + x.beispiel.pfad })));
  return ergebnis;
})();
