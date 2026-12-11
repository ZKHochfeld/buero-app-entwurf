# Büro-App Kulturzentrum – Projekt-Dokumentation

**Stand:** 11.12.2026  
**Zweck:** Grafische Übersicht für Wartung und Weiterentwicklung

---

## 1. Architektur-Übersicht

```mermaid
flowchart TB
    subgraph Nutzer["Nutzer & Zugang"]
        U1[Team-Mitglieder]
        U2[Bereichs-Leitung]
        U3[Finanzen]
        U4[Admins]
    end

    subgraph Frontend["Frontend (PWA)"]
        HTML[index.html<br/>Single-File App]
        CSS[Eingebettetes CSS]
        JS[Vanilla JavaScript]
    end

    subgraph Google["Google Workspace"]
        CAL[Google Calendar<br/>Termine & Räume]
        SHEETS[Google Sheets<br/>Datenbank]
        DRIVE[Google Drive<br/>Dateianhänge]
        AUTH[Google Auth<br/>Login]
    end

    subgraph Extern["Externe Systeme"]
        WP[WordPress Webseite<br/>Plugin: zk-veranstaltungen]
        MAIL[Microsoft 365<br/>E-Mail]
        NAS[Synology DS920+<br/>Backup / n8n]
    end

    U1 & U2 & U3 & U4 --> AUTH
    AUTH --> HTML
    HTML <--> CAL
    HTML <--> SHEETS
    HTML <--> DRIVE
    SHEETS -.->|JSON Export| WP
    MAIL -.->|Benachrichtigungen| HTML
    SHEETS -.->|Backup| NAS

    style Frontend fill:#e3f2fd
    style Google fill:#e8f5e9
    style Extern fill:#fff3e0
```

---

## 2. Navigation & UI-Pfade

### 2.1 Haupt-Navigation (Menü)

```mermaid
flowchart LR
    START[Start] --> KAL[ Kalender ]
    START --> BERE[ Bereiche ]
    START --> EINK[ Einkauf ]
    START --> MEHR[ Mehr ⋮ ]

    MEHR --> INV[ Inventar ]
    MEHR --> EXT[ Externe ]
    MEHR --> RUNDE[ Büro-Runde ]
    MEHR --> FT[ Foodtruck ]
    MEHR --> ZEIT[ Meine Zeiten ]

    style START fill:#e63323,color:#fff
    style KAL fill:#1976d2,color:#fff
    style BERE fill:#388e3c,color:#fff
    style EINK fill:#f57c00,color:#fff
```

### 2.2 Bereichs-Navigation

```mermaid
flowchart TB
    subgraph Bereiche
        VA[Veranstaltungen<br/>va]
        BG[Bargeld & Theke<br/>bg]
        FI[Finanzen<br/>fi]
        VM[Vermietung<br/>vm]
        KJ[Kinder & Jugend<br/>kj]
        PE[Personal<br/>pe]
        TECH[Technik<br/>tech]
        BU[Bühne & Musik<br/>bu]
    end

    VA --> VA_TABS[Aufgaben · Deal ·<br/>GEMA · Presse · Web]
    BG --> BG_TABS[Aufgaben · Kasse ·<br/>Bar · Inventar]
    FI --> FI_TABS[Geld · Belege ·<br/>Mitglieder · Kasse]
    VM --> VM_TABS[Anfragen · Räume]
    KJ --> KJ_TABS[Aufgaben · Termine]
    PE --> PE_TABS[Mitglieder · Zugang]
    TECH --> TECH_TABS[Aufgaben · Inventar]
    BU --> BU_TABS[Aufgaben · Inventar]

    style VA fill:#1976d2,color:#fff
    style BG fill:#e63323,color:#fff
    style FI fill:#388e3c,color:#fff
```

### 2.3 Kompletter User Flow

```mermaid
stateDiagram-v2
    [*] --> Login: App öffnen
    Login --> Start: Einloggen

    Start --> Kalender: Kalender klicken
    Start --> Bereiche: Bereiche klicken
    Start --> Einkauf: Einkauf klicken
    Start --> Mehr: Menü ⋮

    Kalender --> NeueVeranstaltung: + Neue Veranstaltung
    Kalender --> RaumBelegen: Raum belegen
    Kalender --> Woche: Woche anzeigen
    Kalender --> Monat: Monat anzeigen

    Bereiche --> BereichDetail: Bereich wählen
    BereichDetail --> Aufgaben: Aufgaben Tab
    BereichDetail --> Inventar: Inventar Tab

    NeueVeranstaltung --> Planung: Anlegen
    RaumBelegen --> RaumBelegt: Bestätigen

    Planung --> Deal: Deal öffnen
    Planung --> AufgabenListe: Aufgaben verteilen
    Planung --> Abendzettel: Abendzettel drucken
    Planung --> Kasse: Kasse abrechnen

    Deal --> Vertrag: Vertrag erstellen
    Vertrag --> Bericht: Bericht drucken

    AufgabenListe --> AufgabeDetail: Aufgabe klicken
    AufgabeDetail --> Erledigt: Als erledigt markieren

    Kasse --> Zählprotokoll: Zählprotokoll
    Zählprotokoll --> Finanzen: Übertragen

    Finanzen --> Belege: Beleg prüfen
    Belege --> Finanzen: Freigeben

    Planung --> WebExport: Für Webseite freigeben
    WebExport --> WordPress: JSON Export

    WordPress --> [*]: Öffentlich sichtbar
```

