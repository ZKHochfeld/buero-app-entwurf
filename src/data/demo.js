/* Demo-Daten für die neue Büro-App.
   Alle Personen, Termine und Beträge sind erfunden. Die Daten werden relativ zum
   ersten Start erzeugt, damit Fristen und „Heute“ immer sinnvoll wirken. */

import { addDays, todayISO, toISODate, monthKey } from "../core/format.js";

const now = () => new Date().toISOString();
const ago = (hours) => new Date(Date.now() - hours * 3600000).toISOString();
const day = (offset) => addDays(todayISO(), offset);
const thisMonth = monthKey(todayISO());

function person(id, name, role, access, extra = {}) {
  return {
    id, name, role, access,
    email: `${id}@example.org`,
    phone: "",
    isAdmin: false,
    skills: [],
    hourlyRate: null,
    payout: "transfer",
    iban: "",
    projects: [],
    active: true,
    joinedAt: "2026-01-12",
    color: "#8b5e3c",
    note: "",
    ...extra,
  };
}

function area(id, name, short, color, description, extra = {}) {
  return { id, name, short, color, description, sensitive: false, archived: false, ...extra };
}

function member(id, areaId, personId, role, status = "active", since = "2026-01-12") {
  return { id, areaId, personId, role, status, since };
}

function event(id, calendar, title, date, start, end, room, areaId, extra = {}) {
  return {
    id, calendar, title, date, start, end, room, areaId,
    status: "planned",
    published: false,
    category: "",
    description: "",
    entrance: "",
    accessibility: "",
    imageNote: "",
    rental: false,
    planId: null,
    createdBy: "alex",
    createdAt: ago(240),
    updatedAt: ago(24),
    notes: "",
    ...extra,
  };
}

function task(id, title, areaId, extra = {}) {
  return {
    id, title, areaId,
    description: "",
    planId: null,
    eventId: null,
    assigneeId: null,
    status: "open",
    priority: "normal",
    dueDate: null,
    date: null,
    start: null,
    end: null,
    kind: "task",
    checklist: [],
    tags: [],
    createdBy: "alex",
    createdAt: ago(72),
    updatedAt: ago(6),
    completedAt: null,
    completedBy: null,
    blocked: null,
    request: null,
    recurrence: null,
    comments: [],
    history: [{ at: ago(72), personId: "alex", text: "Aufgabe angelegt" }],
    ...extra,
  };
}

function checklist(...texts) {
  return texts.map((text, index) => ({ id: `c${index + 1}`, text, done: false }));
}

function receipt(id, vendor, amount, date, category, areaId, eventId, payment, status, submittedBy, extra = {}) {
  return {
    id, vendor, amount, date, category, areaId, eventId, payment, status,
    note: "",
    file: `${id}-quittung.jpg`,
    submittedBy,
    submittedAt: ago(48),
    approvedBy: null,
    approvedAt: null,
    reimbursedAt: null,
    clarifyNote: "",
    history: [{ at: ago(48), personId: submittedBy, text: "Beleg eingereicht" }],
    ...extra,
  };
}

function booking(id, type, category, description, amount, date, areaId, eventId = null, extra = {}) {
  return {
    id, type, category, description, amount, date, areaId, eventId,
    receiptId: null, createdBy: "lena", createdAt: ago(30), ...extra,
  };
}

