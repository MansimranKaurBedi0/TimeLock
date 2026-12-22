import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The shared .env lives in the project root. Only SERVER_PORT is read here;
  // nothing from it is exposed to browser code.
  const { SERVER_PORT } = loadEnv(mode, '..', 'SERVER_PORT')

  return {
    plugins: [react()],
    server: {
      // In development, send /api calls to the Express server.
      proxy: { '/api': `http://localhost:${SERVER_PORT || 5001}` },
    },
  }
})
