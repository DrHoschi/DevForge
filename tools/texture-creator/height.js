'use strict';

const mapEditor = (() => {
  const byId = id => document.getElementById(id);
  const main = document.querySelector('main');
  const sourceTab = byId('sourceTab');
  const drawer = byId('drawer');
  const handle = byId('drawerHandle');
  const toggle = byId('toggleOriginal');
  const retry = byId('retryMap');
  const contrast = byId('contrast');
  const smoothing = byId('smoothing');
  const invert = byId('invert');
  const strength = byId('strength');
  const detail = byId('detail');
  const flipGreen = byId('flipGreen');

  function createMap(name, label) {
    const key = name.toLowerCase();
    const canvas = document.createElement('canvas');
    canvas.id = key + 'Canvas';
    canvas.setAttribute('aria-label', label);
    return {
      name, label, canvas, status: byId(key + 'Status'),
      tab: byId(key + 'Tab'), go: byId('go' + name),
      controls: byId(key + 'Controls'), help: byId(key + 'Help'),
      reset: byId('reset' + name), position: 'half',
      revision: 0, ready: false, visible: false
    };
  }

  const height = createMap('Height', 'Height · Schätzung');
  const normal = createMap('Normal', 'Normal Map');
  const maps = [height, normal];
  let original = null;
  let active = null;
  let showOriginal = false;
  let worker = null;
  let job = null;
  let sequence = 0;
  let animation = 0;
  let watchdog = 0;

  function displayImage() {
    const source = !active || showOriginal;
    if (original) original.hidden = !source;
    for (const map of maps) {
      map.canvas.hidden = source || active !== map || !map.visible;
      map.status.hidden = active !== map;
    }
    const label = source ? 'Original' : active.label;
    byId('imageLabel').textContent = label;
    byId('viewer').setAttribute('aria-label', label + ' in Großansicht');
    byId('enlarge').setAttribute('aria-label', label + ' vergrößern');
    byId('enlarge').hidden = !source && !active.visible;
    toggle.setAttribute('aria-pressed', String(showOriginal));
    toggle.querySelector('span').textContent = showOriginal ? active.name : 'Original';
    retry.hidden = active?.status.dataset.kind !== 'error';
  }

  function setDrawer(position) {
    active.position = drawer.dataset.state = position;
    const collapsed = position === 'collapsed';
    for (const map of maps) {
      map.controls.hidden = map.reset.hidden = map !== active || collapsed;
      map.help.hidden = position !== 'full' || map !== active;
    }
    byId('mapName').textContent = active.name;
    drawer.setAttribute('aria-label', active.name + ' bearbeiten');
    handle.setAttribute('aria-controls', active.controls.id);
    handle.setAttribute('aria-expanded', String(!collapsed));
    const action = { collapsed: 'öffnen', half: 'ganz öffnen', full: 'einklappen' };
    handle.setAttribute('aria-label', active.name + '-Einstellungen ' + action[position]);
    active.controls.scrollTop = 0;
  }

  function edit(map) {
    active = map;
    main.classList.toggle('editing', !!map);
    byId('actions').hidden = !!map;
    byId('mapTools').hidden = drawer.hidden = !map;
    for (const tab of [sourceTab, height.tab, normal.tab]) tab.removeAttribute('aria-current');
    (map ? map.tab : sourceTab).setAttribute('aria-current', 'step');
    if (map) setDrawer(map.position);
    showOriginal = false;
    displayImage();
    main.scrollTop = 0;
    if (map && !map.ready) schedule();
  }

  function setStatus(map, kind, message) {
    map.status.dataset.kind = kind;
    map.status.textContent = message;
  }

  function invalidate(map) {
    map.ready = false;
    map.revision = ++sequence;
    if (map === height) {
      normal.tab.disabled = normal.go.disabled = true;
      normal.visible = false;
      invalidate(normal);
      setStatus(normal, 'pending', '');
    }
  }

  function stop() {
    cancelAnimationFrame(animation);
    clearTimeout(watchdog);
    worker?.terminate();
    worker = job = null;
    animation = 0;
    invalidate(height);
    for (const map of maps) {
      map.visible = false;
      map.canvas.width = map.canvas.height = 0;
    }
  }

  function fail() {
    const failed = job?.map || active || height;
    stop();
    setStatus(height, 'error', 'Height konnte nicht berechnet werden. Versuche ein kleineres Bild.');
    if (failed === normal || active === normal) {
      setStatus(normal, 'error', 'Normal Map konnte nicht berechnet werden.');
    }
    displayImage();
  }

  function receive({ data, target }) {
    if (target !== worker || !job) return;
    clearTimeout(watchdog);
    const { map, id } = job;
    job = null;
    // Eine Regleränderung kann beide Ergebnisse überholen, auch bei einem Tabwechsel.
    if (id !== map.revision) return schedule();
    if (data.type === 'error' || data.id !== id ||
        (map === normal && data.heightId !== height.revision)) return fail();
    try {
      const canvas = map.canvas;
      if (canvas.width !== data.width) canvas.width = data.width;
      if (canvas.height !== data.height) canvas.height = data.height;
      const image = new ImageData(new Uint8ClampedArray(data.pixels), data.width, data.height);
      canvas.getContext('2d').putImageData(image, 0, 0);
      map.ready = map.visible = true;
      if (map === height) normal.tab.disabled = normal.go.disabled = false;
      const scaled = original.naturalWidth !== canvas.width || original.naturalHeight !== canvas.height;
      const hint = map === height ? 'Hell = hoch · Dunkel = tief' : 'Aus aktueller Height';
      setStatus(map, 'ready', scaled ? 'Vorschau: ' + canvas.width + ' × ' + canvas.height + ' px' : hint);
      displayImage();
      if (active === normal && !normal.ready) schedule();
    } catch {
      fail();
    }
  }

  function prepare() {
    const canvas = height.canvas;
    // Die native Dekodierung liefert bereits die orientierten Maße. Nur die Vorschau
    // verkleinern; nicht die Quelle oder spätere Ausgaben.
    const scale = Math.min(1, 2048 / Math.max(original.naturalWidth, original.naturalHeight));
    const width = canvas.width = Math.max(1, Math.round(original.naturalWidth * scale));
    const rows = canvas.height = Math.max(1, Math.round(original.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(original, 0, 0, width, rows);
    const pixels = ctx.getImageData(0, 0, width, rows).data.buffer;
    ctx.clearRect(0, 0, width, rows);
    worker = new Worker('height-worker.js?v=tc-03');
    worker.onmessage = receive;
    worker.onerror = worker.onmessageerror = event => {
      if (event.target === worker) fail();
    };
    worker.postMessage({ type: 'source', width, height: rows, pixels }, [pixels]);
  }

  // Ein Auftrag im Worker, weitere Eingaben werden bis zum nächsten Bild gebündelt.
  // Normal darf den Worker erst nach Bestätigung der aktuellen Height belegen.
  function schedule() {
    if (!active || active.ready) return;
    setStatus(active, 'busy', active.name + ' wird berechnet …');
    retry.hidden = true;
    if (job || animation) return;
    animation = requestAnimationFrame(() => {
      animation = 0;
      if (!active || active.ready) return;
      const map = height.ready ? normal : height;
      const id = map.revision;
      job = { map, id };
      try {
        if (!worker) prepare();
        worker.postMessage(map === height ? {
          type: 'render', id, contrast: contrast.valueAsNumber,
          smoothing: smoothing.valueAsNumber, invert: invert.checked
        } : {
          type: 'normal', id, heightId: height.revision, strength: strength.valueAsNumber,
          detail: detail.valueAsNumber, flipGreen: flipGreen.checked
        });
        watchdog = setTimeout(fail, 15000);
      } catch {
        fail();
      }
    });
  }

  function updateValues() {
    const n = contrast.valueAsNumber;
    byId('contrastValue').value = (n > 0 ? '+' : '') + n;
    byId('smoothingValue').value = smoothing.value + ' px';
    byId('strengthValue').value = strength.valueAsNumber.toFixed(1).replace('.', ',');
    byId('detailValue').value = detail.value + ' px';
    byId('convention').textContent = flipGreen.checked ? 'DirectX · −Y' : 'OpenGL · +Y';
    for (const range of [contrast, smoothing, strength, detail]) {
      range.style.setProperty('--level', (range.valueAsNumber - range.min) / (range.max - range.min) * 100 + '%');
      range.setAttribute('aria-valuetext', byId(range.id + 'Value').value);
    }
  }

  function changed(map) {
    invalidate(map);
    showOriginal = false;
    updateValues();
    displayImage();
    schedule();
  }

  function defaults(map) {
    for (const input of map.controls.querySelectorAll('input')) {
      if (input.type === 'checkbox') input.checked = input.defaultChecked;
      else input.value = input.defaultValue;
    }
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

  for (const map of maps) {
    map.controls.addEventListener('input', () => changed(map));
    map.reset.addEventListener('click', () => { defaults(map); changed(map); });
    map.tab.addEventListener('click', () => edit(map));
    map.go.addEventListener('click', () => edit(map));
  }
  retry.addEventListener('click', () => changed(active));
  toggle.addEventListener('click', () => {
    showOriginal = !showOriginal;
    displayImage();
  });
  sourceTab.addEventListener('click', () => edit(null));

  return {
    attach(image) {
      original = image;
      for (const map of maps) {
        byId('frame').append(map.canvas);
        defaults(map);
        map.position = 'half';
      }
      height.tab.disabled = height.go.hidden = false;
      byId('pickerLabel').classList.remove('primary');
      invalidate(height);
      updateValues();
      edit(null);
    },
    clear() {
      stop();
      original = null;
      height.tab.disabled = height.go.hidden = true;
      byId('pickerLabel').classList.add('primary');
      edit(null);
    }
  };
})();
