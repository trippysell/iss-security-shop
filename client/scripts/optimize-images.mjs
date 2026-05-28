// optimize-images.mjs — конвертирует тяжёлые JPG в WebP перед билдом.
// Запускается автоматически через "prebuild" в package.json.
// Результат: public/images/*.webp рядом с оригиналами.

import sharp from 'sharp'
import { readdir, stat } from 'fs/promises'
import { join, basename, extname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const IMAGES_DIR = join(__dirname, '../public/images')

// Конвертируем только тяжёлые фото (>200 КБ)
const SIZE_THRESHOLD = 200 * 1024

async function optimizeImages() {
  const files = await readdir(IMAGES_DIR)
  const jpgFiles = files.filter(f => /\.(jpg|jpeg)$/i.test(f))

  let converted = 0
  for (const file of jpgFiles) {
    const srcPath  = join(IMAGES_DIR, file)
    const destPath = join(IMAGES_DIR, basename(file, extname(file)) + '.webp')
    const { size } = await stat(srcPath)

    if (size < SIZE_THRESHOLD) continue  // маленькие не трогаем

    await sharp(srcPath)
      .webp({ quality: 82 })
      .toFile(destPath)

    const { size: newSize } = await stat(destPath)
    const saved = Math.round((1 - newSize / size) * 100)
    console.log(`✅ ${file} → ${basename(destPath)}  ${Math.round(size/1024)}KB → ${Math.round(newSize/1024)}KB  (-${saved}%)`)
    converted++
  }

  if (converted === 0) {
    console.log('📦 Все изображения уже оптимизированы')
  } else {
    console.log(`\n🎉 Конвертировано: ${converted} файлов`)
  }
}

optimizeImages().catch(err => {
  console.error('⚠️ Ошибка оптимизации изображений:', err.message)
  // Не прерываем билд если что-то пошло не так
  process.exit(0)
})
