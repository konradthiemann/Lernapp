# IServ — Faktensammlung (Job-Vorbereitung „Multi Device Management")

> Recherchestand: August 2026. Quellen sind pro Fakt/Block angegeben.
> Kennzeichnung: **BELEGT** = aus offizieller/seriöser Quelle · **UNSICHER** = plausibel, nicht eindeutig belegt.
> Diese Datei ist zugleich die inhaltliche Quelle für die Lernkarten unter `public/decks/`.

---

## 1. Unternehmen IServ GmbH

**Zentrale Korrektur:** „2001" = Ursprung als **Schulprojekt**; die **IServ GmbH** als Gesellschaft existiert erst seit **Mai 2009**.

- Ursprung: Schulprojekt des Netzwerkteams der **Hoffmann-von-Fallersleben-Schule, Braunschweig**; Entwicklungsbeginn **August 2000**. **BELEGT** (Wikipedia)
- Erste Vorabversion **Februar 2001** unter Red Hat Linux 7.1. **BELEGT**
- Von Schülern entwickelt; **Jörg Ludwig** und Felix Klose erreichten Mai 2001 den **3. Platz bei „Jugend forscht"**. **BELEGT** (offizielle Chronik nennt nur Jörg Ludwig als Gründer)
- **IServ GmbH gegründet: Mai 2009** in Braunschweig. **BELEGT** (Wikipedia + IServ-PM)
- Rechtsform **GmbH**, **HRB 201822**, Amtsgericht Braunschweig, Stammkapital **25.000 EUR**, USt-ID DE265149425. **BELEGT** (Impressum, Northdata)
- Gesellschafterin: **IServ Holding GmbH** (HRB 208720). **BELEGT** (Northdata)
- Hauptsitz: **Braunschweig**, Vossenkamp 6, 38104. **BELEGT** (Impressum)
- Weitere Standorte: **Berlin, Essen** (durchgängig); offizielle Seite nennt zusätzlich **München, Bad Friedrichshall**. **BELEGT**
- Geschäftsführer: **Jörg Ludwig** (Gründer/CEO), **Benjamin Heindl**, **Martin Hüppe**. **BELEGT**
- Mitarbeiter: **rund 225** (aktuell); ~90 im September 2020 → starkes Wachstum. **BELEGT**
- Marktstellung: **führende Schulplattform in Deutschland**. **BELEGT**
- Marktanteil: **über 20 %** aller Schülerinnen und Schüler in Deutschland. **BELEGT**
- Nutzer: **über 5.000.000**; 3-Mio-Marke September 2022. **BELEGT**
- Schulen: **über 6.000** Schulen, Kitas und Schulträger. **BELEGT**
- Verwaltete Geräte: **380.000** (Stand September 2022). **BELEGT**
- Nachfrage-Wachstum **+70 %** während der Corona-Krise 2020. **BELEGT**
- Zielgruppen: **Schulen, Kitas, Schulträger** (kommunal/öffentlich), Lehrkräfte, Schüler, Eltern, Alumni. **BELEGT**
- Leitsatz/Mission: **„Wir wollen Schule besser machen."** **BELEGT**
- Diversifikation: Gründung der Unternehmen **„Eduplaces"** und **„Die Bildungsvernetzer"**. **BELEGT**

**Quellen:** https://iserv.de/unternehmen · https://iserv.de/impressum · https://iserv.de/about/chronicle · https://iserv.de/presse/pressemitteilungen/iserv-durchbricht-die-3-000-000-marke · https://de.wikipedia.org/wiki/IServ · https://www.northdata.com/IServ%20GmbH,%20Braunschweig/HRB%20201822 · https://www.presseportal.de/pm/142525/4700319

---

## 2. IServ Plattform & Module

