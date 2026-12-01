import { getTranslations, setRequestLocale } from 'next-intl/server';

import { atlasRoutes } from '@/domains/atlas';
import { bibleRoutes } from '@/domains/bible-references';
import { journeysRoutes } from '@/domains/journeys';
import { placesRoutes } from '@/domains/places';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/i18n/metadata';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;

  return pageMetadata(locale, '/', 'Metadata');
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const translate = await getTranslations('Home');
  const sections = [
    { href: placesRoutes.list, key: 'places' },
    { href: journeysRoutes.list, key: 'journeys' },
    { href: bibleRoutes.list, key: 'bible' },
    { href: '/timeline', key: 'timeline' },
  ] as const;

  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-16 px-6 py-20">
        <header className="space-y-5">
          <Link
            href={atlasRoutes.home}
            className="text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase"
          >
            {translate('eyebrow')}
          </Link>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {translate('title')}
          </h1>
          <p className="max-w-xl text-base leading-7 text-muted-foreground">
            {translate('description')}
          </p>
        </header>

        <nav aria-label={translate('sectionsLabel')}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {sections.map((section) => (
              <li key={section.href}>
                <Link
                  href={section.href}
                  className="flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-6 transition-colors hover:bg-muted"
                >
                  <span className="text-lg font-semibold">
                    {translate(`sections.${section.key}.title`)}
                  </span>
                  <span className="text-sm leading-6 text-muted-foreground">
                    {translate(`sections.${section.key}.description`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
