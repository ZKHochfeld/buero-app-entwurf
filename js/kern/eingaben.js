// Eingaben und Bedienung über den Neuaufbau der Seite retten (CL-011, CL-012, 23.12.2026).
// render() baut die Seite bei jeder Änderung neu. Was in einem Formular getippt, aber noch nicht abgeschickt ist, steht nur im Feld
// und wäre danach weg. Hier wird es vorher eingesammelt und danach wieder eingesetzt, aber nur auf derselben Seite,
// nur bei unverändertem Ausgangswert und nie im Formular, das gerade abgeschickt wurde.
let eingSeite='',eingKlick='',eingAendert=false,eingZiel=null,klickNachholen=false;
// Knöpfe ohne Formular, die Felder auslesen: deren Felder sind danach erledigt
const EING_FERTIG={kaus:/^k-/,ppok:/^pp-/,finstook:/^sto-/,rbok:/^rb-/,belbez:/^bbz-/,spok:/^sp-text/};
const eingOrt=()=>JSON.stringify([S.me,navSnap()]);
const eingFest=el=>el.type==='checkbox'||el.type==='radio';
const eingWert=el=>eingFest(el)?el.checked:el.value;
const eingStart=el=>eingFest(el)?el.defaultChecked:el.tagName==='SELECT'?((([...el.options].find(o=>o.defaultSelected)||el.options[0])||{}).value||''):el.defaultValue;
// Alle freien Felder mit einem Namen, unter dem sie nach dem Neuaufbau wiederzufinden sind. Felder mit data-… speichern selbst.
function eingFelder(){const n={},r=[],kf=new Map();
 document.querySelectorAll('#app form[data-form]').forEach(f=>{const ds=Object.assign({},f.dataset);delete ds.trotz;delete ds.grund;const k=JSON.stringify(ds);n[k]=(n[k]||0)+1;kf.set(f,k+n[k])});
 document.querySelectorAll('#app input,#app select,#app textarea').forEach(el=>{if(Object.keys(el.dataset).length||['hidden','submit','button'].includes(el.type))return;
  const f=el.closest('form[data-form]');if(!f&&!el.id)return;const k=(f?kf.get(f):'')+'|'+(el.id||(el.name||el.type)+(eingFest(el)?el.value:''));n[k]=(n[k]||0)+1;r.push({k:k+'|'+n[k],el,f})});return r}
function eingMerken(){if(!S.me||eingSeite!==eingOrt())return [];const weg=EING_FERTIG[eingKlick];
 return eingFelder().filter(x=>!(fragForm&&x.f===fragForm)&&!(weg&&weg.test(x.el.id))&&(x.el.type==='file'?x.el.files.length:eingWert(x.el)!==eingStart(x.el)))
  .map(x=>({k:x.k,el:x.el,w:eingWert(x.el),s:eingStart(x.el),akt:x.el===document.activeElement&&/^(text|search|tel|url|password|textarea)$/.test(x.el.type)?[x.el.selectionStart,x.el.selectionEnd]:null}))}
function eingZurueck(alt){geldFelder();eingSeite=S.me?eingOrt():'';if(!alt.length)return;const neu=new Map(eingFelder().map(x=>[x.k,x.el])),da=[];
 alt.forEach(a=>{const el=neu.get(a.k);if(!el||el.type!==a.el.type)return;if(el.type==='file'){el.replaceWith(a.el);return}
  if(eingStart(el)!==a.s||(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===a.w)))return;da.push([el,a])});
 const setz=()=>da.forEach(([el,a])=>{if(eingFest(el))el.checked=a.w;else el.value=a.w});setz();
 // Felder, die beim Ändern andere ein- oder ausblenden, das noch einmal tun lassen; danach die Werte erneut setzen
 da.forEach(([el])=>{if(el.onchange)el.onchange(new Event('change'))});setz();
 da.forEach(([el,a])=>{if(a.akt)try{el.setSelectionRange(a.akt[0],a.akt[1])}catch(e){}})}

