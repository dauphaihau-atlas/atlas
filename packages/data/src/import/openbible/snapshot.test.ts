import { describe, expect, test } from 'bun:test';

import { openBibleAncientSchema } from './schema';
import { parseJsonl, readOpenBibleLock } from './snapshot';

describe('readOpenBibleLock', () => {
  test('pins the OpenBible commit and every imported file hash', async () => {
    const lock = await readOpenBibleLock();

    expect(lock.dataset).toBe('openbible');
    expect(lock.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(Object.keys(lock.files).sort()).toEqual([
      'ancient.jsonl',
      'modern.jsonl',
      'source.jsonl',
    ]);
    for (const hash of Object.values(lock.files)) {
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

describe('parseJsonl', () => {
  test('parses records, skips blank lines and rejects invalid JSON', () => {
    const contents = [
      '{"id":"a000001","friendly_id":"Test","url_slug":"test"}',
      '',
      '{"id":"a000002","friendly_id":"Other","url_slug":"other"}',
    ].join('\n');

    const records = parseJsonl(contents, openBibleAncientSchema, 'fixture');
    expect(records.map((record) => record.id)).toEqual(['a000001', 'a000002']);
    expect(() => parseJsonl('{nope}', openBibleAncientSchema, 'fixture')).toThrow(
      'fixture:1: invalid JSON',
    );
  });
});
