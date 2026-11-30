# Täglichen XLSX-Saldenexport einrichten

Das Skript schreibt täglich eine Datei `KoSTbar-Salden-JJJJ-MM-TT.xlsx` mit den Salden pro Person. Der Dateiname verwendet die Zeitzone Europe/Berlin. Der Zeitplan sieht den Export um 23:00 Uhr und eine getrennte Bereinigung um 23:15 Uhr vor. Stelle die Zeitzone des NAS entsprechend ein. Der Bereinigungslauf entfernt ausschließlich datierte Salden-XLSX aus dem Zielordner, deren letzte Änderung mindestens 90 Tage zurückliegt.

| NAS | Zielordner |
| --- | --- |
| QNAP | `/share/kostbar-backup` |
| Synology | `/volume1/kostbar-backup` |

Den Zielordner vorher als geschützten Ordner oder geschützte NAS-Freigabe anlegen. Das Skript läuft auf dem NAS, startet den Export im App-Container und speichert dessen Standardausgabe. Das Konto des NAS-Zeitplans braucht Docker-Zugriff sowie Schreibrechte im Zielordner. Schränke den Zugriff auf die personenbezogenen Dateien auf den berechtigten Personenkreis ein. Für die Wiederherstellung der Anwendung benötigst du ein [Datenbank- und Konfigurationsbackup](BETRIEB.md#sicherung-und-wiederherstellung).

Ermittle den Docker-Pfad sowie den **aktiven Compose-Ordner** auf dem NAS. Verwende bei abweichenden Container- oder Projektnamen die tatsächlichen Namen.

```sh
sudo sh -c 'command -v docker'
sudo docker inspect kostbar-app-1 --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}'
```

## QNAP

Kopiere `nas/saldenexport.sh` aus dem entpackten KoSTbar-Quellordner an einen dauerhaften Ort. Vom Quellordner aus:

```sh
sudo cp nas/saldenexport.sh /etc/config/kostbar-saldenexport.sh &&
sudo chown 0:0 /etc/config/kostbar-saldenexport.sh &&
sudo chmod 700 /etc/config/kostbar-saldenexport.sh
```

Diese beiden Einträge in `/etc/config/crontab` aufnehmen. Passe den Compose-Ordner, den absoluten Docker-Pfad und bei Bedarf den Projektnamen an. Ersetze vorhandene Einträge für denselben Export und seine Rotation. Die übrigen NAS-Aufgaben bleiben in der Datei.

```cron
0 23 * * * /bin/sh /etc/config/kostbar-saldenexport.sh export qnap /share/docker/kostbar/QNAP /PFAD/ZU/docker kostbar
15 23 * * * /bin/sh /etc/config/kostbar-saldenexport.sh cleanup qnap
```

Dann die persistente Crontab laden. Die beiden Einträge laufen im hier verwendeten Zeitplan unter UID 0. [QNAP: Jobs mit Cron planen](https://www.qnap.com/en-us/how-to/faq/article/how-to-add-jobs-to-crontab-to-schedule-a-job)

```sh
sudo crontab /etc/config/crontab &&
sudo /etc/init.d/crond.sh restart &&
sudo crontab -l | grep -F /etc/config/kostbar-saldenexport.sh
```

## Synology

Lege eine dauerhafte Kopie von `nas/saldenexport.sh` beispielsweise im Hauptordner der Installation unter `/volume1/docker/kostbar/nas/` ab. Richte in DSM unter **Systemsteuerung → Aufgabenplaner** zwei tägliche benutzerdefinierte Skripte ein. Passe Compose-Ordner, Docker-Pfad und Projektnamen an.

```sh
# 23:00
/bin/sh /volume1/docker/kostbar/nas/saldenexport.sh export synology \
  /volume1/docker/kostbar/Synology /usr/local/bin/docker kostbar

# 23:15
/bin/sh /volume1/docker/kostbar/nas/saldenexport.sh cleanup synology
```

## Export prüfen

Für einen Test den Exportbefehl einmal manuell unter dem Konto des Zeitplans ausführen. Auf QNAP den Befehl aus der ersten Cron-Zeile ohne die fünf Zeitfelder mit `sudo` ausführen. Die Datei im Zielordner öffnen und Datum sowie den Saldo eines bekannten Kontos prüfen. Ein weiterer Export am selben Tag behält eine vorhandene Tagesdatei. Teste den geplanten Lauf anhand der Datei des Folgetags.
