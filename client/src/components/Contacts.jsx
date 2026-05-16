// Contacts — страница контактов.
//
// Структура:
//   1. Заголовок + слоган
//   2. Два столбца: левый (Яндекс.Карта) + правый (инфо + форма)
//
// Яндекс.Карта встраивается через <iframe> — без установки пакетов,
// карта полностью интерактивна (можно двигать, зумить, выбирать места).

import { useState } from 'react'
import styles from './Contacts.module.css'
import { formatPhone, phoneKeyDown } from '../utils/phoneMask'

const EMPTY = { full_name: '', phone: '', email: '' }

// Точные координаты: ХМАО-ЮГРА, г. Советский, ул. Югорская 19
// (получены через геокодер OpenStreetMap / Nominatim)
// ll  — центр карты: долгота,широта
// pt  — маркер: долгота,широта,стиль  (pm2rdm = красная точка)
// z   — зум 17 = уровень дома
const MAP_URL =
  'https://yandex.ru/map-widget/v1/' +
  '?ll=63.5473982%2C61.3870277' +
  '&z=17' +
  '&pt=63.5473982%2C61.3870277,pm2rdm' +
  '&l=map' +
  '&lang=ru_RU'

export default function Contacts() {
  const [form,    setForm]    = useState(EMPTY)
  const [consent, setConsent] = useState(false)
  const [errors,  setErrors]  = useState({})
  const [status,  setStatus]  = useState(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    const processed = name === 'phone' ? formatPhone(value) : value
    setForm(prev => ({ ...prev, [name]: processed }))
    setErrors(prev => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!consent) {
      setErrors({ consent: 'Необходимо дать согласие на обработку данных' })
      return
    }
    setLoading(true)
    setStatus(null)
    try {
      const res  = await fetch('/api/contacts', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, source: 'Страница контактов' }),
      })
      const data = await res.json()
      if (!res.ok) {
        const fieldErrors = {}
        if (data.errors) {
          data.errors.forEach(err => { fieldErrors[err.path] = err.msg })
        }
        setErrors(fieldErrors)
        setStatus('error')
        return
      }
      setForm(EMPTY)
      setConsent(false)
      setStatus('success')
    } catch {
      setErrors({ general: 'Не удалось отправить. Проверьте соединение с сервером.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page} id="contact">

      {/* ── ЗАГОЛОВОК + СЛОГАН ── */}
      <div className={styles.top}>
        <h1 className={styles.heading}>Контакты и информация</h1>
        <p className={styles.slogan}>
          Мы рядом — свяжитесь с нами любым удобным способом.<br />
          Ответим в течение рабочего дня и подберём оптимальное решение.
        </p>
      </div>

      {/* ── ОСНОВНОЙ БЛОК: карта + инфо + форма ── */}
      <div className={styles.layout}>

        {/* ══════════════════════════════════════════
            ЛЕВАЯ КОЛОНКА — Яндекс.Карта
            iframe — полностью интерактивна:
            можно двигать, зумить, кликать по местам
            ══════════════════════════════════════════ */}
        <div className={styles.mapWrap}>
          <iframe
            src={MAP_URL}
            className={styles.map}
            title="Карта — ХМАО-ЮГРА, г. Советский, ул. Югорская 19"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* ══════════════════════════════════════════
            ПРАВАЯ КОЛОНКА — контакты + форма
            ══════════════════════════════════════════ */}
        <div className={styles.infoCol}>

          {/* ── БЛОК КОНТАКТНОЙ ИНФОРМАЦИИ ── */}
          <div className={styles.infoBlock}>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Адрес</span>
              <span className={styles.infoValue}>
                ХМАО-ЮГРА, г. Советский,<br />ул. Югорская 19
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Телефон</span>
              <a href="tel:+71231231212" className={styles.infoLink}>+7 346 753-16-73</a>
              <a href="tel:+71231232233" className={styles.infoLink}>+7 922 936-77-77</a>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Email</span>
              <a href="mailto:info@security-company.ru" className={styles.infoLink}>
                info@security-company.ru
              </a>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Режим работы</span>
              <span className={styles.infoValue}>Пн — Пт: 09:00 – 18:00</span>
              <span className={styles.infoValue}>Сб — Вс: Выходной</span>
            </div>

          </div>

          {/* ── РАЗДЕЛИТЕЛЬ ── */}
          <div className={styles.divider} />

          {/* ── ФОРМА ОБРАТНОЙ СВЯЗИ ── */}
          <div className={styles.formBlock}>
            <h3 className={styles.formHeading}>Оставить заявку</h3>
            <p className={styles.formSub}>
              Заполните форму — мы перезвоним и проконсультируем бесплатно
            </p>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>

              <div className={styles.field}>
                <input
                  name="full_name" type="text" placeholder="Имя Фамилия"
                  value={form.full_name} onChange={handleChange}
                  className={errors.full_name ? styles.inputError : styles.input}
                />
                {errors.full_name && <span className={styles.fieldError}>{errors.full_name}</span>}
              </div>

              <div className={styles.field}>
                <input
                  name="phone" type="tel" placeholder="+7 (___) ___-__-__"
                  value={form.phone} onChange={handleChange}
                  onKeyDown={phoneKeyDown} inputMode="numeric" maxLength={18}
                  className={errors.phone ? styles.inputError : styles.input}
                />
                {errors.phone && <span className={styles.fieldError}>{errors.phone}</span>}
              </div>

              <div className={styles.field}>
                <input
                  name="email" type="email" placeholder="Электронная почта"
                  value={form.email} onChange={handleChange}
                  className={errors.email ? styles.inputError : styles.input}
                />
                {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
              </div>

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox" checked={consent}
                  onChange={e => {
                    setConsent(e.target.checked)
                    setErrors(prev => ({ ...prev, consent: undefined }))
                  }}
                />
                <span>Согласие на обработку персональных данных</span>
              </label>
              {errors.consent && <p className={styles.fieldError}>{errors.consent}</p>}
              {errors.general && <p className={styles.fieldError}>{errors.general}</p>}

              <button type="submit" className={styles.btn} disabled={loading}>
                {loading ? 'Отправка...' : 'Отправить заявку'}
              </button>

              {status === 'success' && (
                <p className={styles.success}>
                  Заявка принята! Мы свяжемся с вами в ближайшее время.
                </p>
              )}

            </form>
          </div>

        </div>
      </div>
    </div>
  )
}
