// BEISPIELDATEN (erfunden, keine echten Personen): arbeitszeiten. Für echte Daten wird diese Datei nicht geladen
const V=[];let vid=1;
zeit('alex',['Mo','Di','Mi','Do','Fr'],'09:00','15:00','fest');
zeit('deniz',['Mo','Di','Mi','Do'],'10:00','16:00','fest');zeit('deniz',['Sa'],'12:00','16:00','freiwillig',['ft','bg']);
zeit('mira',['Di','Mi','Do','Fr'],'11:00','17:00','fest');zeit('mira',['Sa'],'12:00','18:00','freiwillig');zeit('mira',['So'],'12:00','16:00','freiwillig',['kj']);
zeit('sam',['Mo','Di','Mi','Do','Fr'],'11:00','17:00','fest');zeit('sam',['Sa','So'],'12:00','16:00','freiwillig');
zeit('jona',['Mi','Do','Fr'],'14:00','20:00','fest');zeit('jona',['Sa'],'10:00','20:00','freiwillig');

// Beispiel (erfunden): Nele hat den Oktober schon an Personal geschickt
function beispielZettelNele(){
(()=>{const zl=zDaten('nele','2026-10').zl;if(zl.length)ZETTEL['nele|2026-10']={p:'nele',mon:'2026-10',zeilen:zl,am:'02.11.',st:'eingereicht'}})();
}
