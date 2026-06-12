// ProductDetail — страница отдельного товара.
//
// Левая колонка: большое фото + миниатюры (все с синей обводкой).
// Правая колонка: название, подсказка, описание, форма заявки.

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import { PRODUCTS } from '../data/products'
import styles from './ProductDetail.module.css'
import { phoneKeyDown } from '../utils/phoneMask'
import { useContactForm } from '../hooks/useContactForm'

export default function ProductDetail() {
  const { id } = useParams()
  const product = PRODUCTS.find(p => p.id === Number(id))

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

function ProductContent({ product }) {
  const [activeThumb, setActiveThumb] = useState(0)
  const { form, consent, setConsent, errors, setErrors, status, loading, handleChange, handleSubmit } =
    useContactForm(`Товар: ${product.title}`)

  return (
    <section className={styles.section}>

      <Link to="/catalog" className={styles.backLink}>
        ← Вернуться в каталог
      </Link>

      <div className={styles.layout}>

        {/* ГАЛЕРЕЯ */}
        <div className={styles.gallery}>

          {product.images?.[activeThumb]
            ? <img
                src={product.images[activeThumb]}
                alt={`${product.title} — фото ${activeThumb + 1}`}
                className={styles.mainPhoto}
              />
            : <div className={styles.mainPhoto} />
          }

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

        {/* ПРАВАЯ КОЛОНКА — инфо + форма */}
        <div className={styles.info}>

          <h1 className={styles.title}>{product.title}</h1>

          <p className={styles.contactHint}>
            Для оформления товара оставьте ваши контактные данные
          </p>

          <div className={styles.descBlock}>
            <h3 className={styles.descHeading}>Информация</h3>
            {product.description.map((para, i) => (
              <p key={i} className={styles.desc}>{para}</p>
            ))}
          </div>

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
    </section>
  )
}
