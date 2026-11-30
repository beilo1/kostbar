# KoSTbar

KoSTbar ist eine selbst gehostete Selbstbedienungskasse für den Pausenshop. Am Touchterminal melden sich Nutzer mit NFC-Karte oder PIN an, wählen Produkte und buchen den Einkauf auf ihr Kassenkonto. Das Kassen-Team verwaltet Sortiment, Zahlungen und Auswertungen im Browser.

![KoSTbar-Terminal mit Begrüßung „Hallo, Max“, Getränkesortiment mit durchgehend gepunkteten Produktkacheln sowie Sammelkarte und Warenkorb](docs/images/sortiment-terminal.png)

## Funktionen

- Anmeldung per NFC und optional per PIN, mit persönlichem Saldo und Buchungsverlauf
- Barzahlung auf Vertrauensbasis und optionale PayPal-Zahlung mit manueller Bestätigung
- Digitale Sammelkarte für Heißgetränke mit einem Gratisgetränk nach zehn Stempeln
- Mehrere Verkaufspunkte mit eigenem Sortiment und einer Terminal-Vorschau zum Simulieren von Einkäufen
- DIN-A4-Preisliste pro Verkaufspunkt mit Standdatum, Terminal-Sortierung, weißem Vorschaurand und Zahlungshinweis in der Fußzeile. Das Layout passt sich an eine Druckseite an. [Anleitung zum Export](docs/BETRIEB.md#aushänge-exportieren-und-drucken)
- Optionaler täglicher XLSX-Saldenexport mit 90-Tage-Rotation auf dem NAS. [Zeitplan einrichten](docs/SALDENEXPORT.md)
- Verwaltung mit getrennten Admin-Rollen, manueller Benutzeranlage, Journal, Monatsauswertungen und Exporten

### Terminal vor der Anmeldung

![KoSTbar-Startseite mit NFC-Logo, Pfeil zum Kartenleser rechts und PIN-Anmeldung](docs/images/terminal-start.png)

### Sammelkarte am Terminal

![Geöffnete digitale Sammelkarte von Max mit sieben von zehn Stempeln](docs/images/sammelkarte-terminal.png)

### Verwaltung

#### Kassenbuch

![Kassenbuch mit rot hinterlegtem Abmelden-Button, Stornieren-Aktionen für Barzahlungen und verknüpfter Gegenbuchung](docs/images/kassenbuch.png)

#### Benutzerverwaltung

![Benutzerverwaltung für Max Berger, Nora Winter und Theo Sommer mit Salden, Sammelkarten und Kontoaktionen](docs/images/benutzerverwaltung.png)

Die Screenshots zeigen KoSTbar 40.1.0 mit fiktiven Beispieldaten. Die [Bedienungsanleitung](docs/BETRIEB.md#nutzungsbedingungen-und-abnahme) beschreibt die Benutzerliste, den Storno-Filter und den Dialog **Projekt und Lizenz**.

## Hardware

| Einsatz | Komponente | Referenzkonfiguration |
| --- | --- | --- |
| Zentraler Betrieb | Docker-fähiges NAS | QNAP TVS-872XT mit QTS 5.2.11.3683 Build 20261114 und Container Station oder Synology DS720+ mit DSM 7.4.1-90080 Update 2 und Container Manager |
| Je Terminal | Raspberry Pi 5 | Raspberry Pi OS 64-Bit mit Desktop, microSD-Karte (32 GB empfohlen), USB-C-Netzteil (27 W empfohlen) |
| Je Terminal | Touchdisplay | Raspberry Pi Touch Display 2, 10″, per DSI, im Querformat mit 1920 × 1200 Pixeln |
| Je Terminal | USB-NFC-Leser und Karten | ACS ACR1552U-M1 im PC/SC-Modus, mit kompatiblen NFC-Karten oder Anhängern |
| Optional je Terminal | Gehäuse und Halteschiene | 3D-gedruckter Standfuß und Displaygehäuse. Druckprofil und Montage stehen in der [Hardware-Anleitung](docs/HARDWARE.md). |

NAS, Terminals und der Admin-Rechner benötigen Netzwerkzugang, DNS und eine vertrauenswürdige HTTPS-Verbindung zum NAS. Die [Terminal-Anleitung](docs/TERMINALS.md) beschreibt auch WPA2-Enterprise mit PEAP/MSCHAPv2, RADIUS-Gerätekonten und Prüfung des RADIUS-Serverzertifikats. Ein abgeschottetes Terminal-Netz kann eine [lokale Zeitquelle ohne Internetzugang](docs/OFFLINE-BETRIEB.md) nutzen.

![Fotorealistische Visualisierung des KoSTbar-Terminals Pausenküche mit limettengrünem 3D-Druck-Gehäuse und USB-NFC-Leser](docs/images/terminal-render.jpg)

*Visualisierung des 3D-gedruckten Terminalgehäuses mit der Getränkeansicht aus 40.1.0-rc.3.*

## Installation

Der [Update-Leitfaden für 41.0.0](docs/UPDATE-41.0.0.md) beschreibt den App-Wechsel und die Abnahme für bestehende Installationen.

| | QNAP | Synology |
| --- | --- | --- |
| Anleitung | [QNAP einrichten](QNAP/README.md) | [Synology einrichten](Synology/README.md) |
| HTTPS | Caddy auf der NAS-LAN-IP mit eigener CA | DSM Reverse Proxy vor internem Caddy |
| Adresse | Vorgabe `https://kostbar.internal.lan:18443` | Eigene HTTPS-Adresse bei `--origin` |

### Neuinstallation

Der stabile Stand 41.0.0 liegt auf `main`.

1. Das [gemeinsame App-Image bauen](#app-image-bereitstellen).
2. Nach der passenden NAS-Anleitung eine neue Konfiguration erzeugen. Der Beispiel-Projektname für Docker Compose ist `kostbar`. Bei einer zusätzlichen Instanz einen eigenen Projektnamen sowie passende Bind-Adressen, Ports und Proxy-Ziele verwenden.
3. Den Verkaufspunkt koppeln und die [Erstabnahme](docs/BETRIEB.md#erstabnahme) durchführen. `schema-status` zeigt die Versionen **1 bis 8**, beginnend mit `v35_baseline` und endend mit `catalog_categories_and_order`.
4. Vor der Freigabe die Datenschutzerklärung an die tatsächliche Umgebung anpassen und veröffentlichen. [`privacy.md`](privacy.md) ist die Ausgangsvorlage. Die [Betriebsanleitung](docs/BETRIEB.md) erläutert die Bearbeitung in der Verwaltung.

Weitere Terminals legst du als Super-Admin unter **Verkauf → Verkaufspunkte** an. Lade das jeweilige private Geräteprofil herunter, richte den Pi ein und bestätige dessen Kopplungscode. Produkte weist du unter **Sortiment** zu.

### App-Image bereitstellen

Beide Deployment-Varianten verwenden standardmäßig das gemeinsame Image `kostbar-app:41.0.0`. Führe den Build im Hauptordner für die Architektur des Ziel-NAS aus. Für ein x86-64-NAS kann bei einem Build auf ARM beispielsweise `--platform linux/amd64` verwendet werden, sofern der Builder diese Zielplattform unterstützt.

```bash
docker build --pull -t kostbar-app:41.0.0 .
docker image save -o kostbar-app-41.0.0.tar kostbar-app:41.0.0
```

Die Tar-Datei je Zielsystem einmal importieren. Für die Erstinstallation müssen auch `postgres:17-bookworm` und `caddy:2-alpine` lokal geladen oder erreichbar sein.

```bash
sudo docker image load -i kostbar-app-41.0.0.tar
sudo docker image inspect kostbar-app:41.0.0 --format '{{.Id}} {{.Os}}/{{.Architecture}}'
```

Alternativ die Image-Referenz einer Registry als `KOSTBAR_APP_IMAGE` in der jeweiligen `.env` setzen und im NAS-Unterordner `sudo docker compose -p kostbar pull app` ausführen. Eine Referenz mit Digest legt den Build eindeutig fest.

### Upgrade einer bestehenden Installation

KoSTbar 41.0.0 verwendet Schema 8. Bei einer bestehenden 40.1.0-Installation oder RC3 mit Schema 8 genügt der App-Wechsel. Beim ersten Wechsel von Schema 7 übernimmt Migration `catalog_categories_and_order` die Kategorien und die Sortierreihenfolge. [Update und Rückweg](docs/UPDATE-41.0.0.md)

## Entwicklung und Lizenz

- [Release Notes](RELEASE-NOTES.md)
- [Isolierte Python-, PostgreSQL- und JavaScript-Tests](tests/README.md)
- [Betrieb, Datensicherung und Abnahme](docs/BETRIEB.md)
- [MIT-Lizenz](LICENSE). Die mitgelieferten Schriften Fraunces und Plus Jakarta Sans stehen unter der [SIL Open Font License 1.1](licenses/fonts/).

Die Browser-Oberflächen liegen in `static/`, der Raspberry-Pi-Installer in `pi/`. `web.py` verarbeitet HTTP-Anfragen, `server.py` steuert die Abläufe. `admin_operations.py` bündelt Schreiboperationen der Verwaltung, `policy_documents.py` pflegt die veröffentlichten Dokumentfassungen, und `validation.py` enthält die gemeinsame Eingabeprüfung. `store.py` und `finance.py` kapseln PostgreSQL-Abfragen, Buchungslogik und Exporte.
