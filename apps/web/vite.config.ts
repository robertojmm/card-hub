import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Once deployed, the web and the API share their origin, the only one Better Auth trusts.
      '/api': { target: API_URL, headers: { origin: API_URL } },
    },
  },
});
