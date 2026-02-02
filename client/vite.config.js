import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ], 
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api/users': 'http://localhost:3000',
      '/api/products': 'http://localhost:3000',
      'api/recipes': 'http://localhost:3000',
      'api/menus': 'http://localhost:3000',
      'api/categories': 'http://localhost:3000',
    },
  } 
})