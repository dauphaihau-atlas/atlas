import type { Metadata } from 'next';

import AtlasNotFound from '@/features/atlas/shell/atlas-not-found';

import './globals.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased font-sans">
      <body>
        <AtlasNotFound />
      </body>
    </html>
  );
}
