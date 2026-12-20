'use strict';

const picker = document.querySelector('#picker');
const camera = document.querySelector('#capture');
const intro = document.querySelector('#intro');
const result = document.querySelector('#result');
const filename = document.querySelector('#filename');
const dimensions = document.querySelector('#dimensions');
const statusLine = document.querySelector('#status');
const chooseLabel = document.querySelector('#chooseLabel');
const preview = document.querySelector('#preview');
const frame = document.querySelector('#frame');
const viewer = document.querySelector('#viewer');
const enlarge = document.querySelector('#enlarge');

let current = null;

function report(kind, message) {
  statusLine.dataset.kind = kind;
  statusLine.textContent = message;
}

// Der Dateidialog filtert nur die Auswahl. Prüfe auch Dateien ohne MIME-Typ.
async function checkType(file, fromCamera) {
  if (!file.size) return 'Die Datei ist leer. Bitte wähle ein anderes Bild.';
  if (file.size > 64 * 1024 * 1024) return 'Die Datei ist größer als 64 MB. Bitte wähle ein kleineres Bild.';

  const header = String.fromCharCode(...new Uint8Array(await file.slice(0, 32).arrayBuffer()));
  const png = header.startsWith('\x89PNG\r\n\x1a\n');
  const jpeg = header.startsWith('\xff\xd8\xff');
  const webp = header.startsWith('RIFF') && header.startsWith('WEBP', 8);
  if (png || jpeg || webp) return '';
  // Die Kamera kann dem Browser ein HEIC statt eines JPEG übergeben.
  if (fromCamera && header.startsWith('ftyp', 4) && /heic|heix/.test(header)) return '';

  return 'Dieses Bildformat wird nicht unterstützt. Wähle PNG, JPG oder WebP.';
}

function clearSource() {
  if (!current) return;
  if (viewer.open) viewer.close();
  mapEditor.clear();
  current.image.remove();
  current.image.removeAttribute('src');
  if (current.url) URL.revokeObjectURL(current.url);
  current = null;
  filename.textContent = '';
  dimensions.textContent = '';
  result.hidden = true;
  intro.hidden = false;
  chooseLabel.textContent = 'Bild wählen';
}

async function importSource(file, fromCamera) {
  clearSource();
  const source = { file, image: new Image(), url: null };
  current = source;
  report('busy', 'Bild wird geladen …');
  try {
    const error = await checkType(file, fromCamera);
    if (source !== current) return;
    if (error) {
      clearSource();
      report('error', error);
      return;
    }

    const image = source.image;
    source.url = URL.createObjectURL(file);
    image.alt = 'Original: ' + file.name;
    image.decoding = 'async';
    image.src = source.url;
    await image.decode();
    if (source !== current) return;

    // Das gleiche Element für Vorschau und Großansicht verwenden. Die native
    // Bilddekodierung berücksichtigt EXIF bereits; keine zweite Drehung.
    filename.textContent = file.name;
    dimensions.textContent = image.naturalWidth + ' × ' + image.naturalHeight + ' px';
    document.querySelector('#surface').prepend(image);
    intro.hidden = true;
    result.hidden = false;
    mapEditor.attach(image);
    chooseLabel.textContent = 'Anderes Bild wählen';
    report('ready', '✓ Bild geladen');
    document.querySelector('main').scrollTop = 0;
  } catch {
    if (source !== current) return;
    clearSource();
    report('error', fromCamera
      ? 'Das Foto lässt sich nicht öffnen. Nimm es erneut auf oder wähle ein JPG.'
      : 'Das Bild lässt sich nicht öffnen. Prüfe die Datei oder wähle ein anderes Bild.');
  }
}

for (const input of [picker, camera]) {
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    input.value = ''; // Auch dieselbe Datei lässt sich erneut auswählen.
    importSource(file, input === camera);
  });
}

enlarge.addEventListener('click', () => {
  viewer.prepend(frame);
  viewer.showModal();
});
viewer.addEventListener('close', () => preview.prepend(frame));
