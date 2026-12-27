// BEISPIELDATEN (erfunden, keine echten Personen): externe. Für echte Daten wird diese Datei nicht geladen
const RIDER=[
 ['2 Gesangsmikrofone','2 im Inventar','ok',''],
 ['1 DI-Box für Keyboard','nicht im Inventar','fehlt','DI-Box beschaffen (leihen oder Tontechnik fragen)'],
 ['2 Monitorboxen','nicht im Inventar','fehlt','Monitorboxen klären (Tontechnik fragen)'],
 ['Musikanlage','vorhanden, am 27.11. für die Lesung reserviert','ok',''],
 ['Lesetisch, Leselampe, 2 Stühle','im Haus','ok',''],
 ['Beamer und Leinwand','nicht im Inventar','fehlt','Beamer und Leinwand klären'],
 ['Steckdose an der Bühne','unklar','prüfen','Steckdose an der Bühne ansehen (Arbeiten am Strom nur durch Elektrofachkraft)'],
 ['Soundcheck ab 17:30 Uhr','Einsatz Tontechnik beginnt 17:30 Uhr','ok',''],
 ['Essen für 3 Personen, vegetarisch','noch nicht geplant','fehlt','Essen für 3 Personen besorgen, vegetarisch']];
const EX=[
 {id:1,n:'Kai Brandt',f:'Ton',k:'kai@example.org',kond:'Honorar, ca. 4 Stunden pro Abend',notiz:'Kennt unsere Anlage, bringt eigene Mikrofone mit.'},
 {id:2,n:'Ömer Aydın',f:'Ton',k:'0157 0000000',kond:'Honorar, Pauschale pro Abend',notiz:'Auch für draußen, hat eigene Boxen.'},
 {id:3,n:'Sven Hoffmann',f:'Licht',k:'sven@example.org',kond:'Honorar',notiz:''},
 {id:4,n:'Nadja K.',f:'Theke',k:'0160 0000000',ehr:true,tel:'0160 0000000',gern:'Theke, Kochen',zeit:'am liebsten samstags',ok:{von:'alex',am:'01.11., 10:00'},kond:'ehrenamtlich',notiz:'',eap:true,eapErk:'2026'},
 {id:5,n:'Lea M.',f:'Fotografie',k:'lea@example.org',ehr:true,mail:'lea@example.org',gern:'Fotografieren',zeit:'nach Absprache',ok:{von:'alex',am:'01.11., 10:00'},kond:'ehrenamtlich, Nennung im Bildnachweis',notiz:''}];
