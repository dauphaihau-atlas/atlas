import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

export const sectionEyebrowClassName =
  'text-[10.5px] leading-4 font-semibold tracking-[0.08em] text-muted-foreground uppercase';

export function SectionEyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn(sectionEyebrowClassName, className)}>{children}</p>;
}
