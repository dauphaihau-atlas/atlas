import { setRequestLocale } from 'next-intl/server';

import { pageMetadata } from '@/i18n/metadata';

import { AtlasShell } from './_components/atlas-shell';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;

  return pageMetadata(locale, '/', 'Metadata');
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <AtlasShell />;
}
