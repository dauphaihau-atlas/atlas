import { setRequestLocale } from 'next-intl/server';

import { Shell } from '@/features/atlas/shell/shell';
import { pageMetadata } from '@/i18n/metadata';

export function generateMetadata() {
  return pageMetadata('en', '/', 'Metadata');
}

export default function HomePage() {
  setRequestLocale('en');

  return <Shell />;
}
