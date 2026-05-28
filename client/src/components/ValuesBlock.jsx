// ValuesBlock — блок "Наши принципы" для страницы "О компании".
//
// Три строки, чередующиеся: фото слева / справа.
// Большая синяя цифра — декоративная, стоит НАД заголовком в текстовой колонке.
// Никакого position:absolute — только grid, никаких наездов.

import styles from './ValuesBlock.module.css'

const VALUES = [
  {
    num: '01',
    title: 'Честный проект',
    text: 'Не обещаем «всё видно», где объективно будут мёртвые зоны. Сразу показываем схему обзора и предлагаем варианты — добавить камеру или изменить угол.',
    img: '/images/about-project1.webp',
    alt: 'Монтаж камер видеонаблюдения на столбе',
    reversed: false,
  },
  {
    num: '02',
    title: 'Работаем без скрытых платежей',
    text: 'Смета до начала работ — окончательная. Кабель, крепёж, настройка изначально включены в цену. Никаких доплат «по факту».',
    img: '/images/about-project2.webp',
    alt: 'Установка камеры Dahua на фасаде здания',
    reversed: true,
  },
  {
    num: '03',
    title: 'Свои специалисты',
    text: 'Никаких фрилансеров и студентов на подработке. Проектирует, монтирует и обслуживает один и тот же штатный инженер — чтобы за результат было кому ответить.',
    img: '/images/about-project3.webp',
    alt: 'Система видеонаблюдения на уличном столбе',
    reversed: false,
  },
]

export default function ValuesBlock() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Наши принципы</h2>

      <div className={styles.list}>
        {VALUES.map(item => (
          <div key={item.num} className={styles.item}>

            {/* Порядок колонок зависит от reversed:
                reversed=false → фото слева, текст справа
                reversed=true  → текст слева, фото справа  */}

            {item.reversed ? (
              <>
                {/* ── ТЕКСТ слева ── */}
                <div className={styles.content}>
                  <span className={styles.num}>{item.num}</span>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.desc}>{item.text}</p>
                </div>
                {/* ── ФОТО справа ── */}
                <img src={item.img} alt={item.alt} loading="lazy" className={styles.photo} />
              </>
            ) : (
              <>
                {/* ── ФОТО слева ── */}
                <img src={item.img} alt={item.alt} loading="lazy" className={styles.photo} />
                {/* ── ТЕКСТ справа ── */}
                <div className={styles.content}>
                  <span className={styles.num}>{item.num}</span>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.desc}>{item.text}</p>
                </div>
              </>
            )}

          </div>
        ))}
      </div>
    </section>
  )
}
