import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import react from '@vitejs/plugin-react';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  root: resolve(__dirname, 'demo'),
  base: process.env.BASE_URL ?? '/',
  // Resolve the published package name to the TS source during demo dev, so the
  // demo consumes the library through its real public API without a build step
  // (node-based tests resolve the same imports to the built `dist/` output).
  resolve: {
    alias: {
      '@dpawlikowski/liquid-glass/react': resolve(__dirname, 'src/react/LiquidGlass.tsx'),
      '@dpawlikowski/liquid-glass': resolve(__dirname, 'src/index.ts'),
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist-demo'),
    emptyOutDir: true,
  },
});
