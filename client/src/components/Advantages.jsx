// Advantages — блок с большими цифрами и фото.
//
// От 1920px и выше — точная макетная раскладка (position: absolute):
//   Фото:    left=100px,  width=560px, height=640px
//   Цифра:   left=580px   (перекрывает фото на 80px), top = photoTop - 115
//   Текст:   left=680px   (20px от края фото), top = photoTop + 484
//   Item 02 — зеркально через right
//
// Ниже 1920px — обычная grid-раскладка (фото/текст 50/50, без absolute),
// та же, что в блоке "Наши принципы" на странице "О компании" (ValuesBlock).

import { useState, useEffect } from 'react'
import styles from './Advantages.module.css'

const DEFAULT_ITEMS = [
  {
    num: '01',
    title: 'Опыт работы',
    text: 'Работаем в сфере видеонаблюдения более 8 лет. За плечами — десятки успешно реализованных объектов: от частных домов до складских комплексов и офисных центров. Знаем, как сделать надёжно, а не «для галочки».',
    img: '/images/adv1.webp',
    alt: 'Камера видеонаблюдения в ночное время',
    reversed: false,
  },
  {
    num: '02',
    title: 'Гарантия',
    text: 'Даём гарантию на работы до 3 лет. На оборудование — официальная гарантия производителя.',
    img: '/images/adv2.webp',
    alt: 'Кластер камер Hikvision на столбе',
    reversed: true,
  },
  {
    num: '03',
    title: 'Собственные специалисты',
    text: 'Работаем без фрилансеров. В штате — только свои аттестованные специалисты, от проектировщика до пусконаладчика.',
    img: '/images/adv3.webp',
    alt: 'Камера HiWatch у спортивной площадки',
    reversed: false,
  },
]

const DEFAULT_HEADING = 'Преимущества Компании'

// Y-позиции верхнего края фото и высота секции — рассчитаны под 1920px,
// фиксированные (макет показывается только на экранах от этой ширины и выше).
const BASE_PHOTO_TOPS = [240, 620, 1010]
const BASE_HEIGHT = 1850
const MOCKUP_MIN_WIDTH = 1920

export default function Advantages({ items = DEFAULT_ITEMS, heading = DEFAULT_HEADING }) {
  const [isMockup, setIsMockup] = useState(() => window.innerWidth >= MOCKUP_MIN_WIDTH)

  useEffect(() => {
    function onResize() {
      setIsMockup(window.innerWidth >= MOCKUP_MIN_WIDTH)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // ── Ниже 1920px: обычная grid-раскладка, как ValuesBlock на "О компании" ──
  if (!isMockup) {
    return (
      <section className={styles.gridSection}>
        <h2 className={styles.gridHeading}>{heading}</h2>

        <div className={styles.gridList}>
          {items.map(item => (
            <div key={item.num} className={styles.gridItem}>

              {item.reversed ? (
                <>
                  <div className={styles.gridContent}>
                    <span className={styles.gridNum}>{item.num}</span>
                    <h3 className={styles.gridTitle}>{item.title}</h3>
                    <p className={styles.gridDesc}>{item.text}</p>
                  </div>
                  <img src={item.img} alt={item.alt} loading="lazy" className={styles.gridPhoto} />
                </>
              ) : (
                <>
                  <img src={item.img} alt={item.alt} loading="lazy" className={styles.gridPhoto} />
                  <div className={styles.gridContent}>
                    <span className={styles.gridNum}>{item.num}</span>
                    <h3 className={styles.gridTitle}>{item.title}</h3>
                    <p className={styles.gridDesc}>{item.text}</p>
                  </div>
                </>
              )}

            </div>
          ))}
        </div>
      </section>
    )
  }

  // ── От 1920px: точная макетная раскладка ──
  return (
    <section className={styles.section} style={{ height: BASE_HEIGHT }}>

      <h2 className={styles.heading}>{heading}</h2>

      {items.map((item, i) => {
        const photoTop = BASE_PHOTO_TOPS[i]
        const numTop   = photoTop - 115
        const textTop  = photoTop + 484

        return (
          <div key={item.num}>

            <img
              src={item.img}
              alt={item.alt}
              loading="lazy"
              className={`${styles.photo} ${item.reversed ? styles.photoRight : styles.photoLeft}`}
              style={{ top: photoTop }}
            />

            <span
              className={`${styles.num} ${item.reversed ? styles.numRight : styles.numLeft}`}
              style={{ top: numTop }}
            >
              {item.num}
            </span>

            <div
              className={`${styles.textBlock} ${item.reversed ? styles.textRight : styles.textLeft}`}
              style={{ top: textTop }}
            >
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.desc}>{item.text}</p>
            </div>

          </div>
        )
      })}

    </section>
  )
}
