// DirectionDetail — страница одного направления.
//
// Структура:
//   1. Hero — название + развёрнутое описание + фото
//   2. Что мы делаем — список работ
//   3. Системы — сетка карточек с применяемым оборудованием
//   4. CTA — форма заявки

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { DIRECTIONS } from '../data/directions'
import styles from './DirectionDetail.module.css'
import { formatPhone, phoneKeyDown } from '../utils/phoneMask'

const EMPTY = { full_name: '', phone: '', email: '' }

export default function DirectionDetail() {
  const { id } = useParams()
  const direction = DIRECTIONS.find(d => d.id === Number(id))

  if (!direction) {
    return (
      <section className={styles.notFound}>
        <h2>Направление не найдено</h2>
        <Link to="/" className={styles.backLink}>← На главную</Link>
      </section>
    )
  }

  return <DirectionContent direction={direction} />
}

function DirectionContent({ direction }) {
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
    if (!consent) { setErrors({ consent: 'Необходимо дать согласие' }); return }
    setLoading(true); setStatus(null)
    try {
      const res  = await fetch('/api/contacts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: `Направление: ${direction.title}` }),
      })
      const data = await res.json()
      if (!res.ok) {
        const fe = {}
        data.errors?.forEach(err => { fe[err.path] = err.msg })
        setErrors(fe); setStatus('error'); return
      }
      setForm(EMPTY); setConsent(false); setStatus('success')
    } catch {
      setErrors({ general: 'Не удалось отправить. Проверьте соединение с сервером.' })
    } finally { setLoading(false) }
  }

  return (
    <>
      {/* ══════════════════════════════════════════════
          БЛОК 1 — HERO: название + описание + фото
          ══════════════════════════════════════════════ */}
      <section className={styles.hero}>

        <Link to="/#directions" className={styles.backLink}>
          ← Все направления
        </Link>

        <div className={styles.heroLayout}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>{direction.title}</h1>
            <p className={styles.heroDesc}>{direction.fullDesc}</p>
          </div>
          {direction.heroImage
            ? <img src={direction.heroImage} alt={direction.title} className={styles.heroPhoto} />
            : <div className={styles.heroPhoto} />
          }
        </div>

      </section>

      {/* ══════════════════════════════════════════════
          БЛОК 2 — ЧТО МЫ ДЕЛАЕМ
          ══════════════════════════════════════════════ */}
      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>Что мы делаем</h2>
        <ul className={styles.workList}>
          {direction.whatWeDo.map((item, i) => (
            <li key={i} className={styles.workItem}>
              <span className={styles.workNum}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.workText}>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ══════════════════════════════════════════════
          БЛОК 3 — ПРИМЕНЯЕМЫЕ СИСТЕМЫ
          ══════════════════════════════════════════════ */}
      <section className={`${styles.section} ${styles.sectionGray}`}>
        <h2 className={styles.sectionHeading}>Применяемые системы и оборудование</h2>
        <div className={styles.systemsGrid}>
          {direction.systems.map((sys, i) => (
            <div key={i} className={styles.systemCard}>
              {sys.image
                ? <img src={sys.image} alt={sys.name} className={styles.systemPhoto} />
                : <div className={styles.systemPhoto} />
              }
              <h3 className={styles.systemName}>{sys.name}</h3>
              <p className={styles.systemDesc}>{sys.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          БЛОК 4 — ФОРМА ЗАЯВКИ
          ══════════════════════════════════════════════ */}
      <section className={styles.section}>
        <div className={styles.ctaLayout}>

          <div className={styles.ctaText}>
            <h2 className={styles.ctaHeading}>Нужна консультация?</h2>
            <p className={styles.ctaDesc}>
              Оставьте заявку — наш инженер свяжется с вами, ответит на вопросы
              и рассчитает стоимость под ваш объект бесплатно.
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>

            <div className={styles.field}>
              <input name="full_name" type="text" placeholder="Имя Фамилия"
                value={form.full_name} onChange={handleChange}
                className={errors.full_name ? styles.inputError : styles.input} />
              {errors.full_name && <span className={styles.fieldError}>{errors.full_name}</span>}
            </div>

            <div className={styles.field}>
              <input name="phone" type="tel" placeholder="+7 (___) ___-__-__"
                value={form.phone} onChange={handleChange}
                onKeyDown={phoneKeyDown} inputMode="numeric" maxLength={18}
                className={errors.phone ? styles.inputError : styles.input} />
              {errors.phone && <span className={styles.fieldError}>{errors.phone}</span>}
            </div>

            <div className={styles.field}>
              <input name="email" type="email" placeholder="Электронная почта"
                value={form.email} onChange={handleChange}
                className={errors.email ? styles.inputError : styles.input} />
              {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
            </div>

            <label className={styles.checkboxLabel}>
              <input type="checkbox" checked={consent}
                onChange={e => { setConsent(e.target.checked); setErrors(p => ({ ...p, consent: undefined })) }} />
              <span>Согласие на обработку персональных данных</span>
            </label>
            {errors.consent && <p className={styles.fieldError}>{errors.consent}</p>}
            {errors.general && <p className={styles.fieldError}>{errors.general}</p>}

            <button type="submit" className={styles.btn} disabled={loading}>
              {loading ? 'Отправка...' : 'Отправить заявку'}
            </button>

            {status === 'success' && (
              <p className={styles.success}>Заявка принята! Мы свяжемся с вами в ближайшее время.</p>
            )}

          </form>
        </div>
      </section>
    </>
  )
}
