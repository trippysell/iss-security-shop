import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173, // порт, на котором будет работать React в режиме разработки

    proxy: {
      // Любой запрос начинающийся с /api будет перенаправлен на наш сервер
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      // Запросы к загруженным файлам тоже идут на сервер
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
})
