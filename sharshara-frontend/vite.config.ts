import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Backend (sharshara-backend) — `npm run dev` bilan 3000-portda
      '/api': 'http://127.0.0.1:3000',
    },
  },
})
