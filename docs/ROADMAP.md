# DevForge – Master Roadmap & Entwicklungsgrenzen

Stand: 2026-12-20

## 1. Vision
DevForge ist eine projektübergreifende Produktions-, Prüf- und Übergabeplattform für Entwicklungsassets und ein Hub für eigenständige Entwicklungswerkzeuge. Neue Funktionen werden in kleinen überprüfbaren Blöcken aus realen Produktionsproblemen entwickelt.

## 2. Reihenfolge

Die verbindliche Basis und der nächste zulässige Schritt stehen in [PROJECT_STATUS.md](PROJECT_STATUS.md). GitHub bleibt die maßgebliche Quelle. Die [Funktionscheckliste](TOOL_CHECKLIST.md) beschreibt die Bedienwege, die [Test- und Deploy-Übersicht](TEST_DEPLOY.md) die Nachweisgrenzen.

1. **Texture Lab V1 – integriert.** Vorhandene Material-Maps gemeinsam in 3D beurteilen. [Freeze des erweiterten Testers](TEXTURE_LAB_MATERIAL_CONTROLS_SLOT_CLEANUP_ICON_VERIFICATION.md) mit Nachweisgrenzen.
2. **Texture Creator – Gate 1 abgeschlossen.** [Bedienung für den Map Generator](TEXTURE_CREATOR_GATE_1.md) verbindlich: Quelle → Height → Normal → Export. TC-01 (Quelle) auf dem iPhone bestätigt. [TC-02 und TC-03](../tools/texture-creator/README.md) als Testbuild: Height bearbeiten und daraus Normal mit Stärke, Detailgröße und Grünkanal-Umkehrung erzeugen. Beide Schritte gemeinsam in Safari auf dem iPhone prüfen.
3. **Danach blockweise:** TC-04 – Einzelbild, geteilter Vergleich und Kachelprüfung → zwei separate PNGs. Übernahme von Base Color und Normal von Hand ins Texture Lab. Keine zweite 3D-Prüfung im Creator.
4. **Erst nach dem V1-Nachweis:** Roughness mit einstellbarem Grundwert, ausdrücklich gesetzte Metalness (Standard 0), angenäherte AO aus Height. Danach ggf. ZIP für ein Map-Set. Jeder Ausbau erhält einen eigenen Umfang.

Detailliertere Bildkorrekturen, getrennte grobe und feine Reliefanteile, Masken, Zuschneiden, nahtloses Kacheln, Presets, Persistenz, Kanalpacking, Batch-Erzeugung, prozedurale oder KI-Verfahren und direkte Übergabe sind spätere Optionen. Ein Foto ist kein Messwert für Höhe, Rauheit oder Metallanteil.

## 3. Kernfunktionen und Freigabegrenzen
- DF-04A–F: Review Foundation — `PASS / FROZEN`
- DF-HUB-01: Tool Hub Authority — `PASS / FROZEN`
- DF-05: Controlled Asset Handoff — `PASS / 0 BLOCKER / FROZEN`, Product Commit `c677f07773866dfe8f5c98dcb311ab1750538d9c`
- DF-06: Target Project Handoff Profile — `PASS / 0 BLOCKER / FROZEN`, Product Commit `a33a48e07b1e88c8c4a57f3e4418eed16e22d0ec`
- DF-07: Source Asset Approval Authority — `PASS / 0 BLOCKER / FROZEN`, Product Commit `81e9fc42cf00a04e3f7fd89271b50f9ec44a1a3e`
- DF-08: Source Asset Payload Binding — `PASS / 0 BLOCKER / FROZEN`, Product Commit `2c08b275f999f7467d5eb62a17515f39283b1f25`
- DF-09: Source Asset Payload Fingerprint — `TESTBUILD 1 / ABNAHME OFFEN`

DF-05 bleibt Eligibility-/Manifest-Autorität, DF-06 Target-Project-Profile-Autorität, DF-07 Approval-Autorität und DF-08 Payload-/Identity-Binding-Autorität. DF-09 darf diese Grenzen nicht neu definieren.

## 4. Integrierte Grundlagen

- Main Consolidation — `PASS / FROZEN`
- Visual Direction — `PASS / 0 BLOCKER / FROZEN`
- DevForge Hero Branding — `PASS / 0 BLOCKER / FROZEN`
- DevForge Amboss Header — `PASS / 0 BLOCKER / FROZEN`
- DevForge Category Cards — `PASS / 0 BLOCKER / FROZEN`
- DevForge Category Identity Icons — `PASS / 0 BLOCKER / FROZEN`
- DevForge Hub Authority Metadata — `PASS / 0 BLOCKER / FROZEN`
- Tool Identity Icons — `PASS / 0 BLOCKER / FROZEN`
- Sprite Lab Asset Contract / Persistence — `PASS WITH DEVICE LIMITATION / FROZEN`
- DevForge Industry Tools — `PASS / 0 BLOCKER / FROZEN`

Diese Einträge sind Statusabgleich, keine neue Autorisierung.

## 5. Hub / Industry aktueller Stand
Der DevForge-Hub enthält auf der geprüften `main`-Basis 13 Einträge einschließlich Texture Lab. Auf `feature/texture-creator-v1` kommt Texture Creator als 14. Eintrag hinzu. Industry enthält genau zwei eigenständige externe Produkte:

- Virtual Baustellenplaner — `EXTERNAL PRODUCT` / `PLANNING / SITE WORKFLOW`
- CyberMotion 3D Web Designer — `EXTERNAL PRODUCT` / `3D DESIGN / ENGINEERING`

Beide besitzen eigene Produkt-Authority außerhalb von DevForge. DevForge registriert und startet sie, dupliziert aber weder ihren Produktcode noch ihren Produktstatus.

Industry Tools sind vollständig integriert und `FROZEN`. Completion-/Evidence-Dokument: `docs/DEVFORGE_INDUSTRY_TOOLS_COMPLETION_EVIDENCE_FREEZE.md`.

## 6. Weitere Arbeitsbereiche

- **Asset Handoff:** Der [DF-09-Contract](DF-09_SOURCE_ASSET_PAYLOAD_FINGERPRINT_FOUNDATION_CONTRACT.md) grenzt den SHA-256-Nachweis auf die gebundene lokale Datei ein. Der vorhandene Testbuild benötigt bei Wiederaufnahme einen eigenen Abgleich mit dem Contract, Tests bei Datei-, Identitäts- und Bindungswechsel sowie eine separate Abnahme. Keine Änderung von DF-05–08 oder Übertragung ins Zielprojekt.
- **Sprite Lab und Animation Tester:** Marker/Sockets einschließlich Bearbeitung und History sowie das Lesen von DevForge Asset V1 sind separat eingefroren. Layer/Z-Order, Rig/Skeleton, weitere 3D-Daten und Animationsbearbeitung bleiben eigenständige Themen. Für die Persistenz ist der vollständige iPad-Durchlauf offen.
- **Spätere Kernfunktionen:** Repository-Übertragung, Runtime-Handoff, persistente Bibliotheken, Batch-Handoff, Signaturen, Formatkonvertierung und eine Produktionsfreigabe für Atlas-/Sprite-Workflows bleiben außerhalb des Creator-Umfangs.

## 7. Arbeitsweise

Vor jedem Produktblock Branch, Commit und tatsächlichen Code prüfen. Umfang, Freigabe, Umsetzung, Prüfung, Freeze und Integration getrennt festhalten. Bei sichtbaren Änderungen sind ein erkennbarer Build, Cache-Prüfung und echte Gerätenachweise relevant. Ein Plan öffnet keinen bestehenden Freeze erneut.
