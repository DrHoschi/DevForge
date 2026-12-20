# Texture Creator · Map Generator · TC-03

[Projektstand](../../docs/PROJECT_STATUS.md) · [Verbindliche Bedienstruktur und V1](../../docs/TEXTURE_CREATOR_GATE_1.md) · [Testablauf](../../docs/TEST_DEPLOY.md)

**[TC-03 · Code `37f684b5ccdcd3f32a01a979533b399ea4d41467`](https://github.com/DrHoschi/DevForge/commit/37f684b5ccdcd3f32a01a979533b399ea4d41467)** auf `feature/texture-creator-v1`. Im Hub unter Game Development, Film & Animation oder All Tools öffnen. Die Normal Map entsteht aus der bearbeiteten Height. Der PNG-Export folgt separat.

## TC-01 · iPhone-Rückmeldung am 20.12.2026

Der Nutzer bestätigte nach dem privaten Test von [TC-01](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c) auf dem iPhone: „Funktioniert alles.“ Die Prüfliste umfasste Kamera, Hoch- und Querformat, Bildauswahl, Großansicht, Maße, Abbruch und Wechsel. Das ist eine positive Gesamtbestätigung für den nächsten Block. Einzelwerte, Kameraformat, iOS-/Safari-Version und die im Browser geladene SHA wurden nicht separat protokolliert. [Historische Startseite aus Chromium](../../docs/design/texture-creator-tc-01-start.png).

## Quelle prüfen

1. **Bild wählen** öffnet die lokale Auswahl für PNG, JPG/JPEG und WebP. **Foto aufnehmen** fordert die Rückkamera über den Systemdialog an. Auf Geräten ohne entsprechende Unterstützung kann ein Dateidialog erscheinen. HEIC aus der Kamera ist nur lesbar, wenn der Browser es dekodiert. Bei Problemen ein JPEG wählen.
2. Dateiname, orientierte Pixelgröße und Original kontrollieren. Über das Symbol unten rechts vergrößern. Die Datei bleibt unverändert. Das Werkzeug speichert sie weder auf einem Server noch über das Neuladen hinaus.
3. **Anderes Bild wählen** oder **Foto aufnehmen** ersetzt die Quelle. Abbrechen behält die bisherige Ansicht. Eine tatsächlich neu gewählte, ungültige Datei entfernt das alte Bild und zeigt einen Fehler. Die Datei darf in diesem Testbuild höchstens 64 MiB groß sein. Das ist keine garantierte Pixel- oder Speichergrenze für Mobilgeräte.

## TC-02 · Height auf dem iPhone 16 Pro in Safari prüfen

1. **TC-03** oben rechts prüfen, Holz oder Stein fotografieren, **Weiter zu Height** antippen. Hell entspricht hoch, dunkel entspricht tief. Das ist eine Schätzung aus der Bildhelligkeit; Schatten und Farbunterschiede können das Relief verfälschen.
2. **Kontrast** auf +40 setzen, **Glättung** auf 3 px. Auch schnell verstellen. Die Vorschau soll bedienbar bleiben, feine Strukturen weicher werden. **Original** und **Height** umschalten und die Großansicht prüfen.
3. **Höhen umkehren** zweimal schalten. Der zweite Wechsel muss dieselbe Vorschau wie zuvor ergeben. Menü am Griff nach unten und oben ziehen oder antippen: eingeklappt, halb offen (Standard), ganz offen mit Hinweisen. Werte bleiben erhalten.
4. Über **Quelle** zurückgehen und die Bildauswahl abbrechen. Die bisherige Height muss erhalten bleiben. **Zurücksetzen** stellt 0, 0 px und „aus“ wieder her. Regler erneut ändern, dann ein anderes Bild laden. Das neue Bild muss mit neutralen Werten starten.
5. Befund je Fall mit Build, Gerät und Version festhalten. Auf Hänger, Ausrichtung, Rechenstatus und Wiederherstellung nach Fehlern achten. **Gerätetest TC-02 offen.**

## TC-03 · Normal auf dem iPhone 16 Pro in Safari prüfen

1. **Height** mit sichtbar strukturierter Oberfläche und Kontrast +40 berechnen lassen. **Weiter zu Normal** oder unten **Normal** antippen. Größe und Ausrichtung müssen mit der Height übereinstimmen.
2. **Stärke** auf 0 ziehen: Die deckende Fläche wird gleichmäßig blauviolett. Bei 5 muss die Struktur hervortreten. **Detailgröße** zwischen 1 und 4 px wechseln und die feinen Strukturen vergleichen.
3. **Grünkanal umkehren** schaltet von OpenGL (+Y) auf DirectX (−Y). Die zweite Umschaltung stellt das erste Bild wieder her. Original, Großansicht und alle drei Menüpositionen prüfen.
4. Über **Height** die Höhen umkehren. **Normal** muss nach der Neuberechnung das umgekehrte Relief mit den bisherigen Normal-Einstellungen zeigen. **Zurücksetzen** in Normal stellt Stärke 2,0, Detailgröße 1 px und OpenGL wieder her. Der Height-Kontrast und die Höhenrichtung bleiben erhalten.
5. Regler schnell bewegen, dann ein neues Bild wählen. Keine alten Werte oder Ergebnisse übernehmen. **Gerätetest TC-03 offen.** Reaktion, Orientierung, Build, Gerät und Version festhalten.

## Berechnung und Grenzen

Die Originalmaße stehen über der Vorschau. Die längste Seite der Vorschau beträgt höchstens 2048 px. Wenn skaliert wurde, stehen die Vorschauabmessungen unter dem Bild. Original und Datei bleiben unberührt. Beide Maps verwenden dasselbe Vorschauformat. Der Export in Originalauflösung ist noch nicht verfügbar.

Ein lokaler [Worker](height-worker.js) berechnet Graustufen (Gewichte für R/G/B: 0,2126 / 0,7152 / 0,0722). Ein quadratischer Mittelwertfilter mit Radius 0–12 Vorschaupixeln gewichtet nach Alpha und wiederholt Randpixel. Der ursprüngliche Alphakanal bleibt erhalten. Kontrast −100 bis +100 regelt die Steigung von 0 bis 2 um die Graumitte, anschließend folgt optional die Invertierung. Pro Quelle läuft höchstens ein Rechenauftrag gleichzeitig. Es zählt der jüngste Stand. Ein Austausch beendet den bisherigen Worker.

Der Worker hält die bearbeiteten 8-Bit-Höhenwerte vor. Die ID der fertigen Height muss zum Normal-Auftrag passen. **Detailgröße** d (1–8 Vorschaupixel) bestimmt den Abstand der Proben links, rechts, oben und unten. Für **Stärke** s (0–10) wird der Vektor `(s·(links−rechts)/(510d), s·(unten−oben)/(510d), 1)` normiert und je Komponente auf 0–255 abgebildet. Am Rand gilt der letzte gültige Pixel, bei vollständig transparenten Nachbarn der Wert der Mitte. Alpha bleibt erhalten. DirectX ersetzt nur G durch `255−G`. Die neutrale Fläche ergibt 128/128/255 bzw. 128/127/255. Die visuelle Richtungsprüfung in Texture Lab steht nach dem PNG-Export an.

### Alternative: lokale Vorschau im WLAN

Den Feature-Branch auf einem Rechner im gleichen privaten WLAN auschecken. Im Repository-Stamm die SHA mit `git rev-parse HEAD` prüfen. Für den Gerätetest reicht ein lokaler Server mit den öffentlichen Webdateien des Creators. Beispiel für macOS/Linux:

```sh
tc_preview=$(mktemp -d)
git archive HEAD tools/texture-creator index.html main.js assets/branding assets/visual-direction assets/tool-icons | tar -x -C "$tc_preview"
python3 -m http.server 8000 --directory "$tc_preview"
```

In Safari `http://<LAN-IP-des-Rechners>:8000/tools/texture-creator/?v=tc-03` laden. Die Kopfzeile muss **TC-03** zeigen. Nach dem Test den Server mit Strg+C beenden. Das ist eine lokale Vorschau; die gemeinsame Pages-Adresse hat keinen eigenen Branch-Testpfad.

## Wiederholbarer Browsertest · 20.12.2026

[Quelle](../../tests/texture_creator_source.py), [Height](../../tests/texture_creator_height.py) und [Normal](../../tests/texture_creator_normal.py) im Repository-Stamm starten:

```sh
python3 tests/texture_creator_source.py
python3 tests/texture_creator_height.py
python3 tests/texture_creator_normal.py
```
Nur für den Test sind Pillow, Playwright für Python und dessen Chromium erforderlich. Ein installiertes Chromium lässt sich mit `TC_CHROMIUM` angeben. Der Test startet seinen eigenen lokalen HTTP-Server.

Lokaler Lauf für TC-03 mit Chromium 138.0.7204.0, Playwright 1.62.0 und Pillow 13.0.0. Syntaxprüfung von `main.js`, `source.js`, `height.js` und `height-worker.js` mit `node --check` bestanden.

| Fall | Soll → Ist |
| --- | --- |
| Startseite | Kein leerer Ergebnisbereich oder Scrollbedarf bei 320×568, 402×750, 568×320, 667×320, 844×390 und 1440×900 → erfüllt |
| Import | PNG 2048×2048, JPEG 180×90 mit EXIF 6 → 90×180, WebP 92×48 mit unspezifischem MIME-Typ. Name, Maße, Vorschau, Großansicht und Rückkehr → erfüllt |
| Kameraeingang | Rückkamera-Anforderung gesetzt; JPEG per automatisiertem Dateidialog übergeben → gleiche Originalansicht. Keine echte Aufnahme |
| Abbruch und Fehler | Abbruch behält das Bild; leere, fremde und defekte Datei entfernen es mit Fehler; erneuter Import möglich → erfüllt |
| Gleichnamige Dateien | Verzögerter Erfolg oder Fehler von A nach B → B bleibt sichtbar, Height verfügbar, Normal bis zur fertigen Height und Export weiterhin gesperrt → erfüllt |
| Hub | Rückweg, Eintrag in Game, Film und All Tools, nicht in Industry, erneutes Öffnen → erfüllt. Keine Regression anderer Werkzeuge geprüft |
| Graukeil | 0/64/128/192/255 → Radius 1 ergibt 21/64/128/192/234. Zweifache Umkehr und Reset liefern die erwarteten Pixel → erfüllt |
| Gleichmäßige Fläche / EXIF | Gedrehte Quelle 1152×2304 → Vorschau 1024×2048. Bei maximaler Glättung keine künstliche Kante → erfüllt |
| WebP mit Holzillustration | Farbkanäle identisch, Details durch Glättung verändert, Alphakanal unverändert → erfüllt |
| Bearbeitung | Verlangsamter Worker-Start, schnelle Kontraständerungen, Menütipps, Originalumschaltung, Großansicht, Rückkehr und gleichnamiger Ersatz → erfüllt |
| Normal aus 17×17-Rampe mit Rippen | Anstieg nach rechts und unten: R < 128, G > 128. DirectX invertiert G; R/B/Alpha bleiben erhalten. Zweite Umschaltung ergibt Ausgangsbild → erfüllt |
| Stärke und Detailgröße | Stärke 0 → 128/128/255, Stärke 10 verstärkt Neigung. Detailgröße 8 dämpft schmale Rippen gegenüber 1. Schnelle Änderungen enden beim letzten Wert → erfüllt |
| Abhängigkeit und Reset | Height umkehren sperrt Normal sofort und kehrt die Neigung nach Neuberechnung um. Normal-Reset lässt die bearbeitete Height unverändert. Gleichnamiges flaches Ersatzbild startet neutral → erfüllt |
| Normal-Ansicht | 320×568, 844×390 und 402×750 ohne horizontales Überlaufen. Original und Großansicht mit Rückkehr zur selben Normal → erfüllt |

Zusätzliche lokale Chromium-Prüfung für TC-02: Griff ziehen, fehlgeschlagenen Worker erneut starten und 4032×3024-JPEG durch gleichnamige neue Quelle ersetzen → erfüllt. Kein Leistungsnachweis für Safari.
