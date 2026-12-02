import { Geist, Geist_Mono } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { cn } from '@shared/lib/utils';

import type { PlaceLocale } from '@/domains/places';

import AppProviders from './app-providers';

const geist = Geist({ subsets:['latin'],variable:'--font-sans' });

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

type Props = {
  locale: PlaceLocale;
  children: React.ReactNode;
};

export async function LocaleLayout({ locale, children }: Props) {
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
    >
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
