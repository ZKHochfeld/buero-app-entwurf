// Ansicht: presse
const SPF={post:{n:'Post (1080 × 1080)',w:1080,h:1080},story:{n:'Story (1080 × 1920)',w:1080,h:1920},quer:{n:'Querformat (1200 × 630)',w:1200,h:630}};
const SPS={rot:{n:'Rot',bg:'#e63323',fg:'#140700',ak:'#fff6e8'},creme:{n:'Creme',bg:'#f4ecdf',fg:'#3a2618',ak:'#e63323'},dunkel:{n:'Dunkel',bg:'#1d1a17',fg:'#f4ecdf',ak:'#e63323'}};
const PHI=[];
function phImg(i){if(PHI[i])return PHI[i];const c=document.createElement('canvas');c.width=1200;c.height=900;const g=c.getContext('2d'),f=[['#3a2618','#e63323','#f2b134'],['#20384a','#7aa6c2','#f4ecdf'],['#2f4a1f','#9cc069','#f2b134']][i%3];
 const gr=g.createLinearGradient(0,0,1200,900);gr.addColorStop(0,f[0]);gr.addColorStop(1,f[1]);g.fillStyle=gr;g.fillRect(0,0,1200,900);
 g.fillStyle=f[2];g.globalAlpha=.35;for(let k=0;k<7;k++){g.beginPath();g.arc(150+k*160,450+Math.sin(k+i)*200,60+((k*37+i*11)%90),0,7);g.fill()}g.globalAlpha=1;
 g.fillStyle='rgba(255,255,255,.9)';g.font='600 46px system-ui,Arial';g.textAlign='center';g.fillText('Bild aus der Einreichung',600,460);PHI[i]=c;return c}
function spInit(i){const p=PM[i];S.sp={i,fmt:S.sp?S.sp.fmt:'post',stil:S.sp?S.sp.stil:'rot',titel:p.titel,zeile:p.datum+' · '+p.zeit,ort:p.ort,hinweis:p.hinweis,upl:null,text:'',var:0,ki:false,ok:null}}
function spWrap(g,t,maxW){const w=t.split(' '),l=[];let cur='';w.forEach(x=>{const tt=cur?cur+' '+x:x;if(g.measureText(tt).width>maxW&&cur){l.push(cur);cur=x}else cur=tt});if(cur)l.push(cur);return l}
function spCover(g,img,x,y,w,h){const iw=img.width,ih=img.height,s=Math.max(w/iw,h/ih),sw=w/s,sh=h/s;g.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,x,y,w,h)}
function spDraw(){const cv=document.getElementById('spc');if(!cv||!S.sp)return;const sp=S.sp,F=SPF[sp.fmt],st=SPS[sp.stil],p=PM[sp.i];cv.setAttribute('aria-label','Vorschau des Sharepics: '+sp.titel+', '+sp.zeile);cv.width=F.w;cv.height=F.h;const g=cv.getContext('2d');
 g.fillStyle=st.bg;g.fillRect(0,0,F.w,F.h);const img=sp.upl||phImg(p.img);
 let ix=0,iy=0,iw=F.w,ih=Math.round(F.h*(sp.fmt==='story'?.52:.56)),tx=64,ty=ih+70,tw=F.w-128;
 if(sp.fmt==='quer'){iw=Math.round(F.w*.5);ih=F.h;tx=iw+48;ty=90;tw=F.w-iw-96}
 spCover(g,img,ix,iy,iw,ih);
 if(p.bildnw){g.font='500 22px system-ui,Arial';const bw=g.measureText(p.bildnw).width+24;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(ix+iw-bw-16,iy+ih-48,bw,34);g.fillStyle='#fff';g.textAlign='left';g.fillText(p.bildnw,ix+iw-bw-4,iy+ih-24)}
 g.fillStyle=st.ak;g.fillRect(tx,ty-34,90,10);
 let k=1;for(const kk of [1,.92,.85,.78,.7,.62,.55]){k=kk;if(spBlock(g,sp,st,F,tx,ty,tw,kk,false)<=F.h-100)break}
 spBlock(g,sp,st,F,tx,ty,tw,k,true);
 g.fillStyle=st.fg;g.textAlign='left';g.font='700 '+(sp.fmt==='quer'?24:28)+'px system-ui,Arial';g.fillText('ZK Hochfeld · SGDV e.V.',tx,F.h-48)}
