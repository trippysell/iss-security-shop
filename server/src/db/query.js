import pool from './pool.js'

// Простой запрос к БД
// Использование: const result = await query('SELECT * FROM products WHERE id=$1', [id])
export const query = (text, params) => pool.query(text, params)

// Транзакция — группа запросов, которые выполняются как одно целое.
//
// Пример: оформление заказа состоит из 3 шагов:
//   1. Создать запись в orders
//   2. Создать записи в order_items
//   3. Уменьшить stock у товаров
//
// Если шаг 2 упадёт с ошибкой — шаг 1 нужно отменить.
// Иначе в БД появится "пустой" заказ без позиций.
// Транзакция гарантирует: либо все 3 шага выполнятся, либо ни один.
//
// BEGIN    → начало транзакции
// COMMIT   → зафиксировать все изменения
// ROLLBACK → отменить все изменения (при ошибке)

export const withTransaction = async (callback) => {
  // Берём одно конкретное соединение из пула
  // (все шаги транзакции должны идти через одно соединение)
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Передаём клиента в callback — там выполняются все запросы
    const result = await callback(client)

    await client.query('COMMIT')
    return result

  } catch (err) {
    // Что-то пошло не так — откатываем все изменения
    await client.query('ROLLBACK')
    throw err // пробрасываем ошибку дальше

  } finally {
    // Возвращаем соединение в пул В ЛЮБОМ СЛУЧАЕ
    // finally выполняется всегда — и при успехе, и при ошибке
    client.release()
  }
}