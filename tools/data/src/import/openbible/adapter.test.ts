import { describe, expect, test } from 'bun:test';

import { openBibleToPlacesSource } from './adapter';
import type { OpenBibleSnapshot } from './schema';
import { mapOsisVerseToNabre } from './versification';

const snapshot: OpenBibleSnapshot = {
  commit: 'test-commit',
  ancient: [
    {
      id: 'a000001',
      friendly_id: 'Testville 1',
      url_slug: 'testville-1',
      types: ['settlement'],
      identifications: [
        {
          id: 'm000001',
          id_source: 'modern',
          score: { time_total: 1000, vote_total: 500, vote_average: 500 },
          resolutions: [
            {
              lonlat: '35.0,31.0',
              best_path_score: 500,
              modern_basis_id: 'm000001',
            },
          ],
        },
      ],
      modern_associations: {
        m000001: { name: 'Test Site', score: 1000 },
      },
      verses: [
        { osis: 'Gen.12.1' },
        { osis: 'Ps.3.1' },
      ],
      translation_name_counts: {
        Testville: 10,
        'Test Town': 3,
      },
      linked_data: {
        s000001: { id: 'Q123' },
      },
    },
    {
      id: 'a000002',
      friendly_id: 'Lost Place',
      url_slug: 'lost-place',
      types: ['region'],
      identifications: [
        {
          id: 'unknown',
          id_source: 'special',
          resolutions: [{ special: 'unknown_place' }],
        },
      ],
      modern_associations: {},
      verses: [{ osis: 'Gen.20.1' }],
    },
  ],
  modern: [
    {
      id: 'm000001',
      friendly_id: 'Test Site',
      lonlat: '35.0,31.0',
      precision: { meters: 100, type: 'settlement' },
      coordinates_source: { type: 'wikidata', id: 'Q123' },
      names: [{ name: 'Test Site', type: 'modern' }],
      media: {
        thumbnail: {
          file: 'test-site.jpg',
          image_id: '12345',
          credit: 'Test Photographer',
          credit_url: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
          description: 'Test Site <modern id="m000001">Test</modern>.',
          placeholder: '#111111,#222222',
        },
      },
    },
  ],
  sources: [
    { id: 's000001', friendly_id: 'wikidata', type: 'database' },
  ],
};

describe('openBibleToPlacesSource', () => {
  test('maps places, modern sites and confidence', () => {
    const source = openBibleToPlacesSource(snapshot);
    const place = source.places.find((entry) => entry.slug === 'testville-1')!;

    expect(place.name.en).toBe('Testville');
    expect(place.alternativeNames).toEqual(['Test Town']);
    expect(place.category).toBe('city');
    expect(place.types).toEqual(['settlement']);
    expect(place.primaryType).toBe('settlement');
    expect(place.externalIds).toEqual({
      openbible: 'a000001',
      wikidata: 'Q123',
      pleiades: undefined,
    });
    expect(place.identifications).toHaveLength(1);
    expect(place.identifications[0]!.primary).toBe(true);
    expect(place.identifications[0]!.confidence).toBe('high');
    expect(place.identifications[0]!.status).toBe('identified');

    const site = source.modernSites.find((entry) => entry.id === 'm000001')!;
    expect(site.coordinates).toEqual([35, 31]);
    expect(site.precisionMeters).toBe(100);
    expect(site.coordSource).toBe('wikidata');
    expect(site.image).toEqual({
      url: 'https://a.openbible.info/geo/images/512/test-site.jpg',
      credit: 'Test Photographer',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Test.jpg',
      description: 'Test Site <modern id="m000001">Test</modern>.',
      placeholder: '#111111,#222222',
    });
  });

  test('omits the image when a modern site has no thumbnail', () => {
    const withoutMedia: OpenBibleSnapshot = {
      ...snapshot,
      modern: snapshot.modern.map(({ media: _media, ...modern }) => modern),
    };
    const site = openBibleToPlacesSource(withoutMedia).modernSites
      .find((entry) => entry.id === 'm000001')!;

    expect(site.image).toBeUndefined();
  });

  test('omits the image when only a blank credit is available', () => {
    const blankCredit: OpenBibleSnapshot = {
      ...snapshot,
      modern: snapshot.modern.map((modern) =>
        modern.id === 'm000001' && modern.media?.thumbnail
          ? { ...modern, media: { thumbnail: { ...modern.media.thumbnail, credit: '  ' } } }
          : modern,
      ),
    };
    const site = openBibleToPlacesSource(blankCredit).modernSites
      .find((entry) => entry.id === 'm000001')!;

    expect(site.image).toBeUndefined();
  });

  test('keeps a place with no modern resolution pending', () => {
    const source = openBibleToPlacesSource(snapshot);
    const place = source.places.find((entry) => entry.slug === 'lost-place')!;
    expect(place.identifications).toEqual([]);
    expect(place.category).toBe('region');
    expect(place.types).toEqual(['region']);
    expect(place.primaryType).toBe('region');
  });

  test('derives primaryType from the type precedence and keeps the raw types', () => {
    const typed: OpenBibleSnapshot = {
      ...snapshot,
      ancient: snapshot.ancient.map((ancient) => (
        ancient.id === 'a000001'
          ? { ...ancient, types: ['region', 'river', 'settlement', 'special'] }
          : ancient
      )),
    };
    const place = openBibleToPlacesSource(typed).places
      .find((entry) => entry.slug === 'testville-1')!;

    expect(place.types).toEqual(['region', 'river', 'settlement', 'special']);
    expect(place.primaryType).toBe('settlement');
    expect(place.category).toBe('city');
  });

  test('keeps a place whose only type is outside the vocabulary', () => {
    const typed: OpenBibleSnapshot = {
      ...snapshot,
      ancient: snapshot.ancient.map((ancient) => (
        ancient.id === 'a000001' ? { ...ancient, types: ['cave'] } : ancient
      )),
    };
    const place = openBibleToPlacesSource(typed).places
      .find((entry) => entry.slug === 'testville-1')!;

    expect(place.types).toEqual(['cave']);
    expect(place.primaryType).toBe('cave');
    expect(place.category).toBe('landmark');
  });

  test('builds one reference per OSIS verse with mapped places', () => {
    const source = openBibleToPlacesSource(snapshot);
    const reference = source.references.find((entry) => entry.id === 'ref-genesis-12-1')!;

    expect(reference.bookId).toBe('genesis');
    expect(reference.chapter).toBe(12);
    expect(reference.verseStart).toBe(1);
    expect(reference.placeSlugs).toEqual(['testville-1']);
    expect(reference.sourceRef).toEqual({
      scheme: 'osis',
      book: 'Gen',
      chapter: 12,
      verse: 1,
    });
  });
});

describe('mapOsisVerseToNabre', () => {
  test('shifts a Psalm superscription onto the Hebrew/Catholic numbering', () => {
    expect(mapOsisVerseToNabre('Ps', 3, 1)).toEqual({ chapter: 3, verse: 2 });
  });

  test('maps a cross-chapter English verse to the Catholic chapter', () => {
    expect(mapOsisVerseToNabre('Gen', 31, 55)).toEqual({ chapter: 32, verse: 1 });
  });

  test('passes through a verse with no mapping', () => {
    expect(mapOsisVerseToNabre('Gen', 1, 1)).toEqual({ chapter: 1, verse: 1 });
  });
});
