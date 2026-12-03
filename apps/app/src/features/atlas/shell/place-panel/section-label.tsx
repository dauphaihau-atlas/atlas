import type { ReactNode } from 'react';

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[13px] leading-5 font-medium text-muted-foreground">
      {children}
    </p>
  );
}
