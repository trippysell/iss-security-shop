// ContactForm — форма обратной связи.
// Поля: ФИО, телефон, email + чекбокс согласия.
import { useState, useEffect } from 'react'
import styles from './ContactForm.module.css'
import { formatPhone, phoneKeyDown } from '../utils/phoneMask'

// Начальное пустое состояние формы
const EMPTY = { full_name: '', phone: '', email: '' }

export default function ContactForm({ prefilledPhone = '' }) {
  const [form, setForm]       = useState(EMPTY)
  const [consent, setConsent] = useState(false)  // чекбокс согласия
  const [errors, setErrors]   = useState({})
  const [status, setStatus]   = useState(null)   // 'success' | 'error'
  const [loading, setLoading] = useState(false)


  useEffect(() => {
    if (prefilledPhone) {
      setForm(prev => ({ ...prev, phone: prefilledPhone }))
    }
  }, [prefilledPhone])

  // Для поля phone — применяем маску +7 (XXX) XXX-XX-XX.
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
      // fetch — встроенный в браузер способ делать HTTP-запросы
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'Форма на главной' }),
      })

      const data = await res.json()

      if (!res.ok) {
        // Сервер вернул ошибки валидации — показываем под каждым полем
        const fieldErrors = {}
        if (data.errors) {
          data.errors.forEach(err => {
            fieldErrors[err.path] = err.msg
          })
        }
        setErrors(fieldErrors)
        setStatus('error')
        return
      }

      // Успех! Сбрасываем форму и показываем сообщение
      setForm(EMPTY)
      setConsent(false)
      setStatus('success')

    } catch {
      // Сюда попадаем если сервер недоступен (например не запущен)
      setErrors({ general: 'Не удалось отправить. Проверьте соединение с сервером.' })
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    // id="contact" — ссылка "Контакты" в шапке и кнопка Hero скроллят сюда
    <section className={styles.section} id="contact">
      <div className={styles.container}>

        <h2 className={styles.heading}>Форма обратной связи</h2>
        <p className={styles.subheading}>Остались вопросы или нужен точный расчёт?</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          {/* Строка с тремя полями */}
          <div className={styles.fields}>

            <div className={styles.field}>
              <input
                name="full_name"
                type="text"
                placeholder="Имя Фамилия"
                value={form.full_name}
                onChange={handleChange}
                className={errors.full_name ? styles.inputError : styles.input}
              />
              {errors.full_name && <span className={styles.fieldError}>{errors.full_name}</span>}
            </div>

            <div className={styles.field}>
              <input
                name="phone"
                type="tel"
                placeholder="+7 (___) ___-__-__"
                value={form.phone}
                onChange={handleChange}
                onKeyDown={phoneKeyDown}
                inputMode="numeric"
                maxLength={18}
                className={errors.phone ? styles.inputError : styles.input}
              />
              {errors.phone && <span className={styles.fieldError}>{errors.phone}</span>}
            </div>

            {/* Email — добавлен по запросу */}
            <div className={styles.field}>
              <input
                name="email"
                type="email"
                placeholder="Электронная почта"
                value={form.email}
                onChange={handleChange}
                className={errors.email ? styles.inputError : styles.input}
              />
              {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
            </div>

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? 'Отправка...' : 'Отправить'}
            </button>

          </div>

          {/* Чекбокс согласия */}
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={consent}
              onChange={e => {
                setConsent(e.target.checked)
                setErrors(prev => ({ ...prev, consent: undefined }))
              }}
            />
            <span>Согласие на обработку персональных данных</span>
          </label>
          {errors.consent && <p className={styles.fieldError}>{errors.consent}</p>}

          {/* Общая ошибка (например, сервер недоступен) */}
          {errors.general && <p className={styles.fieldError}>{errors.general}</p>}

          {/* Сообщение об успехе */}
          {status === 'success' && (
            <p className={styles.success}>
              Заявка принята! Мы свяжемся с вами в ближайшее время.
            </p>
          )}

        </form>
      </div>
    </section>
  )
}