function spBlock(g,sp,st,F,tx,ty,tw,k,draw){g.textAlign='left';let y=ty,fs=(sp.fmt==='quer'?58:sp.fmt==='story'?92:74)*k,lines;
 do{g.font='800 '+Math.round(fs)+'px system-ui,Arial';lines=spWrap(g,sp.titel||'',tw);if(lines.length>3)fs-=4}while(lines.length>3&&fs>26);
 g.fillStyle=st.fg;lines.forEach(l=>{y+=fs;if(draw)g.fillText(l,tx,y);y+=10});y+=10;
 const m=Math.round((sp.fmt==='quer'?30:sp.fmt==='story'?44:36)*k);
 if(sp.zeile){g.font='700 '+m+'px system-ui,Arial';y+=m;if(draw)g.fillText(sp.zeile,tx,y);y+=14}
 if(sp.ort){g.font='500 '+m+'px system-ui,Arial';spWrap(g,sp.ort,tw).forEach(l=>{y+=m;if(draw)g.fillText(l,tx,y);y+=10})}
 if(sp.hinweis){y+=16;g.font='700 '+(m-4)+'px system-ui,Arial';const hw=Math.min(g.measureText(sp.hinweis).width+36,tw);if(draw){g.fillStyle=st.ak;g.fillRect(tx,y,hw,m+18);g.fillStyle=sp.stil==='rot'?'#e63323':'#fff';g.fillText(sp.hinweis,tx+18,y+m+2)}y+=m+18}
 return y}
function spTexte(p,v){const kurz=p.text.split('. ')[0].replace(/\.$/,'')+'.';
 const anf=['Save the date!','Kommt vorbei!','Wir freuen uns auf euch!'][v%3];
 return anf+'\n\n'+(S.sp.titel||p.titel)+'\n'+(S.sp.zeile||p.datum+', '+p.zeit)+'\n'+(S.sp.ort||p.ort)+(S.sp.hinweis?'\n'+S.sp.hinweis:'')+'\n\n'+kurz+(v%2?'\n\nAlle Infos auf zkhochfeld.de':'')+'\n\n#Hochfeld #Duisburg #ZKHochfeld'}
