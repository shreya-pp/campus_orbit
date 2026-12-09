import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const modulePath = id.replaceAll('\\', '/')
          if (modulePath.includes('/node_modules/react/') || modulePath.includes('/node_modules/react-dom/') || modulePath.includes('/node_modules/scheduler/')) return 'react-vendor'
          if (modulePath.includes('/node_modules/recharts/')) return 'charts-vendor'
          if (modulePath.includes('/node_modules/framer-motion/')) return 'motion-vendor'
          if (modulePath.includes('/node_modules/lucide-react/')) return 'icons-vendor'
        }
      }
    }
  }
})
