import { z } from 'zod';

const nullableNumber = z.number().finite().nullable().optional();

export const openBibleResolutionSchema = z.object({
  lonlat: z.string().optional(),
  lonlat_type: z.string().optional(),
  best_path_score: z.number().finite().optional(),
  modern_basis_id: z.string().optional(),
  special: z.string().optional(),
  type: z.string().optional(),
  precision_radius_meters: nullableNumber,
  geometry_radius_meters: nullableNumber,
}).passthrough();

export const openBibleScoreSchema = z.object({
  time_total: z.number().finite().optional(),
  time_intercept: z.number().finite().optional(),
  vote_total: z.number().finite().optional(),
  vote_average: z.number().finite().optional(),
  vote_count: z.number().finite().optional(),
}).passthrough();

export const openBibleIdentificationSchema = z.object({
  id: z.string().optional(),
  id_source: z.enum(['modern', 'ancient', 'special']).optional(),
  class: z.string().optional(),
  score: openBibleScoreSchema.optional(),
  resolutions: z.array(openBibleResolutionSchema).default([]),
}).passthrough();

export const openBibleVerseSchema = z.object({
  osis: z.string().min(1),
  usx: z.string().optional(),
  readable: z.string().optional(),
  sort: z.string().optional(),
  alternate_verses: z.record(z.string(), z.string()).optional(),
}).passthrough();

const modernAssociationSchema = z.object({
  name: z.string(),
  score: z.number().finite(),
  url_slug: z.string().optional(),
  identification_ids: z.array(z.array(z.number())).optional(),
}).passthrough();

export const openBibleAncientSchema = z.object({
  id: z.string().regex(/^a[0-9a-f]+$/),
  friendly_id: z.string().min(1),
  url_slug: z.string().min(1),
  types: z.array(z.string()).default([]),
  identifications: z.array(openBibleIdentificationSchema).default([]),
  modern_associations: z.record(z.string(), modernAssociationSchema).default({}),
  verses: z.array(openBibleVerseSchema).default([]),
  translation_name_counts: z.record(z.string(), z.number()).optional(),
  linked_data: z.record(z.string(), z.unknown()).optional(),
  geometry: z.string().optional(),
  geometry_credit: z.string().optional(),
}).passthrough();

const precisionSchema = z.object({
  meters: z.number().finite().optional(),
  type: z.string().optional(),
  description: z.string().optional(),
}).passthrough();

const coordinatesSourceSchema = z.object({
  type: z.string().optional(),
  id: z.string().nullable().optional(),
  url: z.string().optional(),
  source_id: z.string().optional(),
}).passthrough();

const modernNameSchema = z.object({
  name: z.string().min(1),
  type: z.string().optional(),
  url_slug: z.string().optional(),
}).passthrough();

const modernThumbnailSchema = z.object({
  file: z.string().optional(),
  image_id: z.string().optional(),
  credit: z.string().optional(),
  credit_url: z.string().url().optional(),
  description: z.string().optional(),
  placeholder: z.string().optional(),
  role: z.string().optional(),
  quality: z.string().optional(),
}).passthrough();

const modernMediaSchema = z.object({
  thumbnail: modernThumbnailSchema.optional(),
}).passthrough();

export const openBibleModernSchema = z.object({
  id: z.string().regex(/^m[0-9a-f]+$/),
  friendly_id: z.string().min(1),
  lonlat: z.string().min(1),
  precision: precisionSchema.optional(),
  coordinates_source: coordinatesSourceSchema.optional(),
  names: z.array(modernNameSchema).default([]),
  type: z.string().optional(),
  geometry: z.string().optional(),
  media: modernMediaSchema.optional(),
}).passthrough();

export const openBibleSourceSchema = z.object({
  id: z.string(),
  friendly_id: z.string(),
  name: z.string().nullable().optional(),
  type: z.string().optional(),
}).passthrough();

export type OpenBibleAncient = z.infer<typeof openBibleAncientSchema>;
export type OpenBibleModern = z.infer<typeof openBibleModernSchema>;
export type OpenBibleSource = z.infer<typeof openBibleSourceSchema>;
export type OpenBibleIdentification = z.infer<typeof openBibleIdentificationSchema>;
export type OpenBibleResolution = z.infer<typeof openBibleResolutionSchema>;
export type OpenBibleVerse = z.infer<typeof openBibleVerseSchema>;

/** Parsed pinned snapshot. */
export interface OpenBibleSnapshot {
  ancient: OpenBibleAncient[];
  modern: OpenBibleModern[];
  sources: OpenBibleSource[];
  commit: string;
}
