// Утилита для конвертации видео файлов
// В браузере используем Web Workers для FFmpeg.wasm или имитацию
// В Node.js можно использовать реальный FFmpeg

export class VideoConverter {
  constructor() {
    this.supportedInputFormats = ['.avi', '.AVI']
    this.supportedOutputFormats = {
      'mov-prores': { extension: '.mov', codec: 'prores_422' },
      'mov-h264': { extension: '.mov', codec: 'h264' },
      'mp4-h264': { extension: '.mp4', codec: 'h264' }
    }
  }

  // Проверка поддерживаемого формата
  isSupportedInputFormat(filename) {
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'))
    return this.supportedInputFormats.includes(extension)
  }

  // Получение параметров FFmpeg для конвертации
  getFFmpegParams(inputFile, outputFile, settings) {
    const { outputFormat, quality, resolution } = settings
    const format = this.supportedOutputFormats[outputFormat]
    
    let params = [
      '-i', inputFile,
      '-y' // Перезаписать выходной файл
    ]

    // Настройка качества
    switch (quality) {
      case 'high':
        if (format.codec === 'prores_422') {
          params.push('-c:v', 'prores_ks', '-profile:v', '3')
        } else {
          params.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '18')
        }
        break
      case 'medium':
        if (format.codec === 'prores_422') {
          params.push('-c:v', 'prores_ks', '-profile:v', '2')
        } else {
          params.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '23')
        }
        break
      case 'low':
        if (format.codec === 'prores_422') {
          params.push('-c:v', 'prores_ks', '-profile:v', '1')
        } else {
          params.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '28')
        }
        break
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
        params.push('-vf', `scale=${scale}:flags=lanczos`)
      }
    }

    // Аудио кодек
    params.push('-c:a', 'aac', '-b:a', '192k')

    // Выходной файл
    params.push(outputFile)

    return params
  }

  // Генерация имени выходного файла
  generateOutputFilename(inputFile, outputFormat) {
    const format = this.supportedOutputFormats[outputFormat]
    const baseName = inputFile.substring(0, inputFile.lastIndexOf('.'))
    return `${baseName}_converted${format.extension}`
  }

  // Оценка времени конвертации (в секундах)
  estimateConversionTime(fileSize, quality, resolution) {
    let baseTime = fileSize / (1024 * 1024) * 2 // 2 секунды на MB
    
    // Множитель качества
    switch (quality) {
      case 'high':
        baseTime *= 2
        break
      case 'medium':
        baseTime *= 1.5
        break
      case 'low':
        baseTime *= 1
        break
    }

    // Множитель разрешения
    if (resolution !== 'original') {
      baseTime *= 1.3
    }

    return Math.round(baseTime)
  }

  // Проверка доступности FFmpeg
  async checkFFmpegAvailability() {
    try {
      // В браузере проверяем доступность FFmpeg.wasm
      if (typeof window !== 'undefined' && window.FFmpeg) {
        return true
      }
      
      // В Node.js можно проверить реальный FFmpeg
      if (typeof process !== 'undefined' && process.versions && process.versions.node) {
        // Здесь можно добавить проверку через child_process
        return true
      }
      
      return false
    } catch (error) {
      console.error('FFmpeg не найден:', error)
      return false
    }
  }

  // Получение информации о видео файле
  async getVideoInfo(filePath) {
    try {
      // В браузере используем File API
      if (typeof window !== 'undefined') {
        // Создаем временный элемент video для получения информации
        const video = document.createElement('video')
        video.preload = 'metadata'
        
        return new Promise((resolve) => {
          video.onloadedmetadata = () => {
            resolve({
              duration: this.formatDuration(video.duration),
              resolution: `${video.videoWidth}x${video.videoHeight}`,
              frameRate: 'Unknown', // Браузер не предоставляет эту информацию
              bitrate: 'Unknown',
              codec: 'Unknown',
              size: 0
            })
          }
          
          video.onerror = () => {
            resolve({
              duration: 'Unknown',
              resolution: 'Unknown',
              frameRate: 'Unknown',
              bitrate: 'Unknown',
              codec: 'Unknown',
              size: 0
            })
          }
          
          video.src = filePath
        })
      }
      
      // Fallback для демонстрации
      return {
        duration: '00:05:30',
        resolution: '1920x1080',
        frameRate: '25',
        bitrate: '5000k',
        codec: 'h264'
      }
    } catch (error) {
      console.error('Ошибка получения информации о видео:', error)
      return null
    }
  }

  // Форматирование длительности
  formatDuration(seconds) {
    if (!seconds || isNaN(seconds)) return 'Unknown'
    
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Конвертация файла (в браузере - имитация, в Node.js - реальная)
  async convertFile(inputFile, outputFile, settings, onProgress) {
    return new Promise((resolve, reject) => {
      try {
        // В браузере используем имитацию конвертации
        if (typeof window !== 'undefined') {
          const estimatedTime = this.estimateConversionTime(
            inputFile.size || 100 * 1024 * 1024, // 100MB по умолчанию
            settings.quality,
            settings.resolution
          )
          
          let progress = 0
          const interval = setInterval(() => {
            progress += Math.random() * 10
            if (progress >= 100) {
              progress = 100
              clearInterval(interval)
              
              // Создаем mock конвертированный файл
              const convertedFile = new Blob(['Mock converted video'], { type: 'video/mp4' })
              resolve(convertedFile)
            }
            
            if (onProgress) {
              onProgress(progress)
            }
          }, (estimatedTime * 1000) / 100)
        } else {
          // В Node.js здесь будет реальная конвертация через FFmpeg
          reject(new Error('Реальная конвертация доступна только в Node.js'))
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  // Сканирование папки (в браузере - mock данные)
  async scanFolder(folderPath) {
    try {
      // В браузере возвращаем mock данные
      if (typeof window !== 'undefined') {
        return [
          { name: '1_01_R_250805210000.avi', path: folderPath + '/1_01_R_250805210000.avi', size: 424 * 1024 * 1024, status: 'pending' },
          { name: '2_01_R_250805220000.avi', path: folderPath + '/2_01_R_250805220000.avi', size: 424 * 1024 * 1024, status: 'pending' },
          { name: '3_01_R_250805230000.avi', path: folderPath + '/3_01_R_250805230000.avi', size: 423 * 1024 * 1024, status: 'pending' },
          { name: '4_01_R_250806000000.avi', path: folderPath + '/4_01_R_250806000000.avi', size: 425 * 1024 * 1024, status: 'pending' },
          { name: '5_01_R_250806010000.avi', path: folderPath + '/5_01_R_250806010000.avi', size: 420 * 1024 * 1024, status: 'pending' },
          { name: '6_01_R_250806020000.avi', path: folderPath + '/6_01_R_250806020000.avi', size: 423 * 1024 * 1024, status: 'pending' },
          { name: '7_01_R_250806030000.avi', path: folderPath + '/7_01_R_250806030000.avi', size: 425 * 1024 * 1024, status: 'pending' },
          { name: '8_01_R_250806040000.avi', path: folderPath + '/8_01_R_250806040000.avi', size: 414 * 1024 * 1024, status: 'pending' },
          { name: '9_01_R_250806050000.avi', path: folderPath + '/9_01_R_250806050000.avi', size: 378 * 1024 * 1024, status: 'pending' }
        ]
      }
      
      return []
    } catch (error) {
      console.error('Ошибка сканирования папки:', error)
      return []
    }
  }
}

// Экспорт экземпляра по умолчанию
export default new VideoConverter()
