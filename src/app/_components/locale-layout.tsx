import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';

import { cn } from '@/shared/lib/utils';

import type { PlaceLocale } from '@/domains/places';

import AppProviders from './app-providers';
import { appFontClassName } from './app-fonts';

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
        appFontClassName,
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
