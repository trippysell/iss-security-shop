// ContactsPage — полная страница контактов.

import Header   from '../components/Header'
import Footer   from '../components/Footer'
import Contacts from '../components/Contacts'

export default function ContactsPage() {
  return (
    <>
      <Header />
      <main>
        <Contacts />
      </main>
      <Footer />
    </>
  )
}
