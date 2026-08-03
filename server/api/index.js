// api/index.js — точка входа ТОЛЬКО для Vercel (serverless).
//
// Это НЕ замена server/src/index.js — тот файл остаётся боевым для
// деплоя на VPS через Docker Compose (Caddy + постоянный процесс + cron).
// Здесь — облегчённая версия для быстрого демо-показа на Vercel:
//   • нет app.listen() — Vercel сам управляет HTTP-слоем
//   • нет node-cron дайджеста — в serverless нет постоянного процесса,
//     планировщик там просто не будет работать
//   • нет debug-роутов — они и на проде были не нужны
//
// Схема БД создаётся лениво при первом запросе к тёплому инстансу
// (idempotent CREATE TABLE IF NOT EXISTS), а не заранее через миграцию.

import 'dotenv/config'
import express      from 'express'
import compression  from 'compression'
import cookieParser from 'cookie-parser'
import cors         from 'cors'
import helmet       from 'helmet'

import '../src/db/pool.js'
import { query as dbQuery } from '../src/db/query.js'
import contactsRoutes       from '../src/routes/contacts.js'

const app = express()

app.use(compression())

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'"],
      styleSrc:    ["'self'", "'unsafe-inline'"],
      imgSrc:      ["'self'", 'data:', 'https:', 'blob:'],
      fontSrc:     ["'self'", 'data:'],
      frameSrc:    ["'self'", 'https://yandex.ru', 'https://*.yandex.ru', 'https://*.yandex.net'],
      connectSrc:  ["'self'"],
    },
  },
}))

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use(cookieParser())

// Ленивая инициализация схемы — один раз на тёплый инстанс функции,
// не на каждый запрос (переменная живёт между вызовами, пока инстанс тёплый).
let schemaReady = null
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = dbQuery(`
      CREATE TABLE IF NOT EXISTS contacts (
        id         SERIAL PRIMARY KEY,
        full_name  VARCHAR(255) NOT NULL,
        phone      VARCHAR(20)  NOT NULL,
        email      VARCHAR(255) NOT NULL,
        source     VARCHAR(255),
        created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
      )
    `).catch(err => {
      schemaReady = null // разрешаем попробовать снова на следующем запросе
      throw err
    })
  }
  return schemaReady
}

app.use(async (req, res, next) => {
  try {
    await ensureSchema()
    next()
  } catch (err) {
    console.error('❌ Не удалось подготовить схему БД:', err.message)
    res.status(500).json({ error: 'База данных недоступна' })
  }
})

app.use('/api/contacts', contactsRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Сервер работает (Vercel demo)', timestamp: new Date().toISOString() })
})

app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.url} не найден` })
})

app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err.stack)
  const status = err.status || err.statusCode || 500
  res.status(status).json({ error: err.message || 'Внутренняя ошибка сервера' })
})

export default app
