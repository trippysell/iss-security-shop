// ProductPage — полная страница товара.
// Та же шапка и подвал что на главной и в каталоге.

import Header        from '../components/Header'
import Footer        from '../components/Footer'
import ProductDetail from '../components/ProductDetail'

export default function ProductPage() {
  return (
    <>
      <Header />
      <main>
        <ProductDetail />
      </main>
      <Footer />
    </>
  )
}
