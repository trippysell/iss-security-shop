// ContactForm — форма обратной связи на главной странице.
// Поля: ФИО, телефон, email + чекбокс согласия.

import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import styles from './ContactForm.module.css'
import { phoneKeyDown } from '../utils/phoneMask'
import { useContactForm } from '../hooks/useContactForm'

export default function ContactForm({ prefilledPhone = '' }) {
  const { form, setForm, consent, setConsent, errors, setErrors, status, loading, handleChange, handleSubmit } =
    useContactForm('Форма на главной')

  // Заполняем телефон из Hero-формы если передан
  useEffect(() => {
    if (prefilledPhone) {
      setForm(prev => ({ ...prev, phone: prefilledPhone }))
    }
  }, [prefilledPhone])

  return (
    // id="contact" — ссылка "Контакты" в шапке и кнопка Hero скроллят сюда
    <section className={styles.section} id="contact">
      <div className={styles.container}>

        <h2 className={styles.heading}>Форма обратной связи</h2>
        <p className={styles.subheading}>Остались вопросы или нужен точный расчёт?</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>

          <div className={styles.fields}>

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

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? 'Отправка...' : 'Отправить'}
            </button>

          </div>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox" checked={consent}
              onChange={e => {
                setConsent(e.target.checked)
                setErrors(prev => ({ ...prev, consent: undefined }))
              }}
            />
            <span>Согласен с <Link to="/privacy" className={styles.privacyLink}>политикой конфиденциальности</Link></span>
          </label>
          {errors.consent && <p className={styles.fieldError}>{errors.consent}</p>}
          {errors.general && <p className={styles.fieldError}>{errors.general}</p>}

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
