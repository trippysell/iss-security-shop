// Header — шапка сайта.
//
// Функции:
//   • Скролл-эффект: при scrollY > 12 появляется тень/рамка + уменьшается padding.
//   • Бургер-меню: кнопка 3 линии → X (CSS transform), слайд-панель справа
//     с AnimatePresence (Framer Motion) + backdrop.
//   • Закрывает меню при смене маршрута (useLocation).
//   • Блокирует прокрутку страницы пока меню открыто.

import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import styles from './Header.module.css'

const NAV_LINKS = [
  { label: 'Каталог',     href: '/catalog'      },
  { label: 'О компании',  href: '/about'        },
  { label: 'Сертификаты', href: '/certificates' },
  { label: 'Контакты',    href: '/contacts'     },
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  // Следим за прокруткой — включаем scrolled-режим после 12px
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll() // проверяем сразу при монтировании
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Закрываем меню при смене страницы
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Блокируем прокрутку тела страницы пока меню открыто
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>

      <div className={styles.inner}>

        {/* Логотип */}
        <Link to="/" className={styles.logo}>
          <img src="/images/logo.png" alt="ISS — Интеллектуальные Системы Безопасности" className={styles.logoImg} />
        </Link>

        {/* Навигация — только на десктопе */}
        <nav className={styles.nav} aria-label="Основная навигация">
          {NAV_LINKS.map(link => (
            <NavLink
              key={link.label}
              to={link.href}
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Кнопка-бургер — только на мобиле/планшете */}
        <button
          className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
          onClick={() => setMenuOpen(v => !v)}
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

      </div>

      {/* ── Затемнение фона при открытом меню ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Боковое меню (слайд справа) ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className={styles.sideMenu}
            aria-label="Мобильная навигация"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeInOut' }}
          >
            {/* Кнопка закрытия */}
            <button
              className={styles.closeBtn}
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
            >
              ✕
            </button>

            {/* Ссылки меню с задержкой появления (stagger) */}
            {NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.label}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.07, duration: 0.25 }}
              >
                <NavLink
                  to={link.href}
                  className={({ isActive }) =>
                    isActive ? `${styles.sideLink} ${styles.sideLinkActive}` : styles.sideLink
                  }
                >
                  {link.label}
                </NavLink>
              </motion.div>
            ))}

          </motion.nav>
        )}
      </AnimatePresence>

    </header>
  )
}
