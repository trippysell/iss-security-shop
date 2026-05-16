// CatalogPage — полная страница каталога.
// Шапка и подвал — те же что на главной.
// Содержимое — компонент Catalog (сетка товаров).

import Header  from '../components/Header'
import Footer  from '../components/Footer'
import Catalog from '../components/Catalog'

export default function CatalogPage() {
  return (
    <>
      {/* Та же шапка что и на главной странице */}
      <Header />

      <main>
        <Catalog />
      </main>

      {/* Тот же подвал что и на главной странице */}
      <Footer />
    </>
  )
}
