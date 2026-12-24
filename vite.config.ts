import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the build also runs from a USB stick or a sub-folder.
  base: './',
  server: { port: 5105, strictPort: true },
  preview: { port: 5105, strictPort: true },
  test: { include: ['tests/acceptance/**/*.test.ts', 'tests/unit/**/*.test.ts'] },
});
