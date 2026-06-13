// mailer.js — отправка email через Resend (HTTP API, работает на Railway)
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM   = 'onboarding@resend.dev'
const TO     = process.env.MAIL_TO

export async function sendDailyDigest(contacts, dateLabel) {
  const count = contacts.length

  if (count === 0) {
    await resend.emails.send({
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
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.full_name}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.phone}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;">${c.email || '—'}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#555;">${c.source || '—'}</td>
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

  await resend.emails.send({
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

  const html = `
    <!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"></head>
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
      <p style="margin:20px 0 0;font-size:13px;color:#aaa;">Заявка #${contact.id}</p>
    </body></html>
  `

  await resend.emails.send({
    from:    FROM,
    to:      TO,
    subject: `🔔 Новая заявка — ${contact.full_name}`,
    text:    `Новая заявка:\n\nИмя: ${contact.full_name}\nТелефон: ${contact.phone}\nEmail: ${contact.email || '—'}\nИсточник: ${contact.source || '—'}\nВремя: ${time}`,
    html,
  })

  console.log(`🔔 Уведомление о заявке #${contact.id} отправлено → ${TO}`)
}
