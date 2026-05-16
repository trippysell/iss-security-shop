// Catalog — сетка товаров.
// Данные берутся из src/data/products.js — того же файла что и страница товара.
// Кнопка "Изучить товар" ведёт на /product/:id — на страницу конкретного товара.

import { Link } from 'react-router-dom'
import { PRODUCTS } from '../data/products'
import styles from './Catalog.module.css'

export default function Catalog() {
  return (
    <section className={styles.section}>

      {/* Сетка: 3 колонки, промежутки 20px горизонт / 40px вертикаль */}
      <div className={styles.grid}>

        {PRODUCTS.map(product => (
          <div key={product.id} className={styles.card}>

            {/* Первое фото из галереи или серая заглушка */}
            {product.images?.[0]
              ? <img src={product.images[0]} alt={product.title} className={styles.img} />
              : <div className={styles.img} />
            }

            {/* Нижняя часть карточки: название + кнопка */}
            <div className={styles.info}>
              <h3 className={styles.title}>{product.title}</h3>

              {/* to={`/product/${product.id}`} — ведёт на страницу этого конкретного товара */}
              <Link to={`/product/${product.id}`} className={styles.btn}>
                Изучить товар подробнее
              </Link>
            </div>

          </div>
        ))}

      </div>
    </section>
  )
}
