// Ansicht: suche
// ---- Suche (Lupe oben): Aufgaben, Termine, Kontakte (Externe), Inventar – nur was die Person sowieso sehen darf ----
function suchTreffer(q){q=(q||'').trim().toLowerCase();if(q.length<2)return null;
 const hat=(...f)=>f.some(x=>x&&String(x).toLowerCase().includes(q)),team=zg()==='team',inv=invAn()&&(team||zg()==='projekt');
 return {q,team,inv,
  auf:A.filter(a=>(team?canSee(a.b):ownTask(a))&&hat(a.t,a.notiz)),
  ter:team?E.filter(e=>!e.modAus&&!e.weg&&hat(e.t,e.o)).sort((x,y)=>(x.d+x.von).localeCompare(y.d+y.von)):[],
  kon:team?EX.filter(x=>exAktiv(x)&&hat(x.n,x.f,x.k,x.notiz,x.gern||'')):[],
  bes:team?PROT.flatMap(x=>x.be.map(b=>({x,b}))).filter(({b})=>hat(b.t,b.nr)):[],
  inv:inv?INV.filter(x=>hat(x.n,x.k,x.o)):[]}}
function suchMark(t,q){const m=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i').exec(t);if(!m)return esc(t);const i=m.index,j=i+m[0].length;
 return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,j))+'</mark>'+esc(t.slice(j))}
function suchErgHtml(){const r=suchTreffer(S.q);if(!r)return '<p class="muted">Mindestens zwei Buchstaben eingeben.</p>';
 const q=r.q,n=r.auf.length+r.ter.length+r.kon.length+r.bes.length+r.inv.length,
  grp=(titel,l,f)=>'<h2 class="such-grp">'+titel+' ('+l.length+')</h2>'+(l.length?'<ul class="such-list">'+l.map(f).join('')+'</ul>':'<p class="muted">Nichts gefunden.</p>'),
  info=t=>' <span class="muted">'+t+'</span>';
 let h='<p class="muted" role="status">'+(n?n+' Treffer':'Keine Treffer')+'</p>';
 h+=grp('Aufgaben',r.auf,a=>'<li><button class="go" data-act="aufgabe" data-id="'+a.id+'">'+suchMark(a.t,q)+'</button>'+info(esc((bb(a.b)||{}).name||'')+(einsTxt(a)?' · '+einsTxt(a):'')+(einsWann(a)?' · '+einsWann(a):'')+(a.fs==='erledigt'?' · erledigt':a.fs==='abgesagt'?' · abgesagt':''))+'</li>');
 if(r.team){
  h+=grp('Termine',r.ter,e=>'<li><button class="go" data-act="suchtermin" data-d="'+e.d+'" data-c="'+e.cal+'">'+suchMark(e.t,q)+'</button>'+info(fd(e.d)+(e.von?' · '+e.von+' Uhr':'')+(e.o?' · '+esc(e.o):''))+'</li>');
  h+=grp('Kontakte',r.kon,x=>'<li><button class="go" data-act="suchziel" data-v="externe" data-k="ex'+x.id+'">'+suchMark(x.n,q)+'</button>'+info(esc(x.f))+'</li>');
  h+=grp('Beschlüsse',r.bes,({x,b})=>'<li><button class="go" data-act="prauf" data-id="'+x.id+'">'+suchMark(b.t,q)+'</button>'+info(esc(prName(x))+' · '+esc(b.erg))+'</li>');}
 if(invAn())h+=grp('Inventar',r.inv,x=>'<li><button class="go" data-act="suchziel" data-v="inventar" data-k="inv'+x.id+'">'+suchMark(x.n,q)+'</button>'+info(esc(x.o||''))+'</li>');
 return h}
function vSuche(){const team=zg()==='team';
 return '<div class="wrap"><h1>Suchen</h1><p class="sub">'+(team?'Sucht in Aufgaben, Terminen, Kontakten'+(invAn()?', Beschlüssen und Inventar.':' und Beschlüssen.'):'Sucht in deinen Aufgaben'+(invAn()?' und im Inventar':'')+'.')+' Du findest nur, was du sowieso sehen darfst.</p>'+
 '<label class="such-feld">Suchbegriff<input type="search" id="such-q" data-such="1" autocomplete="off" value="'+esc(S.q||'')+'" placeholder="z. B. Chor, Zelt, Kasse"></label>'+
 '<div id="such-erg">'+suchErgHtml()+'</div></div>'}
// Nach dem Sprung (Externe, Inventar): Zeile mit dem Namen sichtbar machen und kurz hervorheben
function suchZeige(k){const z=[...document.querySelectorAll('#inhalt [data-sk="'+k+'"]')].find(e=>e.getClientRects().length);if(!z)return;z.classList.add('such-hl');z.scrollIntoView({block:'center'})}
