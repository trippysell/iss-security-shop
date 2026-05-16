// AboutPage — полная страница "О компании".
// Та же шапка и подвал что на остальных страницах.

import Header       from '../components/Header'
import Footer       from '../components/Footer'
import AboutCompany from '../components/AboutCompany'

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <AboutCompany />
      </main>
      <Footer />
    </>
  )
}
