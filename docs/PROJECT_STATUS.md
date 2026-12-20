# DevForge – Projektstand

Stand: 20.12.2026 · [DrHoschi/DevForge](https://github.com/DrHoschi/DevForge) · Standardbranch `main`

**Aktiv: Texture Creator · TC-03 – Normal Map aus bearbeiteter Height auf `feature/texture-creator-v1`.** [Bedienung und Blockfolge](TEXTURE_CREATOR_GATE_1.md) · [Testanleitung und Nachweise](../tools/texture-creator/README.md).

- TC-01: Der Nutzer hat den iPhone-Test für Bildauswahl, Kamera und Originalansicht am 20.12.2026 als erfolgreich bestätigt und TC-02 freigegeben. Keine separate Versionsangabe zu iOS/Safari oder Messung der Leistungsgrenzen.
- TC-02: [Height](https://github.com/DrHoschi/DevForge/commit/f4f26e3e99160031d1cdb580e413c49a778badb1) mit Kontrast, Glättung und Umkehrung. Der Nutzer hat TC-03 ausdrücklich beauftragt. Ein eigener iPhone-Befund für TC-02 liegt noch nicht vor.
- TC-03: Produktcommit [`37f684b`](https://github.com/DrHoschi/DevForge/commit/37f684b5ccdcd3f32a01a979533b399ea4d41467) auf [`420fb38`](https://github.com/DrHoschi/DevForge/commit/420fb3896b456d324106551ab685773f3e777c63). Normal aus der aktuellen Height mit Stärke, Detailgröße und Grünkanal-Umkehr. Änderungen an Height sperren die alte Normal sofort. Die Vorschau ist auf 2048 px an der längsten Seite begrenzt. Export bleibt gesperrt.
- [Import](../tests/texture_creator_source.py), [Height](../tests/texture_creator_height.py) und [Normal](../tests/texture_creator_normal.py) in Chromium bestanden. [Privater Testbuild TC-03](TEST_DEPLOY.md) bereitgestellt. Beide Map-Schritte auf dem Gerät offen. Kein Pages-Deploy, Freeze oder Merge.
- Geprüfte Basis auf `main` (13 Hub-Einträge): [`87d56d7c02c672bf9d008bc0c03ddc6b2f56d006`](https://github.com/DrHoschi/DevForge/commit/87d56d7c02c672bf9d008bc0c03ddc6b2f56d006).
- Ausgangspunkt des Feature-Branches: [Gate-1-Dokumentation `4547e4f`](https://github.com/DrHoschi/DevForge/commit/4547e4f417c218268e0ded07e06cfdd7149a71fd) auf dieser Basis.
- [Roadmap](ROADMAP.md) · [Funktionen und Bedienwege je Werkzeug](TOOL_CHECKLIST.md) · [Tests und Auslieferung](TEST_DEPLOY.md).

## Texture Lab – Integration abgeglichen

`main` und `feature/texture-lab-minimal-v1` zeigten beim Abgleich auf **denselben Commit** `87d56d7c02c672bf9d008bc0c03ddc6b2f56d006`. Damit ist der erweiterte Tester in `main` enthalten. Die früher genannte Implementierungsbasis `203b6c3` ist historisch. Ein weiterer Merge dieses Feature-Standes entfällt.

| Block | Produktcommit | Ergebnis und Beleg |
| --- | --- | --- |
| [Minimal V1](TEXTURE_LAB_PRODUCT_PRIORITY_MINIMAL_V1_SCOPE.md) | `200b769c3b4fff5f236dee4ca791a2f5867a40c0` | [PASS / FROZEN](TEXTURE_LAB_MINIMAL_V1_COMPLETION_EVIDENCE_FREEZE.md) |
| [Multi Map Preview](TEXTURE_LAB_MULTI_MAP_PREVIEW_SCOPE.md) | `060793be662a9fa33e0fb6508c855226b52b1c89` | [Statische Prüfung](TEXTURE_LAB_MULTI_MAP_PREVIEW_IMPLEMENTATION_VERIFICATION.md), im erweiterten Freeze enthalten |
| Materialregler, Slot-Bedienung, Icon | `be9534c62cc48c21e664aed84b0476e590364d16` | [PASS WITH EVIDENCE LIMITATIONS / FROZEN](TEXTURE_LAB_MATERIAL_CONTROLS_SLOT_CLEANUP_ICON_VERIFICATION.md) |

Der Nutzer bestätigte auf iPhone Safari alle fünf Slots, Vorschau, Entfernen, Aktivieren/Deaktivieren, Regler und Fläche/Würfel/Kugel. Die im damaligen Test ausgelieferte SHA wurde nicht unabhängig ermittelt. Es gibt keine gesonderte neue Reset-, Format-, iPad- oder Desktop-Regression für die Erweiterung. Die erfolgreichen [Pages-Läufe](TEST_DEPLOY.md) ändern diese Grenzen nicht. Der Hub zeigt weiter `AVAILABLE / TESTBUILD`.

## Hub und Werkzeuge

[main.js](../main.js) enthält auf dem Feature-Branch 14 Einträge: neun interne Werkzeuge, zwei externe Produkte, einen historischen Prototyp, einen Verweis auf Sprite Lab und einen Platzhalter. Texture Creator ergänzt Texture Lab in Game Development, Film & Animation und All Tools. Die [Checkliste](TOOL_CHECKLIST.md) ordnet Bedienwege und Belege zu.

- **Sprite Lab:** [Asset-Persistenz](ASSET_CONTRACT_PERSISTENCE_COMPLETION_EVIDENCE_FREEZE.md) (`d7101a582d3b8fa9ef9d7bc0cf3feeefb5f7cc31`) bleibt `PASS WITH DEVICE LIMITATION / FROZEN`. Vollständiger iPad-Durchlauf offen; die leere Anzeige des Dateifelds nach dem Laden ist als nicht blockierend dokumentiert. [Marker/Sockets](SPRITE_LAB_MARKER_SOCKETS_COMPLETION_EVIDENCE_FREEZE.md), [Verschieben](SPRITE_LAB_MARKER_SOCKETS_WORKSPACE_INTERACTION_COMPLETION_EVIDENCE_FREEZE.md) und [Undo/Redo](SPRITE_LAB_MARKER_SOCKETS_HISTORY_UNDO_REDO_COMPLETION_EVIDENCE_FREEZE.md) sind eigene abgeschlossene Blöcke.
- **Animation Tester:** [DevForge Asset V1 lesen](ANIMATION_TESTER_DEVFORGE_ASSET_V1_INTAKE_COMPLETION_EVIDENCE_FREEZE.md) (`93a419b4f7ab2280a71300e9b851ded9b9b7f5f6`) ist eingefroren. Der iPhone-Test belegt die Übergabe aus Sprite Lab. Für den älteren Manifestpfad liegt in diesem Gate nur eine statische Prüfung vor.

## Frozen Core Foundations
- DF-04A–F: `PASS / FROZEN`
- DF-HUB-01: `PASS / FROZEN`
- DF-05: `PASS / 0 BLOCKER / FROZEN` — `c677f07773866dfe8f5c98dcb311ab1750538d9c`
- DF-06: `PASS / 0 BLOCKER / FROZEN` — `a33a48e07b1e88c8c4a57f3e4418eed16e22d0ec`
- DF-07: `PASS / 0 BLOCKER / FROZEN` — `81e9fc42cf00a04e3f7fd89271b50f9ec44a1a3e`
- DF-08: `PASS / 0 BLOCKER / FROZEN` — `2c08b275f999f7467d5eb62a17515f39283b1f25`

## DF-09 – Testbuild vorhanden, Abnahme offen

Der [Contract](DF-09_SOURCE_ASSET_PAYLOAD_FINGERPRINT_FOUNDATION_CONTRACT.md) dokumentiert den damaligen **Definitionsstand**. Auf der geprüften Basis gibt es bereits [die SHA-256-Bedienung](../tools/asset-handoff/index.html) und [Berechnung, Fingerprint Record und Gültigkeitsprüfung](../tools/asset-handoff/app.js). Die Änderungen an [Bedienung](https://github.com/DrHoschi/DevForge/commit/4488f8d5c179bd241805d6f34e927649ce1693a1) und [Logik](https://github.com/DrHoschi/DevForge/commit/c95d12bca6939ba6ab8394f1d72cf8390d742f62) belegen den Testbuild, keine gesonderte Abnahme oder einen Freeze für DF-09.

DF-05 entscheidet über Manifest und Voraussetzungen, DF-06 über das Zielprofil, DF-07 über die Freigabe und DF-08 über die lokale Payload-Bindung. Ein Fingerprint belegt keine Freigabe und löst keine Übertragung aus.

## Nächster zulässiger Schritt

**TC-02 und TC-03 gemeinsam in Safari auf dem iPhone 16 Pro prüfen.** Kennung TC-03 abgleichen, strukturiertes Foto aufnehmen, Height bearbeiten und in Normal Stärke, Detailgröße und Grünkanal testen. Height erneut ändern: Beim nächsten Aufruf muss Normal das geänderte Relief mit den bisherigen Normal-Einstellungen zeigen. Beide Resets und Quellenwechsel prüfen. Befunde getrennt festhalten und Abweichungen vor TC-04 (Vergleich und Kachelprüfung) klären.
