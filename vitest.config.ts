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
  },
});
