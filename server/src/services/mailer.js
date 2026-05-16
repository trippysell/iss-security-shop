// mailer.js — сервис отправки email через nodemailer.
//
// Читает настройки из переменных окружения (.env):
//   MAIL_HOST     — SMTP-сервер  (smtp.mail.ru / smtp.gmail.com / smtp.yandex.ru)
//   MAIL_PORT     — порт          (465 для SSL, 587 для TLS)
//   MAIL_USER     — логин (адрес отправителя)
//   MAIL_PASS     — пароль приложения (НЕ основной пароль от почты!)
//   MAIL_TO       — адрес получателя (администратор)

import nodemailer from 'nodemailer'

// Создаём транспорт один раз при загрузке модуля — переиспользуем для всех писем
const transporter = nodemailer.createTransport({
  host:   process.env.MAIL_HOST,
  port:   parseInt(process.env.MAIL_PORT) || 465,
  secure: (parseInt(process.env.MAIL_PORT) || 465) === 465, // true для 465, false для 587
  family: 4, // принудительно IPv4 (Railway не поддерживает IPv6)
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
})

/**
 * @param {Array} contacts — массив строк из таблицы contacts
 * @param {string} dateLabel — строка вида "07.05.2026" для темы письма
 */
export async function sendDailyDigest(contacts, dateLabel) {
  const count = contacts.length

  if (count === 0) {
    await transporter.sendMail({
      from:    `"Сайт безопасности" <${process.env.MAIL_USER}>`,
      to:      process.env.MAIL_TO,
      subject: `Заявки за ${dateLabel} — нет новых заявок`,
      text:    `За ${dateLabel} новых заявок не поступало.`,
    })
    console.log(`📭 Дайджест за ${dateLabel}: заявок нет, письмо отправлено.`)
    return
  }

  // ── Формируем HTML-тело письма ──
  const rows = contacts.map((c, i) => `
    <tr style="background:${i % 2 === 0 ? '#ffffff' : '#f9f9f9'}">
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${i + 1}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.full_name}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.phone}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.email || '—'}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#555;">${c.source || '—'}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#888;font-size:13px;">
        ${new Date(c.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
      </td>
    </tr>
  `).join('')

  const html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif;color:#222;max-width:800px;margin:0 auto;padding:24px">

      <h2 style="margin:0 0 4px;color:#0000FE;">Заявки за ${dateLabel}</h2>
      <p style="margin:0 0 24px;color:#888;">Всего поступило: <strong>${count}</strong></p>

      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <thead>
          <tr style="background:#0000FE;color:#fff;">
            <th style="padding:10px 14px;text-align:left;">№</th>
            <th style="padding:10px 14px;text-align:left;">Имя</th>
            <th style="padding:10px 14px;text-align:left;">Телефон</th>
            <th style="padding:10px 14px;text-align:left;">Email</th>
            <th style="padding:10px 14px;text-align:left;">Источник</th>
            <th style="padding:10px 14px;text-align:left;">Время</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <p style="margin:24px 0 0;font-size:13px;color:#aaa;">
        Письмо сформировано автоматически — ${new Date().toLocaleString('ru-RU')}
      </p>

    </body>
    </html>
  `

  // ── Текстовая версия (для почтовых клиентов без HTML) ──
  const text = contacts.map((c, i) =>
    `${i + 1}. ${c.full_name} | ${c.phone} | ${c.email || '—'} | ${c.source || '—'} | ` +
    new Date(c.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  ).join('\n')

  await transporter.sendMail({
    from:    `"Сайт безопасности" <${process.env.MAIL_USER}>`,
    to:      process.env.MAIL_TO,
    subject: `Заявки за ${dateLabel} (${count} шт.)`,
    text:    `Заявки за ${dateLabel}:\n\n${text}`,
    html,
  })

  console.log(`📧 Дайджест за ${dateLabel}: отправлено ${count} заявок → ${process.env.MAIL_TO}`)
}

/**
 * Мгновенное уведомление — отправляется сразу при новой заявке.
 * @param {Object} contact — { id, full_name, phone, email, created_at }
 */
export async function sendNewContactNotification(contact) {
  const time = new Date(contact.created_at).toLocaleString('ru-RU', {
    day:    '2-digit',
    month:  '2-digit',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  })

  const html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif;color:#222;max-width:600px;margin:0 auto;padding:24px">

      <h2 style="margin:0 0 20px;color:#0000FE;">🔔 Новая заявка с сайта</h2>

      <table style="width:100%;border-collapse:collapse;font-size:16px;">
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;width:140px;border-bottom:1px solid #eee;">Имя</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">${contact.full_name}</td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Телефон</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">
            <a href="tel:${contact.phone}" style="color:#0000FE;">${contact.phone}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Email</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">
            <a href="mailto:${contact.email}" style="color:#0000FE;">${contact.email || '—'}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Источник</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">${contact.source || '—'}</td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;">Время</td>
          <td style="padding:12px 16px;">${time}</td>
        </tr>
      </table>

      <p style="margin:20px 0 0;font-size:13px;color:#aaa;">
        Заявка #${contact.id} — получена автоматически с сайта
      </p>

    </body>
    </html>
  `

  await transporter.sendMail({
    from:    `"Сайт безопасности" <${process.env.MAIL_USER}>`,
    to:      process.env.MAIL_TO,
    subject: `🔔 Новая заявка — ${contact.full_name}`,
    text:    `Новая заявка с сайта:\n\nИмя: ${contact.full_name}\nТелефон: ${contact.phone}\nEmail: ${contact.email || '—'}\nИсточник: ${contact.source || '—'}\nВремя: ${time}`,
    html,
  })

  console.log(`🔔 Уведомление о заявке #${contact.id} отправлено → ${process.env.MAIL_TO}`)
}
