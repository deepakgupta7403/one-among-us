import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// NOTE: When deploying to GitHub Pages at https://github.com/deepakgupta7403/one-among-us/
// the `base` must match the repo name. Override at build time via VITE_BASE if needed.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/one-among-us/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/database'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
