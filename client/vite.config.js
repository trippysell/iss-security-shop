import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    proxy: {
      '/api':     { target: 'http://localhost:3000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },

  build: {
    // Предупреждение только для чанков > 600 КБ
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Разбиваем вендорные зависимости на отдельные чанки —
        // браузер кэширует их независимо от кода приложения
        manualChunks(id) {
          if (id.includes('framer-motion')) return 'vendor-motion'
          if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) return 'vendor-react'
        },
      },
    },
  },
})
