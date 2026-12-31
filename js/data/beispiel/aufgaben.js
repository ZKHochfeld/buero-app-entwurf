// BEISPIELDATEN (erfunden, keine echten Personen): aufgaben. Für echte Daten wird diese Datei nicht geladen
let nid=100;
const A=[];
T({t:'Raumanfrage Geburtstagsfeier am 12.12. beantworten',b:'vm',p:'deniz',hilfe:[{von:'deniz',an:'mira',t:'Kannst du die Antwort heute rausschicken? Ich liege krank im Bett.',am:'19.11.2026, 18:40',st:'offen'}],frist:'2026-11-21',fs:'arbeit',notiz:'Anfrage kam über das Formular auf der Webseite: Gruppenraum, 14 bis 19 Uhr, etwa 25 Gäste. Vortreffen am Telefon hat stattgefunden.',ks:'Vermietung',wv:'2026-11-19',wvText:'Rückruf: Gästezahl und Ende der Feier klären'});
T({t:'Mietvertrag Chorprobe (Januar) vorbereiten',b:'vm',p:'deniz',frist:'2026-11-17',fs:'arbeit',blk:{grund:'Warte auf Rückmeldung vom Chor, welche Probentage gelten',von:'deniz',am:'18.11.2026, 09:15'}});
T({t:'Anfrage Firmenfeier am 05.12.',b:'vm',p:'deniz',fs:'abgesagt',grund:'Saal an dem Tag schon belegt',frist:'2026-11-17'});
const lesung=T({t:'Lesung am 27.11.: Plakat fertigstellen',b:'va',p:'mira',frist:'2026-11-20',fs:'arbeit',wbVa:'Lesung: Geschichten aus Hochfeld (Fr 27.11.)'});
T({t:'Lesung am 27.11.: Stühle stellen',b:'va',art:'Einsatz',p:'jona',z:'angefragt',datum:'2026-11-27',von:'17:00',bis:'18:00',frist:'2026-11-27'});
T({t:'Lesung am 27.11.: Tontechnik',b:'va',art:'Einsatz',datum:'2026-11-27',von:'17:30',bis:'20:30',frist:'2026-11-27',fach:'Ton',notiz:'Im Team kann niemand die Tontechnik übernehmen. Bitte extern anfragen.'});
const rid=T({t:'Lesung am 27.11.: Tech-Rider prüfen',b:'va',frist:'2026-11-23',ks:'Eigenveranstaltung',notiz:'Von selbst angelegt: Mail an kontakt@ mit Anhang „TechRider_Lesung.pdf“ am 18.11. um 21:14. Die Datei liegt im Ordner Tech-Rider › 2026-11-27 Lesung.',rider:{datei:'TechRider_Lesung.pdf',von:'booking@example.org',ki:false,ok:false}});
rid.log=[{p:'auto',t:'Aus E-Mail angelegt, Anhang abgelegt',am:'18.11., 21:14'}];
T({t:'Kiezabend 22.11. (mit Band): bei der GEMA anmelden',b:'va',p:'mira',frist:'2026-11-21',ks:'Eigenveranstaltung',notiz:'Vor der Veranstaltung im GEMA Onlineportal anmelden. Die Rechnung der GEMA geht danach an Finanzen.'});
T({t:'Kiezabend 22.11.: Setlist von der Band anfordern',b:'va',p:'mira',frist:'2026-11-22',fs:'arbeit',notiz:'Vorlage „E-Mail an die Band“ nutzen. Die Band gibt uns immer eine Setlist, auch bei GEMA-freier Musik. Mit der Band ist vereinbart: Wir kassieren, die Band bekommt den Eintritt gegen Quittung.'});
T({t:'Kiezabend 22.11.: Setlist und Einnahmen bei der GEMA melden',b:'va',frist:'2026-12-13',notiz:'Spätestens 3 Wochen nach der Veranstaltung: Setlist im GEMA Onlineportal unter „Meine Setlists“, dazu die Einnahmen aus dem Kartenverkauf. Oder dort den Link per E-Mail an die Band weiterleiten, dann reicht die Band selbst ein.'});
T({t:'Getränke für Dezember bestellen',b:'bg',art:'Einkauf',p:'sam',frist:'2026-11-24',rem:'2026-11-19',remAn:'zust'});
T({t:'Kiezabend 22.11.: Abendkasse',b:'va',art:'Einsatz',p:'mira',z:'zugesagt',datum:'2026-11-22',von:'17:30',bis:'22:00',frist:'2026-11-22'});
T({t:'Theke beim Café-Nachmittag',b:'bg',art:'Theke',p:'nele',z:'zugesagt',datum:'2026-11-07',von:'14:00',bis:'18:00',frist:'2026-11-07',fs:'erledigt'});
T({t:'Theke beim Musterabend',b:'bg',art:'Theke',p:'nele',z:'zugesagt',datum:'2026-11-14',von:'18:00',bis:'23:00',frist:'2026-11-14',fs:'erledigt',stz:{an:'17:52',ab:'23:20'}});
T({t:'Theke beim Erntefest',b:'bg',art:'Theke',p:'nele',z:'zugesagt',datum:'2026-10-10',von:'14:00',bis:'19:00',frist:'2026-10-10',fs:'erledigt',stz:{an:'13:55',ab:'19:10'}});
T({t:'Theke beim Filmabend',b:'bg',art:'Theke',p:'nele',z:'zugesagt',datum:'2026-10-24',von:'19:00',bis:'23:00',frist:'2026-10-24',fs:'erledigt'});
T({t:'Theke beim Spieleabend',b:'bg',art:'Theke',p:'nele',z:'zugesagt',datum:'2026-11-19',von:'18:00',bis:'22:00',frist:'2026-11-19'});
T({t:'Theke beim Kiezabend',b:'bg',art:'Theke',p:'nele',z:'angefragt',datum:'2026-11-22',von:'18:00',bis:'22:00',frist:'2026-11-22'});
T({t:'Barkasse November abrechnen',b:'fi',p:'alex',frist:'2026-11-30',bk:'2026-11'});
T({t:'Einsätze im Dezember abstimmen',b:'pe',p:'alex',frist:'2026-11-26',notiz:'Im Kalender nachsehen, welche Einsätze im Dezember anstehen und ob alle Schichten besetzt sind. Offene Schichten in der Runde ansprechen.'});
T({t:'Neue Beitrittsformulare ablegen',b:'mi',p:'alex',frist:'2026-11-18'});
T({t:'Verwendungsnachweis Projekt Nachbarschaft',b:'fm',frist:'2026-11-28',fproj:'Projekt Nachbarschaft (Fördermittel)',ks:'Projekt Nachbarschaft (Fördermittel)'});
T({t:'Sharepic: Kiezabend 22.11.',b:'oe',p:'jona',frist:'2026-11-20',notiz:'Bild und Text der Band liegen unter „Sharepics“. Text schlägt die KI vor, du entscheidest.'});
T({t:'Lesung auf Instagram ankündigen',b:'oe',p:'jona',frist:'2026-11-20',wbVa:'Lesung: Geschichten aus Hochfeld (Fr 27.11.)'});

