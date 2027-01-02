// Ansicht: webseite

// Webseite (Entscheidung 06.12.2026): Künstler*innen schicken Bild und Text per Mail, wir laden beides hier beim Termin hoch.
// „Freigeben“ stellt die Veranstaltung sofort in den Veranstaltungskalender der Webseite (Foto ohne Schrift, Infotext, Zeiten, Ort, Kategorie);
// „Von der Webseite nehmen“ nimmt sie wieder herunter. Nach dem echten Ende verschwindet sie dort von selbst. Kategorie freiwillig und ergänzbar.
const WKAT=['Kids-Workshops','Beratung','Kultur','Bildung','Quartier'];
function webWb(e){return e.wb||(e.wb={foto:'',bn:'',recht:false,txt:'',kat:'',ein:'',bf:''})}
// 10.12.2026 (Vorschlag „Termine verlässlich veröffentlichen“): Eintritt/Anmeldung und Barrierefreiheit als eigene Pflichtfelder.
// Eintritt kommt als Vorschlag aus dem Deal, Barrierefreiheit wird je Ort gemerkt (gleicher Raum, gleiche Angabe).
const BF_ORT={};
function webEinVorschlag(e){const d=VD[vaId(e)];if(!d||!d.preis)return '';
 if(!+d.preis)return 'Eintritt frei';return 'Eintritt '+d.preis+' €'+(d.erm?', ermäßigt '+d.erm+' €':'')+(d.vvk&&d.vvkPreis?', Vorverkauf '+d.vvkPreis+' €':'')}
function webFehlt(e){const w=webWb(e),f=[];if(!w.txt)f.push('Infotext');if(!(w.ein||'').trim())f.push('Eintritt / Anmeldung');if(!(w.bf||'').trim())f.push('Barrierefreiheit');
 if(!e.o)f.push('Ort (im Termin)');if(w.foto&&!w.recht)f.push('Bildrechte für das Foto');return f}
function webCheck(e){const w=webWb(e),f=webFehlt(e),ok=t=>'<li>✓ '+t+'</li>',no=t=>'<li><strong style="color:var(--crit)">fehlt:</strong> '+t+'</li>',vs=t=>'<li>○ '+t+': Vorschlag steht unten, bitte prüfen und speichern</li>'; // Befund 19
 return '<div class="box" style="margin:0 0 10px"><p style="margin:0 0 4px"><strong>'+(f.length?'Was fehlt noch für die Webseite?':'Alles da für die Webseite')+'</strong></p><ul style="margin:0;padding-left:18px;font-size:.875rem;list-style:none">'+
  ok('Titel, Tag und Uhrzeit (aus dem Termin)')+(e.o?ok('Ort: '+esc(e.o)):no('Ort (im Termin eintragen)'))+
  (w.txt?ok('Infotext'):no('Infotext'))+((w.ein||'').trim()?ok('Eintritt / Anmeldung'):webEinVorschlag(e)?vs('Eintritt / Anmeldung'):no('Eintritt / Anmeldung'))+((w.bf||'').trim()?ok('Barrierefreiheit'):BF_ORT[e.o]?vs('Barrierefreiheit'):no('Barrierefreiheit'))+
  (w.foto?(w.recht?ok('Foto mit geklärten Bildrechten'):no('Bildrechte für das Foto')):'<li class="muted">○ Foto (freiwillig)</li>')+(w.kat?ok('Kategorie: '+esc(w.kat)):'<li class="muted">○ Kategorie (freiwillig)</li>')+
  '</ul></div>'}
// Webseite: Veranstaltungen und Finanzen (Finanzen sieht alles, Entscheidung Oezkan 07.12.2026)
const canWeb=()=>!!S.me&&(canFg('va')||canFg('fi'));
// Abgesagt: bleibt auf der Webseite und steht dort als abgesagt, neu freigeben geht nicht (02.01.2027)
const webAbg=e=>e.st==='abgesagt';
function webChip(e){if(webAbg(e)&&!e.web)return '';const kann=canWeb()&&(e.web||evKommt(e)),offen=S.webEd===e.i;
 const fe=e.web?webFehlt(e):[];
 return (e.web&&webAbg(e)?'<span class="chip crit">auf der Webseite als abgesagt</span>':e.web?(fe.length?'<span class="chip warn">auf der Webseite, aber unvollständig</span> <span class="muted" style="font-size:.8125rem">Es fehlt: '+esc(fe.join(', '))+'</span>':'<span class="chip ok">auf der Webseite</span>'):'<span class="chip warn">noch nicht auf der Webseite</span>')+
  (kann?'<button class="small'+(offen?' primary':'')+'" data-act="webed" data-i="'+e.i+'" aria-expanded="'+offen+'">Für die Webseite</button>':'')}
