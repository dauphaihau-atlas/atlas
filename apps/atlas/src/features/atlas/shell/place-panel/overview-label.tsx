import type { ReactNode } from 'react';

export const overviewLabelClassName =
  'text-[10.5px] leading-4 font-semibold tracking-[0.08em] text-muted-foreground uppercase';

export function OverviewLabel({ children }: { children: ReactNode }) {
  return <p className={overviewLabelClassName}>{children}</p>;
}
