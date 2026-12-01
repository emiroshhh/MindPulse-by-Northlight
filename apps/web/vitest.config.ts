import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

const configDirectory = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);

// Mirrors the tsconfig path aliases so tests can import components that use
// the `@/` alias. Environments stay per-file via @vitest-environment
// docblocks.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    // Let Vite resolve Next's peer imports against the web workspace's React.
    server: { deps: { inline: [/next\/dist\/esm\//] } },
    exclude: [
      ...configDefaults.exclude,
      '**/.next/**',
      '**/.open-next/**',
      '**/coverage/**',
    ],
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      'next/link': require.resolve('next/dist/esm/client/link.js'),
      '@': path.resolve(configDirectory),
      '@mindpulse/shared': path.resolve(
        configDirectory,
        '../../packages/shared/src/index.ts',
      ),
    },
  },
});
