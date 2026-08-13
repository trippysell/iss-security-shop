// Эта строка должна быть первой — она загружает переменные из .env
import 'dotenv/config'

import express         from 'express'
import compression     from 'compression'
import cookieParser    from 'cookie-parser'
import cors            from 'cors'
import helmet          from 'helmet'
import path            from 'path'
import { fileURLToPath } from 'url'

import './db/pool.js'
import { query as dbQuery }                          from './db/query.js'
import contactsRoutes                                from './routes/contacts.js'
import { startScheduler }                            from './services/scheduler.js'
import { sendDailyDigest }                           from './services/mailer.js'

const app  = express()
const PORT = process.env.PORT || 3000

// За приложением стоит Caddy (реверс-прокси) — без этого Express видит
// внутренний IP Caddy вместо реального IP посетителя, и rate-limit на
// /api/contacts считается общим на всех сразу, а не по IP каждого отдельно.
app.set('trust proxy', 1)

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)


// Gzip-сжатие всех ответов — HTML/CSS/JS становится в 3-5 раз меньше
app.use(compression())

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      // В index.html нет инлайн-скриптов (только <script type="module" src="...">) —
      // 'unsafe-inline' здесь не нужен и только ослабляет защиту от XSS.
      scriptSrc:   ["'self'"],
      styleSrc:    ["'self'", "'unsafe-inline'"],
      imgSrc:      ["'self'", 'data:', 'https:', 'blob:'],
      fontSrc:     ["'self'", 'data:'],
      frameSrc:    ["'self'", 'https://yandex.ru', 'https://*.yandex.ru', 'https://*.yandex.net'],
      connectSrc:  ["'self'"],
    },
  },
}))

// Куки на сервере нигде не читаются и не устанавливаются (cookie-parser
// подключён, но не используется) — credentials здесь не нужны в принципе.
// origin: true отражал бы обратно ЛЮБОЙ Origin — в проде фронт и бэк и так
// на одном домене, поэтому явный allow-list безопаснее permissive-варианта.
const allowedOrigins = process.env.DOMAIN
  ? [`https://${process.env.DOMAIN}`, `https://www.${process.env.DOMAIN}`]
  : []

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? allowedOrigins
    : 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}))

app.use(express.json())
app.use(cookieParser())

// ──────────────────────────────────────────────────────
// РОУТЫ
// ──────────────────────────────────────────────────────
app.use('/api/contacts', contactsRoutes)

// ── Тестовый дайджест (только для локальной разработки — не доступен на проде) ──
// http://localhost:3000/api/test-digest
if (process.env.NODE_ENV !== 'production') {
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
}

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
