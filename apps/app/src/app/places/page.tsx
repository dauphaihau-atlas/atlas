import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Places',
};

export default function PlacesPage() {
  return (
    <main className="min-h-svh bg-background px-6 py-20 text-foreground">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Places</h1>
        <p className="text-base leading-7 text-muted-foreground">
          Cities, regions, and landmarks of the biblical world.
        </p>
      </div>
    </main>
  );
}
