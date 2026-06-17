import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Em desenvolvimento, o Vite repassa /api para o backend local
      '/api': 'http://localhost:3001',
    },
  },
});
