import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['framer-motion', 'react-leaflet', 'leaflet'],
    force: true
  },
  server: {
    hmr: {
      overlay: true
    }
  }
})
