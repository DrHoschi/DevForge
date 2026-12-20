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
    heightId: null,
    heightValues: new Uint8Array(count),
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
  source.heightId = null;
  if (!Number.isInteger(smoothing) || smoothing < 0 || smoothing > 12 ||
      !Number.isInteger(contrast) || Math.abs(contrast) > 100) {
    throw new Error('Ungültige Einstellungen');
  }
  const { width, height, alpha, heightValues } = source;
  const levels = smooth(smoothing);
  const curve = new Uint8ClampedArray(256);
  for (let v = 0; v < curve.length; v++) {
    const adjusted = Math.round((v * 100 + (v - 127.5) * contrast) / 100);
    curve[v] = invert ? 255 - adjusted : adjusted;
  }

  const rgba = new Uint8Array(levels.length * 4);
  for (let i = 0, p = 0; i < levels.length; i++, p += 4) {
    heightValues[i] = curve[levels[i]];
    rgba[p] = rgba[p + 1] = rgba[p + 2] = heightValues[i];
    rgba[p + 3] = alpha[i];
  }
  const pixels = rgba.buffer;
  self.postMessage({ type: 'result', id, width, height, pixels }, [pixels]);
  // Das übertragene RGBA-Bild ist hier nicht mehr verfügbar. Die exakten
  // Height-Werte nach Glättung, Kontrast und Umkehr bleiben für Normal erhalten.
  source.heightId = id;
}

function renderNormal({ id, heightId, strength = 2, detail = 1, flipGreen = false }) {
  if (!Number.isFinite(heightId) || heightId !== source?.heightId) {
    self.postMessage({ type: 'error', id, message: 'Bitte zuerst die aktuelle Height Map berechnen.' });
    return;
  }
  if (!Number.isFinite(id) || !Number.isFinite(strength) || strength < 0 || strength > 10 ||
      !Number.isInteger(strength * 10) || !Number.isInteger(detail) || detail < 1 || detail > 8 ||
      typeof flipGreen !== 'boolean') {
    throw new Error('Ungültige Normal-Einstellungen');
  }

  const { width, height, alpha, heightValues: h } = source;
  const rgba = new Uint8Array(h.length * 4);
  // Zentrale Differenzen im Abstand ±detail. Bildzeilen laufen nach unten,
  // deshalb hat die Y-Komponente für OpenGL das umgekehrte Vorzeichen zu X.
  const scale = strength / (2 * detail * 255);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    const above = Math.max(0, y - detail) * width;
    const below = Math.min(height - 1, y + detail) * width;
    for (let x = 0; x < width; x++) {
      const i = row + x;
      const left = row + Math.max(0, x - detail);
      const right = row + Math.min(width - 1, x + detail);
      const up = above + x;
      const down = below + x;
      // Vollständig transparente Nachbarn erzeugen keine künstlichen Stufen.
      const k = alpha[i] ? scale : 0;
      const nx = ((alpha[left] ? h[left] : h[i]) - (alpha[right] ? h[right] : h[i])) * k;
      const ny = ((alpha[down] ? h[down] : h[i]) - (alpha[up] ? h[up] : h[i])) * k;
      const z = 127.5 / Math.sqrt(1 + nx * nx + ny * ny);
      const green = Math.round(127.5 + ny * z);
      const p = i * 4;
      rgba[p] = Math.round(127.5 + nx * z);
      rgba[p + 1] = flipGreen ? 255 - green : green;
      rgba[p + 2] = Math.round(127.5 + z);
      rgba[p + 3] = alpha[i];
    }
  }
  const pixels = rgba.buffer;
  self.postMessage({ type: 'normal', id, heightId, width, height, pixels }, [pixels]);
}

self.onmessage = ({ data }) => {
  try {
    if (data.type === 'source') {
      source = null;
      source = readSource(data);
    } else if (data.type === 'render') {
      render(data);
    } else if (data.type === 'normal') {
      renderNormal(data);
    }
  } catch {
    const message = data.type === 'normal'
      ? 'Normal Map konnte nicht berechnet werden. Bitte prüfe die Einstellungen oder wähle ein kleineres Bild.'
      : 'Height konnte nicht berechnet werden. Bitte wähle ein kleineres Bild.';
    self.postMessage({ type: 'error', id: data.id, message });
  }
};
