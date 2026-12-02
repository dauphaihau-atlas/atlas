import type { ReactNode } from 'react';

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs leading-5 font-medium tracking-wide text-muted-foreground uppercase">
      {children}
    </p>
  );
}
