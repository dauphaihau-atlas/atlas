import { placeRecordSchema, type PlaceRecord } from './schema';
import { PLACES_SOURCE } from './sources/places';

/**
 * Validate every place in the editorial source.
 *
 * Validation is a generation gate: any malformed record, duplicate slug or
 * missing locale name aborts with a readable error instead of producing
 * artifacts the site would later choke on.
 */
export function validatePlaces(input: readonly unknown[] = PLACES_SOURCE): PlaceRecord[] {
  const records: PlaceRecord[] = [];
  const errors: string[] = [];
  const seenSlugs = new Set<string>();

  input.forEach((raw, index) => {
    const parsed = placeRecordSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
        errors.push(`record ${index} ${path}: ${issue.message}`);
      }
      return;
    }

    const place = parsed.data;
    if (seenSlugs.has(place.slug)) {
      errors.push(`record ${index} slug: duplicate slug "${place.slug}"`);
    }
    seenSlugs.add(place.slug);
    records.push(place);
  });

  if (errors.length > 0) {
    throw new Error(`Invalid place source:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  return records;
}

/** Short human-readable summary of a validated catalog. */
export function summarizePlaces(places: readonly PlaceRecord[]): string {
  const byCategory = { city: 0, region: 0, landmark: 0 };
  const byConfidence = {
    high: 0, medium: 0, low: 0, uncertain: 0, 
  };

  for (const place of places) {
    byCategory[place.category] += 1;
    byConfidence[place.confidence] += 1;
  }

  const categories = `cities ${byCategory.city}, regions ${byCategory.region}, landmarks ${byCategory.landmark}`;
  const confidences = `high ${byConfidence.high}, medium ${byConfidence.medium}, low ${byConfidence.low}, uncertain ${byConfidence.uncertain}`;
  return `${places.length} places; ${categories}; confidence: ${confidences}`;
}

if (import.meta.main) {
  const places = validatePlaces();
  console.log(summarizePlaces(places));
}
