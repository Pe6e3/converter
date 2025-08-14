#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

// Тестовый скрипт для проверки работы конвертера
console.log('🎬 Тестирование конвертера видео...')

// Проверяем наличие папки мкр
const mkpFolder = path.join(__dirname, 'мкр')
if (!fs.existsSync(mkpFolder)) {
  console.error('❌ Папка "мкр" не найдена!')
  process.exit(1)
}

// Сканируем AVI файлы
const files = fs.readdirSync(mkpFolder)
const aviFiles = files.filter(file => file.toLowerCase().endsWith('.avi'))

console.log(`✅ Найдено ${aviFiles.length} AVI файлов в папке "мкр":`)

aviFiles.forEach((file, index) => {
  const filePath = path.join(mkpFolder, file)
  const stats = fs.statSync(filePath)
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(1)
  
  console.log(`  ${index + 1}. ${file} (${sizeMB} MB)`)
})

// Проверяем наличие FFmpeg
const { execSync } = require('child_process')
try {
  const ffmpegVersion = execSync('ffmpeg -version', { encoding: 'utf8' })
  console.log('\n✅ FFmpeg найден:')
  console.log(ffmpegVersion.split('\n')[0])
} catch (error) {
  console.log('\n❌ FFmpeg не найден!')
  console.log('Установите FFmpeg согласно инструкции в FFMPEG_INSTALL.md')
}

// Показываем примеры команд конвертации
console.log('\n📋 Примеры команд конвертации:')

const exampleFile = aviFiles[0]
if (exampleFile) {
  const inputPath = path.join(mkpFolder, exampleFile)
  const baseName = exampleFile.replace('.avi', '')
  
  console.log('\n1. Конвертация в MOV (ProRes 422) - для Final Cut Pro:')
  console.log(`ffmpeg -i "${inputPath}" -c:v prores_ks -profile:v 3 -c:a aac -b:a 192k "${baseName}_prores.mov"`)
  
  console.log('\n2. Конвертация в MOV (H.264) - для DaVinci Resolve:')
  console.log(`ffmpeg -i "${inputPath}" -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k "${baseName}_h264.mov"`)
  
  console.log('\n3. Конвертация в MP4 (H.264) - универсальный формат:')
  console.log(`ffmpeg -i "${inputPath}" -c:v libx264 -preset medium -crf 23 -c:a aac -b:a 192k "${baseName}_h264.mp4"`)
  
  console.log('\n4. Конвертация с изменением разрешения на 1080p:')
  console.log(`ffmpeg -i "${inputPath}" -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -preset medium -crf 23 -c:a aac -b:a 192k "${baseName}_1080p.mp4"`)
}

console.log('\n🚀 Приложение готово к работе!')
console.log('Откройте http://localhost:3000 в браузере')
console.log('Или используйте команды выше для ручной конвертации')
