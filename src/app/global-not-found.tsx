import type { Metadata } from 'next';

import { cn } from '@/shared/lib/utils';

import NotFound from '@/features/explore/shell/not-found';

import { appFontClassName } from './_components/app-fonts';

import './globals.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn('antialiased', 'font-sans', appFontClassName)}
    >
      <body>
        <NotFound />
      </body>
    </html>
  );
}
