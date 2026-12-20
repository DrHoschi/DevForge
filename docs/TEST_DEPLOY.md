# DevForge – Tests und Auslieferung

[Projektstand](PROJECT_STATUS.md) · [Werkzeugnachweise](TOOL_CHECKLIST.md) · [Creator-Prüffälle](TEXTURE_CREATOR_GATE_1.md)

## Texture Creator · privater iPhone-Test

Die private Testadresse ist vom öffentlichen DevForge-Hub getrennt. Das Startdokument enthält eine Prüfliste. Die acht Webdateien des Creators einschließlich Icon, Illustration und Worker wurden vor der Bereitstellung mit dem Produktstand abgeglichen. Der Name der bestehenden Testadresse enthält noch TC-01; für den Test die Kennung **TC-04** im Creator prüfen.

- **TC-01** · [`553b559`](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c) · privater Stand `d49f8a0` · Rückmeldung auf dem iPhone positiv, [Nachweisgrenzen](../tools/texture-creator/README.md).
- **TC-02** · 20.12.2026 · [`f4f26e3`](https://github.com/DrHoschi/DevForge/commit/f4f26e3e99160031d1cdb580e413c49a778badb1) · privater Stand `2d2726d5320db60df1c00e1d2ed98488c866640c` · Version `appgver_5d1ca0eb234c8191bdf208cd7a536c02` durch TC-03 abgelöst. Height wurde zusammen mit Normal auf dem iPhone bestätigt.
- **TC-03** · 20.12.2026 · [`37f684b`](https://github.com/DrHoschi/DevForge/commit/37f684b5ccdcd3f32a01a979533b399ea4d41467) · privater Stand `78ce843ca33fe40c137282c10c61b3355dc7a50c` · Version `appgver_03eeeada44808191a430157f492e2c2c` durch TC-04 abgelöst. [Positive iPhone-Rückmeldung zu TC-02 und TC-03](../tools/texture-creator/README.md), keine Einzelprotokolle.
- **TC-04** · 20.12.2026 · [`044321b`](https://github.com/DrHoschi/DevForge/commit/044321b520758ed2a65d0fd1170c0cb75156012f) · privater Stand `08e426015e129b38891994872e1e67ae6e2fa969` · Version `appgver_0d88a9af263c81919c21200e0e004dfa` erfolgreich bereitgestellt. [Vergleich und Kachelprüfung auf dem iPhone](../tools/texture-creator/README.md) offen.

## Wohin wird veröffentlicht?

[DevForge](https://drhoschi.github.io/DevForge/) · [Texture Lab](https://drhoschi.github.io/DevForge/tools/texture-lab/)

**Der manuelle Test-Deploy ersetzt den Inhalt derselben Pages-Adresse.** Er erzeugt keine isolierte Vorschau für einen Branch. Alle drei Workflow-Dateien nutzen die Umgebung `github-pages` und die Gruppe `pages`. Ein Branch-Name allein belegt nicht, welche Version im Browser läuft.

| Workflow | Quelle | Nachweis vom 14.10.2026 (UTC) |
| --- | --- | --- |
| [Manual Test Deploy](../.github/workflows/manual-test-deploy.yml) | manuell gewählter Ref; maßgeblich ist die tatsächlich ausgecheckte SHA | [Testlauf](https://github.com/DrHoschi/DevForge/actions/runs/38583494564/job/115919242139) mit `be9534c62cc48c21e664aed84b0476e590364d16` |
| [Static](../.github/workflows/static.yml) | Push auf `main` oder manuell | [Erfolgreich, 17:33:49](https://github.com/DrHoschi/DevForge/actions/runs/38607643647/job/116002520870), `87d56d7` |
| [Jekyll](../.github/workflows/jekyll-gh-pages.yml) | Push auf `main` oder manuell | [Erfolgreich, 17:34:40](https://github.com/DrHoschi/DevForge/actions/runs/38607643808/job/116003007303), `87d56d7` |

Beide `main`-Läufe belegen `87d56d7c02c672bf9d008bc0c03ddc6b2f56d006`. Zusätzlich ist ein früherer [Pages-Build](https://github.com/DrHoschi/DevForge/actions/runs/38591886747/job/115948895245) auf der Feature-Linie dokumentiert. Die Historie belegt weder die heutige Pages-Einstellung noch den Build im damaligen iPhone-Cache. Der Texture-Lab-Freeze bleibt mit seinen [Nachweisgrenzen](TEXTURE_LAB_MATERIAL_CONTROLS_SLOT_CLEANUP_ICON_VERIFICATION.md) bestehen.

## Ablauf vor einem späteren Gerätetest

1. **Produktstand:** Branch und vollständige Commit-SHA prüfen. Sichtbare Build-Kennung und Cache-Version der geänderten Ressourcen festlegen. Bei manuellem Checkout die Ziel-SHA vom auslösenden Workflow-Ref unterscheiden.
2. **Prüfung:** Statische Checks und automatisierte Funktionsfälle mit Eingabe, Soll und Ergebnis getrennt protokollieren. Ein grüner Deploy prüft keine Bedienung.
3. **Auslieferung:** Erst bei einem freigegebenen Deployment Pages-Quelle, Ziel und laufende Jobs prüfen. Für einen geteilten Endpunkt vorher den wiederherzustellenden Hauptstand festhalten. Run, Checkout, Deployment und URL zuordnen. Bei konkurrierenden Läufen den zuletzt tatsächlich veröffentlichten Stand erneut feststellen.
4. **iPhone Safari:** Seite neu laden, sichtbare Kennung abgleichen, Gerät und Version erfassen. Bei falschem oder unklarem Build den Befund nicht der gewünschten SHA zuschreiben. Pro Prüffall Ist-Ergebnis und gegebenenfalls Screenshot oder exportierte Datei verlinken.
5. **Abschluss:** Abweichungen und ungetestete Fälle offen ausweisen. Nach einem Test auf der gemeinsamen Adresse den vorgesehenen Hauptstand im vereinbarten Deploy-Schritt wiederherstellen und prüfen. Produkt-Freeze und Integration separat entscheiden.

## Vorlage für einen Nachweis

| Werkzeug / Fall | Branch, SHA, Build | Prüfung / Run / URL | Gerät, Browser, Datum | Soll → Ist / Beleg | Ergebnis / offene Grenze |
| --- | --- | --- | --- | --- | --- |
| Beispiel: Creator, Quellenwechsel | offen | automatisiert und Gerät separat | offen | Nach B darf kein Export von A verfügbar sein | nicht ausgeführt |

Für Gate 1 ist kein Test-Deploy vorgesehen. Die Entscheidung über einen einzigen Hauptworkflow oder einen getrennten Pages-Test-Endpunkt ist eine eigene Aufgabe.
