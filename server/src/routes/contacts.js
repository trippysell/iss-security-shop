import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { query } from '../db/query.js'
import { sendNewContactNotification } from '../services/mailer.js'

const router = Router()

const validate = [
  body('full_name')
    .trim()
    .notEmpty().withMessage('ФИО обязательно')
    .isLength({ max: 255 }).withMessage('ФИО слишком длинное'),

  body('phone')
    .trim()
    .notEmpty().withMessage('Телефон обязателен')
    .matches(/^\+?[\d\s\-()]{7,20}$/).withMessage('Некорректный номер телефона'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email обязателен')
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail(),

  body('source')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('Источник слишком длинный'),
]

// POST /api/contacts — сохранить заявку
router.post('/', validate, async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() })
  }

  const { full_name, phone, email, source } = req.body

  const result = await query(
    `INSERT INTO contacts (full_name, phone, email, source)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, phone, email, source, created_at`,
    [full_name, phone, email, source || null]
  )

  const contact = result.rows[0]

  // Отправляем мгновенное уведомление на почту администратора.
  // Запускаем без await — не задерживаем ответ клиенту если почта тормозит.
  sendNewContactNotification(contact).catch(err =>
    console.error('⚠️ Не удалось отправить уведомление о заявке:', err.message)
  )

  res.status(201).json({ contact })
})

export default router
