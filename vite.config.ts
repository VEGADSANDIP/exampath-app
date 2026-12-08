import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' → સાઇટ કોઈ પણ રિપોઝિટરી-નામ હેઠળ ચાલે (GitHub Pages)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false, target: 'es2020' },
});
