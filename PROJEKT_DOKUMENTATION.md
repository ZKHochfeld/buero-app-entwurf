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
        HTML[index.html<br/>lädt einzelne Dateien]
        CSS[CSS im Ordner css/]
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

## 2. Navigation & UI-Pfade nach User-Typ

### 2.1 User-Typen (Zugangslevel)

| Typ | Beschreibung | Beispiele |
|-----|--------------|-----------|
| **Team** | Vollzugriff auf alle Bereiche | alex, sam, mira, jona |
| **Einsatz** | Nur eigene Einsätze + Bar/Theke | nele (Theke), bora (Sicherheit) |
| **Projekt** | Nur eigene Projekt-Aufgaben | kim (Honorarkraft) |

### 2.2 Haupt-Navigation nach User-Typ

```mermaid
flowchart TB
    subgraph Team["Team-Zugang (Vollzugriff)"]
        T1[Start · Aufgaben]
        T2[Kalender]
        T3[Bereiche]
        T4[Cockpit · Arbeitslage]
        T5[Einkauf]
        T6[Büro-Runde]
        T7[KI-Protokoll]
        T8[Foodtruck]
        T9[Inventar]
        T10[Externe]
    end

    subgraph Einsatz["Einsatz-Zugang (eingeschränkt)"]
        E1[Meine Einsätze]
        E2[Meine Zeiten]
        E3[Bar und Gastronomie*]
        E4[So geht's]
    end

    subgraph Projekt["Projekt-Zugang (eingeschränkt)"]
        P1[Mein Projekt]
        P2[Inventar*]
        P3[Einkauf]
    end

    E3 -.->|nur Theke-Fachkraft| E1
    P2 -.->|nur mit Projektmitteln| P1

    style Team fill:#e3f2fd
    style Einsatz fill:#fff3e0
    style Projekt fill:#e8f5e9
```

### 2.3 Mobile Navigation (unten)

| User-Typ | Leiste unten | Mehr-Menü |
|----------|--------------|-----------|
| **Team** | Aufgaben · Kalender · Bereiche · Nachrichten · Mehr | Cockpit, Einkauf, Runde, KI-Protokoll, Foodtruck, Inventar, Externe, So geht's, Rückgängig |
| **Einsatz** | Einsätze · Zeiten · Bar* · Nachrichten · Mehr | So geht's, Rückgängig |
| **Projekt** | Projekt · Einkauf · Inventar · Nachrichten · Mehr | Rückgängig |

*Bar nur mit Fach="Theke"

### 2.4 Bereichs-Tabs nach Bereich

| Bereich | Tabs (Reiter) | Nur für |
|---------|---------------|---------|
| **va** (Veranstaltungen) | Termine · Aufgaben · Abläufe · GEMA & KSK · Presse · Team | GEMA: va/Fi · Presse: Finanzen |
| **bg** (Bargeld/Theke) | Cockpit · Geld · Aufgaben · Abläufe · GEMA & KSK · Team | GEMA: Fi |
| **fi** (Finanzen) | Cockpit · Geld · Aufgaben · Abläufe · GEMA & KSK · Team | alle Tabs |
| **vm** (Vermietung) | Belegungen · Aufgaben · Abläufe · Team | alle Tabs |
| **kj** (Kinder & Jugend) | Aufgaben · Termine · Anwesenheit | Anwesenheit: Finanzen |
| **pe** (Personal) | Mitglieder · Stundenzettel · Führungszeugnisse · Zugang | FZ/Finanzen, Zugang: Admin |
| **fm** (Fördermittel) | Projekte & Budget | nur Budget-Verantwortliche |
| **mi** (Mitglieder) | Vereinsmitglieder · Fördermitglieder | Förder: Finanzen |

### 2.5 Kompletter User Flow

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

## 3. Funktionen-Übersicht & Zugriffswege

### 3.1 Alle Funktionen mit Zugangswegen

