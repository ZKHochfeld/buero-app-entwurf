// Büro-App – Inventar (Server-Teil, Phase 1, 11.12.2026)
// Speichert alle Gegenstände in der Google-Tabelle „Büro-App Inventar“ (Blatt „Inventar“)
// und die Fotos im Drive-Ordner „Büro-App Inventar-Fotos“. Beides liegt im Vereinskonto.
// Die Spalten A bis K darf man in der Tabelle von Hand ändern; die App übernimmt das beim nächsten Laden.
// Spalte „Daten“ gehört der App (alles Weitere, z. B. Reservierungen) und bleibt am besten unberührt.

var INV_BLATT = 'Inventar';
var INV_ARCHIV = 'Ausgebucht';
var INV_SPALTEN = ['Asset-ID', 'Gegenstand', 'Kategorie', 'Anzahl', 'Mindestbestand', 'Standort', 'Zustand',
  'Status', 'Nächste Prüfung', 'Code (Hersteller)', 'Foto', 'Foto klein', 'Geändert am', 'Geändert von', 'Daten'];
var INV_S = {}; INV_SPALTEN.forEach(function (n, i) { INV_S[n] = i; });

/**
 * Legt Tabelle und Foto-Ordner an, falls es sie noch nicht gibt. Kann gefahrlos mehrmals laufen.
 * Wird von der Einrichtungsseite (?einrichten=1, nur Verwalter) aufgerufen.
 */
function inventarEinrichten() {
  var props = PropertiesService.getScriptProperties();
  var ergebnis = [];
  var ss = null, id = props.getProperty('INV_TABELLE');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Büro-App Inventar');
    props.setProperty('INV_TABELLE', ss.getId());
    ergebnis.push({ name: 'Tabelle „Büro-App Inventar“', neu: true });
  } else {
    ergebnis.push({ name: 'Tabelle „Büro-App Inventar“', neu: false });
  }
  var blatt = ss.getSheetByName(INV_BLATT);
  if (!blatt) {
    var erstes = ss.getSheets()[0];
    blatt = (ss.getSheets().length === 1 && erstes.getLastRow() === 0) ? erstes.setName(INV_BLATT) : ss.insertSheet(INV_BLATT);
  }
  if (blatt.getLastRow() === 0) {
    blatt.getRange(1, 1, 1, INV_SPALTEN.length).setValues([INV_SPALTEN]).setFontWeight('bold');
    blatt.setFrozenRows(1);
    // Asset-ID und Hersteller-Code als Text, sonst gehen führende Nullen verloren
    blatt.getRange('A:A').setNumberFormat('@');
    blatt.getRange('J:J').setNumberFormat('@');
    blatt.hideColumns(INV_S['Foto klein'] + 1);
    blatt.hideColumns(INV_S['Daten'] + 1);
  }
  var ordner = null, oid = props.getProperty('INV_FOTOS');
  if (oid) { try { ordner = DriveApp.getFolderById(oid); } catch (e) { ordner = null; } }
  if (!ordner) {
    ordner = DriveApp.createFolder('Büro-App Inventar-Fotos');
    props.setProperty('INV_FOTOS', ordner.getId());
    ergebnis.push({ name: 'Drive-Ordner „Büro-App Inventar-Fotos“', neu: true });
  } else {
    ergebnis.push({ name: 'Drive-Ordner „Büro-App Inventar-Fotos“', neu: false });
  }
  return ergebnis;
}

function invBlatt_() {
  var id = PropertiesService.getScriptProperties().getProperty('INV_TABELLE');
  if (!id) throw new Error('Die Inventar-Tabelle ist noch nicht eingerichtet. Bitte den Verwalter fragen (Einrichtung mit ?einrichten=1).');
  var blatt = SpreadsheetApp.openById(id).getSheetByName(INV_BLATT);
  if (!blatt) throw new Error('In der Inventar-Tabelle fehlt das Blatt „' + INV_BLATT + '“.');
  return blatt;
}

