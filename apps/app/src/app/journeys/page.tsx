import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Journeys',
};

export default function JourneysPage() {
  return (
    <main className="min-h-svh bg-background px-6 py-20 text-foreground">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Journeys</h1>
        <p className="text-base leading-7 text-muted-foreground">
          Routes travelled across the lands of the Bible.
        </p>
      </div>
    </main>
  );
}
