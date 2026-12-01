export const journeysRoutes = {
  list: '/journeys',
  detail: (journeyId: string) => `/journeys/${journeyId}`,
} as const;