- IServ ist eine kostenpflichtige, **Debian-Linux-basierte** deutsche **Schulplattform**. **BELEGT**
- Betriebsmodelle: **On-Premise (Local Cloud)**, **Hosted Cloud** (Betrieb im IServ-Rechenzentrum, SaaS) und **Regio Cloud** (kommunal). **BELEGT**
- Wird als **DSGVO-konform** beworben. **BELEGT**
- Zugang über das Web-Portal **IDesk** plus kostenlose **Apps (iOS/Android/Huawei)**. **BELEGT**
- Über **50 Module**, u. a.:
  - **Kommunikation:** E-Mail, Messenger, Videokonferenzen (**BigBlueButton**), Foren, Elternbriefe
  - **Organisation:** Dateien/„Die Wolke", Kalender, Aufgaben, Stunden-/Vertretungsplan, Klassenbuch, Buchungen, News
  - **Unterricht:** Office (auf **Collabora**-Basis), Texte, Tafeln, Umfragen
  - **Netzwerk/Geräte:** Geräteverwaltung, Mobilgeräteverwaltung (MDM), Remotedesktop, Klausurmodus
- Zentrales **Identitätsmanagement**: Konten, Gruppen, Rollen (Schüler, Lehrer, Admins, Eltern). **BELEGT**
- **Modulbasiertes Lizenzmodell**. **BELEGT**

**Quellen:** https://iserv.de/die-iserv-schulplattform · https://doku.iserv.de/ · https://de.wikipedia.org/wiki/IServ

---

## 3. IServ Mobilgeräteverwaltung (MDM) — technischer Kern

> **Wichtig:** Das Modul heißt offiziell **„Mobilgeräteverwaltung (MDM)"** (nicht „GSM"). Es verwaltet **ausschließlich Apple-Geräte (iOS/iPadOS)**. macOS nur sehr eingeschränkt/„nicht unterstützt"; Android/Windows/ChromeOS werden **nicht** über das MDM verwaltet (Windows läuft über Domäne + Modul „Remotedesktop"). **BELEGT** (doku.iserv.de/manage/network/mdm/)

### Modul & Geräte
- Pfad: Verwaltung → Netzwerk → **Mobilgeräteverwaltung**.
- Zweck: Tablets/Smartphones **zentral konfigurieren und steuern** (Apps installieren/sperren, WLAN zuweisen, Gerätefunktionen deaktivieren).
- Verwaltet: **nur Apple iOS/iPadOS** (iPad, iPhone). Wörtliches Doku-Zitat: *„Aktuell können mit dem MDM nur Geräte von Apple gesteuert werden."*
- IServ hat **zwei getrennte iPad-Module**: (a) **„Mobilgeräteverwaltung"** = Admin (Enrollment/Profile/Apps) und (b) **„Mobilgerätesteuerung"** = lehrerseitige, pädagogische Unterrichtssteuerung.
- **Windows/Linux-Rechner** werden **nicht** per MDM verwaltet, sondern über die **„Softwareverteilung"** auf Basis der freien Software **opsi** (Firma uib) — vollautomatisch via Domäne, opsi-Client-Agent und **Netzwerk-Boot (PXE)**.
- Benachbarte Module (nicht MDM): **„Geräte"** (Netzwerk-Hosts/Inventar), **„Gerätebewerbung"** (Nutzer beantragen Geräteaufnahme).
- Name „IServ" leitet sich von **„Internet-/Intranet-Server"** ab; kollaboratives Schreiben basiert auf **Etherpad Lite**; Live-Zähler auf iserv.de (Momentaufnahme): ~6.857 Schulen, ~6,6 Mio. Nutzer, ~648.000 verwaltete Geräte.

### Voraussetzungen & Einrichtung
- Zwingend: Zugang zum **Apple School Manager (ASM)** — für Nicht-Schulen **Apple Business Manager (ABM)**.
- Vier Einrichtungsschritte: (1) **Push-Zertifikat**, (2) **MDM-Server im ASM registrieren**, (3) **DEP-Token**, (4) **Standort + VPP-Server-Token**.
- Die drei Credentials (Push-, DEP-, VPP-Token) laufen **jährlich** ab; IServ zeigt Erneuerungshinweise.

### APNs / Push-Zertifikat
- Push-Zertifikat ermöglicht die sichere Kommunikation IServ ↔ Apple ↔ Geräte (**APNs**).
- Erzeugung: **CSR** auf IServ generieren → im **Apple Push Certificate Portal** (Organisations-Apple-ID) signieren → zurück auf IServ hochladen.
- Push-Zertifikat **immer nur erneuern, nie neu erstellen** — sonst müssen **alle** Geräte neu enrollt werden.

