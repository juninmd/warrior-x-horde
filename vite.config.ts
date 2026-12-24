/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { swPrecache } from './sw-precache.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), swPrecache()],
  // Public base path. Defaults to '/'; the GitHub Pages build sets VITE_BASE=/warrior-x-horde/.
  base: process.env.VITE_BASE ?? '/',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    testTimeout: 1000,
    isolate: true,
    pool: 'threads',
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache', 'tests/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/types.ts', 'src/vite-env.d.ts', 'src/pixi-layer.ts', 'src/biome-art.ts', 'src/boss-art.ts', 'src/cinematic.ts', 'src/collisions.ts', 'src/gameState.ts', 'src/hud.ts', 'src/shop.ts', 'src/spawner.ts', 'src/ui-overlay.ts', 'src/arcade/**', 'src/games/**', 'src/main.ts'], // WebGL/migrated game modules and the arcade shell are covered by Playwright E2E,
      thresholds: {
        lines: 100.0,
        functions: 100.0,
        branches: 100.0,
        statements: 100.0,
      },
    },
  },
});
