export const placesRoutes = {
  list: '/places',
  detail: (placeId: string) => `/places/${placeId}`,
} as const;
