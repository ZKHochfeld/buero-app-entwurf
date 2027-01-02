// Was beim Tippen in Felder passiert
// Stückzahl aus einem Zählfeld: Ungültiges (2,5 oder −5) zählt nicht und wird markiert, statt still gerundet zu werden (Kritik 31, 01.01.2027)
const K_STK='Bitte eine ganze Stückzahl ab 0 eintragen, zum Beispiel 3. Die markierte Zahl zählt sonst nicht mit.';
function kStk(el){const ok=el.validity.valid;if(ok)el.removeAttribute('aria-invalid');else el.setAttribute('aria-invalid','true');return ok?+el.value||0:0}
document.addEventListener('change',e=>{const el=e.target;if((el.dataset.kz||el.dataset.kvor)&&!el.validity.valid)toast(K_STK)});
document.addEventListener('input',e=>{const el=e.target,d=el.dataset;
 if(d.uebt){(S.uebT||(S.uebT={}))[d.uebt]=el.value;return}
 if(d.prs){S.prQ=el.value;const r=document.getElementById('pr-erg');if(r)r.innerHTML=prErgHtml();return}
 if(d.such){S.q=el.value;const r=document.getElementById('such-erg');if(r)r.innerHTML=suchErgHtml();return}
 // Zählfelder der Kasse haben keinen Knopf-Namen, deshalb hier dieselbe Regel wie in rechte.js: nur Berechtigte, nur solange die Kasse offen ist
 if((d.kg||d.kz||d.kk||d.ka||d.kvvk)&&!rKasse(d))return;
 if(d.kg){const v=VERANST[+d.va],k=KASSE[v];k[d.kg==='erm'?'gErm':'gaeste']=el.value;kNeu(+d.va);return}
 if(d.kvvk){KASSE[VERANST[+d.va]].vvk=Math.max(0,Math.round((+el.value||0)*100));kNeu(+d.va);return}
 if(d.ka){const L=KASSE[VERANST[+d.va]][d.ks].aus,j=+d.ka,x=L[j]||(L[j]={p:'',c:0,beleg:''});if(x.fest)return;x[d.kf]=d.kf==='c'?Math.max(0,Math.round((+el.value||0)*100)):el.value;const h=document.getElementById('kaus-'+d.va+'-'+d.ks);if(h&&h.children.length===L.length)h.insertAdjacentHTML('beforeend',kAusZeile(+d.va,d.ks,L.length));kNeu(+d.va);return}
 if(d.sp&&S.sp){S.sp[d.sp]=el.value;spDraw();return}
 if(d.sptext&&S.sp){S.sp.text=el.value;if(S.sp.ok){S.sp.ok=null;PM[S.sp.i].status='';const st=document.getElementById('sp-st');if(st)st.innerHTML='<span class="chip warn">Geändert, bitte neu freigeben</span>';const b=document.querySelector('[data-act="spok"]');if(b)b.disabled=false}return}
 if(d.act==='belbetr'){const b=belVon(+d.id);if(belTeilZu(b))return;b.teile[+d.j].b=el.value===''?'':+el.value;const su=document.getElementById('bsum-'+b.id);if(su)su.outerHTML=belSumHtml(b);return}
 // Wechselgeld vorher (vor dem Abend gezählt, Özkan 20.12.2026)
 if(d.kvor){if(!rTeam())return;const k=kAnlegen(d.vn),s=d.kvor,kk=k[s];if(!kk||k.fertig||kk.ueb)return;const n=kStk(el);if(n)kk.a[d.c]=n;else delete kk.a[d.c];
  k.vorher={von:S.me,am:fd(HEUTE)+', '+new Date().toTimeString().slice(0,5)+' Uhr'};
  document.querySelectorAll('[data-kvs="'+s+'-'+d.c+'"]').forEach(x=>x.textContent=cent(+d.c*n));document.querySelectorAll('[data-kvs="'+s+'-sum"]').forEach(x=>x.textContent=cent(kSum(kk.a)));document.querySelectorAll('[data-kvwer]').forEach(x=>x.innerHTML=kVorWer(k));return}
 if(!d.kz&&!d.kk)return;
 const kk=KASSE[VERANST[+d.va]][d.ks],s=d.ks,set=(id,t)=>{const x=document.getElementById(id);if(x)x.innerHTML=t};
 if(d.kk==='getr')kk.getr=el.value===''?null:Math.max(0,Math.round((+el.value||0)*100));
 else if(d.kk==='pfand'||d.kk==='schwE')kk[d.kk]=Math.max(0,Math.round((+el.value||0)*100));
 else if(d.kk==='schw')kk.schw=el.value;
 else if(d.kk==='rein'||d.kk==='raus')kk[d.kk]=Math.max(0,Math.round((+el.value||0)*100));
 else if(d.kk==='soll')kk.soll=el.value===''?null:Math.round((+el.value||0)*100);
 else if(d.kk==='diffTxt')kk.diffTxt=el.value;
 else if(d.kk)kk.karte=Math.max(0,Math.round((+el.value||0)*100));
 else{kk[d.kz][d.c]=kStk(el);set('kz-'+d.va+'-'+s+'-'+d.kz+'-'+d.c,cent(d.c*kk[d.kz][d.c]))}
 const r=kCalc(kk);set('kz-'+d.va+'-'+s+'-sa',cent(r.a));set('kz-'+d.va+'-'+s+'-se',cent(r.e));kNeu(+d.va)});
