const express = require('express')
const multer = require('multer')
const { spawn } = require('child_process')
const path = require('path')
const fs = require('fs').promises
const cors = require('cors')

const app = express()
const PORT = 4000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static('dist'))

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname)
  }
})

const upload = multer({ storage: storage })

// Создаем папку uploads если её нет
async function ensureUploadsDir() {
  try {
    await fs.access('uploads')
  } catch {
    await fs.mkdir('uploads')
  }
}

// Сканирование папки
app.get('/api/scan-folder', async (req, res) => {
  try {
    const folderPath = req.query.path || path.join(__dirname, 'мкр')
    console.log('Сканируем папку:', folderPath)
    
    const files = await fs.readdir(folderPath)
    const videoFiles = []
    
    for (const file of files) {
      const filePath = path.join(folderPath, file)
      const stats = await fs.stat(filePath)
      
      if (stats.isFile() && file.toLowerCase().endsWith('.avi')) {
        videoFiles.push({
          name: file,
          path: filePath,
          size: stats.size,
          status: 'pending'
        })
      }
    }
    
    console.log(`Найдено ${videoFiles.length} AVI файлов`)
    res.json(videoFiles)
  } catch (error) {
    console.error('Ошибка сканирования папки:', error)
    res.status(500).json({ error: error.message })
  }
})

// Конвертация файла
app.post('/api/convert', upload.single('file'), async (req, res) => {
  try {
    const { outputFormat, quality, resolution } = req.body
    const inputFile = req.file.path
    
    if (!inputFile) {
      return res.status(400).json({ error: 'Файл не загружен' })
    }
    
    // Генерируем имя выходного файла
    const baseName = path.basename(inputFile, path.extname(inputFile))
    let outputExtension = '.mov'
    if (outputFormat === 'mp4-h264') {
      outputExtension = '.mp4'
    }
    
    const outputFile = path.join('uploads', `${baseName}_converted${outputExtension}`)
    
    // Параметры FFmpeg
    let ffmpegParams = ['-i', inputFile, '-y']
    
    // Настройка качества
    if (outputFormat === 'mov-prores') {
      ffmpegParams.push('-c:v', 'prores_ks')
      switch (quality) {
        case 'high':
          ffmpegParams.push('-profile:v', '3')
          break
        case 'medium':
          ffmpegParams.push('-profile:v', '2')
          break
        case 'low':
          ffmpegParams.push('-profile:v', '1')
          break
      }
    } else {
      ffmpegParams.push('-c:v', 'libx264')
      switch (quality) {
        case 'high':
          ffmpegParams.push('-preset', 'slow', '-crf', '18')
          break
        case 'medium':
          ffmpegParams.push('-preset', 'medium', '-crf', '23')
          break
        case 'low':
          ffmpegParams.push('-preset', 'fast', '-crf', '28')
          break
      }
    }
    
    // Настройка разрешения
    if (resolution !== 'original') {
      let scale = ''
      switch (resolution) {
        case '1080p':
          scale = '1920:1080'
          break
        case '720p':
          scale = '1280:720'
          break
      }
      if (scale) {
        ffmpegParams.push('-vf', `scale=${scale}:flags=lanczos`)
      }
    }
    
    // Аудио кодек
    ffmpegParams.push('-c:a', 'aac', '-b:a', '192k')
    
    // Выходной файл
    ffmpegParams.push(outputFile)
    
    console.log('FFmpeg команда:', 'ffmpeg', ffmpegParams.join(' '))
    
    // Запускаем FFmpeg
    const ffmpeg = spawn('ffmpeg', ffmpegParams)
    
    let stderrData = ''
    
    ffmpeg.stderr.on('data', (data) => {
      stderrData += data.toString()
    })
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        console.log('Конвертация завершена успешно:', outputFile)
        res.json({ 
          success: true, 
          outputFile: outputFile,
          message: 'Файл успешно конвертирован'
        })
      } else {
        console.error('Ошибка конвертации, код выхода:', code)
        console.error('FFmpeg stderr:', stderrData)
        res.status(500).json({ 
          error: `FFmpeg завершился с кодом ${code}`,
          details: stderrData
        })
      }
    })
    
    ffmpeg.on('error', (error) => {
      console.error('Ошибка запуска FFmpeg:', error)
      res.status(500).json({ error: error.message })
    })
    
  } catch (error) {
    console.error('Ошибка конвертации:', error)
    res.status(500).json({ error: error.message })
  }
})

// Получение информации о файле
app.get('/api/file-info', async (req, res) => {
  try {
    const filePath = req.query.path
    if (!filePath) {
      return res.status(400).json({ error: 'Путь к файлу не указан' })
    }
    
    const stats = await fs.stat(filePath)
    res.json({
      size: stats.size,
      modified: stats.mtime
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Запуск сервера
async function startServer() {
  await ensureUploadsDir()
  
  app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`)
    console.log(`Откройте http://localhost:${PORT} в браузере`)
  })
}

startServer().catch(console.error)
