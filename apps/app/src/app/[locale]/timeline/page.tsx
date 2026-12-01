import { getTranslations, setRequestLocale } from 'next-intl/server';

import { pageMetadata } from '@/i18n/metadata';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;

  return pageMetadata(locale, '/timeline', 'Timeline');
}

export default async function TimelinePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const translate = await getTranslations('Timeline');

  return (
    <main className="min-h-svh bg-background px-6 py-20 text-foreground">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">{translate('title')}</h1>
        <p className="text-base leading-7 text-muted-foreground">
          {translate('description')}
        </p>
      </div>
    </main>
  );
}
