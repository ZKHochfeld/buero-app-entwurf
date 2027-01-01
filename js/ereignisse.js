// Kleine Ereignis-Wächter (Tastatur, Zurück-Taste, Fenstergröße). Reihenfolge wie im Original
window.addEventListener('popstate',e=>{const n=e.state&&e.state.bueroNav;if(!n)return;
 if(S.tagFenster&&!n.tagFenster&&n.view==='kalender'&&!nachZurueck)nachZurueck=tagKnopf(S.tagFenster);
 Object.assign(S,{zFenster:false,tagFenster:null,reId:null,form:'',bell:false,mehr:false,ichMenu:false,invMsg:'',invDel:null,invMeld:null,_fokus:nachZurueck?null:'h1'},n);render();
 if(nachZurueck){const b=[...document.querySelectorAll(nachZurueck)].find(x=>x.offsetWidth>0);nachZurueck=null;if(b)b.focus({preventScroll:true})}else window.scrollTo(0,0)});
document.addEventListener('input',ev=>{const m=(ev.target.id||'').match(/^(nv|rb|vt)-(d|von|bis)$/);if(!m)return;const g=k=>(document.getElementById(m[1]+'-'+k)||{}).value||'',el=document.getElementById(m[1]+'-nacht');if(el)el.textContent=nachtTxt({d:g('d'),von:g('von'),bis:g('bis')})});
document.addEventListener('cancel',e=>{if(e.target.classList&&e.target.classList.contains('zfenster'))e.preventDefault()},true);
document.addEventListener('click',e=>{if(e.target.matches&&e.target.matches('dialog.zfenster'))zfSchliessen()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(S.zFenster||S.tagFenster)&&S.view==='kalender'&&!document.getElementById('frag').open)zfSchliessen()});
addEventListener('resize',kopfAbstand);
document.addEventListener('keydown',e=>{const t=e.target;if(!t.getAttribute||t.getAttribute('role')!=='tab'||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 const alle=[...t.closest('[role="tablist"]').querySelectorAll('[role="tab"]')],i=alle.indexOf(t),n=alle.length;
 const z=alle[e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowRight'?1:-1)+n)%n];e.preventDefault();if(z&&z!==t){z.focus();z.click()}});
// Escape schließt Mehr, Nachrichten und Namensmenü und setzt den Fokus zurück auf den Knopf
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||document.getElementById('frag').open)return;const w=S.mehr?'mehr':S.bell?'bell':S.ichMenu?'ichmenu':null;if(!w)return;S.mehr=false;S.bell=false;S.ichMenu=false;render();
 const b=[...document.querySelectorAll('[data-act="'+w+'"]')].find(x=>x.offsetWidth>0);if(b)b.focus()});

document.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.gemaauf;if(g!==undefined)(S.gemaOffen=S.gemaOffen||{})[g]=e.target.open},true);
document.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.dealauf;if(g!==undefined)(S.dealAuf=S.dealAuf||{})[g]=e.target.open},true);
document.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.finauf;if(g!==undefined)(S.finAuf=S.finAuf||{})[g]=e.target.open},true);
document.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.invauf;if(g!==undefined)(S.invAuf=S.invAuf||{})[g]=e.target.open},true);
document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.kalauf!==undefined)S.kalAuf=e.target.open},true);
document.getElementById('frag').addEventListener('cancel',e=>{e.preventDefault();fragZu(null)});
// Aufgeklapptes Menü (Mehr, Nachrichten, Namens-Menü): Klick daneben schließt es. Der Klick selbst wirkt weiter (z. B. ein Knopf auf der Seite).
document.addEventListener('click',e=>{if(!(S.mehr||S.bell||S.ichMenu))return;if(e.target.closest('.pop-mehr,.pop-mehr-pc,.pop-h,.pop-ich,[data-act="mehr"],[data-act="bell"],[data-act="ichmenu"]'))return;
 S.mehr=false;S.bell=false;S.ichMenu=false;document.querySelectorAll('.pop-mehr,.pop-mehr-pc,.pop-h,.pop-ich').forEach(x=>x.remove());
 document.querySelectorAll('[data-act="mehr"],[data-act="bell"],[data-act="ichmenu"]').forEach(b=>{if(b.hasAttribute('aria-expanded'))b.setAttribute('aria-expanded','false')})},true);
// Inventar wechselt zwischen Tabelle (PC) und Liste (Handy), der Kalender zwischen offenen und eingeklappten Filtern: beim Drehen oder Ändern der Fensterbreite neu zeichnen
{const mq=matchMedia('(max-width:699.98px)'),neu=()=>{const l=document.querySelector('#app .inv-list'),t=document.querySelector('#app .inv-tab');if(S.me&&(S.view==='inventar'&&((mq.matches&&t)||(!mq.matches&&l))||S.view==='kalender'&&mq.matches!==!!document.querySelector('#app .kalf')))render()};
 mq.addEventListener('change',neu);addEventListener('resize',()=>{clearTimeout(neu.h);neu.h=setTimeout(()=>{neu();if(S.me)scrollBereiche()},150)})}
