export const bibleRoutes = {
  list: '/bible',
  reference: (referenceSlug: string) => `/bible/${referenceSlug}`,
} as const;
