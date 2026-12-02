import type { ReactNode } from 'react';

import { LocaleLayout } from '@/app/_components/locale-layout';
import { layoutMetadata } from '@/i18n/metadata';

import '../globals.css';

export function generateMetadata() {
  return layoutMetadata('vi');
}

export default function VietnameseLayout({ children }: { children: ReactNode }) {
  return <LocaleLayout locale="vi">{children}</LocaleLayout>;
}
