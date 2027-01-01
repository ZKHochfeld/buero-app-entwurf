// Rechteprüfung an einer Stelle (Prüfbericht B2, 27.12.2026): Hier steht je Knopf (act) und Formular (form), wer ihn auslösen darf.
// Die Regeln sind dieselben, nach denen die Seiten den Knopf zeigen. Läuft vor allen anderen Klick-Regeln.
// Das ist noch kein echter Schutz: Den gibt es erst mit Anmeldung und Prüfung auf dem Server.
const rAdm=()=>isAdm(S.me),rPr=()=>spDarf(S.view==='aufgabe'?A.find(a=>a.id===S.a):null),rTeam=()=>!!S.me&&zg()==='team',rBar=()=>barEdit(),rGk=d=>barEdit()||barTheke()&&(gkG(d.id)||{}).von===S.me,rFt=()=>canFt(),rWz=()=>wz(),
 // Kasse: nur wer sie abrechnen darf, und nur solange sie offen ist. Abgeschlossen heißt gesperrt, auch für Finanzen (erst „wieder öffnen“ mit Grund)
 rKasse=d=>{const v=VERANST[+d.va];return kDarf(v)&&!(KASSE[v]&&KASSE[v].fertig)},rVertrag=()=>{const e=E[S.ev];return !!e&&canDeal(e)},
 rEk=d=>{if(rTeam())return true;const e=EK.find(x=>x.id===+d.e);return zg()==='projekt'&&!!e&&(e.von===S.me||(pp().proj||[]).includes(e.zweck))},
 // „Gekauft“: Projekt-Honorarkräfte nur bei Sachen, die sie auch sehen
 rKauf=d=>zg()!=='projekt'||rEk(d),
 rMg=d=>{const m=S.mgEdit&&MG.find(x=>x.id===S.mgEdit);return canSee('mi')&&zg()==='team'&&(wz()||(d.g!=='foerder'&&!(m&&m.g==='foerder')))};
// Abläufe: Team überall, Thekenkräfte nur in ihrem Bereich. Übernehmen und Kommentieren: Team alles außer Aufgaben aus geschützten Bereichen, zu denen man nicht gehört, Thekenkräfte ihren Bereich, Honorarkräfte ihre Projektaufgaben
const rAbl=b=>rTeam()||(b==='bg'&&barTheke()),
 rAufg=t=>!!t&&!!S.me&&(rTeam()?!bb(t.b).s||darfIn(t.b):zg()==='einsatz'?barTheke()&&t.b==='bg':ownTask(t)),
 rNehme=d=>{const t=A.find(x=>x.id===+(d.id||S.a));return rAufg(t)||(!!t&&zg()==='einsatz'&&isEinsatz(t))};
const rHier=()=>rAufg(A.find(x=>x.id===S.a)),rId=d=>rAufg(A.find(x=>x.id===+d.id));
const RECHT_ACT={einst:rAdm,regel:rAdm,raumschalt:rAdm,pack:d=>{const h=A.find(x=>x.id===S.a),z=d.pa?A.find(x=>x.id===+d.pa):h;return rAufg(z)||(!!h&&!!z&&h.parent===z.id&&(h.p===S.me||(h.mit||[]).includes(S.me)))},extrow:d=>rTeam()&&rId(d),extja:d=>rTeam()&&rId(d),ks:rHier,extweg:rHier,anfragen:rHier,extz:d=>d.id?rId(d):rHier(),zusage:d=>{const t=A.find(x=>x.id===+d.id);return !!t&&(t.p===S.me||meineAbs(t,S.me))},nehmealle:rId,erl:rHier,exta:rHier,vganlegen:rTeam,evresweg:rTeam,zugang:rAdm,zanst:rAdm,hkproj:rAdm,bestaetigen:()=>festAdm(),areaedit:d=>rAdm()&&(!bb(d.b).s||festAdm()),areastatus:d=>rAdm()&&(!bb(d.b).s||festAdm()),docnew:rAdm,docnext:rAdm,docreview:rAdm,docsign:rAdm,
 fzok:rWz,fzende:rWz,fzweg:rWz,spgepostet:rPr,spok:rPr,spki:rPr,fpvnw:()=>fpDarf(),
 gkzdel:rGk,gkdel:rGk,fincsv:()=>darfIn('fi'),fserledigt:rId,lagdel:rBar,ftek:rFt,ftidel:rFt,ftzdel:rFt,
 kmodus:rKasse,kmw:rKasse,kvon:rKasse,kvon2:rKasse,kum:rKasse,ktheke:rKasse,kbweg:rKasse,kausdel:rKasse,eknur:rEk,ekok:rKauf,vbmeld:rTeam,vtfeld:d=>!!E[+d.ev]&&canDeal(E[+d.ev]),ehrauf:rTeam,nwauf:rWz,nwweg:rWz,nwehr:rWz,nwtheke:rWz,mitadd:rHier,rbfest:d=>{const r=E[+d.i],v=r&&E.find(e=>e.cal==='va'&&!e.weg&&rbVon(e)===r);return raumDarf()&&!!v&&canDeal(v)},ehrfrag:rTeam,ehrz:rTeam,ehrweg:rTeam,
 ftgdel:rFt,ftres:rFt,join:d=>rAbl(d.b),neueVorlage:d=>rAbl(d.b),nehmeId:rNehme,nehme:rNehme,fs:d=>rAufg(A.find(x=>x.id===+(d.id||S.a)))};
const RECHT_FORM={packneu:rHier,evres:rTeam,afres:rHier,afzum:rHier,zgok:rAdm,area:rAdm,verein:rAdm,aufbew:rAdm,raumneu:rAdm,eapmax:rAdm,vorl:rVertrag,mg:rMg,fzneu:rWz,anw:rWz,fahrt:rWz,webed:()=>canWeb(),
 gkz:rGk,lag:rBar,lagfrei:()=>barEdit()||barTheke(),ftadd:rFt,ftg:rFt,fti:rFt,ftz:rFt,ftze:rFt,ftzub:rFt,
 aufgabe:rTeam,kommentar:()=>rAufg(A.find(x=>x.id===S.a)),beleg:()=>!!S.me&&zg()!=='einsatz',ftx:rFt,punkt:d=>rAbl((VL.find(x=>x.id===+d.v)||{}).b),zeit:()=>!!S.me&&zg()!=='projekt',ekneu:()=>!!S.me&&(zg()!=='einsatz'||barTheke()),dauer:rTeam,pb:d=>{const a=pbVonForm(d);return !!a&&pbDarf(a)},ext:rTeam,ehrp:rTeam,nwneu:rWz,ehrauf:rTeam,invneu:rTeam,zumiet:rTeam};
const darfAktion=(art,name,d)=>{const t=art==='form'?RECHT_FORM:RECHT_ACT;return !Object.hasOwn(t,name)||!!t[name](d)};
function rechtPruefen(e){const f=e.type==='submit',el=f?e.target:e.target.closest&&e.target.closest('[data-act]');if(!el)return;
 const n=f?el.dataset.form:el.dataset.act;if(!n||darfAktion(f?'form':'act',n,el.dataset))return;
 e.preventDefault();e.stopImmediatePropagation();if(e.type!=='input')toast('Das machen hier die Leute aus dem zuständigen Bereich. Sprich sie gern an oder mach dort mit.')}
['click','submit','change','input'].forEach(t=>document.addEventListener(t,rechtPruefen,true));
