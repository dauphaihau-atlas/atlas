import { readFileSync } from 'node:fs';

// Guards the bundled editorial map style against accidental regressions:
// modern settlement labels and POI/road-label clutter must stay out, and the
// tile/font/sprite providers plus OpenStreetMap attribution must stay in.
const STYLE_PATH = new URL('../public/styles/atlas.json', import.meta.url);

const DISALLOWED_PLACE_CLASSES = new Set([
  'town',
  'village',
  'hamlet',
  'suburb',
  'neighbourhood',
  'locality',
  'isolated_dwelling',
]);

const REMOVED_SYMBOL_SOURCE_LAYERS = new Set(['poi', 'transportation_name']);

function fail(message) {
  console.error(`check-map-style: ${message}`);
  process.exitCode = 1;
}

function collectStrings(value, out) {
  if (typeof value === 'string') {
    out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectStrings(item, out);
    }
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) {
      collectStrings(item, out);
    }
  }
  return out;
}

let style;
try {
  style = JSON.parse(readFileSync(STYLE_PATH, 'utf8'));
}
catch (error) {
  fail(`cannot read ${STYLE_PATH.pathname}: ${error.message}`);
  process.exit(1);
}

if (!style.glyphs) {
  fail('style is missing glyphs');
}
if (!style.sprite) {
  fail('style is missing sprite');
}
if (!style.sources || Object.keys(style.sources).length === 0) {
  fail('style is missing sources');
}

const sourcesJson = JSON.stringify(style.sources);
if (!/openstreetmap/i.test(sourcesJson)) {
  fail('style sources are missing OpenStreetMap attribution');
}

const layers = Array.isArray(style.layers) ? style.layers : [];
if (layers.length === 0) {
  fail('style has no layers');
}

for (const layer of layers) {
  if (layer.type !== 'symbol') {
    continue;
  }

  const textFieldStrings = collectStrings(layer.layout?.['text-field'], []);

  if (textFieldStrings.includes('name:nonlatin')) {
    fail(`symbol layer "${layer.id}" still renders name:nonlatin labels`);
  }

  const sourceLayer = layer['source-layer'];

  if (REMOVED_SYMBOL_SOURCE_LAYERS.has(sourceLayer)) {
    fail(`symbol layer "${layer.id}" labels the removed "${sourceLayer}" source layer`);
  }

  if (sourceLayer !== 'place') {
    continue;
  }

  const filterStrings = collectStrings(layer.filter, []);

  for (const value of filterStrings) {
    if (DISALLOWED_PLACE_CLASSES.has(value)) {
      fail(`place layer "${layer.id}" allows the disallowed class "${value}"`);
    }
  }

  if (filterStrings.includes('city') && Number(layer.maxzoom) > 7) {
    fail(`city layer "${layer.id}" has maxzoom ${layer.maxzoom}; modern cities must stop at 7`);
  }
}

if (process.exitCode) {
  console.error(`check-map-style: ${STYLE_PATH.pathname} failed`);
}
else {
  console.log(`check-map-style: ${STYLE_PATH.pathname} is clean (${layers.length} layers)`);
}
