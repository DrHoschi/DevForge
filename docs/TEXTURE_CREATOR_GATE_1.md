# Texture Creator · Gate 1 – Map Generator

**20.12.2026 · Gate 1 abgeschlossen: Bedienstruktur verbindlich, Block 1 auf dem iPhone bestätigt, Block 2 freigegeben.** [Projektstand](PROJECT_STATUS.md) · [Roadmap](ROADMAP.md) · [Prüfprotokoll](TEST_DEPLOY.md)

**Ziel:** Aus einem lokalen Foto oder einer Base Color zwei ausgerichtete PNGs ableiten. Die erste Version ist dann nützlich, wenn sich das Relief auf dem iPhone verständlich einstellen und die Normal Map anschließend in Texture Lab prüfen lässt.

| Verantwortung | Grenze |
| --- | --- |
| Texture Creator | Eigenständiges DevForge-Werkzeug für 2D-Bilder. Gewähltes Icon: Relief-Gravur. |
| Map Generator | Erster Arbeitsbereich im Creator; kein zusätzlicher Hub-Eintrag. |
| [Texture Lab](../tools/texture-lab/README.md) | Bestehende 3D-Prüfung. Original als Base Color und exportierte Normal laden. Für Height gibt es dort keinen Slot. |

Ein Foto zeigt auch Licht, Schatten und Farbe. Helligkeit liefert einen bearbeitbaren Startwert, keine gemessene Höhe. Eine dunkle Maserung kann bloß Farbe sein. Die Bedienung soll diese Unsicherheit sichtbar machen: **„Height ist eine Schätzung. Prüfe Richtung und Stärke am Original.“** Keine automatische Metallklassifikation oder PBR-Freigabe.

## iPhone · Bedienstruktur für V1

Entscheidung vom 20.12.2026 nach der gemeinsamen Durchsicht: Die vier Schritte und das einklappbare Einstellmenü bilden die Grundlage. Die Skizze vom 16.12. zeigt den ersten Height-Entwurf. Für die Umsetzung gilt der folgende Text.

[<img src="design/texture-creator-iphone-01.png" width="360" alt="Texture Creator: Eiche im Vergleich mit Height, darunter Kontrast, Glättung, Umkehr und die vier Schritte">](design/texture-creator-iphone-01.png)

*Statischer Gestaltungsentwurf. Die Maserung illustriert den Vergleich. Sie ist kein berechneter Map-Nachweis. Die Werte +25 und 2 px sind Beispiele, keine festgelegten Standardwerte.*

- **Kopf:** Relief-Gravur, „Texture Creator“, kleiner „Map Generator“. Dateiname und orientierte Pixelgröße bleiben sichtbar, z. B. `Eiche.jpg · 2048 × 2048 px`.
- **Vorschau:** Beim Vergleich links das farbige Original, rechts dieselbe Stelle als Height oder Normal. Ein verschiebbarer Trenner mit Griff zeigt mehr von einer Seite. Einzelbild, Vergleich und Kacheln sind Ansichten desselben Ergebnisses. Die 3×3-Ansicht verändert keine Pixel.
- **Einstellmenü für Height und Normal:** Am grauen Griff ziehen oder per Tipp eine andere Position wählen. Eingeklappt bleibt maximaler Platz für die Vorschau. Halb geöffnet ist der Standard zum Bearbeiten. Ganz geöffnet zeigt das Menü alle Einstellungen. Die Vorschau reagiert beim Verstellen. Die Menüposition verändert keine Werte.
- **Bedienung:** Nur die Regler der aktiven Map mit sichtbarem Zahlenwert. „Zurücksetzen“ gilt nur für diese Map. „Weiter zu Height“, „Weiter zu Normal“ und „Weiter zum Export“ führen zum nächsten verfügbaren Schritt.
- **Feste Navigation:** Quelle · Height · Normal · Export. Aktiver Schritt mit Symbol und Text hervorgehoben. Zurückgehen behält Eingaben. Freiraum für Safari-Leisten und Home-Indikator; kleinere Höhen zuerst durch einklappbare Bedienelemente abfangen.

