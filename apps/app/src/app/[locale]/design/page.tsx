import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { DesignGallery } from './_components/design-gallery';

export const metadata: Metadata = {
  title: 'Design system gallery',
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function DesignPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <DesignGallery />;
}