T({t:'Küche: Grundreinigung',b:'ht',art:'Putzen',p:'sam',frist:'2026-11-21'});
T({t:'Licht im Saal prüfen lassen (Elektrofachkraft beauftragen)',b:'ht',p:'jona',frist:'2026-11-14',prf:'h1'});
T({t:'Ordnungsamt: Straßenfest im Frühjahr anmelden',b:'vb',p:'alex',frist:'2026-12-05'});
T({t:'Bastelnachmittag am 26.11. vorbereiten',b:'kj',p:'sam',frist:'2026-11-25',fs:'arbeit'});
T({t:'Bastelmaterial einkaufen',b:'kj',art:'Einkauf',p:'mira',frist:'2026-11-24'});
const ft=T({t:'Foodtruck beim Nachbarschaftsfest am 28.11.',b:'ft',p:'deniz',frist:'2026-11-28',fs:'arbeit',ev:4,
 notiz:'Beispielvorgang aus dem Ablauf „Foodtruck-Einsatz“.',vl:1,
 pack:[{t:'Kochlöffel und Kellen',ok:true},{t:'Kabeltrommel',ok:false},{t:'Wasserkanister',ok:false},{t:'Müllbeutel',ok:true},{t:'Kasse und Wechselgeld',ok:false},{t:'Handschuhe und Desinfektion',ok:false}]});
