import type { PlacesSource } from '../../schema';
import { BOOKS } from '../../sources/books';
import { JOURNEY_ERAS } from '../../sources/eras';
import { JOURNEYS } from '../../sources/journeys';
import { openBibleToPlacesSource } from './adapter';
import { loadOpenBibleSnapshot } from './snapshot';

export { openBibleToPlacesSource } from './adapter';
export { loadOpenBibleSnapshot, readOpenBibleLock } from './snapshot';
export type { OpenBibleLock } from './snapshot';

/** Load the pinned OpenBible snapshot and attach the editorial books and journeys. */
export async function loadPlacesSource(
  options: {
    cacheDir?: string;
    fetch?: typeof fetch;
    log?: (message: string) => void;
  } = {},
): Promise<PlacesSource> {
  return {
    ...openBibleToPlacesSource(await loadOpenBibleSnapshot(options)),
    books: BOOKS,
    journeyEras: JOURNEY_ERAS,
    journeys: JOURNEYS,
  };
}
