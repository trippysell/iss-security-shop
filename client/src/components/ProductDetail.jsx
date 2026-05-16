// ProductDetail — страница отдельного товара.
//
// useParams() — хук React Router, читает :id из URL (/product/3 → id = "3").
// По этому id находим товар в массиве PRODUCTS из файла данных.
//
// Левая колонка: большое фото + 5 миниатюр (все с синей обводкой).
// Правая колонка: название, текст вместо цены, описание, форма заявки.

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import styles from './ProductDetail.module.css'
import { formatPhone, phoneKeyDown } from '../utils/phoneMask'

const EMPTY = { full_name: '', phone: '', email: '' }

export default function ProductDetail() {
  // useParams читает параметры из URL.
  // Если адрес /product/2, то params.id === "2"
  const { id } = useParams()

  // Ищем товар в массиве. Number(id) превращает строку "2" в число 2.
  const product = PRODUCTS.find(p => p.id === Number(id))

  // Если товар не найден — показываем заглушку
  if (!product) {
    return (
      <section className={styles.section}>
        <h2 style={{ fontFamily: 'var(--font-main)', fontSize: 32 }}>
          Товар не найден
        </h2>
        <Link to="/catalog" style={{ color: 'var(--color-accent)' }}>
          ← Вернуться в каталог
        </Link>
      </section>
    )
  }

  return <ProductContent product={product} />
}

// Вынесли контент в отдельный компонент чтобы не усложнять ProductDetail
function ProductContent({ product }) {
  const [activeThumb, setActiveThumb] = useState(0)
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
        body:    JSON.stringify({ ...form, source: `Товар: ${product.title}` }),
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
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={styles.section}>

      {/* Ссылка "назад в каталог" */}
      <Link to="/catalog" className={styles.backLink}>
        ← Вернуться в каталог
      </Link>

      <div className={styles.layout}>

        <div className={styles.gallery}>

          {/* Главное фото — показывает активный thumb */}
          {product.images?.[activeThumb]
            ? <img
                src={product.images[activeThumb]}
                alt={`${product.title} — фото ${activeThumb + 1}`}
                className={styles.mainPhoto}
              />
            : <div className={styles.mainPhoto} />
          }

          {/* Миниатюры — только реальные фото, без заглушек */}
          {product.images && product.images.length > 1 && (
            <div className={styles.thumbs}>
              {product.images.map((src, i) => (
                <button
                  key={i}
                  className={`${styles.thumb} ${activeThumb === i ? styles.thumbActive : ''}`}
                  onClick={() => setActiveThumb(i)}
                  aria-label={`Фото ${i + 1}`}
                >
                  <img src={src} alt={`Миниатюра ${i + 1}`} className={styles.thumbImg} />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* ══════════════════════════════════════════
            ПРАВАЯ КОЛОНКА — инфо + форма
            ══════════════════════════════════════════ */}
        <div className={styles.info}>

          {/* Название товара: Zapus Sans 32px bold */}
          <h1 className={styles.title}>{product.title}</h1>

          {/* Вместо ценника: Zapus Sans 32px weight 400 */}
          <p className={styles.contactHint}>
            Для оформления товара оставьте ваши контактные данные
          </p>

          {/* Описание товара: Jost 18px */}
          <div className={styles.descBlock}>
            <h3 className={styles.descHeading}>Информация</h3>
            {product.description.map((para, i) => (
              <p key={i} className={styles.desc}>{para}</p>
            ))}
          </div>

          {/* ── ФОРМА ЗАЯВКИ ── */}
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
    </section>
  )
}
