import {
  placesSourceSchema,
  type ModernSite,
  type PlaceRecord,
  type PlacesSource,
} from './schema';
import { PLACES_SOURCE } from './sources/places';

/** The source after schema parsing and cross-record checks. */
export interface ValidatedPlacesSource {
  modernSites: ModernSite[];
  places: PlaceRecord[];
}

/**
 * Validate the editorial source and its cross-record rules.
 *
 * Validation is a generation gate: any malformed record, duplicate id, or
 * broken identification reference aborts with a readable error instead of
 * producing artifacts the site would later choke on.
 */
export function validateSource(input: unknown = PLACES_SOURCE): ValidatedPlacesSource {
  const parsed = placesSourceSchema.safeParse(input);
  if (!parsed.success) {
    const errors: string[] = [];
    for (const issue of parsed.error.issues) {
      const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
      errors.push(`${path}: ${issue.message}`);
    }
    throw new Error(`Invalid place source:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  const { modernSites, places } = parsed.data;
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

  if (errors.length > 0) {
    throw new Error(`Invalid place source:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  return { modernSites, places };
}

/** The primary identification of a mapped place, or `undefined` when pending. */
export function primaryIdentification(
  place: PlaceRecord,
): PlaceRecord['identifications'][number] | undefined {
  return place.identifications.find((identification) => identification.primary === true);
}

/** Short human-readable summary of a validated source. */
export function summarizeSource(source: PlacesSource): string {
  const byCategory = { city: 0, region: 0, landmark: 0 };
  const byConfidence = {
    high: 0, medium: 0, low: 0, uncertain: 0, 
  };
  let mapped = 0;
  let identifications = 0;

  for (const place of source.places) {
    byCategory[place.category] += 1;
    identifications += place.identifications.length;
    if (primaryIdentification(place)) {
      mapped += 1;
    }
    for (const identification of place.identifications) {
      byConfidence[identification.confidence] += 1;
    }
  }

  const pending = source.places.length - mapped;
  const categories = `cities ${byCategory.city}, regions ${byCategory.region}, landmarks ${byCategory.landmark}`;
  const confidences = `high ${byConfidence.high}, medium ${byConfidence.medium}, low ${byConfidence.low}, uncertain ${byConfidence.uncertain}`;
  return `${source.places.length} places (${mapped} mapped, ${pending} pending), ${identifications} identifications, ${source.modernSites.length} modern sites; ${categories}; confidence: ${confidences}`;
}

if (import.meta.main) {
  console.log(summarizeSource(validateSource()));
}
