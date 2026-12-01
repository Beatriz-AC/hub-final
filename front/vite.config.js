import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    proxy: {
      '/auth': 'https://hub-final.onrender.com',
      '/busca': 'https://hub-final.onrender.com',
    },
  },
})
