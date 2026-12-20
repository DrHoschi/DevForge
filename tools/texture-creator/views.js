'use strict';

// Nur die Anzeige wechselt. Original und beide Map-Canvas bleiben unverändert.
const previewViews = (() => {
  const byId = id => document.getElementById(id);
  const surface = byId('surface');
  const modes = byId('viewModes').querySelectorAll('button');
  const toggle = byId('toggleOriginal');
  const wipe = byId('wipe');
  const split = byId('split');
  const tiles = byId('tileCanvas');
  const error = byId('viewError');
  let tiledImage = null;
  let mode = 'single';
  let showOriginal = false;

  function moveSplit() {
    surface.style.setProperty('--split', split.value + '%');
    split.setAttribute('aria-valuetext', split.value + ' % Original');
  }

  function bind(refresh) {
    split.addEventListener('input', moveSplit);
    for (const button of modes) {
      button.addEventListener('click', () => {
        error.hidden = true;
        mode = button.dataset.mode;
        if (mode === 'compare') showOriginal = false;
        refresh();
      });
    }
    toggle.addEventListener('click', () => {
      showOriginal = !showOriginal;
      refresh();
    });
  }

  function releaseTiles() {
    tiledImage = null;
    tiles.width = tiles.height = 0;
  }

  function reset() {
    error.hidden = true;
    showOriginal = false;
    mode = 'single';
    split.value = '50';
    moveSplit();
    releaseTiles();
  }

  function repeat(image) {
    // Maximal 2046 px für das gesamte Raster, auch bei großen Kamerafotos.
    // Nur eine Kachel skalieren und an ganzzahligen Grenzen lückenlos kopieren.
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const ratio = Math.min(1, Math.floor(2048 / 3) / Math.max(width, height));
    const w = Math.max(1, Math.round(width * ratio));
    const h = Math.max(1, Math.round(height * ratio));
    if (tiles.width !== w * 3) tiles.width = w * 3;
    if (tiles.height !== h * 3) tiles.height = h * 3;
    const context = tiles.getContext('2d');
    context.clearRect(0, 0, tiles.width, tiles.height);
    context.drawImage(image, 0, 0, w, h);
    for (let x = 1; x < 3; x++) context.drawImage(tiles, 0, 0, w, h, x * w, 0, w, h);
    for (let y = 1; y < 3; y++) context.drawImage(tiles, 0, 0, 3 * w, h, 0, y * h, 3 * w, h);
    tiledImage = image;
  }

  function show(original, active) {
    const source = !active || showOriginal;
    const available = !!original && (source || active.visible);
    const compare = available && !source && mode === 'compare';
    const image = source ? original : active.canvas;
    let grid = available && !!active && mode === 'tiles';
    if (!grid && tiledImage) releaseTiles();
    if (grid && tiledImage !== image) {
      try {
        repeat(image);
      } catch {
        // Auf Geräten mit knappem Canvas-Speicher bleibt das Einzelbild nutzbar.
        releaseTiles();
        mode = 'single';
        grid = false;
        error.hidden = false;
      }
    }
    if (original) {
      // Gleicher Bildausschnitt auch bei gerundeten Pixelmaßen der Vorschau.
      surface.style.setProperty('--ratio', original.naturalWidth / original.naturalHeight);
      original.hidden = grid || !(source || compare);
    }
    if (active) active.canvas.hidden = !available || source || grid;
    tiles.hidden = !grid;
    wipe.hidden = !compare;
    surface.classList.toggle('compare', compare);

    const label = source ? 'Original' : active.label;
    const title = compare ? 'Original und ' + label : grid ? label + ' · 3×3' : label;
    byId('imageLabel').textContent = compare ? 'Original' : title;
    byId('mapLabel').hidden = !compare;
    byId('mapLabel').textContent = compare ? active.name : '';
    byId('viewer').setAttribute('aria-label', title + ' in Großansicht');
    byId('enlarge').setAttribute('aria-label', title + ' vergrößern');
    byId('enlarge').hidden = !available;
    if (grid) tiles.setAttribute('aria-label', title);
    const selected = showOriginal && mode === 'compare' ? 'single' : mode;
    for (const button of modes) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === selected));
    }
    toggle.setAttribute('aria-pressed', String(showOriginal));
    toggle.querySelector('span').textContent = showOriginal ? active.name : 'Original';
  }

  return {
    bind, reset, show,
    showMap() { showOriginal = false; },
    invalidateTiles(canvas) { if (tiledImage === canvas) tiledImage = null; }
  };
})();
