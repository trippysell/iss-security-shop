// useContactForm — общий хук для всех форм обратной связи на сайте.
// Принимает source (строка — откуда пришла заявка).
// Возвращает состояние формы и обработчики событий.

import { useState } from 'react'
import { formatPhone } from '../utils/phoneMask'

const EMPTY = { full_name: '', phone: '', email: '' }

export function useContactForm(source) {
  const [form,    setForm]    = useState(EMPTY)
  const [consent, setConsent] = useState(false)
  const [errors,  setErrors]  = useState({})
  const [status,  setStatus]  = useState(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    const processed = name === 'phone' ? formatPhone(value) : value
    setForm(prev => ({ ...prev, [name]: processed }))
    setErrors(prev => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!consent) {
      setErrors({ consent: 'Необходимо дать согласие на обработку данных' })
      return
    }
    setLoading(true)
    setStatus(null)
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/contacts`, ... {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...form, source }),
      })
      const data = await res.json()
      if (!res.ok) {
        const fieldErrors = {}
        data.errors?.forEach(err => { fieldErrors[err.path] = err.msg })
        setErrors(fieldErrors)
        setStatus('error')
        return
      }
      setForm(EMPTY)
      setConsent(false)
      setStatus('success')
    } catch {
      setErrors({ general: 'Не удалось отправить. Проверьте соединение с сервером.' })
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }

  return { form, setForm, consent, setConsent, errors, setErrors, status, loading, handleChange, handleSubmit }
}
