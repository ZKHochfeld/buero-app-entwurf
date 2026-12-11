// Büro-App – Verleih (Server-Teil, Phase 2, 11.12.2026)
// Jeder Verleih ist eine Zeile im Blatt „Verleih“ der Tabelle „Büro-App Inventar“ (siehe Inventar.gs).
// Regeln (Entscheidung Özkan 11.12.2026): Verleih an alle, die etwas brauchen, kein Pfand,
// Gebühr nur wenn eingetragen (sonst kostenlos), alle Mitarbeitenden dürfen Ausgabe und Rückgabe bestätigen.
// Die sichtbaren Spalten sind zum Lesen und Filtern da. Was gilt, steht in Spalte „Daten“ (gehört der App).

var VL_BLATT = 'Verleih';
var VL_SPALTEN = ['Nr', 'Ausgeliehen an', 'Kontakt', 'Wofür', 'Von', 'Bis', 'Gegenstände', 'Gebühr (€)', 'Status',
  'Ausgegeben von', 'Zurück am', 'Geändert am', 'Geändert von', 'Daten'];

/** Blatt „Verleih“ holen; beim ersten Mal anlegen. */
function vlBlatt_() {
  var ss = invBlatt_().getParent();
  var blatt = ss.getSheetByName(VL_BLATT);
  if (!blatt) {
    blatt = ss.insertSheet(VL_BLATT);
    blatt.getRange(1, 1, 1, VL_SPALTEN.length).setValues([VL_SPALTEN]).setFontWeight('bold');
    blatt.setFrozenRows(1);
    blatt.getRange('A:A').setNumberFormat('@');
    blatt.hideColumns(VL_SPALTEN.length);
  }
  return blatt;
}

function verleihLaden() {
  var blatt = vlBlatt_();
  var n = blatt.getLastRow();
  if (n < 2) return { items: [] };
  var werte = blatt.getRange(2, 1, n - 1, VL_SPALTEN.length).getValues();
  var items = [];
  werte.forEach(function (z) {
    var v = null;
    try { v = JSON.parse(z[VL_SPALTEN.length - 1] || 'null'); } catch (e) { v = null; }
    if (v && v.nr) items.push(v);
  });
  return { items: items };
}

function vlZeile_(v, wer, jetzt) {
  var posten = (v.posten || []).map(function (p) {
    return (p.m > 1 ? p.m + ' × ' : '') + p.n + ' (' + p.aid + ')' + (p.zurueck ? ' – zurück' + (p.zZur && p.zZur !== 'in Ordnung' ? ', ' + p.zZur : '') : '');
  }).join('\n');
  var zurueck = (v.posten || []).filter(function (p) { return p.rueckAm; }).map(function (p) { return p.rueckAm; }).sort().pop() || '';
  return [v.nr, v.an + (v.org ? ' (' + v.org + ')' : ''), v.kontakt || '', v.zweck || '', v.ab || '', v.bis || '', posten,
    Number(v.gebuehr) || '', v.status || '', v.vonName || v.von || '', v.status === 'zurück' ? zurueck : '', jetzt, wer, JSON.stringify(v)];
}

/** Geänderte Verleihe speichern. Ist eine neue Nummer schon vergeben, gibt es die nächste freie. */
function verleihSpeichern(json) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var items = JSON.parse(json || '[]');
    var blatt = vlBlatt_();
    var n = blatt.getLastRow();
    var nrn = n > 1 ? blatt.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    var max = 0;
    nrn.forEach(function (a) { max = Math.max(max, invNr_(a)); });
    var wer = Session.getActiveUser().getEmail();
    var jetzt = new Date();
    var umbenannt = [];
    items.forEach(function (v) {
      var neu = v.neu; delete v.neu;
      var i = nrn.indexOf(v.nr);
      if (neu && i >= 0) {
        var alt = v.nr;
        max = Math.max(max, invNr_(alt)) + 1;
        v.nr = 'VL-' + ('000' + max).slice(-4);
        v.id = max;
        umbenannt.push({ alt: alt, nr: v.nr, id: v.id });
        i = -1;
      }
      max = Math.max(max, invNr_(v.nr));
      var werte = vlZeile_(v, wer, jetzt);
      if (i >= 0) blatt.getRange(i + 2, 1, 1, werte.length).setValues([werte]);
      else { blatt.appendRow(werte); nrn.push(v.nr); }
    });
    return { ok: true, umbenannt: umbenannt };
  } finally {
    lock.releaseLock();
  }
}
