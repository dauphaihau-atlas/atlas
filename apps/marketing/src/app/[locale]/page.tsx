import { ArrowRight } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';

import { buttonVariants } from '@shared/components/ui/button';
import { cn } from '@shared/lib/utils';

import { pageMetadata } from '@/i18n/metadata';
import { getAppUrl } from '@/shared/lib/app-url';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;

  return pageMetadata(locale, '/', 'Metadata');
}

export default async function HomePage() {
  const translate = await getTranslations('Home');
  const locale = await getLocale();

  return (
    <main className="flex min-h-svh items-center bg-background px-4 text-foreground sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6 py-20 text-center">
        <span className="text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {translate('eyebrow')}
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {translate('title')}
        </h1>
        <p className="mx-auto max-w-xl text-base leading-7 text-muted-foreground">
          {translate('description')}
        </p>
        <a
          href={`${getAppUrl()}/${locale}`}
          className={cn(buttonVariants({ size: 'lg' }), 'mt-2 inline-flex')}
        >
          {translate('cta')}
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </main>
  );
}
