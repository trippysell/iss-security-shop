// phoneMask.js — утилита для маскировки поля телефона.
//
// formatPhone(input) — форматирует строку в +7 (XXX) XXX-XX-XX.
//   Принимает любой ввод, вырезает всё кроме цифр и применяет маску.
//
// phoneKeyDown(e) — обработчик keydown, блокирует ввод букв/символов.
//   Разрешает: цифры, Backspace, Delete, стрелки, Tab, Ctrl/Cmd-комбинации.

/**
 * Форматирует ввод пользователя в формат +7 (XXX) XXX-XX-XX.
 * @param {string} input — сырое значение из поля ввода
 * @returns {string} отформатированный номер
 */
export function formatPhone(input) {
  // Убираем всё кроме цифр
  let digits = input.replace(/\D/g, '')

  // Если номер начинается с 8 или 7 (уже набрали код страны) — пропускаем первую цифру
  if (digits.startsWith('8') || digits.startsWith('7')) {
    digits = digits.slice(1)
  }

  // Берём не больше 10 цифр (без кода страны)
  digits = digits.slice(0, 10)

  if (!digits) return ''

  // Собираем маску поэтапно
  let result = '+7 (' + digits.slice(0, 3)
  if (digits.length < 3) return result

  result += ') ' + digits.slice(3, 6)
  if (digits.length < 6) return result

  result += '-' + digits.slice(6, 8)
  if (digits.length < 8) return result

  result += '-' + digits.slice(8, 10)
  return result
}

/**
 * Блокирует ввод некорректных символов в поле телефона.
 * Использовать как onKeyDown на <input type="tel">.
 * @param {KeyboardEvent} e
 */
export function phoneKeyDown(e) {
  // Разрешённые служебные клавиши
  const allowedKeys = [
    'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
    'Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  ]
  if (allowedKeys.includes(e.key)) return

  // Разрешаем Ctrl+A / Ctrl+C / Ctrl+V / Ctrl+X и их Mac-аналоги
  if (e.ctrlKey || e.metaKey) return

  // Разрешаем только цифры (0–9)
  if (!/^\d$/.test(e.key)) {
    e.preventDefault()
  }
}
