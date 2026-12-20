'use strict';

const heightEditor = (() => {
  const byId = id => document.getElementById(id);
  const main = document.querySelector('main');
  const sourceTab = byId('sourceTab');
  const heightTab = byId('heightTab');
  const go = byId('goHeight');
  const drawer = byId('drawer');
  const handle = byId('drawerHandle');
  const controls = byId('heightControls');
  const contrast = byId('contrast');
  const smoothing = byId('smoothing');
  const invert = byId('invert');
  const status = byId('heightStatus');
  const toggle = byId('toggleOriginal');
  const retry = byId('retryHeight');
  const canvas = document.createElement('canvas');
  canvas.id = 'heightCanvas';
  canvas.setAttribute('aria-label', 'Height Map – geschätzte Höhen');

  let original = null;
  let worker = null;
  let request = 0;
  let running = false;
  let ready = false;
  let showOriginal = false;
  let animation = 0;
  let watchdog = 0;

  function displayImage() {
    const editing = !drawer.hidden;
    const isSource = !editing || showOriginal;
    if (original) original.hidden = !isSource;
    canvas.hidden = isSource || !ready;
    const name = isSource ? 'Original' : 'Height · Schätzung';
    byId('imageLabel').textContent = name;
    byId('viewer').setAttribute('aria-label', name + ' in Großansicht');
    byId('enlarge').setAttribute('aria-label', name + ' vergrößern');
    byId('enlarge').hidden = !isSource && !ready;
    toggle.setAttribute('aria-pressed', String(showOriginal));
    toggle.querySelector('span').textContent = showOriginal ? 'Height' : 'Original';
  }

  function edit(active) {
    main.classList.toggle('editing', active);
    byId('actions').hidden = active;
    byId('heightTools').hidden = !active;
    drawer.hidden = !active;
    (active ? sourceTab : heightTab).removeAttribute('aria-current');
    (active ? heightTab : sourceTab).setAttribute('aria-current', 'step');
    showOriginal = false;
    displayImage();
    main.scrollTop = 0;
    if (active && !worker && !running) schedule();
  }

  function stop() {
    cancelAnimationFrame(animation);
    clearTimeout(watchdog);
    worker?.terminate();
    worker = null;
    ready = running = false;
    canvas.width = canvas.height = 0;
  }

  function fail() {
    stop();
    status.dataset.kind = 'error';
    status.textContent = 'Height konnte nicht berechnet werden. Versuche ein kleineres Bild.';
    retry.hidden = false;
    displayImage();
  }

  function receive({ data, target }) {
    if (target !== worker) return;
    clearTimeout(watchdog);
    running = false;
    if (data.type === 'error') return fail();
    // Während des Rechnens geänderte Werte zusammenfassen. Kein Zwischenbild ausgeben.
    if (data.id !== request) return start();
    try {
      const image = new ImageData(new Uint8ClampedArray(data.pixels), data.width, data.height);
      canvas.getContext('2d').putImageData(image, 0, 0);
      ready = true;
      status.dataset.kind = 'ready';
      const scaled = original.naturalWidth !== canvas.width || original.naturalHeight !== canvas.height;
      status.textContent = scaled
        ? 'Vorschau: ' + canvas.width + ' × ' + canvas.height + ' px'
        : 'Hell = hoch · Dunkel = tief';
      displayImage();
    } catch {
      fail();
    }
  }

  function prepare() {
    // Die native Dekodierung liefert bereits die orientierten Maße. Nur die Vorschau
    // verkleinern; nicht die Quelle oder spätere Ausgaben.
    const scale = Math.min(1, 2048 / Math.max(original.naturalWidth, original.naturalHeight));
    const width = canvas.width = Math.max(1, Math.round(original.naturalWidth * scale));
    const height = canvas.height = Math.max(1, Math.round(original.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(original, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height).data.buffer;
    ctx.clearRect(0, 0, width, height);
    worker = new Worker('height-worker.js?v=tc-02');
    worker.onmessage = receive;
    worker.onerror = worker.onmessageerror = event => {
      if (event.target === worker) fail();
    };
    worker.postMessage({ type: 'source', width, height, pixels }, [pixels]);
  }

  function start() {
    running = true;
    animation = requestAnimationFrame(() => {
      try {
        if (!worker) prepare();
        worker.postMessage({
          type: 'render', id: request, contrast: contrast.valueAsNumber,
          smoothing: smoothing.valueAsNumber, invert: invert.checked
        });
        watchdog = setTimeout(fail, 15000);
      } catch {
        fail();
      }
    });
  }

  function schedule() {
    request++;
    retry.hidden = true;
    status.dataset.kind = 'busy';
    status.textContent = 'Height wird berechnet …';
    if (!running) start();
  }

  function updateValues() {
    const n = contrast.valueAsNumber;
    byId('contrastValue').value = (n > 0 ? '+' : '') + n;
    byId('smoothingValue').value = smoothing.value + ' px';
    smoothing.setAttribute('aria-valuetext', smoothing.value + ' Pixel');
    for (const range of [contrast, smoothing]) {
      range.style.setProperty('--level', (range.valueAsNumber - range.min) / (range.max - range.min) * 100 + '%');
    }
  }

  function changed() {
    showOriginal = false;
    updateValues();
    displayImage();
    schedule();
  }

  function defaults() {
    contrast.value = smoothing.value = 0;
    invert.checked = false;
  }

  function setDrawer(position) {
    drawer.dataset.state = position;
    controls.hidden = position === 'collapsed';
    byId('heightHelp').hidden = position !== 'full';
    byId('resetHeight').hidden = controls.hidden;
    handle.setAttribute('aria-expanded', String(!controls.hidden));
    const action = { collapsed: 'öffnen', half: 'ganz öffnen', full: 'einklappen' };
    handle.setAttribute('aria-label', 'Height-Einstellungen ' + action[position]);
    controls.scrollTop = 0;
  }

  let drag = null;
  let swiped = false;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    drag = { start: event.clientY, id: event.pointerId };
    swiped = false;
  });
  handle.addEventListener('pointercancel', () => { drag = null; });
  handle.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    const dy = drag.start - event.clientY;
    drag = null;
    if (Math.abs(dy) < 14) return;
    swiped = true;
    const positions = ['collapsed', 'half', 'full'];
    const index = positions.indexOf(drawer.dataset.state) + Math.sign(dy);
    setDrawer(positions[Math.max(0, Math.min(2, index))]);
  });
  handle.addEventListener('click', event => {
    if (swiped && event.detail) {
      swiped = false;
      return;
    }
    const next = { collapsed: 'half', half: 'full', full: 'collapsed' };
    setDrawer(next[drawer.dataset.state]);
  });

  for (const input of [contrast, smoothing, invert]) input.addEventListener('input', changed);
  byId('resetHeight').addEventListener('click', () => { defaults(); changed(); });
  retry.addEventListener('click', changed);
  toggle.addEventListener('click', () => {
    showOriginal = !showOriginal;
    displayImage();
  });
  sourceTab.addEventListener('click', () => edit(false));
  heightTab.addEventListener('click', () => edit(true));
  go.addEventListener('click', () => edit(true));

  return {
    attach(image) {
      original = image;
      byId('frame').append(canvas);
      heightTab.disabled = go.hidden = false;
      byId('pickerLabel').classList.remove('primary');
      defaults();
      updateValues();
      setDrawer('half');
      edit(false);
    },
    clear() {
      stop();
      original = null;
      heightTab.disabled = go.hidden = true;
      byId('pickerLabel').classList.add('primary');
      edit(false);
    }
  };
})();
