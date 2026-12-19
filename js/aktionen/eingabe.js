// Was beim Tippen in Felder passiert
document.addEventListener('input',e=>{const el=e.target,d=el.dataset;
 if(d.uebt){(S.uebT||(S.uebT={}))[d.uebt]=el.value;return}
 if(d.such){S.q=el.value;const r=document.getElementById('such-erg');if(r)r.innerHTML=suchErgHtml();return}
 if(d.kg){const v=VERANST[+d.va],k=KASSE[v];k.gaeste=el.value;const x=document.getElementById('kz-'+d.va+'-abend-erg');if(x&&k.abend)x.innerHTML=ergHtml(kCalc(k.abend),'abend',kSoll(v,'abend'));return}
 if(d.sp&&S.sp){S.sp[d.sp]=el.value;spDraw();return}
 if(d.sptext&&S.sp){S.sp.text=el.value;if(S.sp.ok){S.sp.ok=null;PM[S.sp.i].status='';const st=document.getElementById('sp-st');if(st)st.innerHTML='<span class="chip warn">Geändert, bitte neu freigeben</span>';const b=document.querySelector('[data-act="spok"]');if(b)b.disabled=false}return}
 if(d.act==='belbetr'){const b=BEL.find(x=>x.id===+d.id);if(!b)return;b.teile[+d.j].b=el.value===''?'':+el.value;const su=document.getElementById('bsum-'+b.id);if(su)su.outerHTML=belSumHtml(b);return}
 if(!d.kz&&!d.kk)return;
 const kk=KASSE[VERANST[+d.va]][d.ks],s=d.ks,set=(id,t)=>{const x=document.getElementById(id);if(x)x.innerHTML=t};
 if(d.kk==='getr')kk.getr=el.value===''?null:Math.max(0,Math.round((+el.value||0)*100));
 else if(d.kk==='rein'||d.kk==='raus')kk[d.kk]=Math.max(0,Math.round((+el.value||0)*100));
 else if(d.kk==='soll')kk.soll=el.value===''?null:Math.round((+el.value||0)*100);
 else if(d.kk==='diffTxt')kk.diffTxt=el.value;
 else if(d.kk)kk.karte=Math.max(0,Math.round((+el.value||0)*100));
 else{kk[d.kz][d.c]=Math.max(0,Math.floor(+el.value||0));set('kz-'+d.va+'-'+s+'-'+d.kz+'-'+d.c,cent(d.c*kk[d.kz][d.c]))}
 const r=kCalc(kk);set('kz-'+d.va+'-'+s+'-sa',cent(r.a));set('kz-'+d.va+'-'+s+'-se',cent(r.e));set('kz-'+d.va+'-'+s+'-erg',ergHtml(r,s,kSoll(VERANST[+d.va],s)))});
