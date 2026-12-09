'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { Button } from '@/shared/components/ui/button';

import en from '../../../../messages/en.json';
import vi from '../../../../messages/vi.json';

const messagesByLocale = { en, vi } as const;

export default function NotFound() {
  const pathname = usePathname() ?? '';
  const isVietnamese = pathname === '/vi' || pathname.startsWith('/vi/');
  // The exported 404 is one static English document. The server snapshot keeps
  // hydration in English; the client snapshot selects Vietnamese afterwards.
  const locale = useSyncExternalStore<'en' | 'vi'>(
    () => () => {},
    () => (isVietnamese ? 'vi' : 'en'),
    () => 'en',
  );
  const translate = messagesByLocale[locale].NotFound;
  const homeHref = locale === 'vi' ? '/vi/' : '/';

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center px-6">
        <Link
          href={homeHref}
          className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight transition-opacity hover:opacity-70"
        >
          Atlas
        </Link>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 pb-24">
        <div className="flex w-full max-w-sm flex-col gap-5 text-center">
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold tracking-normal">
              {translate.title}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {translate.description}
            </p>
          </div>

          <Button variant="outline" render={<Link href={homeHref} />}>
            {translate.back}
          </Button>
        </div>
      </section>
    </main>
  );
}
