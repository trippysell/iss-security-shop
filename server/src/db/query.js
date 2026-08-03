import pool from './pool.js'

// Простой запрос к БД
// Использование: const result = await query('SELECT * FROM products WHERE id=$1', [id])
export const query = (text, params) => pool.query(text, params)
