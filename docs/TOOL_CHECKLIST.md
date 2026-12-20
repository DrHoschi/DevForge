# DevForge – Funktionscheckliste und Bedienwege

Basis: [Projektstand](PROJECT_STATUS.md) · [Hub-Registry](../main.js) · [Test- und Deploy-Nachweise](TEST_DEPLOY.md)

**So lesen:** Ein Bedienweg beschreibt die Funktion im geprüften Code. „Statisch“ bedeutet Prüfung am Quelltext. „Offen“ bedeutet: für diese Funktion ist hier kein entsprechender Nachweis verknüpft. Es bedeutet weder FAIL noch fehlenden Code. Ein Freeze gilt ausschließlich für seinen benannten Umfang. Ein erfolgreicher Pages-Build ist kein automatisierter Funktionstest.

## Neun interne Werkzeuge auf dem Feature-Branch

| Werkzeug | Bedienweg und Ergebnis | Code / Freigabe | Automatischer Funktionstest | Gerät / Beleg |
| --- | --- | --- | --- | --- |
| [Animated 3D Reference Viewer](../tools/animation-reference-viewer/index.html) | Animation laden → Zeitpunkt, Facing und Kamera wählen → Pose sichern | DF-02F.1–F.5 eingefroren laut Hub | offen | hier nicht neu belegt |
| [Prompt Builder](../tools/prompt-builder/index.html) | Identität und Pose verbinden → Geometrie prüfen → Kontrollbilder und Handoff ausgeben | vorhanden; keine Garantie für externe Bildtreue | offen | offen |
| [Source / Result Compare](../tools/source-result-compare/index.html) | Quelle und Ergebnis ausrichten → Overlay, Differenz und Silhouette vergleichen | [DF-04F](DF-04F_SILHOUETTE_GEOMETRY_GUIDE_FOUNDATION_CONTRACT.md) eingefroren | offen | hier nicht neu belegt |
| [Sprite Lab](../tools/sprite-lab/README.md) | Frames definieren → Anchor und Scale einstellen → Asset sichern bzw. Atlas exportieren | [Persistenz](ASSET_CONTRACT_PERSISTENCE_COMPLETION_EVIDENCE_FREEZE.md) eingefroren, Gerätevorbehalt | offen | iPhone Save/Load, Spatial, IDs und History; iPad komplett offen |
| ↳ Marker/Sockets | Erstellen → verschieben → Undo/Redo → neu laden | [Speichern](SPRITE_LAB_MARKER_SOCKETS_COMPLETION_EVIDENCE_FREEZE.md), [Interaktion](SPRITE_LAB_MARKER_SOCKETS_WORKSPACE_INTERACTION_COMPLETION_EVIDENCE_FREEZE.md), [History](SPRITE_LAB_MARKER_SOCKETS_HISTORY_UNDO_REDO_COMPLETION_EVIDENCE_FREEZE.md) eingefroren | offen | statisch und iPhone je Block |
| [Animation Tester](../tools/animation-tester/README.md) | Frames, Manifest oder DevForge Asset laden → Loop, Einzelschritte, Onion Skin prüfen | [Asset-Import V1](ANIMATION_TESTER_DEVFORGE_ASSET_V1_INTAKE_COMPLETION_EVIDENCE_FREEZE.md) nur lesend, eingefroren | offen | iPhone für Asset-Import; Manifest in diesem Gate nur statisch |
| [Asset Inspector](../tools/asset-inspector/README.md) | Bilder, Atlas-JSON oder GLB/glTF auswählen → Einzelprüfung → JSON-Report | Batch und 3D-Prüfung vorhanden | offen | offen |
| [Texture Creator](../tools/texture-creator/README.md) | Bild wählen oder aufnehmen → Original prüfen → Height bearbeiten → Normal aus aktueller Height erzeugen → Stärke, Detailgröße und Grünkanal ändern → beide Maps mit Original vergleichen, in 3×3 prüfen und einzeln zurücksetzen | [TC-04](TEXTURE_CREATOR_GATE_1.md) | [Quelle](../tests/texture_creator_source.py) · [Height](../tests/texture_creator_height.py) · [Normal](../tests/texture_creator_normal.py) · [Ansichten](../tests/texture_creator_views.py) in Chromium bestanden | TC-01 bis TC-03 auf dem iPhone bestätigt; TC-04 offen |
| [Texture Lab](../tools/texture-lab/README.md) | Maps laden → Materialregler und Slots ändern → Fläche, Würfel, Kugel prüfen | [V1 eingefroren mit Nachweisgrenzen](TEXTURE_LAB_MATERIAL_CONTROLS_SLOT_CLEANUP_ICON_VERIFICATION.md) | statische Checks belegt; automatischer Ablauf offen | iPhone Safari für fünf Slots und Bedienung |
| [Controlled Asset Handoff](../tools/asset-handoff/index.html) | Identität, Freigabe, Ziel und lokale Datei prüfen → Manifest vorbereiten | DF-05–08 eingefroren, kein Transfer | offen | [DF-07](DF-07_SOURCE_ASSET_APPROVAL_AUTHORITY_FOUNDATION_CONTRACT.md): iPhone Safari laut [README](../README.md) |
| ↳ DF-09 | Bereits gebundene Datei → SHA-256 berechnen → Bindung prüfen | [Testbuild im Code](../tools/asset-handoff/app.js), Abnahme offen | offen | offen |

## Fünf weitere Hub-Einträge

| Eintrag | Was beim Öffnen geschieht |
| --- | --- |
| Virtual Baustellenplaner | [Externes Produkt](DEVFORGE_INDUSTRY_TOOLS_COMPLETION_EVIDENCE_FREEZE.md) für Baustellenplanung starten |
| CyberMotion 3D Web Designer | [Externes Produkt](DEVFORGE_INDUSTRY_TOOLS_COMPLETION_EVIDENCE_FREEZE.md) für 3D-Engineering starten |
| [Deterministic Pose Renderer](../tools/pose-renderer/index.html) | Historischer Prototyp, keine aktuelle Bewegungsquelle |
| [Atlas Builder](../tools/atlas-builder/README.md) | Hinweis mit Link zum Sprite Lab |
| [Parameter Playground](../tools/parameter-playground/README.md) | Platzhalter ohne aktives Startziel |