| Schritt | Bedienung | Ergebnis und Übergang |
| --- | --- | --- |
| Quelle | „Bild wählen“ für lokale PNG, JPG/JPEG und WebP oder **„Foto aufnehmen“** für die native Kamera | Original unverändert mit Name, orientierter Pixelgröße, Großansicht und „Anderes Bild wählen“ anzeigen. Ohne gültige Quelle sind die Folgeschritte gesperrt. |
| Height | Kontrast, Glättung und „Höhen umkehren“; eigener Reset | Graustufen aus dem Original. Änderungen machen die alte Normal sofort ungültig. |
| Normal | Stärke, **Detailgröße**, „Grünkanal umkehren“ und eigener Reset | Immer aus der aktuellen Height. +Y (OpenGL) als Ausgangspunkt; Umkehr auf −Y (DirectX) benennen. Richtung in Texture Lab verifizieren. |
| Export | Je Map Vorschau, Auflösung, Dateiname und eigener PNG-Download | `Eiche_height.png` und `Eiche_normal.png`, identische Abmessungen und Orientierung, keine Vergleichslinie oder Kacheln im Bild. |

### Quelle · Startseite und Bildimport

- Unter den drei Beispielkarten stehen „Bild wählen“ als Hauptaktion und „Foto aufnehmen“ als zweite, direkt sichtbare Aktion. Die Karten illustrieren den Ablauf. Es ist kein Beispielbild vorausgewählt.
- Die Dateiauswahl öffnet den Systemdialog. Die Aufnahme fordert die rückseitige Kamera an. Je nach Gerät kann stattdessen eine Dateiauswahl erscheinen. Beide Wege führen zur gleichen lokalen Prüfung und Originalansicht. Die App verändert die Datei nicht und lädt sie nicht hoch.
- **TC-01** endete bei der Originalansicht. Beide Importwege bleiben zum Ersetzen erreichbar.
- **TC-02** aktiviert nach dem Laden den Reiter Height und „Weiter zu Height“. Einzelansicht mit Umschaltung auf das Original und Großansicht. Der graue Griff schaltet per Tipp oder Ziehen zwischen maximaler Vorschau, Bearbeitung und Bearbeitung mit Legende um.
- **TC-03** schaltet „Normal“ erst bei fertiger Height frei. Bei knapper Höhe führt der Reiter unten zum nächsten Schritt, sonst zusätzlich „Weiter zu Normal“. Die Normal-Vorschau bietet das gleiche Menü, Originalumschaltung und Großansicht. Eine Änderung an Height verwirft die alte Normal, behält aber deren Einstellungen. Ein neues Bild setzt beide Maps zurück. Export ist gesperrt.
- **TC-04** bietet „Einzelbild“, „Vergleich“ und „3×3“ bei beiden Maps. Der goldene Griff verschiebt die Trennlinie auch in der Großansicht. Die Position und Ansicht bleiben beim Map-Wechsel erhalten. „Original“ zeigt bei 3×3 das Foto in derselben Wiederholung. Eine neue Quelle startet als Einzelbild mit mittiger Vergleichsposition.

### Zustände und Sonderfälle

- Auswahl abgebrochen: bisherige Quelle behalten. Neue Datei gewählt: alte Ergebnisse und Downloads sofort sperren, laufende Aufträge entwerten, Einstellungen zurücksetzen. Auch bei gleichem Dateinamen oder kaputter neuer Datei keine alte Map anzeigen. Bei Fehler klaren Grund und erneute Auswahl anbieten.
- Rechnen: „Height wird berechnet …“ bzw. „Normal wird berechnet …“. Nur der neueste Stand darf die Vorschau oder den Export freigeben. Änderungen an Normal lassen Height gültig. Eine schnelle Vorschau darf kleiner sein, die PNGs nicht.
- Bildausrichtung einmal beim Einlesen berücksichtigen. Keine stille Verkleinerung. Vorschlag: zunächst 2048 × 2048 als Testziel verwenden, die tatsächliche Grenze erst am Gerät festlegen. Bei Überschreitung verständlich abbrechen.
- Kachelprüfung zeigt Nähte. Kein automatisches Angleichen der Ränder. Vorschlag für die Ableitung: am Rand den letzten gültigen Nachbarwert verwenden. Auf gleichmäßigen Flächen dürfen keine künstlichen Außenkanten entstehen.

## V1 · Blockfolge und Abnahme

