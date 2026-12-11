import type { ReactNode } from 'react';

import { LocaleLayout } from '@/app/_components/locale-layout';
import { layoutMetadata } from '@/i18n/metadata';

import '../globals.css';

export { layoutViewport as viewport } from '@/i18n/metadata';

export function generateMetadata() {
  return layoutMetadata('en');
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <LocaleLayout locale="en">{children}</LocaleLayout>;
}