| Funktion | Hauptweg | Alternative Wege | Nur für |
|----------|----------|------------------|---------|
| **Neue Veranstaltung** | Kalender → + Neue Veranstaltung | Start → + (wenn va-Mitglied)<br>Bereiche → va → + Neue Veranstaltung | Team |
| **Raum belegen** | Kalender → Raum belegen | Bereiche → vm → Belegungen → Raum anfragen | Team, vm |
| **Aufgabe übernehmen** | Start → Meine Aufgaben → Zusagen<br>Einsätze → Einsatz → Zusagen | Aufgabe → Ich mach das<br>Start → Mitmachen → Zusagen | alle |
| **Aufgabe erstellen** | Bereich → Aufgaben → + Aufgabe | Start → Meine Aufgaben → Aufgabe für mich<br>Aufgabe (Parent) → Teilaufgabe hinzufügen | Bereichs-Mitglieder |
| **Deal öffnen** | Veranstaltung → Deal fehlt → Klicken<br>Kalender → Event → Deal | Aufgabe (mit Künstler) → Deal und Vertrag<br>Deal-Seite direkt (mit ID) | va, fi, vm |
| **Vertrag erstellen** | Deal → Vertrag | Planung → Vertrag<br>Vertrag direkt (mit ID) | va, fi |
| **Abendzettel drucken** | Planung → Abendzettel → Drucken | Aufgabe (Abendzettel) → Öffnen<br>Bereich → va → Termine → Event | alle |
| **Kasse abrechnen** | Planung → Kasse → Abrechnen | Bereich → bg → Kasse<br>Aufgabe (Kasse) → Bearbeiten | fi, va |
| **Beleg hochladen** | Bereich → fi → Geld → Beleg | Aufgabe → Beleg nachreichen<br>Einkauf → Beleg zuordnen | alle, fi prüft |
| **Einkauf erstellen** | Aufgabe → Einkaufen<br>Bereich → Einkauf → + | Start → Einkauf → +<br>Einkaufsliste → + Position | alle |
| **Für Webseite freigeben** | Kalender → Event → Für Webseite | Bereich → va → Termine → Web-Formular | va, fi |
| **Sharepic erstellen** | Bereich → va → Presse | Veranstaltung → Sharepic<br>Start → Mehr → Sharepics | fi |
| **GEMA-Setlist** | Bereich → va → GEMA & KSK | Veranstaltung → GEMA<br>Bereich → bg → GEMA | va, fi, bg |
| **Stundenzettel** | Bereich → pe → Stundenzettel | Meine Zeiten → Stundenzettel<br>Personal → Stz | pe, fi |
| **Urlaub eintragen** | Kalender → Urlaub eintragen<br>Meine Zeiten → Urlaub | Event (Urlaub) → Bearbeiten | alle |
| **Inventar melden** | Bereich → Inventar → Melden<br>Inventar → Defekt | Aufgabe → Inventar defekt<br>Start → Mehr → Inventar | alle |
| **Externe anfragen** | Bereich → Externe → + | Aufgabe → Extern anfragen<br>Start → Mehr → Externe | alle |
| **Nachricht senden** | Glocke → Nachricht schreiben<br>Start → Mehr → Nachrichten | Aufgabe → Hilfe anfordern | alle |
| **Büro-Runde** | Start → Mehr → Büro-Runde | Cockpit → Runde<br>Start → Runde | Team |
| **KI-Protokoll** | Start → Mehr → KI-Protokoll | Bereich → KI-Protokoll<br>Start → Cockpit | Team |
| **Foodtruck** | Start → Mehr → Foodtruck<br>Bereich → ft | Event (Foodtruck) → Klicken | alle |
| **Meine Einsätze** | Start → Einsätze (Einsatz)<br>Kalender → Meine Einsätze | Aufgabe (Einsatz) → Öffnen<br>Zeiten → Einsätze | Einsatz, Team |
| **Meine Zeiten** | Start → Mehr → Meine Zeiten<br>Kalender → Zeiten | Einsatz → Zeiten<br>Stundenzettel → Zeiten | alle |
| **Bar/Karte** | Bereich → bg → Bar<br>Aufgabe (Theke) → Bar | Einsatz → Bar (Theke-Fach)<br>Start → Mehr → Bar | Theke-Fach |
| **Mitglieder verwalten** | Bereich → pe → Mitglieder | Bereich → mi → Vereinsmitglieder<br>Admin → Zugang | pe, Admin |
| **Zugang verwalten** | Bereich → pe → Zugang | Admin → Einstellungen<br>Bereichsverwaltung | Admin |
| **Bereiche verwalten** | Bereiche → Admin → Verwalten | Admin → Bereiche<br>Einstellungen | Admin |
| **Suche** | Header → Suchen<br>Start → Suchen | Alle Seiten → Such-Icon | Team |
| **Hilfe** | Header → So geht's<br>Start → Mehr → So geht's | Login → Hilfe<br>Einsatz → Hilfe | alle |
| **Rückgängig** | Ich-Menü → Rückgängig<br>Mehr → Rückgängig | Header → Rückgängig | alle |

### 3.2 Mehrfach-Zugriffe (Beispiele)

#### Deal & Vertrag – 5 Wege
```mermaid
flowchart LR
    D1[Kalender<br/>Event klicken] --> D[Deal]
    D2[Start<br/>Veranstaltung] --> D
    D3[Bereich va<br/>Termine Tab] --> D
    D4[Aufgabe<br/>Deal-Button] --> D
    D5[Direkt-Link<br/>Deal-ID] --> D

    D --> V[Vertrag]
    V --> V1[Drucken]
    V --> V2[Unterschreiben]
    V --> V3[Bericht]
```

#### Aufgabe erstellen – 4 Wege
```mermaid
flowchart LR
    A1[Bereich<br/>+ Aufgabe] --> A[Aufgabe]
    A2[Start<br/>Aufgabe für mich] --> A
    A3[Parent-Aufgabe<br/>+ Teilaufgabe] --> A
    A4[Einkauf<br/>+ Position] --> A

    A --> T1[Person zuweisen]
    A --> T2[Frist setzen]
    A --> T3[Bausteine]
```

