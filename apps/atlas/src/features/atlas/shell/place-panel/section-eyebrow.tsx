import type { ReactNode } from 'react';

export const sectionEyebrowClassName =
  'text-[10.5px] leading-4 font-semibold tracking-[0.08em] text-muted-foreground uppercase';

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className={sectionEyebrowClassName}>{children}</p>;
}