---

## 3. Datenmodell

```mermaid
erDiagram
    PERSON {
        string id
        string name
        string zugang "team/einsatz/projekt"
        array proj "Projekt-Zugriffe"
        array zugang "Zugangslevel"
    }

    BEREICH {
        string id
        string name
        array mitglieder
        boolean s "sichtbar für alle"
    }

    MITGLIED {
        string b "Bereich-ID"
        string p "Person-ID"
        string status "aktiv/inaktiv"
    }

    AUFGABE {
        int id
        string t "Titel"
        string b "Bereich-ID"
        string p "Person-ID"
        string parent "Eltern-Aufgabe"
        string frist "Frist"
        string fs "Status"
        string art "Aufgabenart"
        string datum "Einsatzdatum"
        string z "Zuständigkeit"
        array k "Kontexte"
        object done "Erledigt-Markierungen"
        array log "Log-Einträge"
    }

    EVENT {
        int i "ID"
        string cal "Kalender-Typ"
        string d "Datum"
        string von "Startzeit"
        string bis "Endzeit"
        string t "Titel"
        string o "Ort/Raum"
        string b "Bereich"
        string st "Status"
        object wb "Webseite-Daten"
    }

    BAOBJEKT {
        string k "Key"
        string n "Name"
        array a "Aufgaben"
        string h "Hinweis"
    }

    DEAL {
        int i "Event-ID"
        string art "Veranstaltungsart"
        string gage "Gage"
        string eintritt "Eintritt"
        object technik "Technik-Daten"
        array pakete "Pakete"
    }

    EINKAUF {
        int id
        string t "Titel"
        string va "Veranstaltung"
        string frist "Frist"
        array pos "Positionen"
        string st "Status"
    }

    BELEG {
        int id
        string n "Name"
        float betrag
        string zweck
        string datei
        string st "Status"
    }

    INVENTAR {
        int id
        string n "Name"
        string k "Kategorie"
        int anz "Anzahl"
        string z "Zustand"
    }

    PERSON ||--o{ MITGLIED : "hat"
    BEREICH ||--o{ MITGLIED : "hat"
    AUFGABE }o--|| BEREICH : "gehört zu"
    AUFGABE }o--|| PERSON : "zugewiesen"
    AUFGABE }o--|| AUFGABE : "parent"
    EVENT ||--o{ AUFGABE : "erzeugt"
    EVENT ||--o{ DEAL : "hat"
    BAOBJEKT ||--o{ AUFGABE : "erzeugt"
    EINKAUF }o--|| EVENT : "für"
    BELEG }o--|| EVENT : "zu"
```

---

## 4. Berechtigungssystem

```mermaid
flowchart TB
    subgraph Zugangstypen
        Z1[Team<br/>Voller Zugriff]
        Z2[Einsatz<br/>Nur eigene Einsätze]
        Z3[Projekt<br/>Nur Projekt-Aufgaben]
    end

    subgraph Rollen
        R1[Admin<br/>alex]
        R2[Bereichs-Leitung<br/>Finanzen, VA, etc.]
        R3[Finanzen<br/>Belege, Kasse]
        R4[Normal User]
    end

    subgraph Berechtigungen
        B1[Alle Bereiche sehen]
        B2[Bereich bearbeiten]
        B3[Finanz-Daten]
        B4[Externe verwalten]
        B5[Webseite exportieren]
        B6[Mitglieder verwalten]
        B7[Inventar bearbeiten]
    end

    Z1 --> B1
    Z2 --> B2
    Z3 --> B7

    R1 --> B1 & B2 & B3 & B4 & B5 & B6 & B7
    R2 --> B1 & B2 & B5
    R3 --> B1 & B3
    R4 --> B1

    style Z1 fill:#4caf50,color:#fff
    style Z2 fill:#ff9800,color:#fff
    style Z3 fill:#2196f3,color:#fff
    style R1 fill:#f44336,color:#fff
```

### 4.1 Berechtigungs-Matrix

