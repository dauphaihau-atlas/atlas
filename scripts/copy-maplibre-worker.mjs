import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Turbopack emits a content-hashed workers chunk whose sibling imports are not
// rewritten, so the bundled MapLibre worker never starts. Serving the worker
// from /public and pointing MapLibre at it is the supported workaround.
const require = createRequire(import.meta.url);
const packageDir = dirname(require.resolve('maplibre-gl/package.json'));
const source = join(packageDir, 'dist', 'maplibre-gl-worker.mjs');
const targetDir = join(import.meta.dirname, '..', 'public', 'maplibre');
const target = join(targetDir, 'maplibre-gl-worker.mjs');

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);

console.log(`Copied MapLibre worker to ${target}`);
