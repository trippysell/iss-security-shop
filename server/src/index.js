// Эта строка должна быть первой — она загружает переменные из .env
import 'dotenv/config'

import express         from 'express'
import compression     from 'compression'
import cookieParser    from 'cookie-parser'
import cors            from 'cors'
import helmet          from 'helmet'
import nodemailer      from 'nodemailer'
import path            from 'path'
import { fileURLToPath } from 'url'

import './db/pool.js'
import { query as dbQuery }                          from './db/query.js'
import contactsRoutes                                from './routes/contacts.js'
import { startScheduler }                            from './services/scheduler.js'
import { sendDailyDigest }                           from './services/mailer.js'

const app  = express()
const PORT = process.env.PORT || 3000

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)


// Gzip-сжатие всех ответов — HTML/CSS/JS становится в 3-5 раз меньше
app.use(compression())

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'", "'unsafe-inline'"],
      styleSrc:    ["'self'", "'unsafe-inline'"],
      imgSrc:      ["'self'", 'data:', 'https:', 'blob:'],
      fontSrc:     ["'self'", 'data:'],
      frameSrc:    ["'self'", 'https://yandex.ru', 'https://*.yandex.ru', 'https://*.yandex.net'],
      connectSrc:  ["'self'"],
    },
  },
}))

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? true   // в продакшене фронт и бэк на одном домене — CORS не нужен
    : 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}))

app.use(express.json())
app.use(cookieParser())
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')))

// ──────────────────────────────────────────────────────
// РОУТЫ
// ──────────────────────────────────────────────────────
app.use('/api/contacts', contactsRoutes)

// ── Диагностика SMTP: http://localhost:3000/api/mail-check ──
app.get('/api/mail-check', async (req, res) => {
  const info = {
    MAIL_HOST: process.env.MAIL_HOST || '❌ не задан',
    MAIL_PORT: process.env.MAIL_PORT || '❌ не задан',
    MAIL_USER: process.env.MAIL_USER || '❌ не задан',
    MAIL_PASS: process.env.MAIL_PASS
      ? `✅ задан (${process.env.MAIL_PASS.length} символов)`
      : '❌ не задан',
    MAIL_TO: process.env.MAIL_TO || '❌ не задан',
  }
  try {
    const t = nodemailer.createTransport({
      host:   process.env.MAIL_HOST,
      port:   parseInt(process.env.MAIL_PORT) || 465,
      secure: (parseInt(process.env.MAIL_PORT) || 465) === 465,
      auth:   { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
    })
    await t.verify()
    res.json({ ok: true, message: 'SMTP подключён успешно ✅', config: info })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message, config: info })
  }
})

// ── Тестовый дайджест: http://localhost:3000/api/test-digest ──
app.get('/api/test-digest', async (req, res) => {
  try {
    const result = await dbQuery(`
      SELECT id, full_name, phone, email, created_at
      FROM contacts
      WHERE created_at >= CURRENT_DATE
      ORDER BY created_at ASC
    `)
    const dateLabel = new Date().toLocaleDateString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    })
    await sendDailyDigest(result.rows, dateLabel)
    res.json({ ok: true, sent: result.rows.length, to: process.env.MAIL_TO })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── Проверка сервера ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Сервер работает', timestamp: new Date().toISOString() })
})

// ──────────────────────────────────────────────────────
// ПРОДАКШЕН: раздаём собранный React
// ──────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../../client/dist')
  // Кэш на 1 год для хэшированных ассетов (JS/CSS/изображения)
  app.use(express.static(distPath, {
    maxAge: '1y',
    immutable: true,
    setHeaders(res, filePath) {
      // index.html не кэшируем — браузер должен видеть свежую версию
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache')
      }
    },
  }))
  // Все не-API маршруты → React Router
  app.get('/{*path}', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// ──────────────────────────────────────────────────────
// ОБРАБОТКА ОШИБОК
// ──────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.url} не найден` })
})

app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err.stack)
  const status = err.status || err.statusCode || 500
  res.status(status).json({ error: err.message || 'Внутренняя ошибка сервера' })
})

// ──────────────────────────────────────────────────────
// ЗАПУСК
// ──────────────────────────────────────────────────────
// Запускаем миграцию, потом стартуем сервер
async function start() {
  try {
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS contacts (
        id         SERIAL PRIMARY KEY,
        full_name  VARCHAR(255) NOT NULL,
        phone      VARCHAR(20)  NOT NULL,
        email      VARCHAR(255) NOT NULL,
        source     VARCHAR(255),
        created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
      )
    `)
    await dbQuery(`ALTER TABLE contacts ADD COLUMN IF NOT EXISTS source VARCHAR(255)`)
    console.log('✅ Таблица contacts готова')
  } catch (err) {
    console.error('⚠️ Миграция не выполнена:', err.message)
  }

  app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен: http://localhost:${PORT}`)
    console.log(`   Режим: ${process.env.NODE_ENV}`)
    startScheduler()
  })
}

start()
