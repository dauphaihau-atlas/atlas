#!/usr/bin/env node
/**
 * Writes the GitHub Pages entry point for the diagram site.
 *
 * Scans every `<dir>/diagrams/*.<type>.json` candidate under `docs/`, reads its
 * `meta.title`, and links the rendered `<slug>.html` in the site directory.
 * Fails when a candidate has no rendered page, so a broken render cannot ship
 * an index that points at nothing.
 *
 * Usage:
 *   node ./tools/docs/build-diagram-index.mjs <site-dir> [docs-dir]
 */
import {
  readdirSync, readFileSync, statSync, writeFileSync, 
} from 'node:fs';
import {
  dirname, join, relative, resolve, 
} from 'node:path';

const CANDIDATE_SUFFIX = /\.(sequence|workflow|dataflow|lifecycle|erd|class|tree|timeline|waterfall|architecture)\.json$/;
const SKIP = /\.visual-check\.json$/;

const siteDir = resolve(process.argv[2] ?? '_site');
const docsDir = resolve(process.argv[3] ?? 'docs');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Depth-first walk; returns absolute paths of candidate files. */
function findCandidates(dir) {
  const found = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      found.push(...findCandidates(path));
      continue;
    }

    if (entry.isFile() && CANDIDATE_SUFFIX.test(entry.name) && !SKIP.test(entry.name)) {
      found.push(path);
    }
  }

  return found;
}

function readCandidate(path) {
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  const name = path.split('/').pop();
  const type = CANDIDATE_SUFFIX.exec(name)?.[1] ?? 'unknown';
  const slug = name.slice(0, -(type.length + 6));

  const parent = dirname(path);
  const groupRoot = parent.split('/').pop() === 'diagrams' ? dirname(parent) : parent;

  return {
    path,
    type,
    slug,
    title: manifest.meta?.title ?? slug,
    group: relative(docsDir, groupRoot) || groupRoot.split('/').pop(),
  };
}

function renderIndex(candidates) {
  const groups = new Map();

  for (const candidate of candidates.sort((a, b) => a.title.localeCompare(b.title))) {
    const list = groups.get(candidate.group) ?? [];
    list.push(candidate);
    groups.set(candidate.group, list);
  }

  const sections = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, items]) => {
      const links = items
        .map(
          (item) =>
            `        <li><a href="./${escapeHtml(item.slug)}.html">${escapeHtml(item.title)}</a>` +
            ` <span class="type">${escapeHtml(item.type)}</span></li>`,
        )
        .join('\n');

      return [
        '    <section>',
        `      <h2>${escapeHtml(group)}</h2>`,
        '      <ul>',
        links,
        '      </ul>',
        '    </section>',
      ].join('\n');
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Atlas diagrams</title>
    <style>
      :root { color-scheme: light dark; }
      body { font: 16px/1.5 ui-sans-serif, system-ui, sans-serif; margin: 3rem auto; max-width: 46rem; padding: 0 1.25rem; }
      h1 { font-size: 1.6rem; margin-bottom: .25rem; }
      p.lead { color: color-mix(in srgb, currentColor 65%, transparent); margin-top: 0; }
      h2 { font-size: .8rem; letter-spacing: .08em; text-transform: uppercase; margin: 2rem 0 .5rem; opacity: .7; }
      ul { list-style: none; margin: 0; padding: 0; }
      li { padding: .4rem 0; border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
      a { text-decoration: none; font-weight: 500; }
      a:hover { text-decoration: underline; }
      .type { font-size: .75rem; opacity: .55; margin-left: .5rem; }
    </style>
  </head>
  <body>
    <h1>Atlas diagrams</h1>
    <p class="lead">Rendered from the committed diagram candidates. Edit the JSON, not these pages.</p>
${sections}
  </body>
</html>
`;
}

const candidates = findCandidates(docsDir).map(readCandidate);

if (candidates.length === 0) {
  console.error(`error: no diagram candidates found under ${docsDir}`);
  process.exit(1);
}

const bySlug = new Map();

for (const candidate of candidates) {
  const clash = bySlug.get(candidate.slug);

  if (clash) {
    console.error(
      `error: duplicate slug "${candidate.slug}" in ${relative(process.cwd(), clash)} and ` +
        `${relative(process.cwd(), candidate.path)} — one page would overwrite the other`,
    );
    process.exit(1);
  }

  bySlug.set(candidate.slug, candidate.path);
}

const missing = [];

for (const candidate of candidates) {
  const output = join(siteDir, `${candidate.slug}.html`);
  try {
    statSync(output);
  }
  catch {
    missing.push(relative(process.cwd(), output));
  }
}

if (missing.length > 0) {
  console.error(`error: candidate rendered no page:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}

writeFileSync(join(siteDir, 'index.html'), renderIndex(candidates));
console.log(`Wrote ${join(siteDir, 'index.html')} for ${candidates.length} diagram(s).`);
