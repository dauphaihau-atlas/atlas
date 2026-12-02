import { setRequestLocale } from 'next-intl/server';

import { AtlasShell } from '@/features/atlas/shell/atlas-shell';
import { pageMetadata } from '@/i18n/metadata';

export function generateMetadata() {
  return pageMetadata('vi', '/', 'Metadata');
}

export default function VietnameseHomePage() {
  setRequestLocale('vi');

  return <AtlasShell />;
}