function invOrdner_() {
  var id = PropertiesService.getScriptProperties().getProperty('INV_FOTOS');
  if (!id) throw new Error('Der Foto-Ordner ist noch nicht eingerichtet. Bitte den Verwalter fragen.');
  return DriveApp.getFolderById(id);
}

function invNr_(assetId) {
  var m = String(assetId || '').match(/(\d+)\s*$/);
  return m ? Number(m[1]) : 0;
}

function invDatum_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Europe/Berlin', 'yyyy-MM-dd');
  return String(v || '').trim();
}

/** Eine Tabellenzeile → Gegenstand. Was in den sichtbaren Spalten steht, gilt (auch wenn es jemand von Hand geändert hat). */
function invZeileZuDing_(z) {
  var x = {};
  try { x = JSON.parse(z[INV_S['Daten']] || '{}') || {}; } catch (e) { x = {}; }
  var aid = String(z[INV_S['Asset-ID']] || '').trim();
  var name = String(z[INV_S['Gegenstand']] || '').trim();
  if (!aid && !name) return null;
  x.assetId = aid;
  x.n = name || x.n || '';
  x.k = String(z[INV_S['Kategorie']] || '').trim();
  var m = z[INV_S['Anzahl']];
  x.m = m === '' ? (Number(x.m) || 0) : (Number(m) || 0);
  x.mb = Number(z[INV_S['Mindestbestand']]) || 0;
  x.o = String(z[INV_S['Standort']] || '').trim();
  x.zustand = String(z[INV_S['Zustand']] || '').trim();
  x.st = /reparatur/i.test(String(z[INV_S['Status']] || '')) ? 'reparatur' : '';
  x.pr = invDatum_(z[INV_S['Nächste Prüfung']]);
  x.code = String(z[INV_S['Code (Hersteller)']] || '').trim();
  var foto = String(z[INV_S['Foto']] || '');
  var fm = foto.match(/[-\w]{25,}/);
  x.fotoId = fm ? fm[0] : '';
  x.fotoKlein = x.fotoId ? String(z[INV_S['Foto klein']] || '') : '';
  if (!x.res) x.res = [];
  return x;
}

function invDingZuZeile_(x, wer, jetzt) {
  var rest = {};
  Object.keys(x).forEach(function (k) { if (k !== 'fotoKlein' && k !== 'neu') rest[k] = x[k]; });
  return [
    x.assetId, x.n || '', x.k || '', Number(x.m) || 0, x.mb ? Number(x.mb) : '', x.o || '', x.zustand || '',
    x.st === 'reparatur' ? 'in Reparatur' : '', x.pr || '', x.code || '',
    x.fotoId ? 'https://drive.google.com/file/d/' + x.fotoId + '/view' : '', x.fotoKlein || '',
    jetzt, wer, JSON.stringify(rest)
  ];
}

/** Alles laden. Gegenstände ohne Asset-ID (von Hand eingetragen) bekommen hier eine. */
function inventarLaden() {
  var blatt = invBlatt_();
  var n = blatt.getLastRow();
  var items = [];
  if (n > 1) {
    var werte = blatt.getRange(2, 1, n - 1, INV_SPALTEN.length).getValues();
    var max = 0;
    werte.forEach(function (z) { max = Math.max(max, invNr_(z[0])); });
    werte.forEach(function (z, i) {
      var x = invZeileZuDing_(z);
      if (!x) return;
      if (!x.assetId) {
        max++;
        x.assetId = 'INV-' + ('000' + max).slice(-4);
        blatt.getRange(i + 2, 1).setValue(x.assetId);
      }
      if (!x.id) x.id = invNr_(x.assetId) || ++max;
      items.push(x);
    });
  }
  return { items: items, url: ScriptApp.getService().getUrl() };
}