| Feature | Team | Einsatz | Projekt | Finanzen | Admin |
|---------|------|---------|---------|----------|-------|
| Alle Bereiche sehen | ✓ | ✗ | ✗ | ✓ | ✓ |
| Eigene Aufgaben | ✓ | ✓ | ✓ | ✓ | ✓ |
| Fremde Aufgaben | ✓ | ✗ | ✗ | ✓ | ✓ |
| Finanzen/Belege | ✗ | ✗ | ✗ | ✓ | ✓ |
| Deal/Vertrag | ✓ | ✗ | ✗ | ✓ | ✓ |
| Webseite exportieren | ✗ | ✗ | ✗ | ✓ | ✓ |
| Inventar bearbeiten | ✓ | ✗ | ✗ | ✓ | ✓ |
| Externe verwalten | ✗ | ✗ | ✗ | ✗ | ✓ |
| Mitglieder verwalten | ✗ | ✗ | ✗ | ✗ | ✓ |

---

## 5. Veranstaltungs-Workflow

```mermaid
sequenceDiagram
    participant User as User
    participant App as Büro-App
    participant Calendar as Google Calendar
    participant Sheets as Google Sheets
    participant WP as WordPress

    User->>App: "+ Neue Veranstaltung"
    App->>Calendar: Prüfe Raum-Verfügbarkeit
    Calendar-->>App: Raum frei/belegt
    App->>User: Formular (Name, Datum, Raum, Paket)
    User->>App: Anlegen

    App->>Calendar: Termin erstellen
    App->>Sheets: Planung speichern
    App->>Sheets: Aufgaben generieren

    loop Aufgaben verteilen
        User->>App: "Ich mach das"
        App->>Sheets: Aufgabe zuweisen
    end

    alt Mit Künstler*innen
        User->>App: Deal ausfüllen
        App->>Sheets: Deal speichern
        User->>App: Vertrag drucken
    end

    User->>App: Sharepic erstellen
    User->>App: Für Webseite freigeben

    App->>Sheets: JSON exportieren
    WP->>Sheets: JSON abrufen (periodisch)
    WP->>WP: Veranstaltung veröffentlichen

    Note over User,WP: Am Veranstaltungstag

    User->>App: Abendzettel drucken
    User->>App: Kasse zählen
    App->>Sheets: Zählprotokoll speichern

    Note over User,WP: Nach der Veranstaltung

    User->>App: Belege hochladen
    App->>Sheets: Beleg zur Prüfung
    User->>App: GEMA-Setlist
    User->>App: Planung abschließen
```

---

## 6. Bausteine & Pakete

### 6.1 Baustein-System

```mermaid
flowchart LR
    subgraph Bausteine
        B1[Grundlage]
        B2[Theke]
        B3[Eintritt]
        B4[Künstler*innen]
        B5[Technik]
        B6[Bühne]
        B7[GEMA]
        B8[Kasse]
    end

    subgraph Pakete
        P1[Konzert mit Band]
        P2[Lesung]
        P3[Workshop]
        P4[Vermietung]
        P5[Foodtruck]
    end

    P1 --> B1 & B2 & B3 & B4 & B5 & B7 & B8
    P2 --> B1 & B3 & B5 & B7
    P3 --> B1 & B5 & B6
    P4 --> B1 & B2
    P5 --> B1 & B2 & B3

    style Bausteine fill:#e3f2fd
    style Pakete fill:#fff3e0
```

### 6.2 Verfügbare Bausteine (aus Code)

| Key | Name | Aufgaben | Hinweis |
|-----|------|----------|---------|
| G | Grundlage | Ankündigung, Sharepic, Infotext | Basis für jede Veranstaltung |
| T | Theke | Kassen vorbereiten, Schichten | Nur mit Raum Saal |
| E | Eintritt | Abendkasse, Einlass | |
| K | Künstler*innen | Deal, Vertrag, Gage | Nur bei externen Künstlern |
| S | Technik | Soundcheck, Einsätze | |
| B | Bühne | Aufbau, Instrumente | |
| M | GEMA | Setlist, Anmeldung | |
| A | Abendkasse | Kasse zählen, Abrechnung | |

---

## 7. Datei-Struktur

```
buero-app-entwurf/
├── index.html              # Single-File Application
│   ├── CSS (eingebettet)
│   ├── JavaScript (eingebettet)
│   └── HTML-Templates
├── manifest.json           # PWA Manifest
├── icon-192.png           # PWA Icon
├── icon-512.png           # PWA Icon
├── icon-maskable-512.png  # PWA Icon
├── icon-180.png           # Apple Touch Icon
├── icon.svg               # SVG Logo
└── PLAN_Ueberarbeitung.md # Planungsdokument

AGENTS.md                   # Agent Instructions
PROJEKT_DOKUMENTATION.md    # Diese Datei
```

---

