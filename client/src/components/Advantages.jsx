// Advantages — блок с большими цифрами и фото.
//
// Расчёт позиций (от левого края секции, база — 1920px ширина):
//   Фото:    left=100px,  width=560px, height=640px
//   Цифра:   left=580px   (перекрывает фото на 80px), top = photoTop - 115
//   Текст:   left=680px   (20px от края фото), top = photoTop + 484
//   Item 02 — зеркально через right
//
// На экранах < 1920px всё масштабируется пропорционально через scale-коэффициент.
// Мобильная раскладка (< 900px) переключается в поток через CSS.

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

// Базовые Y-позиции верхнего края фото (рассчитаны под 1920px)
const BASE_PHOTO_TOPS = [240, 620, 1010]
// Базовая высота секции под 1920px
const BASE_HEIGHT = 1850

// Вычисляем scale-коэффициент: 1.0 при 1920px, меньше на узких экранах.
// Ниже 900px CSS переключает в мобильный поток, поэтому clamp(900, w, 1920).
function calcScale(w) {
  return Math.min(1, Math.max(900, w) / 1920)
}

export default function Advantages({ items = DEFAULT_ITEMS, heading = DEFAULT_HEADING }) {
  const [scale, setScale] = useState(() => calcScale(window.innerWidth))

  useEffect(() => {
    function onResize() {
      setScale(calcScale(window.innerWidth))
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Масштабируем высоту секции пропорционально
  const sectionHeight = Math.round(BASE_HEIGHT * scale)

  return (
    <section
      className={styles.section}
      style={{ height: sectionHeight }}
    >

      <h2 className={styles.heading}>{heading}</h2>

      {items.map((item, i) => {
        // Все вертикальные позиции масштабируются вместе с scale
        const photoTop = Math.round(BASE_PHOTO_TOPS[i] * scale)
        const numTop   = photoTop - Math.round(115 * scale)
        const textTop  = photoTop + Math.round(484 * scale)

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
