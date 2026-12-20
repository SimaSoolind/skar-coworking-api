/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Allt som börjar med /api skickas till backend på port 3000, utan /api
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      // Notiserna (socket.io) går till samma backend. ws: true släpper igenom websocket
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
      },
    },
  },
  // Testerna körs i en låtsas-webbläsare (jsdom)
  test: {
    environment: 'jsdom',
    setupFiles: './tests/helpers/setup.ts',
  },
})
