import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { DesignGallery } from './_components/design-gallery';

export const metadata: Metadata = {
  title: 'Design system gallery',
  robots: { index: false, follow: false },
};

export default function DesignPage() {
  setRequestLocale('en');

  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <DesignGallery />;
}
