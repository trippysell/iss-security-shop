// scheduler.js — планировщик задач (node-cron).
//
// Запускает задачу каждый день в 17:00 по московскому времени:
//   1. Берёт из БД все заявки за сегодня (с 00:00 до текущего момента)
//   2. Отправляет дайджест на почту администратора
//
// Формат cron-строки: 'секунды минуты часы день месяц деньнедели'
//   '0 0 17 * * *' = каждый день ровно в 17:00:00

import cron from 'node-cron'
import { query } from '../db/query.js'
import { sendDailyDigest } from './mailer.js'

// ── Вспомогательная: форматирует дату в "ДД.ММ.ГГГГ" ──
function formatDate(date) {
  return date.toLocaleDateString('ru-RU', {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
    timeZone: 'Asia/Yekaterinburg',
  })
}

// ── Основная функция дайджеста ──
async function runDailyDigest() {
  const now = new Date()
  const dateLabel = formatDate(now)

  console.log(`⏰ Запуск дневного дайджеста [${now.toLocaleString('ru-RU', { timeZone: 'Asia/Yekaterinburg' })}]`)

  try {
    // Выбираем все заявки созданные сегодня (с 00:00:00 до конца дня)
    const result = await query(`
      SELECT id, full_name, phone, email, created_at
      FROM contacts
      WHERE created_at >= CURRENT_DATE
        AND created_at <  CURRENT_DATE + INTERVAL '1 day'
      ORDER BY created_at ASC
    `)

    await sendDailyDigest(result.rows, dateLabel)

  } catch (err) {
    console.error('❌ Ошибка при отправке дайджеста:', err.message)
  }
}

// ── Регистрируем задачу в планировщике ──
export function startScheduler() {
  // '0 0 17 * * *' — каждый день в 17:00:00
  // timezone — московское время (UTC+3)
  cron.schedule('0 0 17 * * *', runDailyDigest, {
    timezone: 'Europe/Moscow',
  })

  console.log('🕔 Планировщик запущен — дайджест будет отправляться ежедневно в 17:00 МСК')
}