T({t:'Anfrage aufnehmen: wer, wann, wo, wie viele Gäste',b:'ft',parent:ft.id,p:'deniz',fs:'erledigt',frist:'2026-11-18'});
T({t:'Stellplatz klären: Breite und Länge, Zufahrt',b:'ft',parent:ft.id,p:'deniz',fs:'arbeit',frist:'2026-11-21'});
T({t:'Strom- und Wasseranschluss vor Ort klären',b:'ft',parent:ft.id,p:'deniz',frist:'2026-11-21'});
T({t:'Einkauf nach Menü',b:'ft',parent:ft.id,art:'Einkauf',p:'mira',frist:'2026-11-27'});
T({t:'Packen nach Packliste',b:'ft',parent:ft.id,art:'Sonstiges',p:'jona',frist:'2026-11-27'});
T({t:'Fahren und Aufbau',b:'ft',parent:ft.id,art:'Einsatz',p:'jona',z:'angefragt',datum:'2026-11-28',von:'12:00',bis:'14:00',frist:'2026-11-28'});
T({t:'Theke am Foodtruck',b:'ft',parent:ft.id,art:'Theke',p:'mira',z:'zugesagt',datum:'2026-11-28',von:'14:00',bis:'18:00',frist:'2026-11-28'});
T({t:'Abbau und Reinigung',b:'ft',parent:ft.id,art:'Einsatz',datum:'2026-11-28',von:'18:00',bis:'20:00',frist:'2026-11-28'});
ft.k.push({p:'mira',t:'Ich kann die Theke übernehmen, Sam ist an dem Tag nicht da.',am:'18.11., 16:05'});
ft.ks='Foodtruck';lesung.ks='Eigenveranstaltung';
ft.log=[{p:'mira',t:'Zugesagt: Theke am Foodtruck',am:'18.11., 16:04'},{p:'deniz',t:'Jona für „Fahren und Aufbau“ angefragt',am:'18.11., 11:30'},{p:'deniz',t:'Vorgang aus Ablauf „Foodtruck-Einsatz“ angelegt',am:'17.11., 10:12'}];
// Jede Aufgabe ist ein Vorgang (mit oder ohne Teilaufgaben). Kiezabend, Lesung und Chorprobe: Hauptaufgabe am Termin, die Einzelaufgaben hängen darunter.
function beispielVorgaenge(){
(function(){if(ANSCHLUSS)return;/* echte Daten: keine Beispiel-Verknüpfungen */const ev=(c,d,re)=>E.find(e=>e.cal===c&&e.d===d&&re.test(e.t));
 function vg(o,e,re){if(!e)return;const h=T(Object.assign({fs:'arbeit'},o,{ev:e.i}));A.filter(x=>x!==h&&!x.parent&&re.test(x.t)).forEach(x=>x.parent=h.id);return h}
 vg({t:'Kiezabend 22.11. (mit Band)',b:'va',p:'mira',frist:'2026-11-22',ks:'Eigenveranstaltung',notiz:'Hauptaufgabe für den ganzen Abend. Alle Aufgaben zum Kiezabend stehen darunter.'},ev('va','2026-11-22',/Kiezabend/),/Kiezabend/);
 vg({t:'Lesung am 27.11.: Geschichten aus Hochfeld',b:'va',p:'mira',frist:'2026-11-27',ks:'Eigenveranstaltung',notiz:'Hauptaufgabe für den ganzen Abend. Alle Aufgaben zur Lesung stehen darunter.'},ev('va','2026-11-27',/Lesung/),/Lesung/);
 vg({t:'Vermietung: Chorprobe',b:'vm',p:'deniz',frist:'2026-11-27',ks:'Vermietung',notiz:'Hauptaufgabe für die Vermietung an den Chor. Der Mietvertrag steht darunter.'},ev('rb','2026-11-27',/Chorprobe/),/Chor/);
 // Raumanfrage mit Termin: Raumprüfung, Deal und Mietvertrag erreichbar (Probelauf Vermietung 05.12.2026)
 {const g=A.find(x=>/^Raumanfrage Geburtstagsfeier/.test(x.t)),ge=ev('rb','2026-12-12',/Geburtstag/);if(g&&ge)g.ev=ge.i}
 const bn=A.find(x=>/^Bastelnachmittag am 26\.11\./.test(x.t)),be=ev('rb','2026-11-26',/Bastelnachmittag/);if(bn&&be){bn.ev=be.i;A.filter(x=>x!==bn&&!x.parent&&/^Bastelmaterial/.test(x.t)).forEach(x=>x.parent=bn.id)}
})();
}
// Wartezeit im Entwurf: Seit wann eine Beispiel-Aufgabe offen ist – aus dem ersten Verlauf-Eintrag, sonst 10 Tage vor der Frist (erfunden). Neue Aufgaben bekommen das heutige Datum.
function beispielWartezeit(){
A.forEach(a=>{const am=(a.log[0]&&a.log[0].am)||'',m=/^(\d\d)\.(\d\d)\./.exec(am);let d=/^\d{4}-\d\d-\d\d/.test(am)?am.slice(0,10):m?'2026-'+m[2]+'-'+m[1]:'';if(!d&&a.frist){const x=new Date(a.frist+'T12:00:00');x.setDate(x.getDate()-10);d=x.toISOString().slice(0,10)}a.seit=!d||d>HEUTE?HEUTE:d});
}
const DA=[];let daid=1;
// Post und Postfach info@: keine Aufgaben in der App (Oezkan 13.12.2026: „Das macht eh die Lena und Leute, die Zugang zum E-Mail-Fach haben. Die legen dann Aufgaben an.“)
dauer('Kühlschrank an der Theke prüfen (Datum, Sauberkeit)','bg','woche',{wt:'Do'});
dauer('Verbrauchsmaterial zählen und Einkaufsliste prüfen','ht','monat',{md:1});
