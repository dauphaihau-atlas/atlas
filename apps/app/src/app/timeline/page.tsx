import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Timeline',
};

export default function TimelinePage() {
  return (
    <main className="min-h-svh bg-background px-6 py-20 text-foreground">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Timeline</h1>
        <p className="text-base leading-7 text-muted-foreground">
          The periods of biblical history arranged in chronological order.
        </p>
      </div>
    </main>
  );
}
