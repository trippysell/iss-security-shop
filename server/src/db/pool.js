import pg from 'pg'

const { Pool } = pg

// Railway даёт DATABASE_URL — используем его в продакшене
// В разработке используем отдельные переменные DB_HOST, DB_PORT и т.д.
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }, // Railway требует SSL
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 2_000,
    }
  : {
      host:     process.env.DB_HOST,
      port:     parseInt(process.env.DB_PORT),
      database: process.env.DB_NAME,
      user:     process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 2_000,
    }

const pool = new Pool(poolConfig)

// Проверяем соединение при запуске сервера
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Не удалось подключиться к PostgreSQL:', err.message)
    console.error('   Проверьте: запущен ли PostgreSQL, правильный ли пароль в .env')
    process.exit(1) // завершить процесс с кодом ошибки
  }
  release() // вернуть соединение обратно в пул
  console.log('✅ PostgreSQL подключён успешно')
})

export default pool