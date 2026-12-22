import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Send every /api request to the Express backend (server folder).
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})