**Freigabe:** Die Bedienstruktur einschließlich Kamera und Detailgröße ist festgelegt. Blöcke 1 bis 3 wurden auf dem iPhone bestätigt, Block 4 ist als Testbuild auf `feature/texture-creator-v1` umgesetzt. [Bedienung, Browsertest und Gerätetest](../tools/texture-creator/README.md). Der Abschluss der Planung ist keine Geräteabnahme.

| Block | Prüffall und erwartetes Ergebnis | Code | Automatisch | iPhone Safari |
| --- | --- | --- | --- | --- |
| 1 · Quelle | Bild wählen und Foto aufnehmen; PNG, JPG/JPEG, WebP und gedrehtes Hochformat: Name, Pixel und Orientierung stimmen. Bei leerer oder defekter Datei erscheinen eine Fehlermeldung und eine erneute Auswahl. | [`553b559`](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c) | [Chromium bestanden](../tests/texture_creator_source.py), Kameraeingabe simuliert | [Nutzerrückmeldung positiv](../tools/texture-creator/README.md), keine Einzelprotokolle |
| 2 · Height | Graukeil, einfarbige Fläche und Holzfoto: Glättung und Kontrast sichtbar, Umkehr zweimal ergibt Ausgangsbild, Reset lässt Original intakt. | [`f4f26e3`](https://github.com/DrHoschi/DevForge/commit/f4f26e3e99160031d1cdb580e413c49a778badb1) | [Chromium bestanden](../tests/texture_creator_height.py): Graukeil, Fläche und Holzillustration | zusammen mit TC-03 bestätigt, keine Einzelprotokolle |
| 3 · Normal | Ebene bleibt neutral (8 Bit ca. 128/128/255); gerichtete Rampe reagiert auf Stärke. Detailgröße an feiner und grober Struktur vergleichen. Grünwechsel invertiert nur G. Neue Height ersetzt die alte Ableitung. | [`37f684b`](https://github.com/DrHoschi/DevForge/commit/37f684b5ccdcd3f32a01a979533b399ea4d41467) | [Chromium bestanden](../tests/texture_creator_normal.py): Rampe, Rippen, Ebene, Kanalwechsel, neue Height und Quellenwechsel | zusammen mit TC-02 bestätigt, keine Einzelprotokolle |
| 4 · Ansichten | Einzelbild, Vergleich und 3×3 zeigen dieselbe Orientierung. Definierte Naht wiederholt sich; beide Maps bleiben unverändert. | [`044321b`](https://github.com/DrHoschi/DevForge/commit/044321b520758ed2a65d0fd1170c0cb75156012f) | [Chromium bestanden](../tests/texture_creator_views.py): Trennlinie, Großansicht, neun Kacheln, Neuberechnung, Quellenwechsel, Speicherausfall | offen |
| 5 · PNGs | Beide Dateien separat speichern und erneut öffnen. Namen, Größe, Ausrichtung und Inhalt mit einem asymmetrischen Prüfbild vergleichen. | offen | offen | offen |
| Querprüfung · Wechsel und Last | Bei laufender Berechnung von A gleichnamiges B laden und Regler schnell ändern. Nur B wird angezeigt und exportiert. Status und Bedienung bleiben auf dem iPhone reaktionsfähig. | offen | offen | offen |
| Abschluss · Material | Original und Normal manuell in Texture Lab laden. Am Prüfkörper Richtung und Stärke an einem bekannten Relief vergleichen; Height separat in 2D prüfen. | offen | PNG-Inhalt offen | visuelle Abnahme offen |

Als Nächstes **TC-04 in Safari auf dem iPhone 16 Pro** mit einem strukturierten Foto und erkennbaren Bildrändern prüfen. Für den Geräteabschluss Build-Kennung, Geräte-/Safari-Version, Nachweise und Grenzen nach [Testablauf](TEST_DEPLOY.md) festhalten. Freeze und Integration bleiben eigene Entscheidungen.

## Ausgeschlossen aus V1

Base-Color-Korrekturen, Roughness, Metalness, AO, ZIP, Masken, Zuschnitt, Nahtlos-Machen, Presets, gespeicherte Einstellungen, Kanalpacking, Batch, prozedurale oder KI-Erzeugung, eigene 3D-Ansicht und direkte Tool-Übergabe. Die [Roadmap](ROADMAP.md) hält mögliche Folgeschritte fest.
