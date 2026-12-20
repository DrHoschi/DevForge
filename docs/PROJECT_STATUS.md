# DevForge – Projektstand

Stand: 20.12.2026 · [DrHoschi/DevForge](https://github.com/DrHoschi/DevForge) · Standardbranch `main`

**Aktiv: Texture Creator · TC-01 – Startseite und Bildimport auf `feature/texture-creator-v1`.** [Gate 1](TEXTURE_CREATOR_GATE_1.md) ist als Bedienentscheidung abgeschlossen. Block 1 ist als Testbuild vorhanden. Die Abnahme auf iPhone Safari ist offen.

- [Produktcommit `553b55958975edbcc4fa08732f303e8ae2884d3c`](https://github.com/DrHoschi/DevForge/commit/553b55958975edbcc4fa08732f303e8ae2884d3c) · [Testbuild und Prüfablauf](../tools/texture-creator/README.md).
- „Bild wählen“ und „Foto aufnehmen“ führen zur lokalen Originalansicht mit Dateiname, ausgerichteter Pixelgröße und Großansicht. Height, Normal und Export sind gesperrt.
- [Automatisierter Test](../tests/texture_creator_source.py) in Chromium bestanden, Kameraeingabe per Datei simuliert. Echte Aufnahme, Safari und Verhalten unter Gerätelast sind offen. Kein Pages-Deploy, kein Freeze oder Merge.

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

**TC-01 in Safari auf dem iPhone 16 Pro prüfen.** Den Feature-Stand lokal im selben Netz bereitstellen und die Kennung prüfen. Nach [Prüfliste](../tools/texture-creator/README.md) Kamera, Ausrichtung, Abbruch, Dateiauswahl und Wechsel kontrollieren. Gerätebefund und SHA festhalten, Probleme im Quellenblock beheben. Danach über Height entscheiden. Die gemeinsame Pages-Adresse und `main` sind davon getrennt.