### Enrollment (Einbindung)
- Drei Wege: (1) **Automatisches Enrollment (DEP)** — empfohlen, (2) **Apple Configurator 2**, (3) **manuelles Enrollment**.
- **DEP:** beim zertifizierten Händler gekaufte Geräte sind der Organisation bereits zugeordnet; im ASM nur dem IServ-Server zuweisen.
- **Organization ID** im ASM unter Kontoeinstellungen → „Registrierungsinformationen"; wird dem DEP-Händler mitgeteilt.
- **Apple Configurator 2:** fügt Nicht-DEP-Geräte manuell hinzu und weist Apple den physischen Besitz nach.
- **Manuelles Enrollment:** für Privatgeräte; Nachteil: Gerät geht Apple-seitig **nicht** in Organisationsbesitz über, Besitzer kann es selbst entfernen.
- DEP-Zuweisung synchronisiert in der **nächtlichen Wartung** (manuell sofort auslösbar).
- Beim ersten Einschalten braucht das Gerät ein **offenes Netzwerk ohne Passwort**.
- **Grüne DEP-Statusanzeige** = „DEP-Profil installiert" (erfolgreich); orange = unvollständig.

### Profile, Payloads, Einschränkungen
- **Profil** = Sammlung von Konfigurationseinstellungen (installier-/deinstallierbar wie Apps).
- Profile bestehen aus **Payloads** (einzelne Konfigurationsbausteine: WLAN, VPN, Zertifikate, Einschränkungen …); Payload-Typen werden von den **Geräteherstellern** vorgegeben.
- Bei **widersprüchlichen Profilen** ignoriert das System Einstellungen bzw. verweigert die zweite Installation.
- Ein zugewiesenes Profil lässt sich **nicht löschen**, bevor alle Zuweisungen entfernt sind.
- **Zeitgesteuerte Profile:** installieren/deinstallieren automatisch nach Zeitplan (Wochentage/Ferien/Feiertage).
- **Platzhalter** in Profilen: %Name%, %SerialNumber%, %InventoryNumber%, %OSVersion%, %FullName%, %FirstName%, %LastName%.

### Apps & Volumenlizenzen (VPP / „Apps und Bücher")
- Apps kommen über **VPP-Lizenzen** aufs Gerät — auch **kostenlose** Apps brauchen (kostenlose) VPP-Lizenzen.
- Zum App-Kauf nötig: ASM-Rolle **„Content Manager"**.
- **VPP-Token:** im ASM-Tab „Apps und Bücher" → „Inhaltstoken" herunterladen → auf IServ als „VPP-Server-Token" hochladen.
- Gerätelizenzierte VPP-Apps dürfen **nur über den MDM-Kanal** installiert/aktualisiert werden.
- Neue Lizenzen erscheinen meist in **30 Min–6 h** (manueller Abgleich möglich).
- **Managed App Configuration:** zentrale Konfigurationsdaten (PList-XML) werden bei Installation verteilt.

### Geräte verwalten & Fernaktionen
- Änderungen werden zwischengespeichert und erst durch **„Änderungen für alle Geräte übernehmen"** wirksam.
- Geräteübersicht: Name, Tags, Raum, Besitzer, App-/Profilstatus, freier Speicher, OS-Version, letzter Kontakt.
- **Lost Mode (Verloren-Modus):** sperrt + zeigt Nachricht; **„Gerät orten"** liefert Koordinaten + Zeit + Kartenlink.
  - Fallstrick: codegeschützte Geräte bauen nach Neustart evtl. keine Verbindung auf → Lost Mode ggf. nicht deaktivierbar.
- **„Zurücksetzen und Daten löschen" (Wipe):** löscht Daten/Apps/Einstellungen (optional mit Enrollment-Wiederherstellung).
- **„Code entfernen":** löscht Gerätecode/Touch ID/Face ID aus der Ferne.
- Weitere Aktionen: Ton abspielen, Neustart, Herunterfahren, Benutzer abmelden (Shared iPad), Hintergrundbild, Bluetooth an/aus, OS-Update, Geräteinfos aktualisieren.

