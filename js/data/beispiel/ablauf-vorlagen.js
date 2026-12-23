// BEISPIELDATEN (erfunden, keine echten Personen): ablauf-vorlagen. Für echte Daten wird diese Datei nicht geladen
const VL=[
 {id:1,b:'ft',name:'Foodtruck-Einsatz',bst:['A','D'],items:[
  ['Schritt','Anfrage aufnehmen: wer, wann, wo, wie viele Gäste','deniz'],
  ['Schritt','Stellplatz klären: Breite und Länge, Zufahrt','deniz'],
  ['Schritt','Strom- und Wasseranschluss vor Ort klären','deniz'],
  ['Schritt','Einkauf nach Menü','mira'],
  ['Schritt','Packen nach Packliste','sam'],
  ['Einsatz','Fahren und Aufbau','jona'],
  ['Einsatz','Theke am Foodtruck','mira'],
  ['Einsatz','Abbau und Reinigung','jona'],
  ['Anforderung','Stromanschluss vorhanden? Welche Steckdose, wie weit entfernt?','deniz'],
  ['Anforderung','Wasseranschluss vorhanden?','deniz'],
  ['Anforderung','Breite und Länge des Stellplatzes','deniz'],
  ['Packliste','Kochlöffel und Kellen','mira'],['Packliste','Kabeltrommel','jona'],['Packliste','Wasserkanister','sam'],
  ['Packliste','Müllbeutel','sam'],['Packliste','Kasse und Wechselgeld','deniz'],['Packliste','Handschuhe und Desinfektion','mira'],
  ['Tipp','Den Platz vorher fotografieren lassen, dann gibt es vor Ort keine Überraschung.','jona'],
  ['Tipp','Bei Regen: Pavillon mitnehmen.','mira']]},
 {id:2,b:'vm',name:'Raumanfrage',items:[
  // 08.12.2026: 4. Wert = Tage zum Termin (minus = vorher, plus = danach)
  ['Schritt','Anfrage aufnehmen: wer, wann, welcher Raum, wie viele Personen','deniz',-21],
  ['Schritt','Raumbelegung im Kalender prüfen','deniz',-21],
  ['Schritt','Vortreffen oder Telefonat','deniz',-14],
  ['Schritt','Preis und Nebenkosten festlegen','deniz',-14],
  ['Schritt','Vertrag nach Vorlage vorbereiten','deniz',-14],
  ['Schritt','Nach der Veranstaltung: Raum abnehmen','mira',1],
  ['Tipp','Ende der Veranstaltung und Lautstärke früh klären.','mira']]},
 {id:3,b:'va',name:'Konzert mit Band (GEMA)',bst:['G','K','E','S','B','M','T'],items:[
  ['Tipp','Mehrere Bands: für jede Band eine eigene Setlist.','mira']]},
 // Kinder-Checkliste (Stufe 2 – erst klären): keine Namen von Kindern in der App
 {id:4,b:'kj',name:'Kindernachmittag (Kinder-Checkliste)',bst:['G','S'],items:[
  ['Schritt','Raum anfragen: Kinder und Jugend › Anwesenheit › „Raum anfragen“','sam'],
  ['Schritt','Material und Getränke auf die Einkaufsliste','sam'],
  ['Schritt','Am Termin: Kinder zählen und mit den Anmeldebögen auf Papier abgleichen','sam'],
  ['Schritt','Nach dem Termin: Anzahl unter „Anwesenheit“ eintragen, nur Zahlen','sam'],
  ['Schritt','Anmeldebögen, Notfallkontakte und Einverständnisse wieder wegschließen','sam'],
  ['Einsatz','Betreuung','sam'],
  ['Anforderung','Alle Betreuenden haben das erweiterte Führungszeugnis gezeigt (Personal › Führungszeugnisse)','sam'],
  ['Anforderung','Für jedes Kind ein Anmeldebogen mit Notfallkontakt und Einverständnis der Eltern, auf Papier','sam'],
  ['Anforderung','Fotos von Kindern nur mit schriftlicher Einwilligung der Eltern','sam'],
  ['Packliste','Erste-Hilfe-Kasten','sam'],['Packliste','Ordner mit den Anmeldebögen (Papier)','sam'],['Packliste','Bastelmaterial','sam'],
  ['Tipp','Namen von Kindern nie in die App schreiben, auch nicht in Notizen oder Aufgaben.','sam']]},
 // Beispiel-Ablaeufe fuer Finanzen, Personal, Mitglieder, Verein und Behoerden (Vorschlaege, Lena prueft; Probelauf 05.12.2026)
 {id:5,b:'fi',name:'Monatsabschluss',items:[
  ['Schritt','Belege zu prüfen abarbeiten: Topf (Kostenstelle) und Kategorie festlegen, übernehmen','alex'],
  ['Schritt','Auslagen überweisen und unter „Auslagenerstattung“ abhaken','alex'],
  ['Schritt','Bestätigte Stundenzettel auszahlen und abhaken','alex'],
  ['Schritt','PayPal-Auszahlungen mit dem Kontoauszug abgleichen und abhaken','alex'],
  ['Schritt','Barkasse zählen und mit den Belegen abgleichen','alex'],
  ['Schritt','Excel-Datei (CSV) herunterladen und an die Steuerberatung geben','alex'],
  ['Tipp','Vorschlag für den Entwurf. Finanzen prüft die Schritte und passt sie an.','alex']]},
 {id:6,b:'pe',name:'Neue Aushilfe anmelden',items:[
  ['Schritt','Personalbogen auf Papier ausfüllen lassen (Bankverbindung, Steuer-ID) und wegschließen','alex'],
  ['Schritt','Minijob bei der Minijob-Zentrale anmelden','alex'],
  ['Schritt','Stundenlohn unter „Stundenzettel“ eintragen','alex'],
  ['Schritt','Zugang „Einsatz“ in der App geben','alex'],
  ['Anforderung','Arbeitet die Person mit Kindern? Dann erweitertes Führungszeugnis ansehen (Personal › Führungszeugnisse)','alex'],
  ['Tipp','Vorschlag für den Entwurf. Personal prüft die Schritte und passt sie an.','alex']]},
 {id:7,b:'mi',name:'Neues Mitglied aufnehmen',items:[
  ['Schritt','Beitrittsformular prüfen: vollständig und unterschrieben','alex'],
  ['Schritt','Unter „Vereinsmitglieder“ oder „Fördermitglieder“ anlegen','alex'],
  ['Schritt','Papierformular im Mitgliederordner ablegen','alex'],
  ['Schritt','Begrüßung schicken','alex'],
  ['Schritt','Fördermitglied: erste Zahlung bei Finanzen im Blick behalten','alex'],
  ['Tipp','Vorschlag für den Entwurf. Mitglieder prüft die Schritte und passt sie an.','alex']]},
 {id:8,b:'vb',name:'Jahresfristen des Vereins',items:[
  ['Schritt','Mitgliederversammlung einladen (Frist laut Satzung)','alex'],
  ['Schritt','Jahresabschluss und Kassenprüfung vorbereiten','alex'],
  ['Schritt','Steuererklärung des Vereins mit der Steuerberatung, Bescheid zur Gemeinnützigkeit im Blick behalten','alex'],
  ['Schritt','Neuer Vorstand oder geänderte Satzung: beim Vereinsregister anmelden','alex'],
  ['Schritt','Versicherungen prüfen (Haftpflicht, Veranstaltungen)','alex'],
  ['Tipp','Vorschlag für den Entwurf. Die genauen Fristen stehen in der Satzung und im Bescheid des Finanzamts.','alex']]}
].map(v=>({id:v.id,b:v.b,name:v.name,bst:v.bst||[],items:v.items.map(i=>({typ:i[0],t:i[1],von:i[2],tg:i[3]}))}));
