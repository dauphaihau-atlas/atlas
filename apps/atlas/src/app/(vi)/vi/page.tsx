import { setRequestLocale } from 'next-intl/server';

import { Shell } from '@/features/explore/shell/shell';
import { pageMetadata } from '@/i18n/metadata';

export function generateMetadata() {
  return pageMetadata('vi', '/', 'Metadata');
}

export default function VietnameseHomePage() {
  setRequestLocale('vi');

  return <Shell />;
}