#### Webseite freigeben – 3 Wege
```mermaid
flowchart TB
    W1[Kalender<br/>Event → Web-Chip] --> W[Web-Formular]
    W2[Bereich va<br/>Termine → Web] --> W
    W3[Veranstaltung<br/>Freigabe-Button] --> W

    W --> F1[Foto hochladen]
    W --> F2[Infotext]
    W --> F3[Eintritt/Barrierefreiheit]
    W --> F4[Kategorie]
    W --> F5[Freigeben]
```

### 3.3 Berechtigungs-Checks im Code

| Check-Funktion | Was wird geprüft | Ergebnis |
|----------------|------------------|----------|
| `zg(id)` | Zugangstyp (team/einsatz/projekt) | String |
| `isMem(b, p)` | Ist Person im Bereich Mitglied? | boolean |
| `canSee(b)` | Bereich sichtbar für User? | boolean |
| `canFg(b)` | Darf Bereich leiten (für Web-Freigabe)? | boolean |
| `wz()` | Ist Finanz-Berechtigt? | boolean |
| `isAdm(p)` | Ist Admin? | boolean |
| `open(a)` | Aufgabe offen (nicht erledigt/abgesagt)? | boolean |
| `ownTask(a)` | Ist es meine Projekt-Aufgabe? | boolean |
| `isEinsatz(a)` | Ist Aufgabe ein Einsatz (mit Datum)? | boolean |
| `evVorbei(x)` | Event vorbei (für Kasse/Web)? | boolean |
| `uebernacht(x)` | Geht über Mitternacht? | boolean |
| `canDeal(e)` | Darf Deal bearbeiten? | boolean |
| `canWeb()` | Darf Webseite bearbeiten? | boolean |
| `hOk(a)` | Hinweis anzeigen (nach Zugang)? | boolean |
| `kpDarf(k)` | Darf KI-Protokoll-Eintrag sehen? | boolean |
| `fpDarf()` | Darf Förderprojekte sehen? | boolean |
| `barTheke()` | Hat Fach=Theke? | boolean |
| `canFt()` | Darf Foodtruck bearbeiten? | boolean |

### 3.4 Navigation im Code

```javascript
// Haupt-Navigation (go-Funktion)
go(view, options)
  view: 'start' | 'kalender' | 'bereich' | 'aufgabe' | 'deal' | 
        'vertrag' | 'bericht' | 'einkauf' | 'inventar' | 
        'einsaetze' | 'zeiten' | 'projekt' | 'hilfe' | ...
  options: {b: 'va', a: 123, ev: 5, tab: 'aufgaben', ...}

// Header-Menü (dynamisch nach Zugang)
zg() === 'einsatz' → ['einsaetze', 'zeiten', 'theke', 'hilfe']
zg() === 'projekt' → ['projekt', 'einkauf', 'inventar']
zg() === 'team'    → ['start', 'kalender', 'bereiche', 'cockpit', 
                       'einkauf', 'runde', 'kiprot', 'foodtruck', 
                       'inventar', 'externe']

// Bereichs-Tabs (dynamisch nach Bereich & Rechten)
va: ['termine', 'aufgaben', 'ablaeufe', 'gema', 'presse', 'leute']
fi: ['cockpit', 'geld', 'aufgaben', 'ablaeufe', 'gema', 'leute']
vm: ['belegung', 'aufgaben', 'ablaeufe', 'leute']
...
```

---

## 4. Datenmodell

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

## 5. Berechtigungssystem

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

## 6. Veranstaltungs-Workflow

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

## 7. Bausteine & Pakete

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

## 8. Datei-Struktur

```
buero-app-entwurf/
├── index.html              # Gerüst, lädt alle Dateien in fester Reihenfolge (seit 19.12.2026, siehe AUFBAU.md)
├── css/                    # Aussehen (5 Dateien)
├── fonts/                  # Schriften Bricolage Grotesque und Barlow
├── js/
│   ├── kern/               # Grundlagen: Zustand, Hilfsfunktionen, Rechte, Navigation, render
│   ├── views/              # eine Datei je Ansicht
│   ├── data/anschluss.js   # Datenanschluss (echte Daten)
│   ├── data/beispiel/      # alle erfundenen Beispieldaten
│   ├── ereignisse.js       # Tastatur, Zurück-Taste, Fenstergröße
│   ├── aktionen/           # Klick, Ändern, Eingabe, Absenden
│   └── start.js            # Start: Daten aufbereiten, erste Seite zeichnen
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

## 9. Wichtige Konstanten (aus Code)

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

## 10. Wichtige Funktionen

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

## 11. Open Issues & TODOs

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

## 12. Glossar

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

## 13. Nächste Schritte für Entwicklung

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
