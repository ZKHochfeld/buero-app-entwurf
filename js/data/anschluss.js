// DATENANSCHLUSS: die einzige Stelle, an der echte Daten in die Seite kommen
const ANSCHLUSS=/*ANSCHLUSS*/null/*/ANSCHLUSS*/;
if(ANSCHLUSS&&ANSCHLUSS.fehler)setTimeout(()=>toast('Termine konnten nicht geladen werden: '+ANSCHLUSS.fehler),800);
