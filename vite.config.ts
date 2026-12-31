import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  // Netlify already publishes "build", so keep that folder name.
  build: { outDir: 'build' },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
