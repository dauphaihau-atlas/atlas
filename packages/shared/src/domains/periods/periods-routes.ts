export const periodsRoutes = {
  timeline: '/timeline',
  detail: (periodId: string) => `/timeline/${periodId}`,
} as const;
