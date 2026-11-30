# KoSTbar · Release Notes

## 41.0.0

- Die A4-Preisliste zeigt in der HTML-Vorschau einen weißen Seitenrand. Im Aushang erklärt eine Fußzeile, für welche Zahlungsarten die Preise gelten, und verweist auf Datenschutzerklärung und Nutzungshinweise. Die Platzprüfung für eine A4-Seite berücksichtigt die Fußzeile. [Preisliste exportieren und drucken](docs/BETRIEB.md#aushänge-exportieren-und-drucken)
- Die Anleitung für den [XLSX-Saldenexport](docs/SALDENEXPORT.md) beschreibt den dauerhaften Skriptpfad, die Schreibrechte auf dem NAS und die getrennte Rotation. Der Zeitplan wird auf dem NAS eingerichtet.
- Für abgeschottete Netze gibt es eine [Anleitung mit optionalem Chrony-Container](docs/OFFLINE-BETRIEB.md). Der Container kann die NAS-Uhr als lokale NTP-Quelle ausliefern. Die Anleitung zeigt Import, Einrichtung des Pi und Prüfung nach einem Neustart.
- Das Datenbankschema bleibt bei Version 8. Für den Wechsel von 40.1.0 genügt der Austausch des App-Images. [Update auf 41.0.0](docs/UPDATE-41.0.0.md)

## 40.1.0

40.1.0 übernimmt den abgenommenen Stand von RC3 einschließlich der Kachelkorrektur. Die Änderungen seit 38.0.1 umfassen den Stand v40.0.2 und alle darauf folgenden Anpassungen.

### Sortiment, Buchungen und Salden

- Das Kassenbuch kann Einkäufe, Zahlungen und Saldenkorrekturen mit einer verknüpften Gegenbuchung stornieren. PayPal-Zahlungen behalten ihre Transaktionsreferenz.
- Die Produktanlage und -bearbeitung bieten 33 Bilder einschließlich TUC-Cracker mit einer Vorschaukachel. Die gepunkteten Bildhintergründe füllen die gesamte Kachelbreite. Die Reihenfolge lässt sich je Terminal-Kategorie im Sortiment ändern. Das Terminal zeigt Kalt- und Heißgetränke zusammen an. Die Sammelkarte zählt weiterhin nur Heißgetränke. „Süßes“ und „Schokoladiges“ stehen als getrennte Kategorien bereit.
- Die Startseite zeigt das NFC Forum N-Mark und einen Pfeil zum Kartenleser. Das Betragsformular schaltet Formularvorschläge ab. Die Abmeldezeiten betragen 20 Sekunden bei Inaktivität, 10 Sekunden nach einem Kauf und 8 Sekunden nach einer Barzahlung.
- Der NAS-Host kann die Saldenliste täglich um 23 Uhr als XLSX sichern und alte Exportdateien nach 90 Tagen bereinigen. Der [Update-Leitfaden](docs/UPDATE-40.1.0.md) enthält Befehle für QNAP und Synology.
- Schema-Migration 8 übernimmt die bestehende Reihenfolge und ordnet bekannte Schokoladenprodukte und Produktsymbole zu. Das NFC-Zeichen stammt aus [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:NFC_logo.svg), SVG von Eg0rk0t323 unter CC0 1.0. Das N-Mark ist ein Kennzeichen des NFC Forum.

### Verwaltung und API

- Admins können Konten mit vierstelliger Start-PIN anlegen. Beim Erstlogin akzeptiert die Person die Nutzungsbedingungen, bestätigt die Kenntnisnahme der Datenschutzerklärung, ordnet eine freie NFC-Karte zu und bestätigt eine neue PIN. Bei einem Konto ohne Karte kann die Verwaltung eine neue Start-PIN vergeben.
- Die Benutzerliste sucht und sortiert serverseitig und lädt bis zu 50 Konten je Seite. Nachname, Vorname, Referat und Saldo sind sortierbar. Kontonummer, Anlagezeitpunkt, Kartenträger und erkannter Typ stehen unter **Kontodetails**. Der Gesamtexport umfasst alle Konten.
- Das Kassenbuch blendet Stornos standardmäßig aus. Der Storno-Filter greift vor der Paginierung. Die ursprünglichen Buchungen bleiben mit ihren Stornoverweisen sichtbar. Die Kontoauswahl lädt Suchergebnisse seitenweise. Konto, Verkaufspunkt und Storno-Filter stehen zusammen.
- Die Verwaltung lädt Konten, Sortiment, PayPal-Daten und weitere Inhalte je nach Ansicht. Kennzahlen und Ansichten nutzen getrennte API-Endpunkte. Der vollständige Verwaltungsüberblick bleibt für bestehende API-Aufrufer verfügbar.
- Die Terminal-Vorschau läuft in einem Bildschirmrahmen mit 1280 × 800 CSS-Pixeln. Auf kleineren Browserfenstern wird sie proportional verkleinert. Käufe, Sammelkarten und Zahlungen lassen sich mit Testdaten simulieren.
- **Technik** zeigt HTTP-Statuscodes als Legende. Beide Dokumenteditoren verwenden **Standdatum**. Der Abmeldebutton der Verwaltung verwendet dieselbe Farbgebung wie am Terminal.

### Terminal und Hinweise

- Die PIN-Anmeldung liefert nach erfolgreicher Prüfung das Sortiment mit. Suchtreffer haben mehr Abstand zum Eingabefeld. Dialoge haben einen eigenen Kopfbereich und scrollbaren Inhalt. Im PayPal-Dialog stehen Betragseingabe und QR-Code bei ausreichender Breite nebeneinander.
- Nutzungsbedingungen und Datenschutzerklärung öffnen sich breiter. **Projekt und Lizenz** ist in den Nutzungshinweisen und über die Fußzeile erreichbar. Beide Ansichten laden dieselbe MIT-Lizenz lokal und zeigen sie in Absätzen. Der Druckexport enthält den Projektverweis mit eingebettetem QR-Code.

### Raspberry Pi und Betrieb

- Der Installer startet eine eigene labwc-Kiosksitzung unter einem unprivilegierten Konto. Chromium beschränkt Navigation und Browserfunktionen. Wartung und NFC-Leserdienst verwenden getrennte Konten. Der Mauszeiger ist ausgeblendet, Touch-Eingaben erfolgen nativ. Kopplung, Browserprofil, Skalierung und Touch-Zuordnungen werden beim Update übernommen.
- Die Terminal-Anleitung beschreibt WPA2-Enterprise mit PEAP/MSCHAPv2, getrennten RADIUS-Gerätekonten und Prüfung des Serverzertifikats. Beim Update werden passende alte Standardhinweise einmalig aktualisiert.
- Das Backend trennt Admin-Schreibvorgänge, Eingabeprüfung und Dokumentverwaltung. Kontosperren, Kontoschließungen und PIN-Resets beenden Kiosksitzungen nach erfolgreichem Datenbank-Commit.
- Schema-Migration 7 ermöglicht Konten ohne Karte und kennzeichnet Start-PINs als vorläufig. Ein Rückweg zu einer App mit Schema 6 benötigt den Datenbankstand vor der Migration. [Update, Abnahme und Rückweg](docs/UPDATE-v40.1.md)