### Shared iPad, Prüfungs-/Klausurmodus
- **Shared iPad:** Mehrbenutzermodus mit **Managed Apple IDs** oder Gast; Speicheraufteilung per **Quota** (Min. 1 GB @32 GB, 2 GB @größer) ODER max. Nutzerzahl (Quota hat Vorrang).
- **Prüfungsmodus auf iPads:** über ein **Single-App-Mode-Profil (Einzel-App-Modus)** — nur die zugelassene App läuft, auch nach Neustart.
- Zusätzlich eigenständiges IServ-Modul **„Klausurmodus"** (für Schul-PCs/Tablets): blockiert Internet/Dateiaustausch/persönliche Dateien; Neu-Login = „leeres Blatt".
- **Geführter Zugriff (Guided Access):** lokal am Gerät; **Einzel-App-Modus:** zentral per MDM-Profil, neustartfest.

**Quellen (offiziell):** https://doku.iserv.de/manage/network/mdm/ (+ /setup/, /enrollment/, /enrollment/automatic/, /devices/, /device-settings/, /profiles/, /applications/) · https://doku.iserv.de/manage/network/remotedesktop/ · https://iserv.de/die-iserv-schulplattform/funktionen/netzwerk/mobilgeraeteverwaltung-mdm · https://iserv.de/die-iserv-schulplattform/funktionen/netzwerk/klausurmodus

---

## 4. Allgemeines MDM-/UEM-Fachwissen

### Begriffe
- **MDM** (Mobile Device Management): verwaltet/sichert das **gesamte Gerät** (Konfiguration, WLAN, Apps, Sicherheitsbefehle).
- **MAM** (Mobile Application Management): verwaltet **nur Business-Apps + deren Daten** (App-Container), ideal für BYOD.
- **EMM** (Enterprise Mobility Management): Oberbegriff = MDM + MAM + MCM + Identität.
- **UEM** (Unified Endpoint Management): verwaltet **ALLE Endpunkte** (Handy, Tablet, Laptop, Desktop, IoT) in **einer Konsole**.
- Einordnung: MDM (gerätezentriert) → EMM (app/inhalt) → **UEM (alle Endpunkte plattformübergreifend)**.
- Produkte: **Microsoft Intune, Jamf (Apple), VMware Workspace ONE, Relution, ManageEngine, Hexnode**; IServ-MDM = Apple-only-Speziallösung.

### Apple
- **ASM vs. ABM:** ABM = Firmen; **ASM = Bildung** (enthält alle ABM-Funktionen + Schul-Features: SIS-Integration, Rollen, Klassenlisten).
- **ADE** (Automated Device Enrollment, früher **DEP**): Zero-Touch — Gerät meldet sich beim Aktivieren automatisch im MDM an.
- **Supervised Mode (Überwachungsmodus):** erweiterte Rechte; seit **iOS 13** sind ADE-Geräte automatisch supervised.
- Vorteil ADE + Supervised: Gerät ist ab Werk überwacht und kann vom Nutzer **nicht dauerhaft** entfernt werden.
- **Device vs. User Enrollment:** Device = volle Kontrolle (dienstlich); **User Enrollment** = datenschutzschonend für BYOD (Managed Apple ID, Trennung privat/dienstlich).
- **VPP / „Apps und Bücher":** Massenkauf/-zuteilung von App-/Buchlizenzen (geräte- oder nutzerbasiert).
- **Apple Classroom:** Lehrer-App zur Steuerung von Schüler-iPads im Unterricht.
- **Schoolwork:** Apple-App für Aufgabenverteilung/-einsammlung (setzt Managed Apple IDs + ASM voraus).
- **Managed Apple ID:** organisationsverwaltete Apple-ID (Shared iPad, Schoolwork, Datentrennung).