// Ein Bedienelement beschreiben und nach dem Neuaufbau wiederfinden
const elMerk=el=>({tag:el.tagName,id:el.id,ds:Object.assign({},el.dataset),txt:el.tagName==='BUTTON'?el.textContent.trim():null,leiste:!!el.closest('.tabbar')});
function elFinde(m){const p=[...document.querySelectorAll('#app '+m.tag.toLowerCase())].filter(el=>(!m.id||el.id===m.id)&&!!el.closest('.tabbar')===m.leiste&&Object.keys(m.ds).every(k=>el.dataset[k]===m.ds[k])&&Object.keys(el.dataset).length===Object.keys(m.ds).length);
 return p.find(x=>m.txt===null||x.textContent.trim()===m.txt)||p[0]}
// Wer ein Feld ändert und dann Tab drückt oder woanders hinklickt, löst zuerst „change“ aus. Baut das die Seite neu, liefe der Sprung oder Klick ins Leere.
// Dateien (Sicherheitsprüfung 25.12.2026): nur Fotos und PDF. SVG und HTML können Programmcode enthalten und werden abgelehnt, bevor eine Ansicht sie bekommt.
// Felder ohne Vorgabe (Anhang einer Nachricht) nehmen auch anderes, z. B. Word, aber nie SVG, HTML oder XML. Nennt ein Feld .xlsx (Setlist), gehen dort auch Tabellen, nennt es Filme („Problem melden“), auch Filme und Tonaufnahmen.
const dateiFoto=fl=>/^(image\/(jpeg|png|webp|gif|heic|heif|avif|bmp)|application\/pdf)$/i.test(fl.type),dateiCode=fl=>/svg|html|xml$/i.test(fl.type)||/\.(svgz?|x?html?|xml|js|mjs)$/i.test(fl.name);
function dateiOk(fl,frei){if(!dateiCode(fl)&&(frei||dateiFoto(fl)))return true;toast('Diese Datei geht hier nicht. Bitte ein Foto (JPG, PNG) oder ein PDF wählen.');return false}
window.addEventListener('change',e=>{const el=e.target;if(!el||el.type!=='file'||!el.files||[...el.files].every(f=>dateiOk(f,!el.accept||/\.xlsx/.test(el.accept)&&/\.(xlsx?|ods|csv)$/i.test(f.name)||/video/.test(el.accept)&&(/^(video|audio)\//i.test(f.type)||/\.(mov|mp4|webm|m4a|mp3|wav|ogg)$/i.test(f.name)))))return;el.value='';e.stopImmediatePropagation()},true);
// Uhrzeit und Datum Ziffer für Ziffer (Befunde 04, 39, 89; 31.12.2026): Der Browser meldet „change“ schon nach der ersten Ziffer. Baut die App dann die Seite neu,
// beginnt die zweite Ziffer von vorn (aus 17:35 wird 05:03, aus 2026 das Jahr 0002). Beim Tippen darum warten, bis das Feld verlassen oder Enter gedrückt wird.
// Auswahl im Kalender oder Uhrzeit-Fenster gilt weiter sofort.
let zeitTipp=null,zeitWart=null;
const zeitFeld=el=>!!el&&el.tagName==='INPUT'&&/^(time|date|month)$/.test(el.type);
// Jahr vertippt (z. B. 0002 oder 20261): nicht übernehmen, der Wert von vorher bleibt
function jahrOk(el){if(el.type==='time'||!el.value)return true;const j=+el.value.split('-')[0];if(j>=1900&&j<=2100)return true;el.value=el.defaultValue;toast('Das Jahr stimmt nicht. Bitte vierstellig eintragen, zum Beispiel '+HEUTE.slice(0,4)+'.');return false}
function zeitFertig(el){if(zeitWart!==el)return;zeitWart=null;zeitTipp=null;if(el.isConnected&&jahrOk(el))el.dispatchEvent(new Event('change',{bubbles:true}))}
window.addEventListener('keydown',e=>{const el=e.target;if(!zeitFeld(el))return;if(e.key==='Enter')zeitFertig(el);else if(e.key!=='Tab')zeitTipp=el},true);
window.addEventListener('mousedown',()=>{zeitTipp=null},true);
window.addEventListener('focusout',e=>{zeitFertig(e.target);zeitTipp=null},true);
window.addEventListener('change',e=>{const el=e.target;if(!zeitFeld(el)||!e.isTrusted)return;if(zeitTipp===el){zeitWart=el;e.stopImmediatePropagation()}else{zeitWart=null;if(!jahrOk(el))e.stopImmediatePropagation()}},true);
document.addEventListener('change',()=>{eingAendert=true;setTimeout(()=>{eingAendert=false})},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act]');eingKlick=b?b.dataset.act:'';setTimeout(()=>{eingKlick=''});if(e.isTrusted)eingZiel=null},true);
document.addEventListener('keydown',e=>{const el=document.activeElement;eingZiel=e.key==='Tab'&&!e.altKey&&!e.ctrlKey&&el&&$('#app').contains(el)?{tab:e.shiftKey?-1:1,el,m:elMerk(el)}:null},true);
document.addEventListener('mousedown',e=>{const el=e.button===0&&e.target.closest&&e.target.closest('#app button,#app a,#app input,#app select,#app textarea');eingZiel=el?{el,m:elMerk(el),x:e.clientX,y:e.clientY}:null},true);
document.addEventListener('mouseup',e=>{const z=eingZiel;if(!z||!z.weg||z.tab)return;const nah=Math.abs(e.clientX-z.x)<10&&Math.abs(e.clientY-z.y)<10;
 setTimeout(()=>{if(eingZiel!==z)return;eingZiel=null;const el=nah&&elFinde(z.m);if(!el||el.disabled)return;if(/^(BUTTON|A)$/.test(el.tagName)||eingFest(el)){klickNachholen=true;try{el.click()}finally{klickNachholen=false}}})},true);
function eingWeiter(){const z=eingZiel;if(!z||!eingAendert||z.el.isConnected)return;z.weg=true;
 setTimeout(()=>{if(z.tab){eingZiel=null;const da=elFinde(z.m);if(!da)return;
   const l=[...document.querySelectorAll('#app button,#app a[href],#app input,#app select,#app textarea,#app summary,#app [tabindex]')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.getClientRects().length),n=l[l.indexOf(da)+z.tab];if(n&&l.includes(da)){n.focus();if(n.select&&n.tagName==='INPUT')n.select()}}
  else{const el=elFinde(z.m);if(el&&/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)&&!eingFest(el))el.focus({preventScroll:true})}})}
// Komma in Zahlenfeldern (31.12.2026): Ein englisch eingestellter Browser lässt das Komma weg, aus 12,80 wurde 1280. Der Punkt gilt in jedem Browser.
document.addEventListener('beforeinput',e=>{if(e.target.type!=='number'||!e.data||!e.data.includes(','))return;
 e.preventDefault();document.execCommand('insertText',false,e.data.replace(/\.(?=.*,)/g,'').replace(',','.'));punktFeld=null});
// Tausenderpunkt (01.01.2027): „1.500“ las der Browser als 1,5. Drei Ziffern nach einem getippten Punkt sind in Deutschland Tausender. Felder mit drei Nachkommastellen (Mengen in kg oder Liter) bleiben, wie sie sind.
let punktFeld=null;
document.addEventListener('beforeinput',e=>{const el=e.target,d=e.data;if(el.type!=='number'||!d||d.includes(',')||el.step==='0.001')return;
 const neu=/^\d{1,3}(\.\d{3})+$/.test(d)?d.replace(/\./g,''):punktFeld===el&&/^\d$/.test(d)&&/\.\d\d$/.test(el.value)?el.value.replace('.','')+d:'';
 if(d==='.')punktFeld=el;if(!neu)return;e.preventDefault();punktFeld=null;if(d.length===1)document.execCommand('selectAll');document.execCommand('insertText',false,neu)});
document.addEventListener('keydown',e=>{if(/^(Arrow|Home|End|Backspace|Delete)/.test(e.key))punktFeld=null},true);
document.addEventListener('mousedown',()=>{punktFeld=null},true);
// Beträge immer mit zwei Stellen zeigen: 45,9 wird 45,90 (01.01.2027). Betragsfelder erkennt man an step="0.01".
const geldZwei=w=>/^-?\d+(\.\d)?$/.test(w)?(+w).toFixed(2):w;
document.addEventListener('focusout',e=>{const el=e.target;punktFeld=null;if(el.type==='number'&&el.step==='0.01'&&geldZwei(el.value)!==el.value)el.value=geldZwei(el.value)},true);
const geldFelder=()=>document.querySelectorAll('#app input[type=number][step="0.01"]').forEach(el=>{if(geldZwei(el.defaultValue)!==el.defaultValue)el.defaultValue=geldZwei(el.defaultValue)});
