# KoSTbar im abgeschotteten Netz betreiben

Das Terminal benötigt internes DNS, HTTPS zum KoSTbar-NAS sowie nach dem Start eine hinreichend genaue Uhr. Bei WPA2-Enterprise muss auch der RADIUS-Dienst erreichbar sein. Externe Funktionen wie der Projektlink brauchen Internetzugang am jeweiligen Gerät. PayPal-Zahlungen werden auf dem Mobilgerät ausgeführt. Die [Terminal-Anleitung](TERMINALS.md) beschreibt die Einrichtung des WLANs.

## Zeitquelle auswählen

Verwende einen erreichbaren internen NTP-Server über UDP 123, sofern einer vorhanden ist. Für den integrierten QNAP-NTP-Server genügt **NTP-Server aktivieren** unter **Systemsteuerung → Anwendungen → NTP-Server**. Für die direkte Abfrage per IP lässt du Broadcast, Multicast und Manycast frei. Prüfe anschließend am Pi, ob er die Quelle akzeptiert. [QNAP NTP-Server](https://docs.qnap.com/operating-system/quts-hero/5.2.x/en-us/enabling-the-ntp-server-5D90F2EF.html)

Antwortet ein NAS ohne Upstream mit `LI=3`, `Stratum=0` und `INIT`, markiert der Server seine Zeit als unsynchronisiert. `systemd-timesyncd` verwirft solche Antworten. In einem Netz ohne weitere Zeitquelle kann der optionale Chrony-Container die laufende NAS-Uhr bereitstellen. Stelle die NAS-Uhr zuvor anhand einer verlässlichen Uhr. Ohne externe Referenz kann die gemeinsame Zeit allmählich abweichen. [Chrony: lokale Referenz](https://chrony-project.org/doc/4.6/chrony.conf.html#local)

## Optionalen Chrony-Container vorbereiten

Wenn bereits ein funktionierender `kostbar-ntp`-Container auf dem NAS läuft, kannst du ihn beim KoSTbar-Update weiterverwenden. Für eine neue Installation liegt die [Compose-Datei](../nas/ntp-offline.compose.yml) unter `nas/`. Verwende für den Betrieb eine dauerhaft auf dem NAS abgelegte Kopie.

Falls das Image aus dem bisherigen Offline-Archiv bereits als `kostbar-ntp:offline` geladen wurde, fahre beim Start fort. Ansonsten auf einem Docker-Rechner mit Internetzugang das für das x86-64-NAS vorgesehene Image herunterladen und als Archiv speichern. Der Digest bezeichnet den Build mit Chrony 4.6.1, der für diese Konfiguration geprüft wurde.

```sh
ntp_image=cturra/ntp@sha256:2cc9bc076aa758e3ee5e7e50a4272963fbfc71ba41f899cc759be3b5f45116f4
docker pull --platform linux/amd64 "$ntp_image" &&
docker image tag "$ntp_image" kostbar-ntp:offline &&
docker image save -o kostbar-ntp-offline-amd64.tar kostbar-ntp:offline
```

Die TAR-Datei auf das NAS übertragen und im Verzeichnis mit der Datei importieren.

```sh
sudo docker image load -i kostbar-ntp-offline-amd64.tar
sudo docker image inspect kostbar-ntp:offline --format '{{.Os}}/{{.Architecture}}'
```

## Chrony auf dem NAS starten

Deaktiviere den integrierten QNAP-NTP-Server vor dem Start des Containers, damit der UDP-Port frei ist. Die NAS-IP und Terminal-IP in den folgenden Befehlen sind Beispiele. Ein einzelnes Terminal erhält eine `/32`-Freigabe für seine feste oder per DHCP reservierte IPv4-Adresse. Für mehrere Terminals kannst du das zugewiesene Terminal-Subnetz eintragen.

Im KoSTbar-Hauptordner ausführen:

```sh
sudo env KOSTBAR_NTP_BIND_IP=192.168.7.100 KOSTBAR_NTP_CLIENT_CIDR=192.168.7.25/32 \
  docker compose -p kostbar-ntp -f nas/ntp-offline.compose.yml up -d
```

Den gestarteten Container und sein Protokoll prüfen:

```sh
sudo docker ps --filter label=com.docker.compose.project=kostbar-ntp
sudo docker logs --tail 20 kostbar-ntp-ntp-1
```

Chrony liefert die NAS-Uhr im lokalen Modus mit Stratum 10 aus. Mit `-x` läuft er ohne Steuerung der Host-Uhr. Bei einem NAS-Neustart startet der Container mit Container Station wieder, sofern er vorher nicht manuell gestoppt wurde. [Chrony-Optionen](https://chrony-project.org/doc/4.6/chronyd.html) · [Docker-Neustartrichtlinien](https://docs.docker.com/engine/containers/start-containers-automatically/)

## Raspberry Pi auf lokales NTP umstellen

Wenn `systemd-timesyncd` den Pi synchronisiert, die IP des lokalen Zeitservers im folgenden Drop-in eintragen. Die leeren Zuweisungen setzen vorherige globale NTP-Server und öffentliche Ersatzserver zurück. Bei weiteren Zeitservern aus einer Netzwerkkonfiguration den tatsächlich verwendeten Server mit `timedatectl timesync-status` prüfen. [systemd-Zeitserverkonfiguration](https://www.freedesktop.org/software/systemd/man/latest/timesyncd.conf.html)

```sh
sudo mkdir -p /etc/systemd/timesyncd.conf.d
sudo tee /etc/systemd/timesyncd.conf.d/90-kostbar-ntp.conf >/dev/null <<'EOF'
[Time]
NTP=
NTP=192.168.7.100
FallbackNTP=
EOF
sudo systemctl restart systemd-timesyncd.service
timedatectl timesync-status
timedatectl show -p NTPSynchronized
```

Prüfe nach ein paar Sekunden erneut. Erwartet sind der konfigurierte Server, akzeptierte Pakete und `NTPSynchronized=yes`. Beim mitgelieferten Chrony-Beispiel meldet die Quelle Stratum 10. Falls ein anderer Stratum-Wert erscheint, prüfe den tatsächlich antwortenden Dienst am NAS. Teste anschließend den Kioskstart nach einem Pi-Neustart und die Zeitquelle beim nächsten regulären NAS-Neustart.

## Schwarzes Display nach dem Start

Der Kiosk-Launcher startet Chromium nach erfolgreichem HTTPS-Healthcheck. Bei `SSL certificate problem: certificate is not yet valid` zuerst die Pi-Uhr mit der NAS-Uhr und dem Gültigkeitsbeginn des Zertifikats vergleichen. Bei unsynchronisierter Zeit den lokalen NTP-Dienst, UDP 123, die Terminal-IP und die Firewall prüfen. Bei einer belegten NAS-Schnittstelle prüft `sudo netstat -lnup` den Listener auf UDP 123. Bei Bedarf die Uhr des Pi einmalig anhand einer verlässlichen Uhr stellen, bis der Zeitdienst funktioniert. Die HTTPS-Prüfung über die installierte NAS-CA bleibt aktiv.

```sh
date -u
timedatectl timesync-status
sudo journalctl -b -u systemd-timesyncd.service --no-pager -n 30
sudo -u kiosk -- curl -fsS --max-time 8 \
  --cacert /etc/kaffeekasse-kiosk/nas-root.crt \
  https://kostbar.internal.lan:18443/healthz
```

Der Healthcheck verwendet hier die QNAP-Beispieladresse und die lokale NAS-CA. Passe die Adresse an die tatsächliche Installation an. Sobald der Check `{"ok": true}` liefert, versucht der Launcher alle paar Sekunden, die Kioskseite zu öffnen.
