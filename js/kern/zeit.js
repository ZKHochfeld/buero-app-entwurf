// Zeit-Hilfen: Datum rechnen, Termine über Mitternacht, vorbei/kommt
function dPlus(d,n){const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)} // Funktion statt const: wird schon beim Start gebraucht (Termine über Mitternacht)
// Veranstaltungen über Mitternacht (Özkan 06.12.2026): Liegt das Ende vor dem Beginn (z. B. 20:00–05:00), endet der Termin am nächsten Tag.
// Er gilt nicht um 0 Uhr als vorbei, sondern erst am Morgen danach zur Endzeit; die Raumprüfung rechnet über Mitternacht.
function uebernacht(x){return !!(x&&x.von&&x.bis&&x.bis<=x.von)}
function endeTag(x){return uebernacht(x)?dPlus(x.d,1):x.d}
function uhrJetzt(){const n=new Date();return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')}
function evVorbei(x){const t=endeTag(x);return t<HEUTE||(t===HEUTE&&uebernacht(x)&&uhrJetzt()>=x.bis)}
function evKommt(x){return !evVorbei(x)}
function evSpan(x){const t=Math.round(Date.parse(x.d+'T12:00:00Z')/864e5)*1440,m=u=>+u.slice(0,2)*60+ +u.slice(3,5),b=x.bis||'24:00';return [t+m(x.von),(uebernacht(x)?t+1440:t)+m(b)]}
function ueberlapp(a,b){if(!a.von||!b.von)return false;const p=evSpan(a),q=evSpan(b);return p[0]<q[1]&&q[0]<p[1]}
function zeitE(e){return [e.von,e.bis].join('–')+(uebernacht(e)?' (bis '+fd(endeTag(e))+')':'')}
function nachtTxt(x){return uebernacht(x)?(x.d?'Endet am nächsten Tag ('+fd(endeTag(x))+').':'Endet am nächsten Tag.'):''}
