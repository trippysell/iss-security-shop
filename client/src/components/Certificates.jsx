// Certificates — страница сертификатов и лицензий.
//
// Каждая карточка:
//   • Фото сертификата (портретный формат, синяя обводка)
//   • Название сертификата        — Zapus Sans 24px bold
//   • Кем выдан + год             — Jost 14px, приглушённый цвет
//   • Описание                    — Jost 16px

import styles from './Certificates.module.css'

// ЗАГЛУШКА: реальные сканы сертификатов/лицензий ещё не получены от заказчика.
// Как заполнить после получения документов:
// заполнить массив CERTS объектами вида
// { id, img: '/images/certN.jpg', title, issuer, year, desc }
// и вернуть блок с сеткой карточек ниже (сейчас показывается placeholder).
const CERTS = []

export default function Certificates() {
  return (
    <section className={styles.section}>

      {/* Заголовок */}
      <h1 className={styles.heading}>Сертификаты и лицензии</h1>

      {/* Подзаголовок */}
      <p className={styles.sub}>
        Наша компания имеет все необходимые допуски и подтверждения квалификации
        для работы с объектами любой сложности
      </p>

      {CERTS.length > 0 ? (
        <div className={styles.grid}>
          {CERTS.map(cert => (
            <div key={cert.id} className={styles.card}>

              {/* Фото сертификата с синей обводкой */}
              <div className={styles.imgWrap}>
                <img src={cert.img} alt={cert.title} loading="lazy" className={styles.img} />
              </div>

              {/* Информация о сертификате */}
              <div className={styles.info}>

                <h3 className={styles.title}>{cert.title}</h3>

                <div className={styles.meta}>
                  <span className={styles.issuer}>{cert.issuer}</span>
                  <span className={styles.year}>{cert.year}</span>
                </div>

                <p className={styles.desc}>{cert.desc}</p>

              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.placeholder}>
          <p>Документы находятся в оформлении и будут опубликованы на этой странице в ближайшее время.</p>
          <p>Уточнить наличие лицензий и сертификатов можно по телефону <a href="tel:+73467531673">+7 (346) 753-16-73</a>.</p>
        </div>
      )}

    </section>
  )
}