/**
 * Speichert geänderte Gegenstände (als JSON-Text) und bucht entfernte aus.
 * Ausgebuchte Zeilen wandern ins Blatt „Ausgebucht“, damit nichts spurlos verschwindet.
 * Haben zwei Leute gleichzeitig etwas Neues angelegt, bekommt das zweite die nächste freie Nummer.
 */
function inventarSpeichern(json, weg) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var items = JSON.parse(json || '[]');
    var blatt = invBlatt_();
    var n = blatt.getLastRow();
    var ids = n > 1 ? blatt.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    var max = 0;
    ids.forEach(function (a) { max = Math.max(max, invNr_(a)); });
    var wer = Session.getActiveUser().getEmail();
    var jetzt = new Date();
    var umbenannt = [];
    items.forEach(function (x) {
      var zeile = ids.indexOf(x.assetId);
      if (x.neu && zeile >= 0) {
        var alt = x.assetId;
        max = Math.max(max, invNr_(alt));
        max++;
        x.id = max;
        x.assetId = 'INV-' + ('000' + max).slice(-4);
        umbenannt.push({ alt: alt, assetId: x.assetId, id: x.id });
        zeile = -1;
      }
      max = Math.max(max, invNr_(x.assetId));
      var werte = invDingZuZeile_(x, wer, jetzt);
      if (zeile >= 0) {
        blatt.getRange(zeile + 2, 1, 1, werte.length).setValues([werte]);
      } else {
        blatt.appendRow(werte);
        ids.push(x.assetId);
      }
    });
    if (weg && weg.length) {
      var ss = blatt.getParent();
      var archiv = ss.getSheetByName(INV_ARCHIV);
      if (!archiv) {
        archiv = ss.insertSheet(INV_ARCHIV);
        archiv.getRange(1, 1, 1, INV_SPALTEN.length + 2).setValues([INV_SPALTEN.concat(['Ausgebucht am', 'Ausgebucht von'])]).setFontWeight('bold');
        archiv.setFrozenRows(1);
      }
      weg.forEach(function (aid) {
        var i = ids.indexOf(aid);
        if (i < 0) return;
        var z = blatt.getRange(i + 2, 1, 1, INV_SPALTEN.length).getValues()[0];
        archiv.appendRow(z.concat([jetzt, wer]));
        blatt.deleteRow(i + 2);
        ids.splice(i, 1);
      });
    }
    return { ok: true, umbenannt: umbenannt };
  } finally {
    lock.releaseLock();
  }
}

/** Foto (als data:-URL, schon verkleinert) im Foto-Ordner ablegen. Gibt die Datei-ID zurück. */
function inventarFoto(assetId, name, dataUrl) {
  var teile = String(dataUrl || '').split(',');
  var mime = (teile[0].match(/^data:([^;]+);base64$/) || [])[1];
  if (!mime || !/^image\//.test(mime)) throw new Error('Das ist kein Foto.');
  var tag = Utilities.formatDate(new Date(), 'Europe/Berlin', 'yyyy-MM-dd HH-mm');
  var datei = String(assetId || '') + ' ' + String(name || '').replace(/[\\\/:*?"<>|]/g, ' ').slice(0, 60) + ' ' + tag + '.jpg';
  var blob = Utilities.newBlob(Utilities.base64Decode(teile[1]), mime, datei);
  var f = invOrdner_().createFile(blob);
  f.setDescription('Foto aus der Büro-App, ' + assetId + ', aufgenommen von ' + Session.getActiveUser().getEmail());
  return { fotoId: f.getId() };
}

/** Foto in voller Größe holen. Nur Dateien aus dem Foto-Ordner, sonst nichts. */
function inventarFotoGross(fotoId) {
  var ordnerId = invOrdner_().getId();
  var f = DriveApp.getFileById(String(fotoId || ''));
  var drin = false, eltern = f.getParents();
  while (eltern.hasNext()) { if (eltern.next().getId() === ordnerId) { drin = true; break; } }
  if (!drin) throw new Error('Dieses Foto gehört nicht zum Inventar.');
  var blob = f.getBlob();
  return 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
}
