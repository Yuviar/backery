import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/svelte') || id.includes('node_modules/@sveltejs/kit')) {
            return 'framework';
          }
          if (id.includes('/src/lib/') || id.includes('\\src\\lib\\')) {
            return 'app-lib';
          }
        }
      }
    }
  }
});
