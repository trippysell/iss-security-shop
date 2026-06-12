// Footer — подвал сайта.
// Логотип, навигация (Link из React Router), телефоны.

import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>

        {/* Логотип — ведёт на главную */}
        <Link to="/" className={styles.logo}>
          <img src="/images/logo.png" alt="ISS — Интеллектуальные Системы Безопасности" className={styles.logoImg} />
        </Link>

        <div className={styles.phones}>
          <nav className={styles.nav}>
            <Link to="/catalog">Каталог</Link>
            <Link to="/about">О компании</Link>
            <Link to="/certificates">Сертификаты</Link>
            <Link to="/contacts">Контакты</Link>
            <Link to="/privacy">Политика конфиденциальности</Link>
          </nav>
          <nav className={styles.nav}>
            <a href="tel:+71231231212">+7 346 753-16-73</a>
            <a href="tel:+71231232233">+7 922 936-77-77</a>
          </nav>
        </div>

      </div>
    </footer>
  )
}
