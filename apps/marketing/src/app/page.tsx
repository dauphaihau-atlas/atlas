import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { buttonVariants } from '@shared/components/ui/button';
import { cn } from '@shared/lib/utils';

import { getAppUrl } from '@/shared/lib/app-url';

export default function HomePage() {
  return (
    <main className="flex min-h-svh items-center bg-background px-4 text-foreground sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6 py-20 text-center">
        <span className="text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Elora
        </span>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Explore the lands, places, and journeys of the Bible.
        </h1>
        <p className="mx-auto max-w-xl text-base leading-7 text-muted-foreground">
          An atlas for the geography, routes, and history behind the text.
        </p>
        <Link
          href={getAppUrl()}
          className={cn(buttonVariants({ size: 'lg' }), 'mt-2 inline-flex')}
        >
          Open the atlas
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