// Reiter „Sharepics“ im Bereich Veranstaltungen, nur für die WZ-Liste (kein eigener Menüpunkt mehr)
function presseHtml(){const me=S.me;if(!S.sp)spInit(0);const sp=S.sp,p=PM[sp.i];
 let h='<p class="sub">Pressematerial und Sharepics: Bilder und Texte zu den Veranstaltungen. Die Künstler*innen schicken sie per Mail, ihr ladet sie beim Termin unter „Für die Webseite“ hoch. Daraus entstehen Sharepics. Die KI schlägt einen Text vor, ein Mensch entscheidet.</p>';
 h+='<h2>Pressematerial</h2><section class="panel"><ul class="list">'+PM.map((x,i)=>'<li class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0;flex:1"><strong>'+esc(x.titel)+'</strong> <span class="muted">· '+esc(x.datum)+'</span><br><span class="muted" style="font-size:.8125rem">'+esc(x.quelle)+' · '+esc(x.bildnw)+'</span><br>'+
  (x.rechte?'<span class="chip ok">Bildrechte bestätigt</span>':'<span class="chip crit">Bildrechte nicht bestätigt</span>')+(x.status?' <span class="chip ok">'+esc(x.status)+'</span>':'')+'</div><button class="small'+(i===sp.i?' primary':'')+'" data-act="spwahl" data-i="'+i+'">'+(i===sp.i?'Ausgewählt':'Sharepic machen')+'</button></li>').join('')+'</ul></section>';
 h+='<h2>Sharepic: '+esc(p.titel)+'</h2>';
 if(!p.rechte)h+='<div class="box crit"><p><strong>Bildrechte fehlen.</strong> Dieses Bild bitte erst nutzen, wenn die Band oder die Fotografin bestätigt hat, dass wir es verwenden dürfen. Bis dahin ein eigenes Bild hochladen.</p></div>';
 h+='<div class="grid-sp"><section class="panel"><form data-form="sp">'+
  '<label>Format<select data-sp="fmt">'+Object.keys(SPF).map(k=>'<option value="'+k+'"'+(k===sp.fmt?' selected':'')+'>'+SPF[k].n+'</option>').join('')+'</select></label>'+
  '<label>Farbe<select data-sp="stil">'+Object.keys(SPS).map(k=>'<option value="'+k+'"'+(k===sp.stil?' selected':'')+'>'+SPS[k].n+'</option>').join('')+'</select></label>'+
  '<label>Titel<input data-sp="titel" value="'+esc(sp.titel)+'"></label>'+
  '<label>Datum und Uhrzeit<input data-sp="zeile" value="'+esc(sp.zeile)+'"></label>'+
  '<label>Ort<input data-sp="ort" value="'+esc(sp.ort)+'"></label>'+
  '<label>Hinweis (leer lassen, wenn nichts passt)<input data-sp="hinweis" value="'+esc(sp.hinweis)+'" placeholder="z. B. Eintritt frei"></label>'+
  '<label>Eigenes Bild statt des eingereichten<input type="file" accept="image/jpeg,image/png" data-spfile="1"></label>'+
  '<p class="muted" style="font-size:.8125rem;margin:0">Das Bild bleibt auf diesem Gerät, es wird nirgends hochgeladen.</p></form></section>'+
  '<section class="panel"><canvas id="spc" class="spc" role="img" aria-label="Vorschau des Sharepics: '+esc(sp.titel)+', '+esc(sp.zeile)+'"></canvas>'+
  '<div class="row" style="margin-top:10px"><button class="primary" data-act="spdl"'+(!p.rechte&&!sp.upl?' disabled aria-describedby="sp-grund"':'')+'>Als PNG herunterladen</button>'+(!p.rechte&&!sp.upl?'<span id="sp-grund" class="muted" style="font-size:.8125rem;flex-basis:100%">Erst Bildrechte klären oder eigenes Bild nehmen.</span>':'')+'</div>'+
  '<p class="muted" style="font-size:.8125rem">Weiterbearbeiten in Canva: PNG herunterladen und im Team-Konto hochladen. <span class="nurentw">Nur im Entwurf</span> Statt Bricolage Grotesk steht hier eine Systemschrift.</p></section></div>';
 h+='<h2>Text für den Post</h2><section class="panel">'+
  // Textfeld immer da: selbst schreiben oder Vorschlag der KI holen (Wunsch Oezkan 07.12.2026)
  '<p class="muted" style="font-size:.8125rem;margin-top:0">Schreib den Text selbst oder hol dir einen Vorschlag der KI aus Titel, Termin und dem Text der Band. Du entscheidest, was gepostet wird.</p>'+
  '<p class="muted" id="sp-st" style="font-size:.8125rem;margin-top:0">'+(sp.ok?'<span class="chip ok">Freigegeben von '+esc(pn(sp.ok.von))+' am '+esc(sp.ok.am)+'</span>':sp.ki?'<span class="chip warn">Vorschlag der KI, bitte prüfen und anpassen</span>':'')+'</p><textarea id="sp-text" data-sptext="1" rows="9" aria-label="Text für den Post" placeholder="Eigenen Text hier schreiben …">'+esc(sp.text)+'</textarea>'+
   '<div class="row" style="margin-top:8px"><button data-act="spki">'+(sp.ki?'Anderer Vorschlag':'Textvorschlag der KI')+'</button><button class="primary" data-act="spok"'+(sp.ok?' disabled':'')+'>Text so freigeben</button><button data-act="spcopy">Kopieren</button></div>'+
  '<p class="muted" style="font-size:.8125rem"><span class="nurentw">Nur im Entwurf</span> Der Vorschlag ist nur nachgebaut. In echt fragt man die Büro-KI, die nur auf Nachfrage arbeitet.</p></section>';
 h+='<section class="panel" style="margin-top:12px"><div class="row"><button data-act="spgepostet">Als gepostet markieren</button><span class="muted" style="font-size:.8125rem">Setzt die Sharepic-Aufgabe in Öffentlichkeitsarbeit auf erledigt.</span></div></section>';
 return h}
