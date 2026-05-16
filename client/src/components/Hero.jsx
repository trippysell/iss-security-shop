// Hero — первый экран сайта, "обложка".
// Содержит заголовок, подзаголовок и быстрый ввод телефона.
//
// Пропс onSubmit — функция из App.jsx.
// Когда пользователь нажимает "Оставить заявку" здесь,
// телефон передаётся наверх в App, а оттуда — в ContactForm.

import { useState } from 'react'
import styles from './Hero.module.css'
import heroImg from '../assets/hero.png'
import { formatPhone, phoneKeyDown } from '../utils/phoneMask'

export default function Hero({ onSubmit }) {
  const [phone, setPhone] = useState('')

  function handlePhoneChange(e) {
    setPhone(formatPhone(e.target.value))
  }

  function handleClick() {
    onSubmit(phone)
  }

  return (
    <section className={styles.hero}>

      {/* Изображение камеры слева */}
      {/* <img className={styles.camLeft} src={heroImg} alt="" aria-hidden="true" /> */}

      {/* Центральный контент */}
      <div className={styles.content}>
        <h1 className={styles.title}>
          Интеллектуальные Системы Безопасности
        </h1>
        <p className={styles.subtitle}>
          Полный цикл услуг по видеонаблюдению: от профессионального
          проектирования под ваш объект до качественного монтажа
          и последующего гарантийного обслуживания
        </p>

        {/* Строка ввода телефона + кнопка */}
        <div className={styles.cta}>
          <input
            className={styles.phoneInput}
            type="tel"
            placeholder="+7 (___) ___-__-__"
            value={phone}
            onChange={handlePhoneChange}
            onKeyDown={phoneKeyDown}
            inputMode="numeric"
            maxLength={18}
          />
          <button className={styles.btn} onClick={handleClick}>
            Оставить заявку
          </button>
        </div>
      </div>

      {/* Изображение камеры справа — зеркально отражено через CSS */}
      {/* <img className={`${styles.camRight} ${styles.flipped}`} src={heroImg} alt="" aria-hidden="true" /> */}

    </section>
  )
}
