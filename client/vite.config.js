import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // send /api requests to the backend
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
})
