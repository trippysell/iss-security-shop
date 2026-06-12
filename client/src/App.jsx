// App.jsx — маршрутизация сайта + анимация переходов между страницами.

import { lazy, Suspense, useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'

import Header      from './components/Header'
import Hero        from './components/Hero'
import Advantages  from './components/Advantages'
import Directions  from './components/Directions'
import About       from './components/About'
import ContactForm from './components/ContactForm'
import Footer      from './components/Footer'

// Ленивая загрузка страниц — каждая грузится только когда пользователь
// переходит на неё. Уменьшает начальный бандл в ~3 раза.
const CatalogPage      = lazy(() => import('./pages/CatalogPage'))
const ProductPage      = lazy(() => import('./pages/ProductPage'))
const AboutPage        = lazy(() => import('./pages/AboutPage'))
const ContactsPage     = lazy(() => import('./pages/ContactsPage'))
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'))
const DirectionPage    = lazy(() => import('./pages/DirectionPage'))
const PrivacyPage      = lazy(() => import('./pages/PrivacyPage'))

// Заглушка пока страница подгружается
function PageLoader() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, border: '3px solid #0000FE', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

// Прокручивает страницу в самый верх при каждом переходе
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Обёртка анимации страницы
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// ── ГЛАВНАЯ СТРАНИЦА ──────────────────────────────────
function HomePage() {
  const [heroPhone, setHeroPhone] = useState('')

  function handleHeroSubmit(phone) {
    setHeroPhone(phone)
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <Header />
      <main>
        <Hero onSubmit={handleHeroSubmit} />
        <Advantages />
        <Directions />
        <About />
        <ContactForm prefilledPhone={heroPhone} />
      </main>
      <Footer />
    </>
  )
}

// ── КОРНЕВОЙ КОМПОНЕНТ ────────────────────────────────
function App() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>

          <Route path="/" element={
            <PageTransition><HomePage /></PageTransition>
          } />

          <Route path="/catalog" element={
            <PageTransition><CatalogPage /></PageTransition>
          } />

          <Route path="/product/:id" element={
            <PageTransition><ProductPage /></PageTransition>
          } />

          <Route path="/about" element={
            <PageTransition><AboutPage /></PageTransition>
          } />

          <Route path="/contacts" element={
            <PageTransition><ContactsPage /></PageTransition>
          } />

          <Route path="/certificates" element={
            <PageTransition><CertificatesPage /></PageTransition>
          } />

          <Route path="/direction/:id" element={
            <PageTransition><DirectionPage /></PageTransition>
          } />

          <Route path="/privacy" element={
            <PageTransition><PrivacyPage /></PageTransition>
          } />

        </Routes>
      </Suspense>
    </AnimatePresence>
  )
}

export default App
