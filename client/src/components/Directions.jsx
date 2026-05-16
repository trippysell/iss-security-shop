// Directions — блок "Ключевые направления" на главной странице.
// Данные берутся из src/data/directions.js (тот же файл что у страниц направлений).
// Кнопка "Подробнее" ведёт на /direction/:id — отдельную страницу направления.

import { Link } from 'react-router-dom'
import { DIRECTIONS } from '../data/directions'
import styles from './Directions.module.css'

export default function Directions() {
  return (
    <section className={styles.section} id="directions">
      <h2 className={styles.heading}>Ключевые направления</h2>

      <div className={styles.grid}>
        {DIRECTIONS.map(dir => (
          <div key={dir.id} className={styles.card}>

            {/* imgWrap — overflow:hidden чтобы при scale фото не вылезало за границы */}
            <div className={styles.imgWrap}>
              {dir.image
                ? <img src={dir.image} alt={dir.title} className={styles.img} />
                : <div className={styles.img} />
              }
            </div>

            <h3 className={styles.title}>{dir.title}</h3>
            <p className={styles.desc}>{dir.shortDesc}</p>

            {/* Pill-кнопка → страница направления */}
            <Link to={`/direction/${dir.id}`} className={styles.btn}>
              Подробнее
            </Link>

          </div>
        ))}
      </div>
    </section>
  )
}
