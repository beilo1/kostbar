# KoSTbar auf 41.0.0 aktualisieren

Diese Anleitung gilt für 40.1.0 und andere Installationen mit Datenbankschema 8. Für RC2 mit Schema 7 zuerst die [Sicherung und Abnahme beim Schemawechsel](UPDATE-40.1.0.md) berücksichtigen und anschließend auf 41.0.0 wechseln. Mit `python server.py schema-status` lässt sich der Ausgangsstand im App-Container prüfen.

## App-Image bereitstellen

Den Quellcode in einen separaten Ordner entpacken und aus dem Verzeichnis mit dem `Dockerfile` bauen. Der Build kann bei laufender Kasse erfolgen. Auf einem NAS ohne Internetzugang das Image auf einem Docker-Rechner mit erreichbaren Paketquellen bauen und [per TAR-Datei importieren](../README.md#app-image-bereitstellen).

```sh
sudo docker build -t kostbar-app:41.0.0 . &&
sudo docker image inspect kostbar-app:41.0.0 --format '{{.Id}} {{.Os}}/{{.Architecture}}'
```

## Bestehende Installation aktualisieren

Den produktiven Compose-Ordner ermitteln. Der Beispiel-Projektname ist `kostbar`. Bei abweichenden Namen die tatsächlichen Werte übernehmen.

```sh
sudo docker inspect kostbar-app-1 --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}'
```

In den ausgegebenen Ordner wechseln und die laufende Instanz prüfen.

```sh
sudo docker compose -p kostbar ps
sudo docker compose -p kostbar exec -T app python server.py schema-status
sudo docker inspect kostbar-app-1 --format '{{.Config.Image}}'
```

Den aktuellen Image-Tag für den Rückweg notieren. Die [Datenbank- und Konfigurationssicherung](BETRIEB.md#sicherung-und-wiederherstellung) prüfen und die produktive `.env` sichern. Für den Wechsel den Buchungsbetrieb kurz pausieren.

```sh
sudo cp -p .env ".env.vor-41.0.0-$(date +%Y%m%d-%H%M%S)"
```

In der bestehenden `.env` den Wert `KOSTBAR_APP_IMAGE=kostbar-app:41.0.0` setzen. Für 40.1.0 auf 41.0.0 genügt es, den App-Container zu ersetzen. Die vorhandenen Compose-Dateien, Volumes, PostgreSQL und den Proxy weiterverwenden.

```sh
sudo docker compose -p kostbar config --quiet &&
sudo docker compose -p kostbar config --images | grep -Fx 'kostbar-app:41.0.0' &&
sudo docker compose -p kostbar up -d --no-deps --force-recreate --pull never app
```

## Abnahme und Rückweg

- Mit `sudo docker compose -p kostbar ps app` auf `healthy` prüfen und anschließend die bekannte HTTPS-Adresse mit `/healthz` öffnen.
- Verwaltung neu laden und unter **Verkauf → Sortiment → Preisliste exportieren** eine neue HTML-Datei herunterladen. Weißen Vorschaurand, Fußzeile und DIN-A4-Hochformat beim Drucken prüfen.
- Einen bekannten Benutzer mit Saldo und eine vorhandene Buchung kontrollieren. Am Terminal die Anmeldung prüfen. Für einen bereits eingerichteten Pi genügt bei diesem App-Update das Neuladen der Terminal-Seite bei Bedarf.
- Bestehende Zeitpläne für den [XLSX-Saldenexport](SALDENEXPORT.md) und eine bereits funktionierende [lokale NTP-Quelle](OFFLINE-BETRIEB.md) weiterverwenden.

Für den Rückwechsel auf 40.1.0 bei Schema 8 den vorherigen Image-Tag wieder in `.env` setzen und den App-Container mit demselben `up`-Befehl erneut erstellen. Seit dem Update entstandene Buchungen bleiben dabei in derselben Datenbank erhalten. Bei einem Rückweg auf Schema 7 gilt die [Rücksicherung aus dem Update-Leitfaden für 40.1.0](UPDATE-40.1.0.md#5-rückweg).
