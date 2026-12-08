import { setRequestLocale } from 'next-intl/server';

import { Shell } from '@/features/explore/shell/shell';
import { pageMetadata } from '@/i18n/metadata';

import { LocaleDetection } from './_components/locale-detection';

export function generateMetadata() {
  return pageMetadata('en', '/', 'Metadata');
}

export default function HomePage() {
  setRequestLocale('en');

  return (
    <>
      <LocaleDetection />
      <Shell />
    </>
  );
}