### Android Enterprise
- Vier Modi: **Work Profile / BYOD**, **Fully Managed (COBO)**, **Corporate-Owned Work Profile (COPE)**, **Dedicated / Kiosk (COSU)**.
- **Work Profile:** persönliches Gerät mit getrenntem Arbeitscontainer.
- **Fully Managed:** komplett IT-kontrolliertes firmeneigenes Gerät.
- **COPE:** firmeneigen unter voller Kontrolle + separates Arbeitsprofil (seit Android 11).
- **COSU / Kiosk:** Einzweckgerät (Frontline/Signage/Scanner).
- **Managed Google Play:** verwalteter Play Store fürs Unternehmen.
- **Zero-Touch Enrollment:** Androids Pendant zu Apple ADE.

### Windows
- **Windows Autopilot:** Zero-Touch-Provisioning; Entra-ID-Join + Intune-Verwaltung.
- **MDM-Enrollment über Entra ID (Azure AD):** Gerät registriert sich beim ersten Anmelden automatisch.
- **MDM user scope:** steuert, wer automatisch enrollen darf („All" / „Some").

### Zertifikate & Push
- **APNs** (Apple Push Notification service) ist das **Rückgrat** des Apple-MDM — ohne APNs keine Kommunikation.
- Ablauf: MDM-Server sendet nicht direkt; **APNs schickt nur ein Wake-up-Signal** (keine vertraulichen Daten), das Gerät verbindet sich dann selbst per **HTTPS/TLS** zum MDM und holt Befehle ab.
- Ein **Configuration Profile** ist eine XML-Datei (`.mobileconfig`) aus Payloads; **SCEP** automatisiert die Zertifikatsausstellung (PKI) fürs stille Ausrollen von WLAN-/VPN-Zertifikaten.
- APNs-Zertifikat: **genau 1 Jahr gültig**; **immer erneuern** (renew), nie ersetzen (sonst Re-Enrollment aller Geräte); an die **erstellende Apple-ID gebunden**.
- Apple-MDM braucht typischerweise: **APNs-Zertifikat**, **SSL-Zertifikat**, **Zertifikat zum Signieren von Profilen**.

### DSGVO / Datenschutz (Schule, Deutschland)
- Rechtsrahmen: **DSGVO**.
- Trennung privat/dienstlich über Registrierung als persönliches Gerät + separate Schul-Accounts; privat installierte Apps sind fürs MDM i. d. R. nicht sichtbar.
- Schulen müssen **Leihgeräte** anbieten, wenn Schüler kein Privatgerät einbinden wollen; **Elterninformation + Einwilligung** (widerrufbar) nötig.
- **Anlasslose Dauerüberwachung** ist nicht legitim.

### Troubleshooting / Admin-Alltag
- Häufigste Fehlerquelle: **abgelaufenes APNs-/Push-Zertifikat** → keine Kommunikation, Enrollment schlägt fehl.
- „Gerät checkt nicht ein": fehlendes/abgelaufenes APNs-Zertifikat, keine Netzverbindung beim Enrollment, blockierte APNs-Ports.
- Apple-Stolperstein: Gerät hängt nach Wipe im **„Remote Management"-Bildschirm**.
- Laufende Aufgaben: Token/Zertifikate erneuern, Lizenzen/VPP abgleichen, Profile pflegen, Geräte enrollen/zurücksetzen, Lost Mode/Wipe, OS-Updates.

### Glossar
- **DEP → ADE** · **VPP → „Apps und Bücher"** · **APNs** = Push-Kanal · **Supervised** = erweiterter Modus (ab iOS 13 bei ADE auto) · **Payload** = Konfigbaustein · **COBO/COPE/COSU/BYOD** = Ownership-Modelle · **Zero-Touch** = automatische Ersteinrichtung · **Managed Apple ID** = org-verwaltete Apple-ID.

**Quellen (Auswahl):** kaseya.com/blog/mdm-vs-emm-vs-uem · techtarget.com (UEM/EMM/MDM) · ibm.com/think/topics/mdm-vs-mam · ninjaone.com/blog/abm-device-management · simplemdm.com (Supervised) · support.apple.com/guide/classroom · appaloosa.io/blog/android-device-management · trio.so/blog/android-enterprise-enrollment · learn.microsoft.com (Autopilot/Intune) · fleetdm.com/articles/apple-push-notification-service-apns-mdm · bildungsportal-niedersachsen.de (MDM/Datenschutz) · km.bayern.de (MDM)
