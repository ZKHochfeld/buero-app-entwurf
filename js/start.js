// Start: läuft als Letztes. Bereitet die Daten auf und zeichnet die erste Seite
pruefAufgaben();
E.forEach((e,i)=>e.i=i);
if(typeof beispielVorgaenge==='function')beispielVorgaenge();
nachVeranstaltung();MG.forEach(mgFrei);
if(typeof beispielWartezeit==='function')beispielWartezeit();
if(typeof beispielZettelNele==='function')beispielZettelNele();
vdInit();
daErzeugen();
if(typeof dealSeed==='function')dealSeed();
GK.forEach(g=>{if(BOHNE.includes(g.k)){if(g.lag===undefined)g.lag=lagAuto(g.n)}else g.z.forEach(z=>{if(z.lag===undefined)z.lag=lagAutoZ(z.n)})});
if(typeof musterabend==='function')musterabend();
upgradeBureau();
vaNummern();
render();verlauf('replace');
