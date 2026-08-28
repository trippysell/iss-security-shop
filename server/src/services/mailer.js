// mailer.js — отправка email через Resend (HTTP API, не блокируется хостингом)
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// onboarding@resend.dev — тестовый sandbox-адрес Resend: письма с него уходят
// ТОЛЬКО на почту владельца аккаунта Resend. Для отправки на любой ящик заказчика
// нужно верифицировать домен в Resend (Dashboard → Domains) и задать
// RESEND_FROM_EMAIL, например: "Заявки ISS <zayavki@iss86.ru>"
const FROM = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'
const TO   = process.env.MAIL_TO

// Экранирует пользовательский ввод перед вставкой в HTML письма —
// без этого текст из формы (имя, источник) шёл в письмо как есть.
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]))
}

// Письмо о заявке — самое важное: если оно не уйдёт, менеджер не узнает о клиенте.
// Пробуем несколько раз с задержкой прежде чем сдаться (транзиентные сбои Resend/сети).
async function sendWithRetry(payload, { attempts = 3, delayMs = 2000 } = {}) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      return await resend.emails.send(payload)
    } catch (err) {
      lastErr = err
      console.error(`⚠️ Resend: попытка ${i + 1}/${attempts} не удалась — ${err.message}`)
      if (i < attempts - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs * (i + 1)))
      }
    }
  }
  throw lastErr
}

export async function sendDailyDigest(contacts, dateLabel) {
  const count = contacts.length

  if (count === 0) {
    await sendWithRetry({
      from:    FROM,
      to:      TO,
      subject: `Заявки за ${dateLabel} — нет новых заявок`,
      text:    `За ${dateLabel} новых заявок не поступало.`,
    })
    console.log(`📭 Дайджест за ${dateLabel}: заявок нет, письмо отправлено.`)
    return
  }

  const rows = contacts.map((c, i) => `
    <tr style="background:${i % 2 === 0 ? '#ffffff' : '#f9f9f9'}">
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${i + 1}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${escapeHtml(c.full_name)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${escapeHtml(c.phone)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${escapeHtml(c.email) || '—'}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#555;">${escapeHtml(c.source) || '—'}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#888;font-size:13px;">
        ${new Date(c.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Yekaterinburg' })}
      </td>
    </tr>
  `).join('')

  const html = `
    <!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif;color:#222;max-width:800px;margin:0 auto;padding:24px">
      <h2 style="margin:0 0 4px;color:#0000FE;">Заявки за ${dateLabel}</h2>
      <p style="margin:0 0 24px;color:#888;">Всего: <strong>${count}</strong></p>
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
        Сформировано автоматически — ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Yekaterinburg' })}
      </p>
    </body></html>
  `

  const text = contacts.map((c, i) =>
    `${i + 1}. ${c.full_name} | ${c.phone} | ${c.email || '—'} | ${c.source || '—'}`
  ).join('\n')

  await sendWithRetry({
    from:    FROM,
    to:      TO,
    subject: `Заявки за ${dateLabel} (${count} шт.)`,
    text:    `Заявки за ${dateLabel}:\n\n${text}`,
    html,
  })

  console.log(`📧 Дайджест за ${dateLabel}: ${count} заявок → ${TO}`)
}

export async function sendNewContactNotification(contact) {
  const time = new Date(contact.created_at).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Asia/Yekaterinburg',
  })

  const safeName   = escapeHtml(contact.full_name)
  const safePhone  = escapeHtml(contact.phone)
  const safeEmail  = escapeHtml(contact.email)
  const safeSource = escapeHtml(contact.source)

  const html = `
    <!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"></head>
    <body style="font-family:Arial,sans-serif;color:#222;max-width:600px;margin:0 auto;padding:24px">
      <h2 style="margin:0 0 20px;color:#0000FE;">🔔 Новая заявка с сайта</h2>
      <table style="width:100%;border-collapse:collapse;font-size:16px;">
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;width:140px;border-bottom:1px solid #eee;">Имя</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Телефон</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">
            <a href="tel:${safePhone}" style="color:#0000FE;">${safePhone}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Email</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">
            <a href="mailto:${safeEmail}" style="color:#0000FE;">${safeEmail || '—'}</a>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;border-bottom:1px solid #eee;">Источник</td>
          <td style="padding:12px 16px;border-bottom:1px solid #eee;">${safeSource || '—'}</td>
        </tr>
        <tr>
          <td style="padding:12px 16px;background:#f5f5f5;font-weight:700;">Время</td>
          <td style="padding:12px 16px;">${time}</td>
        </tr>
      </table>
      <p style="margin:20px 0 0;font-size:13px;color:#aaa;">Заявка #${contact.id}</p>
    </body></html>
  `

  const result = await sendWithRetry({
    from:    FROM,
    to:      TO,
    subject: `🔔 Новая заявка — ${contact.full_name}`,
    text:    `Новая заявка:\n\nИмя: ${contact.full_name}\nТелефон: ${contact.phone}\nEmail: ${contact.email || '—'}\nИсточник: ${contact.source || '—'}\nВремя: ${time}`,
    html,
  })
  if (result.error) {
    console.error(`⚠️ Resend вернул ошибку: ${result.error.message}`)
  } else {
    console.log(`🔔 Уведомление о заявке #${contact.id} отправлено → ${TO}, id письма: ${result.data?.id}`)
  }
}
