# Texture Creator · Gate 1 – Map Generator

**Entwurf 01 zur gemeinsamen Durchsicht · 16.12.2026 · Gate offen.** [Projektstand](PROJECT_STATUS.md) · [Roadmap](ROADMAP.md) · [Prüfprotokoll](TEST_DEPLOY.md)

**Ziel:** Aus einem lokalen Foto oder einer Base Color zwei ausgerichtete PNGs ableiten. Die erste Version ist dann nützlich, wenn sich das Relief auf dem iPhone verständlich einstellen und die Normal Map anschließend in Texture Lab prüfen lässt.

| Verantwortung | Grenze |
| --- | --- |
| Texture Creator | Geplantes eigenständiges DevForge-Werkzeug für 2D-Bilder. Gewähltes Icon: Relief-Gravur. |
| Map Generator | Erster Arbeitsbereich im Creator; kein zusätzlicher Hub-Eintrag. |
| [Texture Lab](../tools/texture-lab/README.md) | Bestehende 3D-Prüfung. Original als Base Color und exportierte Normal laden. Für Height gibt es dort keinen Slot. |

Ein Foto zeigt auch Licht, Schatten und Farbe. Helligkeit liefert einen bearbeitbaren Startwert, keine gemessene Höhe. Eine dunkle Maserung kann bloß Farbe sein. Die Bedienung soll diese Unsicherheit sichtbar machen: **„Height ist eine Schätzung. Prüfe Richtung und Stärke am Original.“** Keine automatische Metallklassifikation oder PBR-Freigabe.

## iPhone · Entwurf 01

Der erste Entwurf zeigt **Height mit geladenem Bild**. An dieser Stelle muss man beim Ziehen eines Reglers die Wirkung sehen und zwischen heller und dunkler Maserung unterscheiden können.

[<img src="design/texture-creator-iphone-01.png" width="360" alt="Texture Creator: Eiche im Vergleich mit Height, darunter Kontrast, Glättung, Umkehr und die vier Schritte">](design/texture-creator-iphone-01.png)

*Statischer Gestaltungsentwurf. Die Maserung illustriert den Vergleich. Sie ist kein berechneter Map-Nachweis. Die Werte +25 und 2 px sind Beispiele, keine festgelegten Standardwerte.*

- **Kopf:** Relief-Gravur, „Texture Creator“, kleiner „Map Generator“. Dateiname und orientierte Pixelgröße bleiben sichtbar, z. B. `Eiche.jpg · 2048 × 2048 px`.
- **Vorschau:** Beim Vergleich links das farbige Original, rechts dieselbe Stelle als Height. Ein verschiebbarer Trenner mit Griff zeigt mehr von einer Seite. Einzelbild, Vergleich und Kacheln sind Ansichten desselben Ergebnisses. Die 3×3-Ansicht verändert keine Pixel.
- **Unten am Daumen:** Nur die Regler des aktiven Schritts. Zahlenwert neben dem Regler, „Zurücksetzen“ nur für diese Map. Primäraktion „Weiter zu Normal“. Die Vorschau bleibt beim Verstellen im Blick.
- **Feste Navigation:** Quelle · Height · Normal · Export. Aktiver Schritt mit Symbol und Text hervorgehoben. Zurückgehen behält Eingaben. Freiraum für Safari-Leisten und Home-Indikator; kleinere Höhen zuerst durch einklappbare Bedienelemente abfangen.

| Schritt | Bedienung | Ergebnis und Übergang |
| --- | --- | --- |
| Quelle | „Bild wählen“; lokal PNG, JPG/JPEG, WebP öffnen | Original unverändert mit Name und Größe anzeigen. Ohne gültige Quelle sind die Folgeschritte gesperrt. |
| Height | Kontrast, Glättung und „Höhen umkehren“; eigener Reset | Graustufen aus dem Original. Änderungen machen die alte Normal sofort ungültig. |
| Normal | Stärke, „Grünkanal umkehren“ und eigener Reset | Immer aus der aktuellen Height. Vorgabe zur Prüfung: +Y (OpenGL), Schalter für −Y. Detailgröße erst später. |
| Export | „Height als PNG“ und „Normal als PNG“ einzeln | `Eiche_height.png` und `Eiche_normal.png`, identische Abmessungen und Orientierung, keine Vergleichslinie oder Kacheln im Bild. |

### Zustände und Sonderfälle

