import { cp } from 'node:fs/promises';
import { defineConfig } from 'vite';

const backend = 'http://127.0.0.1:3000';

export default defineConfig({
  server: { proxy: { '/feed': backend, '/swipe': backend, '/matches': backend } },
  plugins: [{
    name: 'copy-profile-images',
    async writeBundle({ dir }) {
      await cp('images', dir + '/images', { recursive: true, filter: source => !source.endsWith('.png') });
    },
  }],
});
