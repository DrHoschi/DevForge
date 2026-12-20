'use strict';

let source = null;

function readSource({ width, height, pixels }) {
  const count = width * height;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      !(pixels instanceof ArrayBuffer) || pixels.byteLength !== count * 4) {
    throw new Error('Ungültige Bilddaten');
  }

  const rgba = new Uint8Array(pixels);
  const gray = new Uint8Array(count);
  const alpha = new Uint8Array(count);
  for (let i = 0, p = 0; i < count; i++, p += 4) {
    // Gewichtete Helligkeit der sRGB-Werte als Schätzung, keine gemessene Höhe.
    gray[i] = Math.round((2126 * rgba[p] + 7152 * rgba[p + 1] + 722 * rgba[p + 2]) / 10000);
    alpha[i] = rgba[p + 3];
  }
  return {
    width, height, gray, alpha, radius: 0,
    filtered: new Uint8Array(count),
    columns: new Int32Array(width),
    weights: new Int32Array(width)
  };
}

function smooth(radius) {
  const { width, height, gray, alpha, filtered, columns, weights } = source;
  if (!radius) return gray;
  if (radius === source.radius) return filtered;

  // Gleitender Boxfilter: nur zwei Spaltensummen statt einer zweiten Bildkopie.
  // Alpha gewichtet die Nachbarn, damit transparente Ränder nicht abdunkeln.
  function addRow(y, sign) {
    let i = Math.max(0, Math.min(height - 1, y)) * width;
    for (let x = 0; x < width; x++, i++) {
      const weight = sign * alpha[i];
      columns[x] += gray[i] * weight;
      weights[x] += weight;
    }
  }

  columns.fill(0);
  weights.fill(0);
  for (let y = -radius; y <= radius; y++) addRow(y, 1);
  let i = 0;
  for (let y = 0; y < height; y++) {
    if (y > 0) {
      addRow(y - radius - 1, -1);
      addRow(y + radius, 1);
    }
    let sum = 0;
    let weight = 0;
    for (let x = -radius; x <= radius; x++) {
      const column = Math.max(0, Math.min(width - 1, x));
      sum += columns[column];
      weight += weights[column];
    }
    for (let x = 0; x < width; x++) {
      filtered[i++] = weight ? Math.round(sum / weight) : 0;
      const left = Math.max(0, x - radius);
      const right = Math.min(width - 1, x + radius + 1);
      sum += columns[right] - columns[left];
      weight += weights[right] - weights[left];
    }
  }
  source.radius = radius;
  return filtered;
}

function render({ id, contrast, smoothing, invert }) {
  if (!Number.isInteger(smoothing) || smoothing < 0 || smoothing > 12 ||
      !Number.isInteger(contrast) || Math.abs(contrast) > 100) {
    throw new Error('Ungültige Einstellungen');
  }
  const { width, height, alpha } = source;
  const levels = smooth(smoothing);
  const curve = new Uint8ClampedArray(256);
  for (let v = 0; v < curve.length; v++) {
    const adjusted = Math.round((v * 100 + (v - 127.5) * contrast) / 100);
    curve[v] = invert ? 255 - adjusted : adjusted;
  }

  const rgba = new Uint8Array(levels.length * 4);
  for (let i = 0, p = 0; i < levels.length; i++, p += 4) {
    rgba[p] = rgba[p + 1] = rgba[p + 2] = curve[levels[i]];
    rgba[p + 3] = alpha[i];
  }
  const pixels = rgba.buffer;
  self.postMessage({ type: 'result', id, width, height, pixels }, [pixels]);
}

self.onmessage = ({ data }) => {
  try {
    if (data.type === 'source') {
      source = null;
      source = readSource(data);
    } else if (data.type === 'render') {
      render(data);
    }
  } catch {
    self.postMessage({ type: 'error', id: data.id, message: 'Height konnte nicht berechnet werden. Bitte wähle ein kleineres Bild.' });
  }
};
