# Texture Creator · Map Generator · TC-02

[Projektstand](../../docs/PROJECT_STATUS.md) · [Verbindliche Bedienstruktur und V1](../../docs/TEXTURE_CREATOR_GATE_1.md) · [Testablauf](../../docs/TEST_DEPLOY.md)

**[TC-02 · Code `f4f26e3e99160031d1cdb580e413c49a778badb1`](https://github.com/DrHoschi/DevForge/commit/f4f26e3e99160031d1cdb580e413c49a778badb1)** auf `feature/texture-creator-v1`. Im Hub unter Game Development, Film & Animation oder All Tools öffnen. Normal und Export folgen separat.

## TC-01 · iPhone-Rückmeldung am 20.12.2026

Der Nutzer bestätigte nach dem privaten Test von [TC-01](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c) auf dem iPhone: „Funktioniert alles.“ Die Prüfliste umfasste Kamera, Hoch- und Querformat, Bildauswahl, Großansicht, Maße, Abbruch und Wechsel. Das ist eine positive Gesamtbestätigung für den nächsten Block. Einzelwerte, Kameraformat, iOS-/Safari-Version und die im Browser geladene SHA wurden nicht separat protokolliert. [Historische Startseite aus Chromium](../../docs/design/texture-creator-tc-01-start.png).

## Quelle prüfen

1. **Bild wählen** öffnet die lokale Auswahl für PNG, JPG/JPEG und WebP. **Foto aufnehmen** fordert die Rückkamera über den Systemdialog an. Auf Geräten ohne entsprechende Unterstützung kann ein Dateidialog erscheinen. HEIC aus der Kamera ist nur lesbar, wenn der Browser es dekodiert. Bei Problemen ein JPEG wählen.
2. Dateiname, orientierte Pixelgröße und Original kontrollieren. Über das Symbol unten rechts vergrößern. Die Datei bleibt unverändert. Das Werkzeug speichert sie weder auf einem Server noch über das Neuladen hinaus.
3. **Anderes Bild wählen** oder **Foto aufnehmen** ersetzt die Quelle. Abbrechen behält die bisherige Ansicht. Eine tatsächlich neu gewählte, ungültige Datei entfernt das alte Bild und zeigt einen Fehler. Die Datei darf in diesem Testbuild höchstens 64 MiB groß sein. Das ist keine garantierte Pixel- oder Speichergrenze für Mobilgeräte.

## TC-02 · Height auf dem iPhone 16 Pro in Safari prüfen

1. **TC-02** oben rechts prüfen, Holz oder Stein fotografieren, **Weiter zu Height** antippen. Hell entspricht hoch, dunkel entspricht tief. Das ist eine Schätzung aus der Bildhelligkeit; Schatten und Farbunterschiede können das Relief verfälschen.
2. **Kontrast** auf +40 setzen, **Glättung** auf 3 px. Auch schnell verstellen. Die Vorschau soll bedienbar bleiben, feine Strukturen weicher werden. **Original** und **Height** umschalten und die Großansicht prüfen.
3. **Höhen umkehren** zweimal schalten. Der zweite Wechsel muss dieselbe Vorschau wie zuvor ergeben. Menü am Griff nach unten und oben ziehen oder antippen: eingeklappt, halb offen (Standard), ganz offen mit Hinweisen. Werte bleiben erhalten.
4. Über **Quelle** zurückgehen und die Bildauswahl abbrechen. Die bisherige Height muss erhalten bleiben. **Zurücksetzen** stellt 0, 0 px und „aus“ wieder her. Regler erneut ändern, dann ein anderes Bild laden. Das neue Bild muss mit neutralen Werten starten.
5. Befund je Fall mit Build, Gerät und Version festhalten. Auf Hänger, Ausrichtung, Rechenstatus und Wiederherstellung nach Fehlern achten. **Gerätetest TC-02 offen.**

### Berechnung und Grenzen

Die Originalmaße stehen über der Vorschau. Die längste Seite der Vorschau beträgt höchstens 2048 px. Wenn skaliert wurde, stehen die Vorschauabmessungen unter dem Bild. Original und Datei bleiben unberührt. TC-02 bietet noch keinen Export in Originalauflösung.

Ein lokaler [Worker](height-worker.js) berechnet Graustufen (Gewichte für R/G/B: 0,2126 / 0,7152 / 0,0722). Ein quadratischer Mittelwertfilter mit Radius 0–12 Vorschaupixeln gewichtet nach Alpha und wiederholt Randpixel. Der ursprüngliche Alphakanal bleibt erhalten. Kontrast −100 bis +100 regelt die Steigung von 0 bis 2 um die Graumitte, anschließend folgt optional die Invertierung. Pro Quelle läuft höchstens ein Rechenauftrag gleichzeitig. Es zählt der jüngste Stand. Ein Austausch beendet den bisherigen Worker.

### Alternative: lokale Vorschau im WLAN

Den Feature-Branch auf einem Rechner im gleichen privaten WLAN auschecken. Im Repository-Stamm die SHA mit `git rev-parse HEAD` prüfen. Für den Gerätetest reicht ein lokaler Server mit den öffentlichen Webdateien des Creators. Beispiel für macOS/Linux:

```sh
tc_preview=$(mktemp -d)
git archive HEAD tools/texture-creator index.html main.js assets/branding assets/visual-direction assets/tool-icons | tar -x -C "$tc_preview"
python3 -m http.server 8000 --directory "$tc_preview"
```

In Safari `http://<LAN-IP-des-Rechners>:8000/tools/texture-creator/?v=tc-02` laden. Die Kopfzeile muss **TC-02** zeigen. Nach dem Test den Server mit Strg+C beenden. Das ist eine lokale Vorschau; die gemeinsame Pages-Adresse hat keinen eigenen Branch-Testpfad.

## Wiederholbarer Browsertest · 20.12.2026

[Quelle](../../tests/texture_creator_source.py) und [Height](../../tests/texture_creator_height.py) im Repository-Stamm mit `python3 tests/texture_creator_source.py` und `python3 tests/texture_creator_height.py` starten. Nur für den Test sind Pillow, Playwright für Python und dessen Chromium erforderlich. Ein installiertes Chromium lässt sich mit `TC_CHROMIUM` angeben. Der Test startet seinen eigenen lokalen HTTP-Server.

Lokaler Lauf für TC-02 mit Chromium 138.0.7204.0, Playwright 1.62.0 und Pillow 13.0.0. Syntaxprüfung von `main.js` und `source.js` mit `node --check` bestanden.

| Fall | Soll → Ist |
| --- | --- |
| Startseite | Kein leerer Ergebnisbereich oder Scrollbedarf bei 320×568, 402×750, 568×320, 667×320, 844×390 und 1440×900 → erfüllt |
| Import | PNG 2048×2048, JPEG 180×90 mit EXIF 6 → 90×180, WebP 92×48 mit unspezifischem MIME-Typ. Name, Maße, Vorschau, Großansicht und Rückkehr → erfüllt |
| Kameraeingang | Rückkamera-Anforderung gesetzt; JPEG per automatisiertem Dateidialog übergeben → gleiche Originalansicht. Keine echte Aufnahme |
| Abbruch und Fehler | Abbruch behält das Bild; leere, fremde und defekte Datei entfernen es mit Fehler; erneuter Import möglich → erfüllt |
| Gleichnamige Dateien | Verzögerter Erfolg oder Fehler von A nach B → B bleibt sichtbar, Height verfügbar und Normal/Export gesperrt → erfüllt |
| Hub | Rückweg, Eintrag in Game, Film und All Tools, nicht in Industry, erneutes Öffnen → erfüllt. Keine Regression anderer Werkzeuge geprüft |
| Graukeil | 0/64/128/192/255 → Radius 1 ergibt 21/64/128/192/234. Zweifache Umkehr und Reset liefern die erwarteten Pixel → erfüllt |
| Gleichmäßige Fläche / EXIF | Gedrehte Quelle 1152×2304 → Vorschau 1024×2048. Bei maximaler Glättung keine künstliche Kante → erfüllt |
| WebP mit Holzillustration | Farbkanäle identisch, Details durch Glättung verändert, Alphakanal unverändert → erfüllt |
| Bearbeitung | Verlangsamter Worker-Start, schnelle Kontraständerungen, Menütipps, Originalumschaltung, Großansicht, Rückkehr und gleichnamiger Ersatz → erfüllt |

Zusätzliche lokale Chromium-Prüfung: Griff ziehen, fehlgeschlagenen Worker erneut starten und 4032×3024-JPEG durch gleichnamige neue Quelle ersetzen → erfüllt. Kein Leistungsnachweis für Safari.
