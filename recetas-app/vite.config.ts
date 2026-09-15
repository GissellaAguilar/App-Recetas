import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/__/auth': {
        target: 'https://recetas-perfectas-566d8.firebaseapp.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
