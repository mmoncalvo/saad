import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(root, 'src'), '@shared': path.resolve(root, 'shared') },
    dedupe: ['react', 'react-dom'],
  },
  server: { watch: { ignored: ['**/data/**', '**/database.sqlite*'] } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      // Los componentes de shadcn/ui empiezan con "use client" (directiva de Next.js): Vite la ignora.
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
        warn(warning);
      },
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-dom/client', 'react-router-dom'],
          ui: ['@base-ui/react', 'sonner'],
        },
      },
    },
  },
});