function webForm(e){if(S.webEd!==e.i||!canWeb()||webAbg(e)&&!e.web)return '';const w=webWb(e),k='wb-'+e.i;
 return '<form class="panel" data-form="webed" data-i="'+e.i+'" style="margin:4px 0 12px">'+
  '<p style="margin-top:0"><strong>Für die Webseite: '+esc(e.t)+'</strong><br><span class="muted" style="font-size:.8125rem">Bild und Text schicken die Künstler*innen per Mail, ihr ladet sie hier hoch. Titel, Tag, Uhrzeit ('+zeitOeff(e)+') und Ort kommen aus dem Termin.</span></p>'+webCheck(e)+
  '<div class="row" style="align-items:flex-start;gap:14px;flex-wrap:wrap">'+
   (w.foto?'<div><img src="'+w.foto+'" alt="Foto für die Webseite" style="max-width:220px;max-height:160px;border-radius:6px;display:block"><button type="button" class="small" data-act="webfotoweg" data-i="'+e.i+'" style="margin-top:6px">Foto entfernen</button></div>':'')+
   '<div style="flex:1;min-width:240px">'+
    '<label>Foto ohne Schrift (JPG oder PNG)'+(w.foto?' ersetzen':' (freiwillig)')+'<input type="file" accept="image/jpeg,image/png" data-webfoto="'+e.i+'"></label>'+
    '<p class="muted" style="font-size:.8125rem;margin:2px 0 8px">Ohne Text im Bild: Die Webseite schreibt Titel und Uhrzeit selbst daneben.'+(modAus('oe')?'':' Das Sharepic mit Schrift bleibt für Social Media.')+'</p>'+
    '<label>Bildnachweis<input id="'+k+'-bn" value="'+esc(w.bn)+'" placeholder="z. B. Foto: Name der Fotografin"></label>'+
    '<label class="check" style="flex-direction:row;color:var(--fg);margin-top:6px"><input id="'+k+'-recht" type="checkbox"'+(w.recht?' checked':'')+'> Bildrechte geklärt: Wir dürfen das Foto auf der Webseite zeigen.</label>'+
   '</div></div>'+
  '<label style="margin-top:8px">Infotext<textarea id="'+k+'-txt" rows="5" placeholder="Was erwartet die Leute? Wer spielt, worum geht es?">'+esc(w.txt)+'</textarea></label>'+
  (()=>{const ev=(w.ein||'')||webEinVorschlag(e),bf=(w.bf||'')||BF_ORT[e.o]||'';
   return '<label style="margin-top:8px">Eintritt / Anmeldung (Pflicht)<input id="'+k+'-ein" value="'+esc(ev)+'" placeholder="z. B. Eintritt 10 €, ermäßigt 6 € · oder: Eintritt frei, Anmeldung per Mail"></label>'+
   '<span class="row" style="gap:4px;margin:4px 0 0">'+['Eintritt frei','Eintritt frei, Spende erwünscht','Anmeldung nötig: '].map(t=>'<button type="button" class="small" data-t="'+t+'" onclick="var i=document.getElementById(&quot;'+k+'-ein&quot;);i.value=this.dataset.t;i.focus()">'+t.replace(/: $/,'')+'</button>').join('')+'</span>'+
   (!w.ein&&ev?'<p class="muted" style="font-size:.8125rem;margin:2px 0 0">Vorschlag aus dem Deal. Bitte prüfen.</p>':'')+
   '<label style="margin-top:8px">Barrierefreiheit (Pflicht)<input id="'+k+'-bf" value="'+esc(bf)+'" placeholder="z. B. stufenloser Zugang, barrierefreies WC · oder: leider nicht barrierefrei"></label>'+
   '<p class="muted" style="font-size:.8125rem;margin:2px 0 0">Auch „leider nicht barrierefrei“ ist eine wichtige Angabe. Die App merkt sich die Angabe für '+(e.o?'„'+esc(e.o)+'“':'diesen Ort')+'.'+(!w.bf&&bf?' Vorschlag vom letzten Mal, bitte prüfen.':'')+'</p>'})()+
  '<label style="margin-top:8px;max-width:320px">Kategorie (freiwillig)<input id="'+k+'-kat" list="wkat-liste" value="'+esc(w.kat)+'" placeholder="z. B. Kultur – oder neue eintragen"></label>'+
  '<datalist id="wkat-liste">'+WKAT.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'+
  '<p class="muted" style="font-size:.8125rem;margin:2px 0 0">Die Angaben erscheinen als Terminbeschreibung. Ein Foto ist freiwillig. Mit Foto müssen vor der Freigabe die Bildrechte geklärt sein.</p>'+
  '<div class="row" style="margin-top:10px">'+
   (!e.web&&evKommt(e)?'<button class="primary" data-frei="1">Speichern und für Webseite freigeben</button>':'')+
   '<button'+(e.web?' class="primary"':'')+'>Speichern</button>'+
   (e.web?'<button type="button" data-act="webab" data-i="'+e.i+'">Von der Webseite nehmen</button>':'')+
   '<button type="button" data-act="webed" data-i="'+e.i+'">Schließen</button></div>'+
  '<p class="muted" style="font-size:.8125rem;margin:8px 0 0">'+(e.web?'Änderungen erscheinen nach dem Speichern sofort auf der Webseite.':'Freigegeben erscheint die Veranstaltung sofort im Veranstaltungskalender der Webseite und verschwindet dort nach ihrem Ende von selbst.')+'</p></form>'}
