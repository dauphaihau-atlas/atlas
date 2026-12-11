import {
  PLACE_LOCALES,
  PLACE_TYPES,
  placesSourceSchema,
  type Book,
  type Journey,
  type JourneyEra,
  type ModernSite,
  type PlaceRecord,
  type PlacesSource,
  type Reference,
} from './schema';
import { loadPlacesSource } from './import/openbible';

/** The source after schema parsing and cross-record checks. */
export interface ValidatedPlacesSource {
  modernSites: ModernSite[];
  places: PlaceRecord[];
  books: Book[];
  references: Reference[];
  journeyEras: JourneyEra[];
  journeys: Journey[];
}

/**
 * Validate the editorial source and its cross-record rules.
 *
 * Validation is a generation gate: any malformed record, duplicate id, or
 * broken reference aborts with a readable error instead of producing
 * artifacts the site would later choke on.
 */
export function validateSource(input: unknown): ValidatedPlacesSource {
  const parsed = placesSourceSchema.safeParse(input);
  if (!parsed.success) {
    const errors: string[] = [];
    for (const issue of parsed.error.issues) {
      const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
      errors.push(`${path}: ${issue.message}`);
    }
    throw new Error(`Invalid place source:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  const {
    modernSites, places, books, references, journeyEras, journeys,
  } = parsed.data;
  const errors: string[] = [];

  const modernSiteIds = new Set<string>();
  modernSites.forEach((site, index) => {
    if (modernSiteIds.has(site.id)) {
      errors.push(`modernSites.${index}.id: duplicate modern site id "${site.id}"`);
    }
    modernSiteIds.add(site.id);
  });

  const placeSlugs = new Set<string>();
  const identificationIds = new Set<string>();

  places.forEach((place, index) => {
    const prefix = `places.${index} (${place.slug})`;

    if (placeSlugs.has(place.slug)) {
      errors.push(`places.${index}.slug: duplicate slug "${place.slug}"`);
    }
    placeSlugs.add(place.slug);

    if (place.geometry && place.identifications.length > 0) {
      errors.push(`${prefix}: a place with geometry must not have identifications`);
    }

    const siteIdsInPlace = new Set<string>();
    let primaryCount = 0;

    place.identifications.forEach((identification, identificationIndex) => {
      const idPrefix = `${prefix}.identifications.${identificationIndex}`;

      if (identificationIds.has(identification.id)) {
        errors.push(`${idPrefix}.id: duplicate identification id "${identification.id}"`);
      }
      identificationIds.add(identification.id);

      if (!modernSiteIds.has(identification.modernSiteId)) {
        errors.push(
          `${idPrefix}.modernSiteId: unknown modern site "${identification.modernSiteId}"`,
        );
      }

      if (siteIdsInPlace.has(identification.modernSiteId)) {
        errors.push(
          `${idPrefix}.modernSiteId: place "${place.slug}" matches modern site "${identification.modernSiteId}" more than once`,
        );
      }
      siteIdsInPlace.add(identification.modernSiteId);

      if (identification.primary === true) {
        primaryCount += 1;
      }
    });

    if (primaryCount > 1) {
      errors.push(`${prefix}.identifications: more than one primary identification`);
    }
    if (place.identifications.length > 0 && primaryCount === 0) {
      errors.push(`${prefix}.identifications: a place with identifications needs a primary`);
    }
  });

  const bookIds = new Set<string>();
  const bookOrders = new Set<number>();
  const abbreviationSeen: Record<'vi' | 'en', Set<string>> = { vi: new Set(), en: new Set() };
  const MAX_ABBREVIATION_LENGTH = 12;
  books.forEach((book, index) => {
    if (bookIds.has(book.id)) {
      errors.push(`books.${index}.id: duplicate book id "${book.id}"`);
    }
    bookIds.add(book.id);
    if (bookOrders.has(book.order)) {
      errors.push(`books.${index}.order: duplicate book order ${book.order}`);
    }
    bookOrders.add(book.order);

    for (const locale of PLACE_LOCALES) {
      const abbreviation = book.abbreviation[locale];
      if (abbreviation.length > MAX_ABBREVIATION_LENGTH) {
        errors.push(
          `books.${index}.abbreviation.${locale}: abbreviation "${abbreviation}" is longer than ${MAX_ABBREVIATION_LENGTH} characters`,
        );
      }
      if (abbreviationSeen[locale].has(abbreviation)) {
        errors.push(
          `books.${index}.abbreviation.${locale}: duplicate abbreviation "${abbreviation}"`,
        );
      }
      abbreviationSeen[locale].add(abbreviation);
    }
  });

  const eraIds = new Set<string>();
  const eraOrders = new Set<number>();
  journeyEras.forEach((era, index) => {
    if (eraIds.has(era.id)) {
      errors.push(`journeyEras.${index}.id: duplicate era id "${era.id}"`);
    }
    eraIds.add(era.id);
    if (eraOrders.has(era.order)) {
      errors.push(`journeyEras.${index}.order: duplicate era order ${era.order}`);
    }
    eraOrders.add(era.order);
  });

  const placesBySlug = new Map(places.map((place) => [place.slug, place]));
  const journeyIds = new Set<string>();
  journeys.forEach((journey, index) => {
    if (journeyIds.has(journey.id)) {
      errors.push(`journeys.${index}.id: duplicate journey id "${journey.id}"`);
    }
    journeyIds.add(journey.id);
  });

  const journeyOrdersByEra = new Map<string, Set<number>>();
  journeys.forEach((journey, index) => {
    const prefix = `journeys.${index} (${journey.id})`;

    if (!eraIds.has(journey.eraId)) {
      errors.push(`${prefix}.eraId: unknown era "${journey.eraId}"`);
    }
    const eraJourneyOrders = journeyOrdersByEra.get(journey.eraId) ?? new Set<number>();
    if (eraJourneyOrders.has(journey.order)) {
      errors.push(
        `${prefix}.order: duplicate journey order ${journey.order} in era "${journey.eraId}"`,
      );
    }
    eraJourneyOrders.add(journey.order);
    journeyOrdersByEra.set(journey.eraId, eraJourneyOrders);

    const seenStops = new Set<string>();
    journey.stopSlugs.forEach((slug, stopIndex) => {
      const place = placesBySlug.get(slug);
      if (!place) {
        errors.push(`${prefix}.stopSlugs.${stopIndex}: unknown place "${slug}"`);
        return;
      }
      if (!primaryIdentification(place)) {
        errors.push(
          `${prefix}.stopSlugs.${stopIndex}: place "${slug}" is not mapped (needs a primary identification)`,
        );
      }
      if (seenStops.has(slug)) {
        errors.push(`${prefix}.stopSlugs.${stopIndex}: duplicate stop "${slug}"`);
      }
      seenStops.add(slug);
    });

    journey.referenceIds.forEach((referenceId, referenceIndex) => {
      if (!references.some((reference) => reference.id === referenceId)) {
        errors.push(
          `${prefix}.referenceIds.${referenceIndex}: unknown reference "${referenceId}"`,
        );
      }
    });
  });

  const referenceIds = new Set<string>();
  const referencesById = new Map<string, Reference>();
  references.forEach((reference, index) => {
    const prefix = `references.${index} (${reference.id})`;

    if (referenceIds.has(reference.id)) {
      errors.push(`references.${index}.id: duplicate reference id "${reference.id}"`);
    }
    referenceIds.add(reference.id);
    referencesById.set(reference.id, reference);

    if (!bookIds.has(reference.bookId)) {
      errors.push(`${prefix}.bookId: unknown book "${reference.bookId}"`);
    }

    reference.placeSlugs.forEach((slug, placeIndex) => {
      if (!placeSlugs.has(slug)) {
        errors.push(`${prefix}.placeSlugs.${placeIndex}: unknown place "${slug}"`);
      }
    });

    reference.journeyIds?.forEach((journeyId, journeyIndex) => {
      if (!journeyIds.has(journeyId)) {
        errors.push(
          `${prefix}.journeyIds.${journeyIndex}: unknown journey "${journeyId}"`,
        );
      }
    });
  });

  places.forEach((place) => {
    place.keyReferenceIds?.forEach((referenceId, index) => {
      const reference = referencesById.get(referenceId);

      if (!reference) {
        errors.push(
          `places (${place.slug}).keyReferenceIds.${index}: unknown reference "${referenceId}"`,
        );
        return;
      }

      if (!reference.placeSlugs.includes(place.slug)) {
        errors.push(
          `places (${place.slug}).keyReferenceIds.${index}: reference "${referenceId}" does not mention this place`,
        );
      }
    });
  });

  if (errors.length > 0) {
    throw new Error(`Invalid place source:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  const knownTypes = new Set<string>(PLACE_TYPES);
  const unknownTypes: string[] = [];
  for (const place of places) {
    for (const type of place.types) {
      if (!knownTypes.has(type)) {
        unknownTypes.push(`places (${place.slug}).types: unknown type "${type}"`);
      }
    }
  }
  if (unknownTypes.length > 0) {
    console.warn(
      `Warning: place types outside the OpenBible vocabulary:\n${
        unknownTypes.map((warning) => `  - ${warning}`).join('\n')
      }`,
    );
  }

  return {
    modernSites, places, books, references, journeyEras, journeys,
  };
}

/** The primary identification of a mapped place, or `undefined` when pending. */
export function primaryIdentification(
  place: PlaceRecord,
): PlaceRecord['identifications'][number] | undefined {
  return place.identifications.find((identification) => identification.primary === true);
}

/** Whether a place is drawn as a point because it has a primary identification. */
export function isMappedPlace(place: PlaceRecord): boolean {
  return primaryIdentification(place) !== undefined;
}

/** Whether a place is catalogued but has neither a point nor a line. */
export function isPendingPlace(place: PlaceRecord): boolean {
  return !place.geometry && place.identifications.length === 0;
}

/** Short human-readable summary of a validated source. */
export function summarizeSource(source: PlacesSource): string {
  const byCategory = {
    city: 0, region: 0, landmark: 0, waterway: 0,
  };
  const byConfidence = {
    high: 0, medium: 0, low: 0, uncertain: 0,
  };
  const byPrimaryType = new Map<string, number>();
  let mapped = 0;
  let pending = 0;
  let lines = 0;
  let identifications = 0;

  for (const place of source.places) {
    byCategory[place.category] += 1;
    byPrimaryType.set(place.primaryType, (byPrimaryType.get(place.primaryType) ?? 0) + 1);
    identifications += place.identifications.length;
    if (isMappedPlace(place)) {
      mapped += 1;
    }
    else if (place.geometry) {
      lines += 1;
    }
    else {
      pending += 1;
    }
    for (const identification of place.identifications) {
      byConfidence[identification.confidence] += 1;
    }
  }

  const categories = `cities ${byCategory.city}, regions ${byCategory.region}, landmarks ${byCategory.landmark}, waterways ${byCategory.waterway}`;
  const confidences = `high ${byConfidence.high}, medium ${byConfidence.medium}, low ${byConfidence.low}, uncertain ${byConfidence.uncertain}`;
  const knownTypeSet = new Set<string>(PLACE_TYPES);
  const orderedTypes = [
    ...PLACE_TYPES.filter((type) => byPrimaryType.has(type)),
    ...[...byPrimaryType.keys()].filter((type) => !knownTypeSet.has(type)).sort(),
  ];
  const types = orderedTypes.length > 0
    ? orderedTypes.map((type) => `${type} ${byPrimaryType.get(type)!}`).join(', ')
    : 'none';
  return `${source.places.length} places (${mapped} mapped, ${pending} pending, ${lines} lines), ${identifications} identifications, ${source.modernSites.length} modern sites; ${categories}; types: ${types}; confidence: ${confidences}; ${source.books.length} books, ${source.references.length} references, ${source.journeys.length} journeys`;
}

if (import.meta.main) {
  console.log(summarizeSource(validateSource(await loadPlacesSource())));
}