export function createDemoData() {
  const people = [
    person("alex", "Alex", "Koordination & Admin", "team", { isAdmin: true, skills: ["Organisation", "Technik"], color: "#bf3a1f", email: "alex@sgdv.example", phone: "0163 000001", note: "Ansprechperson für die App und für Grundsatzfragen." }),
    person("mira", "Mira", "Veranstaltungen", "team", { skills: ["Programm", "Moderation"], color: "#c98a1e", email: "mira@sgdv.example", phone: "0163 000002" }),
    person("deniz", "Deniz", "Vermietung & Foodtruck", "team", { skills: ["Vermietung", "Foodtruck"], color: "#3f7a55", email: "deniz@sgdv.example", phone: "0163 000003" }),
    person("sam", "Sam", "Bar & Kinder/Jugend", "team", { skills: ["Theke", "Kinderarbeit"], color: "#3b6b98", email: "sam@sgdv.example", phone: "0163 000004" }),
    person("jona", "Jona", "Öffentlichkeit & Haus", "team", { skills: ["Presse", "Technik"], color: "#6b4f9e", email: "jona@sgdv.example", phone: "0163 000005" }),
    person("lena", "Lena", "Finanzen & Personal", "team", { skills: ["Finanzen", "Personal"], color: "#8b5e3c", email: "lena@sgdv.example", phone: "0163 000006" }),
    person("elif", "Elif", "Mitglieder & Verwaltung", "team", { skills: ["Verwaltung"], color: "#2f7d7a", email: "elif@sgdv.example", phone: "0163 000007" }),
    person("kim", "Kim", "Honorarkraft Sommerwerkstatt", "project", { projects: ["Sommerwerkstatt"], skills: ["Workshops", "Siebdruck"], color: "#a3405c", email: "kim@example.org", phone: "0163 000008", note: "Arbeitet selbstständig im Förderprojekt." }),
    person("nele", "Nele", "Thekenkraft", "shift", { skills: ["Theke"], hourlyRate: 13.9, payout: "transfer", iban: "DE00 1234 5678 9012 3456 78", color: "#bf3a1f", email: "nele@example.org", phone: "0163 000009" }),
    person("bora", "Bora", "Sicherheitsdienst", "shift", { skills: ["Sicherheit"], hourlyRate: 14.5, payout: "cash", color: "#3f7a55", email: "bora@example.org", phone: "0163 000010" }),
  ];

  const areas = [
    area("va", "Veranstaltungen", "VA", "#bf3a1f", "Programm, Planung und Ablauf der öffentlichen Veranstaltungen."),
    area("vm", "Vermietung", "VM", "#c98a1e", "Raumanfragen, Mietverträge und Belegungen."),
    area("bg", "Bar & Gastronomie", "BG", "#3f7a55", "Theke, Getränke, Lager und Abläufe am Abend."),
    area("fi", "Finanzen", "FI", "#8b5e3c", "Belege, Kasse, Buchhaltung und Zahlungen.", { sensitive: true }),
    area("fm", "Förderprojekte", "FM", "#6b4f9e", "Budget, Mittelabruf und Verwendungsnachweise."),
    area("pe", "Personal", "PE", "#a3405c", "Team, Zugänge, Stundenzettel und Führungszeugnisse.", { sensitive: true }),
    area("mi", "Mitglieder", "MI", "#2f7d7a", "Vereinsmitglieder, Fördermitglieder und Beiträge.", { sensitive: true }),
    area("oe", "Öffentlichkeitsarbeit", "OE", "#3b6b98", "Website, Social Media, Presse und Sharepics."),
    area("ht", "Haus & Technik", "HT", "#7a6759", "Gebäude, Inventar, Reparaturen und Prüfungen."),
    area("vb", "Verein & Behörden", "VB", "#5c4a3d", "Vorstand, Behörden, Versicherung und Grundsatzfragen."),
    area("ft", "Foodtruck", "FT", "#d0742c", "Einsätze, Speisekarte und Kalkulation des Foodtrucks."),
    area("kj", "Kinder & Jugend", "KJ", "#2f7d7a", "Angebote für Kinder und Jugendliche."),
  ];

  const memberships = [
    member("m01", "va", "mira", "lead", "active", "2026-01-12"),
    member("m02", "va", "jona", "deputy", "active", "2026-01-12"),
    member("m03", "va", "sam", "member"),
    member("m04", "va", "elif", "member"),
    member("m05", "vm", "deniz", "lead", "active", "2026-01-12"),
    member("m06", "vm", "mira", "deputy"),
    member("m07", "bg", "sam", "lead", "active", "2026-01-12"),
    member("m08", "bg", "mira", "member"),
    member("m09", "fi", "lena", "lead", "active", "2026-01-12"),
    member("m10", "fi", "alex", "deputy", "active", "2026-01-12"),
    member("m11", "fi", "mira", "member"),
    member("m12", "fm", "lena", "lead", "active", "2026-01-12"),
    member("m13", "fm", "jona", "member"),
    member("m14", "pe", "lena", "lead", "active", "2026-01-12"),
    member("m15", "pe", "alex", "deputy", "active", "2026-01-12"),
    member("m16", "mi", "elif", "lead", "active", "2026-01-12"),
    member("m17", "mi", "alex", "deputy", "active", "2026-01-12"),
    member("m18", "oe", "jona", "lead", "active", "2026-01-12"),
    member("m19", "oe", "sam", "member"),
    member("m20", "ht", "jona", "lead", "active", "2026-01-12"),
    member("m21", "ht", "sam", "deputy"),
    member("m22", "vb", "alex", "lead", "active", "2026-01-12"),
    member("m23", "vb", "mira", "member"),
    member("m24", "ft", "deniz", "lead", "active", "2026-01-12"),
    member("m25", "ft", "sam", "member"),
    member("m26", "kj", "sam", "lead", "active", "2026-01-12"),
    member("m27", "kj", "mira", "member"),
    member("m28", "ht", "bora", "member", "requested", "2026-12-20"),
  ];

  const plans = [
    { id: "pl_kiez", eventId: "e_kiez", title: "Planung: Kiezabend mit Band", areaId: "va", ownerId: "mira", status: "active", notes: "Alle Aufgaben für den Abend an einer Stelle.", createdAt: ago(500) },
    { id: "pl_lesung", eventId: "e_lesung", title: "Planung: Lesung", areaId: "va", ownerId: "mira", status: "active", notes: "", createdAt: ago(420) },
    { id: "pl_latin", eventId: "e_latin", title: "Planung: Latin Night", areaId: "va", ownerId: "mira", status: "active", notes: "", createdAt: ago(300) },
    { id: "pl_winter", eventId: "e_winter", title: "Planung: Wintermarkt", areaId: "ft", ownerId: "deniz", status: "active", notes: "", createdAt: ago(260) },
    { id: "pl_neujahr", eventId: "e_neujahr", title: "Planung: Neujahrsempfang", areaId: "va", ownerId: "mira", status: "active", notes: "", createdAt: ago(200) },
    { id: "pl_miete", eventId: "e_miete", title: "Planung: Geburtstagsfeier", areaId: "vm", ownerId: "deniz", status: "active", notes: "", createdAt: ago(190) },
    { id: "pl_chor", eventId: "e_chor", title: "Planung: Chorprobe", areaId: "vm", ownerId: "deniz", status: "active", notes: "", createdAt: ago(180) },
    { id: "pl_soli", eventId: "e_soli", title: "Planung: Soli-Café", areaId: "va", ownerId: "mira", status: "done", notes: "", createdAt: ago(700) },
    { id: "pl_film", eventId: "e_film", title: "Planung: Filmabend", areaId: "va", ownerId: "mira", status: "done", notes: "", createdAt: ago(800) },
    { id: "pl_sommer", eventId: null, title: "Projekt: Sommerwerkstatt", areaId: "fm", ownerId: "lena", status: "active", notes: "Honorarprojekt. Team-Aufgaben und Projektaufgaben sind getrennt.", createdAt: ago(600) },
    { id: "pl_spiele", eventId: "e_spiele", title: "Planung: Spieleabend", areaId: "bg", ownerId: "sam", status: "active", notes: "", createdAt: ago(120) },
  ];

  const events = [
    event("e_runde", "general", "Büro-Runde", day(0), "10:00", "11:00", "Büro", "vb", { status: "confirmed", description: "Wöchentliche Runde: Was hängt, was ist neu, wer braucht Hilfe?" }),
    event("e_spiele", "room", "Spieleabend", day(0), "18:00", "22:00", "Gruppenraum", "bg", { status: "confirmed", description: "Offener Spieleabend für Nachbar*innen.", planId: "pl_spiele" }),
    event("e_lesung", "events", "Lesung: Geschichten aus Hochfeld", day(1), "19:00", "21:00", "Saal", "va", { status: "planned", published: true, category: "Kultur", entrance: "Eintritt frei, Spende erwünscht", accessibility: "Stufenloser Zugang, barrierefreies WC", description: "Autor*innen aus dem Stadtteil lesen neue Texte. Moderation: Mira.", planId: "pl_lesung" }),
    event("e_kiez", "events", "Kiezabend mit Band", day(3), "19:30", "23:30", "Saal", "va", { status: "confirmed", published: true, category: "Kultur", entrance: "12 €, ermäßigt 8 €", accessibility: "Stufenloser Zugang, barrierefreies WC", description: "Live-Musik, Theke und Begegnung. Banda Ejemplo spielt zwei Sets.", planId: "pl_kiez" }),
    event("e_miete", "room", "Geburtstagsfeier (Vermietung)", day(5), "14:00", "19:00", "Gruppenraum", "vm", { status: "requested", rental: true, description: "Private Feier, ca. 25 Gäste. Anfrage per Telefon.", planId: "pl_miete" }),
    event("e_chor", "room", "Chorprobe (Vermietung)", day(7), "19:00", "22:00", "Saal", "vm", { status: "requested", rental: true, description: "Wöchentliche Probe des Chors.", planId: "pl_chor" }),
    event("e_latin", "events", "Konzert: Latin Night", day(8), "20:00", "02:00", "Saal", "va", { status: "planned", published: false, category: "Kultur", entrance: "15 €, ermäßigt 10 €", accessibility: "Stufenloser Zugang", description: "Tanzabend mit Live-Band. Ende nach Mitternacht.", planId: "pl_latin" }),
    event("e_winter", "events", "Wintermarkt", day(12), "15:00", "21:00", "Hof", "ft", { status: "planned", published: false, category: "Quartier", entrance: "Eintritt frei", accessibility: "Hof ist teilweise gepflastert", description: "Foodtruck, Glühwein, Bastelstand und Bühne.", planId: "pl_winter" }),
    event("e_neujahr", "events", "Neujahrsempfang", day(18), "18:00", "21:00", "Saal", "va", { status: "planned", published: false, category: "Quartier", entrance: "Eintritt frei, Anmeldung erbeten", accessibility: "Stufenloser Zugang, barrierefreies WC", description: "Rückblick, Ausblick und Dank an alle Mitwirkenden.", planId: "pl_neujahr" }),
    event("e_soli", "events", "Soli-Café", day(-2), "14:00", "18:00", "Hof", "va", { status: "confirmed", published: true, category: "Quartier", entrance: "Eintritt frei, Spende", accessibility: "Hof teilweise gepflastert", description: "Kaffee, Kuchen und Gespräche für den guten Zweck.", planId: "pl_soli" }),
    event("e_film", "events", "Filmabend", day(-9), "19:00", "22:00", "Gruppenraum", "va", { status: "confirmed", published: true, category: "Kultur", entrance: "Eintritt frei", accessibility: "Stufenloser Zugang", description: "Dokumentarfilm mit anschließendem Gespräch.", planId: "pl_film" }),
    event("e_cafe", "events", "Café-Nachmittag", day(-14), "14:00", "17:00", "Gruppenraum", "kj", { status: "confirmed", published: true, category: "Quartier", entrance: "Eintritt frei", accessibility: "Stufenloser Zugang", description: "Offener Nachmittag für Familien." }),
    event("e_basteln", "room", "Gruppenraum: Bastelnachmittag", day(10), "14:00", "17:00", "Gruppenraum", "kj", { status: "confirmed", description: "Basteln für Kinder ab 6 Jahren." }),
    event("e_sperre", "room", "Saal gesperrt: Bodenversiegelung", day(6), "08:00", "20:00", "Saal", "ht", { status: "blocked", description: "Handwerker versiegeln den Boden. Saal nicht nutzbar." }),
    event("e_handwerk", "general", "Handwerker: Heizungswartung", day(4), "08:00", "12:00", "Keller", "ht", { status: "confirmed" }),
    event("e_teamabend", "general", "Teamabend", day(15), "18:00", "21:00", "Hof", "vb", { status: "planned", description: "Danke sagen und gemeinsam essen." }),
    event("e_aufbau", "room", "Saal: Kiezabend (Aufbau)", day(3), "16:00", "19:30", "Saal", "va", { status: "confirmed", description: "Aufbau für den Kiezabend." }),
    event("e_urlaub_mira", "vacation", "Mira – abwesend", day(-1), null, null, "", "pe", { endDate: day(2), description: "Urlaub. Kein Grund wird gespeichert.", status: "confirmed" }),
    event("e_urlaub_jona", "vacation", "Jona – abwesend", day(20), null, null, "", "pe", { endDate: day(24), description: "Urlaub.", status: "confirmed" }),
  ];

  const tasks = [
    // Kiezabend
    task("t_kiez_ank", "Ankündigungstext schreiben", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", status: "done", dueDate: day(-8), completedAt: ago(180), completedBy: "jona", history: [{ at: ago(190), personId: "jona", text: "Erledigt" }] }),
    task("t_kiez_plakat", "Plakat fertigstellen", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "mira", status: "doing", dueDate: day(-4), priority: "high", description: "Druckdatei an die Druckerei, Format A3.", checklist: checklist("Layout prüfen", "Texte gegenlesen", "Druckerei anfragen") }),
    task("t_kiez_deal", "Band: Gage und Technik klären", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "mira", dueDate: day(-2), priority: "high", description: "Gage, Ansprechperson, Technikwünsche und Ankunft klären." }),
    task("t_kiez_rider", "Tech-Rider prüfen", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", dueDate: day(-1), tags: ["Technik"], checklist: checklist("Mikrofone", "Monitore", "DI-Boxen", "Soundcheck-Zeit") }),
    task("t_kiez_eintritt", "Eintritt und Abendkasse klären", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "mira", dueDate: day(-1), description: "Wer kassiert, Wechselgeld, PayPal POS." }),
    task("t_kiez_aufbau", "Aufbau", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "sam", kind: "shift", date: day(3), start: "16:00", end: "19:30", dueDate: day(3), request: "accepted", tags: ["Aufbau"] }),
    task("t_kiez_theke", "Theke besetzen", "bg", { planId: "pl_kiez", eventId: "e_kiez", kind: "shift", date: day(3), start: "18:00", end: "23:30", dueDate: day(3), tags: ["Theke"], description: "Zwei Personen wären gut. Eine Person ist gesetzt." }),
    task("t_kiez_einlass", "Einlass und Abendkasse", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "nele", kind: "shift", date: day(3), start: "19:00", end: "23:30", dueDate: day(3), request: "asked", tags: ["Kasse"] }),
    task("t_kiez_abendzettel", "Abendzettel drucken", "bg", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "sam", dueDate: day(3), description: "Zählprotokoll, Strichliste, Unterschriften.", checklist: checklist("Abendzettel drucken", "Barkasse vorbereiten", "Wechselgeld zählen") }),
    task("t_kiez_kasse", "Kasse abrechnen", "fi", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "lena", dueDate: day(4), description: "Zählprotokoll übertragen und Belege prüfen." }),
    task("t_kiez_setlist", "Setlist bei GEMA einreichen", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", dueDate: day(45), tags: ["GEMA"] }),
    task("t_kiez_nach", "Nachbericht schreiben", "oe", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", dueDate: day(7) }),
    task("t_kiez_foto", "Fotograf*in anfragen", "oe", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", dueDate: day(1), description: "Für Dokumentation und Website. Bildrechte klären." }),
    task("t_kiez_technikblatt", "Technik-Blatt erstellen", "ht", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "jona", dueDate: day(2) }),
    task("t_kiez_infoblatt", "Infoblatt für die Band", "va", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "mira", dueDate: day(2), description: "Anfahrt, Ansprechperson, Ablauf, Catering." }),
    task("t_kiez_betreuung", "Band-Betreuung am Abend", "va", { planId: "pl_kiez", eventId: "e_kiez", kind: "shift", date: day(3), start: "18:00", end: "23:30", dueDate: day(3), request: "asked", assigneeId: "elif" }),
    task("t_kiez_getraenke", "Getränkebestand für den Abend prüfen", "bg", { planId: "pl_kiez", eventId: "e_kiez", assigneeId: "sam", dueDate: day(1), priority: "high" }),

    // Lesung
    task("t_les_stuehle", "Stühle stellen", "va", { planId: "pl_lesung", eventId: "e_lesung", kind: "shift", date: day(1), start: "17:00", end: "18:00", dueDate: day(1), tags: ["Aufbau"] }),
    task("t_les_technik", "Technik aufbauen", "va", { planId: "pl_lesung", eventId: "e_lesung", kind: "shift", date: day(1), start: "17:30", end: "20:30", dueDate: day(1), tags: ["Ton"], description: "Zwei Mikrofone, ein Laptop-Anschluss, Saallicht." }),
    task("t_les_plakat", "Plakat aufhängen", "oe", { planId: "pl_lesung", eventId: "e_lesung", assigneeId: "sam", status: "done", dueDate: day(-1), completedAt: ago(30), completedBy: "sam" }),
    task("t_les_abendzettel", "Abendzettel drucken", "bg", { planId: "pl_lesung", eventId: "e_lesung", assigneeId: "mira", dueDate: day(1) }),
    task("t_les_kasse", "Kasse abrechnen", "fi", { planId: "pl_lesung", eventId: "e_lesung", assigneeId: "lena", dueDate: day(2) }),
    task("t_les_abbau", "Stühle zurückstellen", "va", { planId: "pl_lesung", eventId: "e_lesung", kind: "shift", date: day(1), start: "21:00", end: "22:00", dueDate: day(1), tags: ["Abbau"] }),

    // Latin Night
    task("t_lat_deal", "Deal mit Band bestätigen", "va", { planId: "pl_latin", eventId: "e_latin", assigneeId: "mira", dueDate: day(2), priority: "high" }),
    task("t_lat_vertrag", "Vertrag unterschreiben lassen", "va", { planId: "pl_latin", eventId: "e_latin", assigneeId: "mira", status: "doing", dueDate: day(3) }),
    task("t_lat_gema", "Bei der GEMA anmelden", "va", { planId: "pl_latin", eventId: "e_latin", assigneeId: "jona", dueDate: day(4), tags: ["GEMA"] }),
    task("t_lat_rider", "Tech-Rider anfordern", "va", { planId: "pl_latin", eventId: "e_latin", assigneeId: "jona", dueDate: day(1) }),
    task("t_lat_technik", "Technik klären", "ht", { planId: "pl_latin", eventId: "e_latin", assigneeId: "jona", dueDate: day(5), checklist: checklist("Mischpult", "Funkmikrofone", "Licht") }),
    task("t_lat_theke", "Theke besetzen", "bg", { planId: "pl_latin", eventId: "e_latin", kind: "shift", date: day(8), start: "19:00", end: "02:00", dueDate: day(8), tags: ["Theke"] }),
    task("t_lat_einlass", "Einlass", "va", { planId: "pl_latin", eventId: "e_latin", kind: "shift", date: day(8), start: "19:30", end: "23:00", dueDate: day(8), tags: ["Kasse"] }),
    task("t_lat_kasse", "Kasse abrechnen", "fi", { planId: "pl_latin", eventId: "e_latin", assigneeId: "lena", dueDate: day(9) }),

    // Wintermarkt
    task("t_win_plan", "Standplanung für den Hof", "ft", { planId: "pl_winter", eventId: "e_winter", assigneeId: "deniz", status: "doing", dueDate: day(5) }),
    task("t_win_menue", "Foodtruck-Menü planen", "ft", { planId: "pl_winter", eventId: "e_winter", assigneeId: "deniz", dueDate: day(6) }),
    task("t_win_einkauf", "Zutaten einkaufen", "ft", { planId: "pl_winter", eventId: "e_winter", assigneeId: "deniz", dueDate: day(9), kind: "purchase" }),
    task("t_win_helfer", "Helfer*innen suchen", "va", { planId: "pl_winter", eventId: "e_winter", assigneeId: "jona", dueDate: day(7) }),
    task("t_win_theke", "Theke besetzen", "bg", { planId: "pl_winter", eventId: "e_winter", kind: "shift", date: day(12), start: "14:30", end: "21:30", dueDate: day(12), tags: ["Theke"] }),

    // Vermietung
    task("t_mie_anfrage", "Raumanfrage beantworten", "vm", { planId: "pl_miete", eventId: "e_miete", assigneeId: "deniz", dueDate: day(1), description: "Geburtstagsfeier, Gruppenraum, 25 Gäste. Mietvertrag anbieten." }),
    task("t_mie_vertrag", "Mietvertrag vorbereiten", "vm", { planId: "pl_miete", eventId: "e_miete", assigneeId: "deniz", dueDate: day(4), blocked: { reason: "Warte auf Rückmeldung der Mieterin zu den Zeiten.", by: "deniz", at: ago(20) } }),
    task("t_mie_schluessel", "Schlüsselübergabe planen", "vm", { planId: "pl_miete", eventId: "e_miete", assigneeId: "deniz", dueDate: day(4) }),
    task("t_chor_vertrag", "Mietvertrag Chorprobe", "vm", { planId: "pl_chor", eventId: "e_chor", assigneeId: "deniz", dueDate: day(3) }),
    task("t_chor_pruefung", "Raumprüfung: Chorprobe", "vm", { planId: "pl_chor", eventId: "e_chor", assigneeId: "mira", status: "done", dueDate: day(-1), completedAt: ago(40), completedBy: "mira" }),

    // Spieleabend
    task("t_spiele_vor", "Spieleabend vorbereiten", "bg", { planId: "pl_spiele", eventId: "e_spiele", assigneeId: "sam", dueDate: day(0), priority: "high", checklist: checklist("Tische stellen", "Spiele bereitstellen", "Kaffee kochen") }),
    task("t_spiele_theke", "Theke beim Spieleabend", "bg", { planId: "pl_spiele", eventId: "e_spiele", assigneeId: "nele", kind: "shift", date: day(0), start: "18:00", end: "22:00", dueDate: day(0), request: "accepted", tags: ["Theke"] }),
    task("t_spiele_sicherheit", "Sicherheitsdienst Spieleabend", "ht", { planId: "pl_spiele", eventId: "e_spiele", assigneeId: "bora", kind: "shift", date: day(0), start: "19:00", end: "23:00", dueDate: day(0), request: "accepted", tags: ["Sicherheit"] }),
    task("t_spiele_abbau", "Spieleabend abbauen", "bg", { planId: "pl_spiele", eventId: "e_spiele", kind: "shift", date: day(0), start: "22:00", end: "23:00", dueDate: day(0), tags: ["Abbau"] }),
    task("t_spiele_kasse", "Kasse Spieleabend", "fi", { planId: "pl_spiele", eventId: "e_spiele", assigneeId: "lena", dueDate: day(1) }),

    // Laufender Betrieb / Bereiche
    task("t_bg_bestand", "Getränkebestand prüfen", "bg", { assigneeId: "sam", dueDate: day(-1), priority: "high", description: "Lager zählen und Fehlbestand auf die Einkaufsliste setzen.", checklist: checklist("Lager zählen", "Fehlbestand notieren", "Einkauf anlegen") }),
    task("t_bg_kuehl", "Kühlschrank an der Theke prüfen", "bg", { dueDate: day(0), recurrence: "weekly", description: "Temperatur messen, Abgelaufenes entsorgen, Datum prüfen." }),
    task("t_bg_einkauf", "Einkauf Dezember", "bg", { assigneeId: "sam", dueDate: day(2) }),
    task("t_oe_buero", "Büromaterial bestellen", "oe", { assigneeId: "jona", dueDate: day(5) }),
    task("t_oe_druck", "Angebot Druckerei einholen", "oe", { assigneeId: "jona", dueDate: day(6) }),
    task("t_oe_flyer", "Flyer verteilen", "oe", { dueDate: day(4) }),
    task("t_oe_instagram", "Instagram-Beitrag vorbereiten", "oe", { dueDate: day(3) }),
    task("t_oe_sharepic", "Sharepic Wintermarkt", "oe", { assigneeId: "jona", dueDate: day(6) }),
    task("t_oe_web", "Website: Wintermarkt freigeben", "va", { assigneeId: "jona", dueDate: day(7) }),
    task("t_mi_beitraege", "Mitgliedsbeiträge prüfen", "mi", { assigneeId: "elif", dueDate: day(10) }),
    task("t_mi_teamabend", "Teamabend planen", "mi", { assigneeId: "sam", dueDate: day(15) }),
    task("t_pe_fz", "Führungszeugnis-Liste aktualisieren", "pe", { assigneeId: "lena", dueDate: day(14) }),
    task("t_pe_einarbeitung", "Neue Thekenkraft einarbeiten", "pe", { assigneeId: "sam", dueDate: day(9) }),
    task("t_fm_vnw", "Verwendungsnachweis Sommerwerkstatt", "fm", { assigneeId: "lena", dueDate: day(21), fundingId: "f_sommer", description: "Belege prüfen und Verwendungsnachweis vorbereiten." }),
    task("t_fm_zwischen", "Fördermittel: Zwischenbericht", "fm", { assigneeId: "lena", dueDate: day(30), fundingId: "f_sommer" }),
    task("t_ht_heizung", "Heizungswartung begleiten", "ht", { assigneeId: "jona", dueDate: day(4) }),
    task("t_ht_kabel", "Kabeltrommel prüfen", "ht", { assigneeId: "jona", dueDate: day(20) }),
    task("t_ht_lager", "Lager aufräumen", "ht", { dueDate: day(8) }),
    task("t_ht_pflanzen", "Pflanzen gießen", "ht", { dueDate: day(0) }),
    task("t_ht_muell", "Müll rausbringen", "ht", { dueDate: day(0) }),
    task("t_bg_altglas", "Altglas wegbringen", "bg", { dueDate: day(2) }),
    task("t_fi_belege", "Belege prüfen", "fi", { assigneeId: "lena", dueDate: day(2), priority: "high", description: "Offene Belege durchsehen und freigeben." }),
    task("t_fi_kasse", "Kasse zählen", "fi", { assigneeId: "lena", dueDate: day(5) }),
    task("t_vb_datenschutz", "Datenschutz: Einwilligungen prüfen", "vb", { assigneeId: "alex", dueDate: day(25) }),
    task("t_vb_runde", "Büro-Runde vorbereiten", "vb", { assigneeId: "alex", dueDate: day(0), priority: "high", description: "Offene Punkte aus den Bereichen sammeln." }),
    task("t_soli_kasse", "Soli-Café Kasse abrechnen", "fi", { assigneeId: "lena", dueDate: day(-1), priority: "high", description: "Zählprotokoll und Belege zum Soli-Café." }),
    task("t_film_nach", "Filmabend Nachbericht", "oe", { assigneeId: "jona", status: "done", dueDate: day(-5), completedAt: ago(120), completedBy: "jona" }),
    task("t_absage", "Weihnachtsmarkt-Stand absagen", "va", { status: "cancelled", dueDate: day(-3), assigneeId: "mira", description: "Stand wurde nicht gebraucht." }),

    // Projekt Sommerwerkstatt (nur Kim / Projektzugang)
    task("t_kim_konzept", "Workshop-Konzept schreiben", "fm", { planId: "pl_sommer", assigneeId: "kim", status: "doing", dueDate: day(6), description: "Ablauf, Material und Zeitplan für sechs Termine." }),
    task("t_kim_material", "Workshop-Material besorgen", "fm", { planId: "pl_sommer", assigneeId: "kim", dueDate: day(8), kind: "purchase" }),
    task("t_kim_rechnung", "Honorarrechnung schreiben", "fm", { planId: "pl_sommer", assigneeId: "kim", dueDate: day(5), description: "Rechnung mit eigener Nummer an Finanzen." }),
  ];

  const shopping = [
    { id: "s1", title: "Saft für die Theke", quantity: 6, unit: "Flasche", areaId: "bg", eventId: "e_kiez", purpose: "Kiezabend", dueDate: day(2), status: "open", createdBy: "sam", createdAt: ago(60) },
    { id: "s2", title: "Eiswürfel", quantity: 4, unit: "Beutel", areaId: "bg", eventId: "e_kiez", purpose: "Kiezabend", dueDate: day(3), status: "open", createdBy: "sam", createdAt: ago(58) },
    { id: "s3", title: "Gaffa-Tape", quantity: 2, unit: "Rolle", areaId: "ht", eventId: "e_lesung", purpose: "Kabel sichern", dueDate: day(1), status: "open", createdBy: "jona", createdAt: ago(52) },
    { id: "s4", title: "Blumen für die Bühne", quantity: 3, unit: "Strauß", areaId: "va", eventId: "e_kiez", purpose: "Bühnenbild", dueDate: day(3), status: "open", createdBy: "mira", createdAt: ago(50) },
    { id: "s5", title: "Kabelbinder", quantity: 1, unit: "Packung", areaId: "ht", eventId: null, purpose: "Lager auffüllen", dueDate: day(5), status: "open", createdBy: "jona", createdAt: ago(48) },
    { id: "s6", title: "Milch für Kaffee", quantity: 2, unit: "Liter", areaId: "bg", eventId: "e_spiele", purpose: "Spieleabend", dueDate: day(0), status: "open", createdBy: "sam", createdAt: ago(20) },
    { id: "s7", title: "Druckerpapier", quantity: 1, unit: "Packung", areaId: "oe", eventId: null, purpose: "Flyer und Plakate", dueDate: day(7), status: "open", createdBy: "jona", createdAt: ago(40) },
    { id: "s8", title: "Müllbeutel", quantity: 2, unit: "Packung", areaId: "ht", eventId: "e_winter", purpose: "Wintermarkt", dueDate: day(10), status: "open", createdBy: "sam", createdAt: ago(36) },
    { id: "s9", title: "Glühweingewürz", quantity: 2, unit: "Packung", areaId: "ft", eventId: "e_winter", purpose: "Wintermarkt", dueDate: day(9), status: "open", createdBy: "deniz", createdAt: ago(30) },
  ];

  const receipts = [
    receipt("r1", "Druckerei Hochfeld", 84.5, day(-2), "Werbung: Druck", "oe", "e_kiez", "transfer", "submitted", "mira", { note: "50 Plakate A3, 200 Flyer A6." }),
    receipt("r2", "Getränkemarkt", 126.4, day(-1), "Wareneinsatz Getränke und Essen", "bg", "e_kiez", "card", "submitted", "sam", { note: "Säfte, Wasser und Eis." }),
    receipt("r3", "Tankstelle", 68.2, day(-4), "Fahrtkosten", "ft", "e_winter", "advance", "approved", "deniz", { approvedBy: "lena", approvedAt: ago(50), note: "Diesel für den Foodtruck." }),
    receipt("r4", "Baumarkt", 39.9, day(-6), "Deko", "va", "e_lesung", "cash", "clarify", "sam", { clarifyNote: "Bitte prüfen, ob die Deko wirklich zum Projekt gehört." }),
    receipt("r5", "Catering Sonne", 150.0, day(-10), "Catering für Künstler*innen", "va", "e_soli", "transfer", "reimbursed", "mira", { approvedBy: "lena", approvedAt: ago(200), reimbursedAt: day(-8), note: "Catering beim Soli-Café." }),
    receipt("r6", "Bürobedarf", 22.3, day(-3), "Büromaterial", "oe", null, "card", "approved", "jona", { approvedBy: "lena", approvedAt: ago(40), note: "Ordner und Stifte." }),
    receipt("r7", "Sicherheitsservice", 180.0, day(-9), "Sicherheit", "ht", "e_film", "transfer", "submitted", "jona", { note: "Sicherheitsdienst Filmabend." }),
  ];

  const bookings = [
    booking("b1", "income", "Eintritt Abendkasse", "Soli-Café Eintritt und Spenden", 320, day(-2), "va", "e_soli"),
    booking("b2", "income", "Getränke", "Soli-Café Getränke", 480, day(-2), "bg", "e_soli"),
    booking("b3", "expense", "Gagen", "Gage Soli-Café", 450, day(-2), "va", "e_soli"),
    booking("b4", "expense", "Wareneinsatz Getränke und Essen", "Wareneinsatz Soli-Café", 120, day(-2), "bg", "e_soli"),
    booking("b5", "income", "Eintritt Abendkasse", "Filmabend Eintritt", 180, day(-9), "va", "e_film"),
    booking("b6", "expense", "Sicherheit", "Sicherheitsdienst Filmabend", 90, day(-9), "ht", "e_film"),
    booking("b7", "income", "Sonstige Einnahmen", "Spende für die Vereinsarbeit", 500, day(-5), "vb", null),
    booking("b8", "expense", "Büromaterial", "Büromaterial", 22.3, day(-3), "oe", null),
    booking("b9", "expense", "Miete", "Monatsmiete Büro", 800, day(-12), "vb", null),
    booking("b10", "expense", "Werbung: Druck", "Plakate Kiezabend", 84.5, day(-2), "oe", "e_kiez"),
    booking("b11", "expense", "Fahrtkosten", "Diesel Foodtruck", 68.2, day(-4), "ft", "e_winter"),
  ];

  const inventory = [
    { id: "i1", name: "Beamer", category: "Videotechnik", quantity: 2, minQuantity: 0, location: "Büro", condition: "ok", nextCheck: day(30), notes: "HDMI-Kabel dabei.", reservations: [{ id: "res1", eventId: "e_kiez", date: day(3), personId: "mira", quantity: 1, note: "Für Bühnenbild" }] },
    { id: "i2", name: "Leinwand", category: "Videotechnik", quantity: 1, minQuantity: 0, location: "Büro", condition: "ok", nextCheck: day(60), notes: "", reservations: [] },
    { id: "i3", name: "Kabeltrommel", category: "Strom und Kabel", quantity: 3, minQuantity: 1, location: "Lager Hof", condition: "ok", nextCheck: day(10), notes: "Vor Benutzung Sichtprüfung.", reservations: [{ id: "res2", eventId: "e_lesung", date: day(1), personId: "jona", quantity: 1, note: "Technik Lesung" }] },
    { id: "i4", name: "Funkmikrofone", category: "Tontechnik", quantity: 4, minQuantity: 2, location: "Büro", condition: "ok", nextCheck: day(45), notes: "Mit Batterien.", reservations: [{ id: "res3", eventId: "e_kiez", date: day(3), personId: "jona", quantity: 2, note: "Gesang" }] },
    { id: "i5", name: "Mischpult", category: "Tontechnik", quantity: 1, minQuantity: 0, location: "Büro", condition: "ok", nextCheck: day(90), notes: "12 Kanäle.", reservations: [] },
    { id: "i6", name: "Bühnenpodeste", category: "Bühne", quantity: 6, minQuantity: 0, location: "Lager Saal", condition: "ok", nextCheck: day(120), notes: "Je 2 × 1 m.", reservations: [] },
    { id: "i7", name: "Faltpavillons", category: "Zelt und Draußen", quantity: 4, minQuantity: 2, location: "Lager Hof", condition: "ok", nextCheck: day(75), notes: "", reservations: [{ id: "res4", eventId: "e_winter", date: day(12), personId: "deniz", quantity: 3, note: "Marktstände" }] },
    { id: "i8", name: "Stehtische", category: "Möbel", quantity: 8, minQuantity: 0, location: "Lager Saal", condition: "ok", nextCheck: day(200), notes: "", reservations: [] },
    { id: "i9", name: "Gläser", category: "Geschirr und Gläser", quantity: 120, minQuantity: 60, location: "Theke", condition: "ok", nextCheck: day(150), notes: "Gemischte Gläser.", reservations: [] },
    { id: "i10", name: "Kaffeemaschine", category: "Küche", quantity: 1, minQuantity: 0, location: "Küche", condition: "repair", nextCheck: day(20), notes: "Entkalkung steht an.", reservations: [] },
    { id: "i11", name: "Getränkekühlschrank", category: "Küche", quantity: 1, minQuantity: 0, location: "Theke", condition: "ok", nextCheck: day(60), notes: "", reservations: [] },
    { id: "i12", name: "Werkzeugkoffer", category: "Werkzeug", quantity: 1, minQuantity: 0, location: "Werkstatt", condition: "ok", nextCheck: day(90), notes: "", reservations: [] },
    { id: "i13", name: "Leiter", category: "Sicherheit", quantity: 2, minQuantity: 1, location: "Lager Hof", condition: "ok", nextCheck: day(25), notes: "Sichtprüfung vor jeder Nutzung.", reservations: [] },
    { id: "i14", name: "Fahrradanhänger", category: "Fahrzeug", quantity: 1, minQuantity: 0, location: "Hof", condition: "ok", nextCheck: day(180), notes: "", reservations: [] },
    { id: "i15", name: "Strohhalme", category: "Theke", quantity: 150, minQuantity: 200, location: "Theke", condition: "ok", nextCheck: null, notes: "Verbrauchsmaterial.", reservations: [] },
    { id: "i16", name: "Tischdecken", category: "Möbel", quantity: 10, minQuantity: 0, location: "Lager Saal", condition: "ok", nextCheck: null, notes: "", reservations: [] },
    { id: "i17", name: "Nintendo Switch", category: "Spiel und Sport", quantity: 1, minQuantity: 0, location: "Büro", condition: "ok", nextCheck: null, notes: "Für Spieleabende.", reservations: [] },
  ];

  const messages = [
    {
      id: "n1", subject: "Neue Hygieneregeln an der Theke", fromId: "sam",
      body: "Ab sofort hängt die neue Hygienekarte in der Küche. Bitte vor jedem Einsatz kurz durchlesen:\n\n1. Offene Packungen beschriften und abdecken.\n2. Kühlschrank täglich prüfen, Temperatur unter 7 °C.\n3. Am Ende der Schicht Theke und Geräte reinigen.\n\nDanke euch!",
      audience: { all: false, areaIds: ["bg"], personIds: [] },
      requiresAck: true, dueDate: day(5), createdAt: ago(26),
      readBy: ["nele", "sam"], ackedBy: ["nele"], attachment: "hygieneplan.pdf",
    },
    {
      id: "n2", subject: "Büro-Runde am Montag", fromId: "alex",
      body: "Die nächste Büro-Runde ist am Montag um 10 Uhr im Büro. Auf der Tagesordnung: Wintermarkt, offene Kassenberichte und die Frage, wer im Januar die Theke koordiniert.\n\nWer etwas ergänzen möchte, schreibt es bitte vorher in die Aufgabe „Büro-Runde vorbereiten“.",
      audience: { all: true, areaIds: [], personIds: [] },
      requiresAck: false, dueDate: null, createdAt: ago(44),
      readBy: ["mira", "deniz", "sam"], ackedBy: [], attachment: "",
    },
    {
      id: "n3", subject: "Wintermarkt: Helfer*innen gesucht", fromId: "jona",
      body: "Für den Wintermarkt am Hof brauchen wir noch Unterstützung beim Aufbau, am Bastelstand und beim Abbau. Meldet euch gern direkt bei mir oder tragt euch in die offenen Schichten ein.\n\nDanke!",
      audience: { all: true, areaIds: [], personIds: [] },
      requiresAck: false, dueDate: null, createdAt: ago(70),
      readBy: ["sam"], ackedBy: [], attachment: "",
    },
    {
      id: "n4", subject: "Beleg fehlt: Baumarkt", fromId: "lena",
      body: "Hallo Sam, beim Beleg vom Baumarkt fehlt eine klare Zuordnung. Bitte schick mir kurz, wofür die Deko war. Danke!",
      audience: { all: false, areaIds: [], personIds: ["sam"] },
      requiresAck: true, dueDate: day(2), createdAt: ago(12),
      readBy: [], ackedBy: [], attachment: "",
    },
  ];

  const timesheets = [
    { id: "ts_nele_current", personId: "nele", month: thisMonth, status: "submitted", submittedAt: ago(8), approvedBy: null, approvedAt: null, note: "" },
    { id: "ts_nele_prev", personId: "nele", month: monthKey(day(-32)), status: "approved", submittedAt: ago(240), approvedBy: "lena", approvedAt: ago(230), note: "" },
    { id: "ts_bora_current", personId: "bora", month: thisMonth, status: "draft", submittedAt: null, approvedBy: null, approvedAt: null, note: "" },
  ];

  const timeEntries = [
    { id: "z1", personId: "nele", taskId: "t_spiele_theke", eventId: "e_spiele", date: day(-2), start: "18:00", end: "23:00", breakMinutes: 15, note: "Theke Café-Nachmittag" },
    { id: "z2", personId: "nele", taskId: "t_les_technik", eventId: "e_lesung", date: day(-1), start: "17:00", end: "22:00", breakMinutes: 0, note: "Aufbau Lesung" },
    { id: "z3", personId: "bora", taskId: "t_spiele_sicherheit", eventId: "e_spiele", date: day(-1), start: "18:00", end: "23:00", breakMinutes: 0, note: "Sicherheitsdienst" },
    { id: "z4", personId: "nele", taskId: null, eventId: null, date: monthKey(day(-32)) + "-12", start: "18:00", end: "23:00", breakMinutes: 15, note: "Theke" },
    { id: "z5", personId: "nele", taskId: null, eventId: null, date: monthKey(day(-32)) + "-19", start: "19:00", end: "23:30", breakMinutes: 0, note: "Theke" },
  ];

  const deals = [
    { id: "d1", eventId: "e_kiez", artist: "Banda Ejemplo", contact: "Ana Beispiel · booking@example.org", feeType: "fixed", fee: 900, splitPercent: 0, contractStatus: "signed", contractNumber: "2026-014", notes: "Gage 900 € brutto. Technik: 2 Gesangsmikros, DI-Boxen, Soundcheck 18:00.", techRider: "2 Gesangsmikros, 2 Monitorwege, DI für Bass, Soundcheck 18:00.", createdAt: ago(300) },
    { id: "d2", eventId: "e_latin", artist: "Los Ejemplos", contact: "Carla · management@example.org", feeType: "split", fee: 0, splitPercent: 70, contractStatus: "draft", contractNumber: "", notes: "70 % vom Eintritt nach Abzug der Technikkosten. Mindestgage 600 €.", techRider: "Perkussion, 3 Gesangsmikros, Lichtanlage.", createdAt: ago(80) },
  ];

  const funding = [
    {
      id: "f_sommer", name: "Sommerwerkstatt", funder: "Stadt Duisburg", program: "Kultur im Quartier",
      budget: 12000, spent: 4800, deadline: day(45), status: "active", managerId: "lena",
      positions: [
        { name: "Honorare", budget: 6000, spent: 2800 },
        { name: "Sachkosten", budget: 4000, spent: 1500 },
        { name: "Öffentlichkeitsarbeit", budget: 2000, spent: 500 },
      ],
      notes: "Verwendungsnachweis bis 45 Tage nach Projektende.",
    },
    {
      id: "f_garten", name: "Nachbarschaftsgarten", funder: "Stiftung Miteinander", program: "Grüne Nachbarschaft",
      budget: 5000, spent: 5000, deadline: day(-10), status: "active", managerId: "lena",
      positions: [
        { name: "Material", budget: 3000, spent: 3200 },
        { name: "Honorare", budget: 2000, spent: 1800 },
      ],
      notes: "Frist überschritten. Verwendungsnachweis dringend einreichen.",
    },
  ];

  const gema = [
    { id: "g1", eventId: "e_kiez", registered: true, setlistStatus: "open", audience: 85, fee: 38, notes: "Anmeldung über das GEMA-Portal." },
    { id: "g2", eventId: "e_latin", registered: false, setlistStatus: "requested", audience: 120, fee: 0, notes: "Band liefert Setlist nach dem Auftritt." },
    { id: "g3", eventId: "e_lesung", registered: false, setlistStatus: "not-needed", audience: 0, fee: 0, notes: "Keine Musik." },
  ];

  const foodtruck = [
    {
      id: "ft1", eventId: "e_winter",
      items: [
        { id: "fti1", name: "Pommes", price: 4.5, portions: 120, cost: 1.1 },
        { id: "fti2", name: "Currywurst", price: 5.5, portions: 100, cost: 2.0 },
        { id: "fti3", name: "Glühwein", price: 3.5, portions: 80, cost: 1.2 },
      ],
      notes: "Wintermarkt, Hof. Strom und Wasser vorhanden.",
    },
  ];

  const members = [
    { id: "mem1", name: "Anna Beispiel", type: "verein", since: "2023-03-01", email: "anna@example.org", address: "Musterstraße 1, 47053 Duisburg", fee: 60, interval: "yearly", status: "active" },
    { id: "mem2", name: "Bernd Beispiel", type: "verein", since: "2024-01-15", email: "bernd@example.org", address: "Musterstraße 2, 47053 Duisburg", fee: 60, interval: "yearly", status: "active" },
    { id: "mem3", name: "Cem Beispiel", type: "verein", since: "2022-09-01", email: "cem@example.org", address: "Musterstraße 3, 47053 Duisburg", fee: 5, interval: "monthly", status: "active" },
    { id: "mem4", name: "Dana Beispiel", type: "verein", since: "2025-02-01", email: "dana@example.org", address: "Musterstraße 4, 47053 Duisburg", fee: 60, interval: "yearly", status: "active" },
    { id: "mem5", name: "Erol Beispiel", type: "verein", since: "2021-06-01", email: "erol@example.org", address: "Musterstraße 5, 47053 Duisburg", fee: 60, interval: "yearly", status: "active" },
    { id: "mem6", name: "Frida Beispiel", type: "foerder", since: "2025-11-01", email: "frida@example.org", address: "Musterstraße 6, 47053 Duisburg", fee: 120, interval: "yearly", status: "active" },
    { id: "mem7", name: "Gül Beispiel", type: "foerder", since: "2024-05-01", email: "guel@example.org", address: "Musterstraße 7, 47053 Duisburg", fee: 10, interval: "monthly", status: "active" },
    { id: "mem8", name: "Henning Beispiel", type: "foerder", since: "2023-10-01", email: "henning@example.org", address: "Musterstraße 8, 47053 Duisburg", fee: 120, interval: "yearly", status: "active" },
    { id: "mem9", name: "Ida Beispiel", type: "verein", since: "2019-01-01", email: "ida@example.org", address: "Musterstraße 9, 47053 Duisburg", fee: 60, interval: "yearly", status: "ended", ended: "2026-06-30" },
  ];

  const templates = [
    {
      id: "tpl_konzert", name: "Konzert mit Band", areaId: "va",
      description: "Der komplette Abend mit Live-Musik: Ankündigung, Technik, Theke, Kasse und Nachbereitung.",
      tasks: [
        { title: "Ankündigungstext schreiben", dueOffset: -21, kind: "task" },
        { title: "Plakat gestalten und drucken", dueOffset: -14, kind: "task" },
        { title: "Band: Gage und Technik klären", dueOffset: -28, kind: "task" },
        { title: "Tech-Rider prüfen", dueOffset: -7, kind: "task" },
        { title: "Theke besetzen", dueOffset: 0, kind: "shift", start: "18:00", end: "23:00" },
        { title: "Einlass und Abendkasse", dueOffset: 0, kind: "shift", start: "19:00", end: "23:30" },
        { title: "Abendzettel drucken", dueOffset: 0, kind: "task" },
        { title: "Kasse abrechnen", dueOffset: 1, kind: "task" },
        { title: "Nachbericht schreiben", dueOffset: 7, kind: "task" },
      ],
      createdAt: ago(600),
    },
    {
      id: "tpl_lesung", name: "Lesung", areaId: "va",
      description: "Ruhiger Abend mit Lesung: Stühle, Technik, Abendkasse und Nachbereitung.",
      tasks: [
        { title: "Ankündigungstext schreiben", dueOffset: -21, kind: "task" },
        { title: "Plakat aufhängen", dueOffset: -7, kind: "task" },
        { title: "Stühle stellen", dueOffset: 0, kind: "shift", start: "17:00", end: "18:00" },
        { title: "Technik aufbauen", dueOffset: 0, kind: "shift", start: "17:30", end: "20:30" },
        { title: "Abendzettel drucken", dueOffset: 0, kind: "task" },
        { title: "Kasse abrechnen", dueOffset: 1, kind: "task" },
        { title: "Nachbericht schreiben", dueOffset: 5, kind: "task" },
      ],
      createdAt: ago(520),
    },
    {
      id: "tpl_miete", name: "Vermietung", areaId: "vm",
      description: "Raumanfrage, Mietvertrag, Übergabe und Abrechnung.",
      tasks: [
        { title: "Raumanfrage beantworten", dueOffset: -7, kind: "task" },
        { title: "Mietvertrag vorbereiten", dueOffset: -3, kind: "task" },
        { title: "Schlüsselübergabe planen", dueOffset: 0, kind: "task" },
        { title: "Nachberechnung und Übergabe prüfen", dueOffset: 2, kind: "task" },
      ],
      createdAt: ago(480),
    },
    {
      id: "tpl_winter", name: "Wintermarkt", areaId: "ft",
      description: "Draußen-Einsatz mit Foodtruck: Stellplatz, Menü, Einkauf und Theke.",
      tasks: [
        { title: "Standplanung für den Hof", dueOffset: -14, kind: "task" },
        { title: "Foodtruck-Menü planen", dueOffset: -10, kind: "task" },
        { title: "Zutaten einkaufen", dueOffset: -3, kind: "purchase" },
        { title: "Helfer*innen suchen", dueOffset: -7, kind: "task" },
        { title: "Theke besetzen", dueOffset: 0, kind: "shift", start: "14:30", end: "21:30" },
      ],
      createdAt: ago(300),
    },
  ];

  const cashCounts = [
    {
      id: "cc1", eventId: "e_soli", date: day(-2), countedBy: "lena",
      denominations: { "50": 2, "20": 5, "10": 8, "5": 12, "2": 10, "1": 15, "0.5": 20, "0.2": 20, "0.1": 30, "0.05": 20, "0.02": 20, "0.01": 30 },
      card: 120, expenses: 45, note: "Soli-Café. Differenz mit Belegen geklärt.", createdAt: ago(40),
    },
  ];

  return {
    meta: { version: 2, createdAt: now(), updatedAt: now(), seededAt: todayISO(), demo: true },
    settings: {
      orgName: "SGDV e.V.",
      venue: "ZK Hochfeld",
      address: "Musfeldstraße 110, 47053 Duisburg",
      email: "kontakt@sgdv.example",
      phone: "0163 3675139",
      website: "https://zkhochfeld.de",
      rooms: ["Saal", "Gruppenraum", "Hof", "Küche", "Büro", "Keller"],
      categories: ["Kultur", "Bildung", "Quartier", "Kids-Workshops", "Beratung"],
      theme: "system",
      weekStart: 1,
    },
    people,
    areas,
    memberships,
    events,
    plans,
    tasks,
    shopping,
    receipts,
    bookings,
    inventory,
    messages,
    timesheets,
    timeEntries,
    deals,
    funding,
    gema,
    foodtruck,
    members,
    templates,
    cashCounts,
    activity: [
      { id: "a1", at: ago(1), personId: "sam", text: "hat den Beleg „Getränkemarkt“ eingereicht", entityType: "receipt", entityId: "r2" },
      { id: "a2", at: ago(2), personId: "mira", text: "hat „Plakat fertigstellen“ auf In Arbeit gesetzt", entityType: "task", entityId: "t_kiez_plakat" },
      { id: "a3", at: ago(3), personId: "jona", text: "hat den Tech-Rider für den Kiezabend geprüft", entityType: "task", entityId: "t_kiez_rider" },
      { id: "a4", at: ago(5), personId: "lena", text: "hat den Beleg „Bürobedarf“ freigegeben", entityType: "receipt", entityId: "r6" },
      { id: "a5", at: ago(26), personId: "sam", text: "hat die Nachricht „Neue Hygieneregeln“ geschrieben", entityType: "message", entityId: "n1" },
    ],
    undo: [],
  };
}
