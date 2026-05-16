import 'dotenv/config'
import pool from './pool.js'

const createTable = `
  CREATE TABLE IF NOT EXISTS contacts (
    id         SERIAL PRIMARY KEY,
    full_name  VARCHAR(255) NOT NULL,
    phone      VARCHAR(20)  NOT NULL,
    email      VARCHAR(255) NOT NULL,
    source     VARCHAR(255),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
  );
`

const addSourceColumn = `
  ALTER TABLE contacts
  ADD COLUMN IF NOT EXISTS source VARCHAR(255);
`

try {
  await pool.query(createTable)
  await pool.query(addSourceColumn)
  console.log('✅ Таблица contacts создана / обновлена (колонка source добавлена)')
} catch (err) {
  console.error('❌ Ошибка миграции:', err.message)
  process.exit(1)
} finally {
  await pool.end()
}
