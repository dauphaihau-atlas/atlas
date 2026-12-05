import { createHash } from 'node:crypto';
import {
  mkdir, readFile, rename, writeFile,
} from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { z } from 'zod';

import {
  openBibleAncientSchema,
  openBibleModernSchema,
  openBibleSourceSchema,
  type OpenBibleSnapshot,
} from './schema';

const lockSchema = z.object({
  dataset: z.literal('openbible'),
  repository: z.string().url(),
  commit: z.string().min(1),
  license: z.string().min(1),
  attribution: z.string().min(1),
  files: z.record(z.string(), z.string().regex(/^[0-9a-f]{64}$/)),
});

export type OpenBibleLock = z.infer<typeof lockSchema>;

export const OPENBIBLE_LOCK_PATH = fileURLToPath(
  new URL('../../../openbible.lock.json', import.meta.url),
);

export function openBibleCacheDir(): string {
  return fileURLToPath(new URL('../../../.cache/openbible/', import.meta.url));
}

export async function readOpenBibleLock(): Promise<OpenBibleLock> {
  const raw = await readFile(OPENBIBLE_LOCK_PATH, 'utf8');
  return lockSchema.parse(JSON.parse(raw));
}

function sha256(contents: string): string {
  return createHash('sha256').update(contents).digest('hex');
}

export function parseJsonl<T>(
  contents: string,
  parser: { parse: (value: unknown) => T },
  label: string,
): T[] {
  const lines = contents.split('\n');
  const records: T[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!.trim();
    if (line.length === 0) {
      continue;
    }

    let value: unknown;
    try {
      value = JSON.parse(line);
    }
    catch (error) {
      throw new Error(`${label}:${index + 1}: invalid JSON (${String(error)})`);
    }

    const parsed = parser.parse(value);
    records.push(parsed);
  }

  return records;
}

async function readOrFetch(
  target: string,
  url: string,
  expectedHash: string,
  fetchImpl: typeof fetch,
): Promise<string> {
  try {
    const cached = await readFile(target, 'utf8');
    if (sha256(cached) === expectedHash) {
      return cached;
    }
  }
  catch {
    // Cache miss; fetch below.
  }

  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (${response.status} ${response.statusText})`);
  }

  const contents = await response.text();
  const actualHash = sha256(contents);
  if (actualHash !== expectedHash) {
    throw new Error(
      `Checksum mismatch for ${url}: expected ${expectedHash}, got ${actualHash}`,
    );
  }

  await mkdir(dirname(target), { recursive: true });
  const temp = `${target}.${process.pid}.tmp`;
  await writeFile(temp, contents, 'utf8');
  await rename(temp, target);

  return contents;
}

let cachedSnapshot: Promise<OpenBibleSnapshot> | undefined;

/**
 * Load the pinned OpenBible snapshot. Files are fetched into a gitignored
 * cache on first use and verified against the lock file's SHA-256.
 */
export async function loadOpenBibleSnapshot(
  options: {
    cacheDir?: string;
    fetch?: typeof fetch;
    log?: (message: string) => void;
  } = {},
): Promise<OpenBibleSnapshot> {
  if (cachedSnapshot && options.cacheDir === undefined && options.fetch === undefined) {
    return cachedSnapshot;
  }

  const promise = loadSnapshot(options);
  if (options.cacheDir === undefined && options.fetch === undefined) {
    cachedSnapshot = promise;
  }
  return promise;
}

async function loadSnapshot(
  options: {
    cacheDir?: string;
    fetch?: typeof fetch;
    log?: (message: string) => void;
  },
): Promise<OpenBibleSnapshot> {
  const lock = await readOpenBibleLock();
  const cacheDir = options.cacheDir ?? openBibleCacheDir();
  const fetchImpl = options.fetch ?? fetch;
  const log = options.log ?? (() => {});

  const contents = new Map<string, string>();
  for (const [file, expectedHash] of Object.entries(lock.files)) {
    const target = join(cacheDir, lock.commit, file);
    const url = `${lock.repository.replace(/\.git$/, '')}/raw/${lock.commit}/data/${file}`;
    contents.set(file, await readOrFetch(target, url, expectedHash, fetchImpl));
  }

  const ancientFile = contents.get('ancient.jsonl');
  const modernFile = contents.get('modern.jsonl');
  const sourceFile = contents.get('source.jsonl');

  if (!ancientFile || !modernFile || !sourceFile) {
    throw new Error('OpenBible lock must include ancient.jsonl, modern.jsonl and source.jsonl');
  }

  log(`Loaded OpenBible snapshot ${lock.commit.slice(0, 8)}`);

  return {
    commit: lock.commit,
    ancient: parseJsonl(ancientFile, openBibleAncientSchema, 'ancient.jsonl'),
    modern: parseJsonl(modernFile, openBibleModernSchema, 'modern.jsonl'),
    sources: parseJsonl(sourceFile, openBibleSourceSchema, 'source.jsonl'),
  };
}
