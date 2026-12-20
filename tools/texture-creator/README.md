# Texture Creator · Map Generator · TC-01

[Projektstand](../../docs/PROJECT_STATUS.md) · [Verbindliche Bedienstruktur und V1](../../docs/TEXTURE_CREATOR_GATE_1.md) · [Testablauf](../../docs/TEST_DEPLOY.md)

**Testbuild auf `feature/texture-creator-v1`.** [Code `553b55958975edbcc4fa08732f303e8ae2884d3c`](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c). Im Hub unter Game Development, Film & Animation oder All Tools öffnen. In TC-01 ist **Quelle** aktiv. Die Holzbeispiele auf der Startseite sind eine Illustration. Der Build erzeugt noch keine Maps.

[<img src="../../docs/design/texture-creator-tc-01-start.png" width="300" alt="Startseite mit Bild wählen und Foto aufnehmen">](../../docs/design/texture-creator-tc-01-start.png)

*Aufnahme der Startseite in Chromium, 402 × 750 CSS-Pixel. Kein iPhone-Nachweis.*

## Quelle prüfen

1. **Bild wählen** öffnet die lokale Auswahl für PNG, JPG/JPEG und WebP. **Foto aufnehmen** fordert die Rückkamera über den Systemdialog an. Auf Geräten ohne entsprechende Unterstützung kann ein Dateidialog erscheinen. HEIC aus der Kamera ist nur lesbar, wenn der Browser es dekodiert. Bei Problemen ein JPEG wählen.
2. Dateiname, orientierte Pixelgröße und Original kontrollieren. Über das Symbol unten rechts vergrößern. Die Datei bleibt unverändert. Das Werkzeug speichert sie weder auf einem Server noch über das Neuladen hinaus.
3. **Anderes Bild wählen** oder **Foto aufnehmen** ersetzt die Quelle. Abbrechen behält die bisherige Ansicht. Eine tatsächlich neu gewählte, ungültige Datei entfernt das alte Bild und zeigt einen Fehler. Die Datei darf in diesem Testbuild höchstens 64 MiB groß sein. Das ist keine garantierte Pixel- oder Speichergrenze für Mobilgeräte.

## Nächster Test · iPhone 16 Pro mit Safari

Den Feature-Branch auf einem Rechner im gleichen privaten WLAN auschecken. Im Repository-Stamm die SHA mit `git rev-parse HEAD` prüfen. Für den Gerätetest reicht ein lokaler Server mit den öffentlichen Webdateien des Creators. Beispiel für macOS/Linux:

```sh
tc_preview=$(mktemp -d)
git archive HEAD tools/texture-creator index.html main.js assets/branding assets/visual-direction assets/tool-icons | tar -x -C "$tc_preview"
python3 -m http.server 8000 --directory "$tc_preview"
```

In Safari `http://<LAN-IP-des-Rechners>:8000/tools/texture-creator/?v=tc-01` laden. Die Kopfzeile muss **TC-01** zeigen. Nach dem Test den Server mit Strg+C beenden. Das ist eine lokale Vorschau; die gemeinsame Pages-Adresse hat keinen eigenen Branch-Testpfad.

- **Kamera:** Aufnahme zunächst abbrechen. Dann einen Gegenstand mit erkennbarer Oberkante im Hoch- und Querformat aufnehmen. Tatsächlichen Kamerastart, Bildrichtung, Dateiname, Maße und Großansicht prüfen.
- **Dateien:** PNG, JPG/JPEG und WebP aus Fotos bzw. Dateien laden. Bei einer größeren Aufnahme Ladezustand, Reaktionsfähigkeit und Rückkehr aus dem Dialog beobachten. Display drehen.
- **Wechsel:** Mit vorhandenem Bild abbrechen, danach ein anderes Bild und dieselbe Datei erneut wählen. Bei defekter Datei darf kein altes Bild zu sehen sein. Nach einer gültigen Auswahl muss die Vorschau wieder funktionieren. Die übrigen Schritte bleiben gesperrt.

Gerät, iOS-/Safari-Version, ausgelieferte SHA, Kennung und Befund je Fall festhalten. **Offen:** echte Kamera, Kameraformat, EXIF-Sichtprüfung, Safari-Dialoge und Belastbarkeit auf dem Gerät.

## Wiederholbarer Browsertest · 20.12.2026

[Prüfskript](../../tests/texture_creator_source.py) im Repository-Stamm mit `python3 tests/texture_creator_source.py` starten. Nur für den Test sind Pillow, Playwright für Python und dessen Chromium erforderlich. Ein installiertes Chromium lässt sich mit `TC_CHROMIUM` angeben. Der Test startet seinen eigenen lokalen HTTP-Server.

Lokaler Lauf mit Chromium 158.0.8127.0, Playwright 1.62.0 und Pillow 13.0.0. Syntaxprüfung von `main.js` und `source.js` mit `node --check` bestanden.

| Fall | Soll → Ist |
| --- | --- |
| Startseite | Kein leerer Ergebnisbereich oder Scrollbedarf bei 320×568, 402×750, 568×320, 667×320, 844×390 und 1440×900 → erfüllt |
| Import | PNG 2048×2048, JPEG 180×90 mit EXIF 6 → 90×180, WebP 92×48 mit unspezifischem MIME-Typ. Name, Maße, Vorschau, Großansicht und Rückkehr → erfüllt |
| Kameraeingang | Rückkamera-Anforderung gesetzt; JPEG per automatisiertem Dateidialog übergeben → gleiche Originalansicht. Keine echte Aufnahme |
| Abbruch und Fehler | Abbruch behält das Bild; leere, fremde und defekte Datei entfernen es mit Fehler; erneuter Import möglich → erfüllt |
| Gleichnamige Dateien | Verzögerter Erfolg oder Fehler von A nach B → B bleibt sichtbar und die Folgeschritte gesperrt → erfüllt |
| Hub | Rückweg, Eintrag in Game, Film und All Tools, nicht in Industry, erneutes Öffnen → erfüllt. Keine Regression anderer Werkzeuge geprüft |
