import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { cn } from '@shared/lib/utils';

import type { PlaceLocale } from '@/domains/places';

import AppProviders from './app-providers';

const beVietnamPro = localFont({
  src: '../fonts/be-vietnam-pro-variable.woff2',
  weight: '100 900',
  variable: '--font-be-vietnam-pro',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Arial',
});

const playfairDisplay = localFont({
  src: '../fonts/playfair-display-variable.woff2',
  weight: '400 900',
  variable: '--font-playfair-display',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Times New Roman',
});

const literata = localFont({
  src: '../fonts/literata-variable.woff2',
  weight: '200 900',
  variable: '--font-literata',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
});

const geistMono = localFont({
  src: '../fonts/geist-mono-variable.woff2',
  weight: '100 900',
  variable: '--font-geist-mono',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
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
      className={cn(
        'antialiased',
        'font-sans',
        beVietnamPro.variable,
        playfairDisplay.variable,
        literata.variable,
        geistMono.variable,
      )}
    >
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