- Auswahl abgebrochen: bisherige Quelle behalten. Neue Datei gewählt: alte Ergebnisse und Downloads sofort sperren, laufende Aufträge entwerten, Einstellungen zurücksetzen. Auch bei gleichem Dateinamen oder kaputter neuer Datei keine alte Map anzeigen. Bei Fehler klaren Grund und erneute Auswahl anbieten.
- Rechnen: „Height wird berechnet …“ bzw. „Normal wird berechnet …“. Nur der neueste Stand darf die Vorschau oder den Export freigeben. Änderungen an Normal lassen Height gültig. Eine schnelle Vorschau darf kleiner sein, die PNGs nicht.
- Bildausrichtung einmal beim Einlesen berücksichtigen. Keine stille Verkleinerung. Vorschlag: zunächst 2048 × 2048 als Testziel verwenden, die tatsächliche Grenze erst am Gerät festlegen. Bei Überschreitung verständlich abbrechen.
- Kachelprüfung zeigt Nähte. Kein automatisches Angleichen der Ränder. Vorschlag für die Ableitung: am Rand den letzten gültigen Nachbarwert verwenden. Auf gleichmäßigen Flächen dürfen keine künstlichen Außenkanten entstehen.

## Gemeinsame Durchsicht – vor Produktcode

| Entscheidung | Vorschlag im ersten Entwurf | Stand |
| --- | --- | --- |
| Wie beurteilen wir das Relief beim Verstellen? | Verschiebbarer Vergleich, Einzelbild per Tipp. Alternative: direkt zwischen Original und Map umschalten. | offen |
| Wie wechseln wir die Schritte? | Vier feste Reiter unten; Kacheln bei der Vorschau. | offen |
| Was braucht die kleine V1? | Drei Height-Einstellungen, zwei Normal-Einstellungen, zwei PNGs. +Y mit einer eindeutigen Referenz in Texture Lab prüfen. | offen |

**Gate 1 ist abgeschlossen, wenn** die Rückmeldung zum Entwurf dokumentiert, die Bedienung und Grenzen abgestimmt und der erste Umsetzungsblock freigegeben sind. Eine Entscheidung wird hier mit Datum, Ergebnis und ggf. Änderung festgehalten. Ein Entwurf ist kein Testbuild.

## V1 nach Freigabe – Blockfolge und Abnahme

Alle Zeilen sind **geplant**. „Offen“ ist kein bestandener Test. Pro Block Code-SHA, reproduzierbaren automatisierten Fall und Gerätebefund separat nachtragen.

| Block | Prüffall und erwartetes Ergebnis | Code | Automatisch | iPhone Safari |
| --- | --- | --- | --- | --- |
| 1 · Quelle | PNG, JPG/JPEG, WebP und gedrehtes Hochformat: Name, Pixel und Orientierung stimmen. Bei leerer oder defekter Datei erscheinen eine Fehlermeldung und eine erneute Auswahl. | offen | offen | offen |
| 2 · Height | Graukeil, einfarbige Fläche und Holzfoto: Glättung und Kontrast sichtbar, Umkehr zweimal ergibt Ausgangsbild, Reset lässt Original intakt. | offen | offen | offen |
| 3 · Normal | Ebene bleibt neutral (8 Bit ca. 128/128/255); gerichtete Rampe reagiert auf Stärke. Grünwechsel invertiert nur G. Neue Height ersetzt die alte Ableitung. | offen | offen | offen |
| 4 · Ansichten | Einzelbild, Vergleich und 3×3 zeigen dieselbe Orientierung. Definierte Naht wiederholt sich; der Export bleibt ein Einzelbild. | offen | offen | offen |
| 5 · PNGs | Beide Dateien separat speichern und erneut öffnen. Namen, Größe, Ausrichtung und Inhalt mit einem asymmetrischen Prüfbild vergleichen. | offen | offen | offen |
| Querprüfung · Wechsel und Last | Bei laufender Berechnung von A gleichnamiges B laden und Regler schnell ändern. Nur B wird angezeigt und exportiert. Status und Bedienung bleiben auf dem iPhone reaktionsfähig. | offen | offen | offen |
| Abschluss · Material | Original und Normal manuell in Texture Lab laden. Am Prüfkörper Richtung und Stärke an einem bekannten Relief vergleichen; Height separat in 2D prüfen. | offen | PNG-Inhalt offen | visuelle Abnahme offen |

Zuerst nur **Quelle und Originalansicht** auf neu geprüfter Basis planen und umsetzen, sobald freigegeben. Für den Geräteabschluss Build-Kennung, Geräte-/Safari-Version, Nachweise und Grenzen nach [Testablauf](TEST_DEPLOY.md) festhalten. Freeze und Integration bleiben eigene Entscheidungen.

## Ausgeschlossen aus V1

Base-Color-Korrekturen, Roughness, Metalness, AO, ZIP, Masken, Zuschnitt, Nahtlos-Machen, Presets, gespeicherte Einstellungen, Kanalpacking, Batch, prozedurale oder KI-Erzeugung, eigene 3D-Ansicht und direkte Tool-Übergabe. Die [Roadmap](ROADMAP.md) hält mögliche Folgeschritte fest.
