// Contacts — страница контактов.
//
// Структура:
//   1. Заголовок + слоган
//   2. Два столбца: левый (Яндекс.Карта) + правый (инфо + форма)
//
// Яндекс.Карта встраивается через <iframe> — без установки пакетов,
// карта полностью интерактивна (можно двигать, зумить, выбирать места).

import { Link } from 'react-router-dom'
import styles from './Contacts.module.css'
import { phoneKeyDown } from '../utils/phoneMask'
import { useContactForm } from '../hooks/useContactForm'

// Точные координаты: ХМАО-ЮГРА, г. Советский, ул. Югорская 19
const MAP_URL =
  'https://yandex.ru/map-widget/v1/' +
  '?ll=63.5473982%2C61.3870277' +
  '&z=17' +
  '&pt=63.5473982%2C61.3870277,pm2rdm' +
  '&l=map' +
  '&lang=ru_RU'

export default function Contacts() {
  const { form, consent, setConsent, errors, setErrors, status, loading, handleChange, handleSubmit } =
    useContactForm('Страница контактов')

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

        {/* ЛЕВАЯ КОЛОНКА — Яндекс.Карта */}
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

        {/* ПРАВАЯ КОЛОНКА — контакты + форма */}
        <div className={styles.infoCol}>

          <div className={styles.infoBlock}>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Адрес</span>
              <span className={styles.infoValue}>
                ХМАО-ЮГРА, г. Советский,<br />ул. Югорская 19
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Телефон</span>
              <a href="tel:+73467531673" className={styles.infoLink}>+7 346 753-16-73</a>
              <a href="tel:+79229367777" className={styles.infoLink}>+7 922 936-77-77</a>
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

          <div className={styles.divider} />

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
                <span>Согласен с <Link to="/privacy" style={{ color: 'var(--color-accent)', textDecoration: 'underline' }}>политикой конфиденциальности</Link></span>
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
