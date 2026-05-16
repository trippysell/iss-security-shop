// CertificatesPage — полная страница сертификатов.

import Header       from '../components/Header'
import Footer       from '../components/Footer'
import Certificates from '../components/Certificates'

export default function CertificatesPage() {
  return (
    <>
      <Header />
      <main>
        <Certificates />
      </main>
      <Footer />
    </>
  )
}
