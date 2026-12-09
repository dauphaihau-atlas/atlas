import type { Metadata } from 'next';

import NotFound from '@/features/explore/shell/not-found';

import './globals.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased font-sans">
      <body>
        <NotFound />
      </body>
    </html>
  );
}
