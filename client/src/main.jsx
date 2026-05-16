// main.jsx — точка входа React-приложения.
//
// BrowserRouter — включает маршрутизацию (React Router).
// Без него <Routes> и <Link> в App.jsx работать не будут.
// Оборачивает ВСЁ приложение один раз здесь.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/global.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter даёт всему приложению доступ к маршрутизации */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
