// App.jsx — маршрутизация сайта + анимация переходов между страницами.

import { Routes, Route, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// Прокручивает страницу в самый верх при каждом переходе
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

import Header      from './components/Header'
import Hero        from './components/Hero'
import Advantages  from './components/Advantages'
import Directions  from './components/Directions'
import About       from './components/About'
import ContactForm from './components/ContactForm'
import Footer      from './components/Footer'

import CatalogPage      from './pages/CatalogPage'
import ProductPage      from './pages/ProductPage'
import AboutPage        from './pages/AboutPage'
import ContactsPage     from './pages/ContactsPage'
import CertificatesPage from './pages/CertificatesPage'
import DirectionPage    from './pages/DirectionPage'

//ОБЁРТКА АНИМАЦИИ СТРАНИЦЫ 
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
  // heroPhone — номер из секции Hero, передаётся в форму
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

// ── КОРНЕВОЙ КОМПОНЕНТ: маршруты + переходы ──────────
function App() {
  // useLocation даёт текущий URL — AnimatePresence следит за его изменениями
  const location = useLocation()

  return (
    // mode="wait" — сначала уходит старая страница, потом появляется новая
    <AnimatePresence mode="wait">
      <ScrollToTop />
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

      </Routes>
    </AnimatePresence>
  )
}

export default App
