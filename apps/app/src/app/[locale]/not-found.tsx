import { getTranslations } from 'next-intl/server';

import { Button } from '@shared/components/ui/button';

import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const translate = await getTranslations('NotFound');

  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight transition-opacity hover:opacity-70"
        >
          Elora
        </Link>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 pb-24">
        <div className="w-full max-w-sm space-y-5 text-center">
          <div className="space-y-2">
            <h1 className="text-xl font-semibold tracking-normal">
              {translate('title')}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {translate('description')}
            </p>
          </div>

          <Button variant="outline" render={<Link href="/" />}>
            {translate('back')}
          </Button>
        </div>
      </section>
    </main>
  );
}
