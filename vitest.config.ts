import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'src'),
    },
  },
  test: {
    environment: 'jsdom',
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/tests/e2e/**',
      '**/tests/visual/**',
      // tools/data runs its own suite with `bun test` (bun:test).
      'tools/data/**',
    ],
    globals: true,
    setupFiles: ['./src/shared/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: './coverage',
      include: [
        // Source exercised by the unit suite. Components and app routes that
        // only render under a browser are covered by the e2e suite instead.
        'src/domains/places/filters/{facets,filter-url,filters-types,select-places}.ts',
        'src/domains/places/search/search.ts',
        'src/features/explore/map/map-config.ts',
        'src/features/explore/map/map-canvas-inner/{base-map-labels,cluster-label-collision,constants,journey,layers,same-point}.ts',
        'src/features/explore/shell/header/{report-issue-dialog/report-issue,support-coffee-dialog/support-account}.ts',
        'src/features/explore/shell/map-key.tsx',
        'src/features/explore/shell/place-panel/verse-url.ts',
        'src/shared/lib/utils.ts',
      ],
      exclude: [
        '**/*.test.{ts,tsx}',
        'src/shared/test/**',
        // Next.js app shell, route pages, and the design gallery render only
        // in the browser and are exercised by the e2e suite.
        'src/app/**',
        // Generated shadcn/ui primitives.
        'src/shared/components/ui/**',
        // Dataset fetch shims resolve generated JSON at runtime; only e2e
        // touches them, and their payloads are validated by tools/data.
        'src/domains/places/datasets.ts',
        'src/domains/places/*/*-data.ts',
      ],
      thresholds: {
        statements: 82,
        branches: 73,
        functions: 86,
        lines: 82,
      },
    },
  },
});
