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
    reversed: false,
  },
  {
    num: '02',
    title: 'Работаем без скрытых платежей',
    text: 'Смета до начала работ — окончательная. Кабель, крепёж, настройка изначально включены в цену. Никаких доплат «по факту».',
    reversed: true,
  },
  {
    num: '03',
    title: 'Свои специалисты',
    text: 'Никаких фрилансеров и студентов на подработке. Проектирует, монтирует и обслуживает один и тот же штатный инженер — чтобы за результат было кому ответить.',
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
                <div className={styles.photo} />
              </>
            ) : (
              <>
                {/* ── ФОТО слева ── */}
                <div className={styles.photo} />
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