## 8. Wichtige Konstanten (aus Code)

### 8.1 State-Struktur
```javascript
const S = {
    me: null,              // Aktuelle User-ID
    view: 'login',         // Aktuelle Ansicht
    b: null,               // Aktueller Bereich
    a: null,               // Aktuelle Aufgabe
    tab: 'aufgaben',       // Aktueller Tab
    cals: {...},           // Kalender-Filter
    form: '',              // Offenes Formular
    bell: false,           // Nachrichten offen
    calView: 'monat',      // Kalender-Ansicht
    calM: {y:2026,m:10},   // Kalender-Monat
    // ...
}
```

### 8.2 Daten-Arrays
| Variable | Inhalt |
|----------|--------|
| `P` | Personen |
| `B` | Bereiche |
| `M` | Mitglieder (Bereich ↔ Person) |
| `A` | Aufgaben |
| `E` | Events/Termine |
| `FZ` | Freizeiten/Urlaub |
| `FB` | Fahrtenbücher |
| `EK` | Einkäufe |
| `BEL` | Belege |
| `INV` | Inventar |
| `MG` | Mitglieder/Gruppen |
| `FIN` | Finanz-Daten |
| `KASSE` | Kassen-Daten |
| `DEAL` | Deal-Daten |
| `VL` | Vorlagen (Verträge) |
| `BAUST` | Bausteine |
| `NA` | Nachrichten |

---

## 9. Wichtige Funktionen

| Funktion | Zweck |
|----------|-------|
| `go(view, o)` | Navigation zu Ansicht |
| `render()` | UI neu rendern |
| `T(o)` | Neue Aufgabe erstellen |
| `vaName(e)` | Veranstaltungs-Name |
| `evVorbei(x)` | Ist Veranstaltung vorbei? |
| `uebernacht(x)` | Geht über Mitternacht? |
| `endeTag(x)` | Enddatum (nächster Tag) |
| `canFg(b)` | Darf Bereich leiten? |
| `isMem(b,p)` | Ist Person im Bereich? |
| `canSee(b)` | Bereich sichtbar? |
| `wz()` | Ist Finanz-Berechtigt? |
| `isAdm(p)` | Ist Admin? |

---

## 10. Open Issues & TODOs

### 10.1 Aus PLAN_Ueberarbeitung.md

- [ ] Wer lädt Künstler-Bilder/Texte hoch? Frist & Zuständigkeit
- [ ] Webseite offline-Handling bei App-Ausfall
- [ ] Antwortvorlage für Künstler (Foto-Anfrage)
- [ ] Übergangszeit: Manuell WordPress bis App-Export?

### 10.2 Technische Schulden

- [ ] Server-side permission checks (nicht nur UI)
- [ ] Upload-Größenbegrenzung für Belege
- [ ] OWASP Top 10 Prüfung vor Launch
- [ ] Google DPA annehmen vor echten Daten

### 10.3 Bekannte Einschränkungen

- Events über Mitternacht noch nicht überall korrekt
- Raumprüfung übersieht Doppelbelegungen über Nacht
- Einsätze über Mitternacht nach altem Muster

---

## 11. Glossar

| Begriff | Bedeutung |
|---------|-----------|
| **Baustein** | Wiederverwendbare Einheit mit Aufgaben & Tipps |
| **Paket/Ablauf** | Vorgefertigte Baustein-Auswahl |
| **Planung** | Alle Aufgaben für einen Termin |
| **Aufgabe** | Einzelne Tätigkeit für eine Person |
| **Vorlage** | Nur Text-Dokumente (Vertrag, E-Mail) |
| **Vorgang** | Veraltet, jetzt: Planung |
| **Deal** | Künstler-Vertrag mit Gage & Eintritt |
| **Zugang: Team** | Vollzugriff |
| **Zugang: Einsatz** | Nur eigene Einsätze |
| **Zugang: Projekt** | Nur Projekt-Aufgaben |

---

## 12. Nächste Schritte für Entwicklung

1. **Google Workspace einrichten**
   - Nonprofit-Antrag abwarten
   - Kalender erstellen (Veranstaltungen, Allgemein, Urlaub)
   - Raum-Ressourcen anlegen (Saal, Gruppenraum, Hof)

2. **Apps Script Repo aufsetzen**
   - Eigenes Repo `buero-app`
   - Google Sheets Schema definieren
   - Auth-Flow implementieren

3. **Daten-Migration**
   - Bestehende Test-Daten strukturieren
   - Google Sheets Tabellen anlegen
   - Import-Skripte schreiben

4. **Sicherheit**
   - Permission Checks server-side
   - DPA annehmen
   - OWASP Prüfung

5. **WordPress Integration**
   - JSON-Export implementieren
   - Plugin anpassen
   - Kategorien-Sync
