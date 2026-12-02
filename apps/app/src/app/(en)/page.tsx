import { setRequestLocale } from 'next-intl/server';

import { AtlasShell } from '@/features/atlas/shell/atlas-shell';
import { pageMetadata } from '@/i18n/metadata';

export function generateMetadata() {
  return pageMetadata('en', '/', 'Metadata');
}

export default function HomePage() {
  setRequestLocale('en');

  return <AtlasShell />;
}
