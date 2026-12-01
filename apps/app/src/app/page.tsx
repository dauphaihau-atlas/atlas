import Link from 'next/link';

import { atlasRoutes } from '@/domains/atlas';
import { bibleRoutes } from '@/domains/bible-references';
import { journeysRoutes } from '@/domains/journeys';
import { placesRoutes } from '@/domains/places';

const sections = [
  {
    href: placesRoutes.list,
    title: 'Places',
    description: 'Explore cities, regions, and landmarks across the biblical world.',
  },
  {
    href: journeysRoutes.list,
    title: 'Journeys',
    description: 'Trace the routes travelled by patriarchs, prophets, and apostles.',
  },
  {
    href: bibleRoutes.list,
    title: 'Bible',
    description: 'Connect every place and journey to its biblical reference.',
  },
  {
    href: '/timeline',
    title: 'Timeline',
    description: 'Move through the periods of biblical history in order.',
  },
] as const;

export default function HomePage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-16 px-6 py-20">
        <header className="space-y-5">
          <Link
            href={atlasRoutes.home}
            className="text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase"
          >
            Elora Atlas
          </Link>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Explore the lands, places, and journeys of the Bible.
          </h1>
          <p className="max-w-xl text-base leading-7 text-muted-foreground">
            Browse the geography and history behind the text, then follow the
            routes that connect them.
          </p>
        </header>

        <nav aria-label="Atlas sections">
          <ul className="grid gap-4 sm:grid-cols-2">
            {sections.map(section => (
              <li key={section.href}>
                <Link
                  href={section.href}
                  className="flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-6 transition-colors hover:bg-muted"
                >
                  <span className="text-lg font-semibold">{section.title}</span>
                  <span className="text-sm leading-6 text-muted-foreground">
                    {section.description}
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
