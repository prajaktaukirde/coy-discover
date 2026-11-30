import { defineConfig } from 'vite';
const backend = 'http://127.0.0.1:3000';
export default defineConfig({
  server: { proxy: { '/feed': backend, '/swipe': backend, '/matches': backend } },
});
