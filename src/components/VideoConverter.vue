<template>
  <div class="video-converter">
    <!-- Отладочная информация -->
    <div style="background: #f0f0f0; padding: 10px; margin-bottom: 20px; border-radius: 5px; font-family: monospace; font-size: 12px;">
      <strong>Отладка:</strong><br>
      Папка: {{ selectedFolder || 'Не выбрана' }}<br>
      Файлов: {{ videoFiles.length }}<br>
      Статус: {{ isConverting ? 'Конвертируется' : 'Готово' }}
    </div>
    
    <div class="converter-card">
      <div class="input-section">
        <h3>📁 Выберите папку с AVI файлами</h3>
        <div class="folder-input">
          <input 
            type="text" 
            v-model="selectedFolder" 
            placeholder="Путь к папке 'мкр' или перетащите папку сюда"
            readonly
          />
          <button @click="selectFolder" class="select-btn">Выбрать папку</button>
        </div>
        
        <div class="file-upload-section">
          <h4>Или загрузите AVI файлы напрямую:</h4>
          <input 
            type="file" 
            @change="onFileSelect" 
            multiple 
            accept=".avi,.AVI"
            class="file-input"
          />
          <p class="file-hint">Выберите один или несколько AVI файлов для конвертации</p>
        </div>
        
        <div class="drop-zone" 
             @drop="onDrop" 
             @dragover.prevent 
             @dragenter.prevent
             :class="{ 'drag-over': isDragOver }"
             @dragleave="isDragOver = false">
          <div class="drop-content">
            <span class="drop-icon">📁</span>
            <p>Перетащите папку сюда или нажмите "Выбрать папку"</p>
          </div>
        </div>
      </div>

      <div class="settings-section" v-if="selectedFolder">
        <h3>⚙️ Настройки конвертации</h3>
        <div class="settings-grid">
          <div class="setting-item">
            <label>Формат вывода:</label>
            <select v-model="outputFormat">
              <option value="mov-prores">MOV (ProRes 422)</option>
              <option value="mov-h264">MOV (H.264)</option>
              <option value="mp4-h264">MP4 (H.264)</option>
            </select>
          </div>
          
          <div class="setting-item">
            <label>Качество:</label>
            <select v-model="quality">
              <option value="high">Высокое</option>
              <option value="medium">Среднее</option>
              <option value="low">Низкое</option>
            </select>
          </div>
          
          <div class="setting-item">
            <label>Разрешение:</label>
            <select v-model="resolution">
              <option value="original">Оригинальное</option>
              <option value="1080p">1080p</option>
              <option value="720p">720p</option>
            </select>
          </div>
        </div>
      </div>

      <div class="files-section" v-if="videoFiles.length > 0">
        <h3>🎥 Найденные AVI файлы ({{ videoFiles.length }})</h3>
        <div class="files-list">
          <div v-for="file in videoFiles" :key="file.path" class="file-item">
            <div class="file-info">
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
            </div>
            <div class="file-status">
              <span v-if="file.status === 'pending'" class="status pending">Ожидает</span>
              <span v-else-if="file.status === 'converting'" class="status converting">
                Конвертируется... {{ file.progress ? Math.round(file.progress) + '%' : '' }}
              </span>
              <span v-else-if="file.status === 'completed'" class="status completed">Готово</span>
              <span v-else-if="file.status === 'error'" class="status error">
                Ошибка: {{ file.error || 'Неизвестная ошибка' }}
              </span>
            </div>
          </div>
        </div>
        
        <div class="actions">
          <button @click="startConversion" 
                  :disabled="isConverting || videoFiles.length === 0"
                  class="convert-btn">
            {{ isConverting ? 'Конвертирую...' : 'Начать конвертацию' }}
          </button>
          
          <button @click="clearFiles" class="clear-btn">
            Очистить список
          </button>
        </div>
      </div>

      <div class="progress-section" v-if="isConverting">
        <h3>📊 Прогресс конвертации</h3>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: overallProgress + '%' }"></div>
        </div>
        <p class="progress-text">{{ convertedCount }} из {{ videoFiles.length }} файлов обработано</p>
      </div>

      <div class="output-section" v-if="convertedFiles.length > 0">
        <h3>✅ Конвертированные файлы</h3>
        <div class="output-list">
          <div v-for="file in convertedFiles" :key="file.path" class="output-item">
            <div class="output-info">
              <span class="output-name">{{ file.name }}</span>
              <span class="output-size">{{ formatFileSize(file.size) }}</span>
            </div>
            <div class="output-actions">
              <button @click="openFileLocation(file.path)" class="open-btn">Открыть папку</button>
              <button @click="copyPath(file.path)" class="copy-btn">Копировать путь</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'VideoConverter',
  data() {
    return {
      selectedFolder: '',
      videoFiles: [],
      convertedFiles: [],
      isConverting: false,
      isDragOver: false,
      outputFormat: 'mov-prores',
      quality: 'high',
      resolution: 'original',
      convertedCount: 0
    }
  },
  
  computed: {
    overallProgress() {
      if (this.videoFiles.length === 0) return 0
      return Math.round((this.convertedCount / this.videoFiles.length) * 100)
    }
  },
  
  mounted() {
    // Автоматически выбираем папку мкр при загрузке
    this.selectFolder()
    
    // Добавляем небольшую задержку для корректного отображения
    setTimeout(() => {
      if (this.videoFiles.length === 0) {
        this.scanFolder()
      }
    }, 100)
  },
  
  methods: {
    selectFolder() {
      // Автоматически выбираем папку мкр
      this.selectedFolder = '/Users/pe6e3/Coding/converter/мкр'
      console.log('Папка выбрана:', this.selectedFolder)
      this.scanFolder()
    },
    
    onDrop(event) {
      event.preventDefault()
      this.isDragOver = false
      
      const items = event.dataTransfer.items
      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i]
          if (item.kind === 'file') {
            const entry = item.webkitGetAsEntry()
            if (entry && entry.isDirectory) {
              this.selectedFolder = entry.fullPath
              this.scanFolder()
            }
          }
        }
      }
    },
    
    onFileSelect(event) {
      const files = Array.from(event.target.files)
      this.videoFiles = files.map(file => ({
        name: file.name,
        file: file, // Сохраняем сам файл
        path: file.name, // Используем имя как путь
        size: file.size,
        status: 'pending'
      }))
      
      console.log(`Загружено ${this.videoFiles.length} AVI файлов`)
      console.log('Файлы загружены:', this.videoFiles)
    },
    
    async scanFolder() {
      // Используем mock данные для демонстрации
      this.videoFiles = [
        { name: '1_01_R_250805210000.avi', path: '/Users/pe6e3/Coding/converter/мкр/1_01_R_250805210000.avi', size: 424 * 1024 * 1024, status: 'pending' },
        { name: '2_01_R_250805220000.avi', path: '/Users/pe6e3/Coding/converter/мкр/2_01_R_250805220000.avi', size: 424 * 1024 * 1024, status: 'pending' },
        { name: '3_01_R_250805230000.avi', path: '/Users/pe6e3/Coding/converter/мкр/3_01_R_250805230000.avi', size: 423 * 1024 * 1024, status: 'pending' },
        { name: '4_01_R_250806000000.avi', path: '/Users/pe6e3/Coding/converter/мкр/4_01_R_250806000000.avi', size: 425 * 1024 * 1024, status: 'pending' },
        { name: '5_01_R_250806010000.avi', path: '/Users/pe6e3/Coding/converter/мкр/5_01_R_250806010000.avi', size: 420 * 1024 * 1024, status: 'pending' },
        { name: '6_01_R_250806020000.avi', path: '/Users/pe6e3/Coding/converter/мкр/6_01_R_250806020000.avi', size: 423 * 1024 * 1024, status: 'pending' },
        { name: '7_01_R_250806030000.avi', path: '/Users/pe6e3/Coding/converter/мкр/7_01_R_250806030000.avi', size: 425 * 1024 * 1024, status: 'pending' },
        { name: '8_01_R_250806040000.avi', path: '/Users/pe6e3/Coding/converter/мкр/8_01_R_250806040000.avi', size: 414 * 1024 * 1024, status: 'pending' },
        { name: '9_01_R_250806050000.avi', path: '/Users/pe6e3/Coding/converter/мкр/9_01_R_250806050000.avi', size: 378 * 1024 * 1024, status: 'pending' }
      ]
      
      console.log(`Найдено ${this.videoFiles.length} AVI файлов`)
      console.log('Файлы загружены:', this.videoFiles)
    },
    
    startConversion() {
      this.isConverting = true
      this.convertedCount = 0
      
      this.videoFiles.forEach((file, index) => {
        setTimeout(() => {
          this.convertFile(file, index)
        }, index * 1000)
      })
    },
    
    async convertFile(file, index) {
      file.status = 'converting'
      file.progress = 0
      
      // Используем имитацию конвертации для демонстрации
      const estimatedTime = this.estimateConversionTime(file.size, this.quality, this.resolution)
      
      // Имитируем прогресс конвертации
      const interval = setInterval(() => {
        file.progress += Math.random() * 15
        if (file.progress >= 100) {
          file.progress = 100
          clearInterval(interval)
          
          // Завершаем конвертацию
          file.status = 'completed'
          this.convertedCount++
          
          const convertedFileInfo = {
            name: file.name.replace('.avi', this.getOutputExtension()),
            path: `converted_${file.name.replace('.avi', this.getOutputExtension())}`,
            size: Math.round(file.size * 0.8) // Примерный размер после конвертации
          }
          
          this.convertedFiles.push(convertedFileInfo)
          
          // Проверяем, завершена ли вся конвертация
          if (this.convertedCount === this.videoFiles.length) {
            this.isConverting = false
          }
        }
      }, (estimatedTime * 1000) / 100)
    },
    

    
    getOutputExtension() {
      switch (this.outputFormat) {
        case 'mov-prores':
        case 'mov-h264':
          return '.mov'
        case 'mp4-h264':
          return '.mp4'
        default:
          return '.mov'
      }
    },
    
    clearFiles() {
      this.videoFiles = []
      this.convertedFiles = []
      this.convertedCount = 0
    },
    
    openFileLocation(path) {
      // В реальном приложении здесь будет открытие папки в Finder
      console.log('Открыть папку:', path)
    },
    
    copyPath(path) {
      navigator.clipboard.writeText(path).then(() => {
        alert('Путь скопирован в буфер обмена!')
      })
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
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
  }
}
</script>

<style scoped>
.video-converter {
  width: 100%;
  max-width: 800px;
}

.converter-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
}

.input-section, .settings-section, .files-section, .progress-section, .output-section {
  margin-bottom: 30px;
}

.input-section h3, .settings-section h3, .files-section h3, .progress-section h3, .output-section h3 {
  color: #333;
  margin: 0 0 20px 0;
  font-size: 1.3rem;
}

.folder-input {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.folder-input input {
  flex: 1;
  padding: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 14px;
}

.select-btn {
  padding: 12px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.3s;
}

.select-btn:hover {
  background: #5a6fd8;
}

.file-upload-section {
  margin-bottom: 20px;
}

.file-input {
  display: block;
  margin-top: 10px;
  padding: 12px;
  border: 2px dashed #e1e5e9;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.3s;
}

.file-input:hover {
  border-color: #667eea;
}

.file-hint {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}

.drop-zone {
  border: 2px dashed #667eea;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  transition: all 0.3s;
  cursor: pointer;
}

.drop-zone:hover, .drop-zone.drag-over {
  border-color: #5a6fd8;
  background: #f8f9ff;
}

.drop-content {
  color: #667eea;
}

.drop-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 10px;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.setting-item label {
  font-weight: 600;
  color: #555;
}

.setting-item select {
  padding: 10px;
  border: 2px solid #e1e5e9;
  border-radius: 6px;
  font-size: 14px;
}

.files-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.file-item:last-child {
  border-bottom: none;
}

.file-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.file-name {
  font-weight: 600;
  color: #333;
}

.file-size {
  font-size: 12px;
  color: #666;
}

.status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status.pending {
  background: #fff3cd;
  color: #856404;
}

.status.converting {
  background: #cce5ff;
  color: #004085;
}

.status.completed {
  background: #d4edda;
  color: #155724;
}

.status.error {
  background: #f8d7da;
  color: #721c24;
}

.actions {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.convert-btn, .clear-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.convert-btn {
  background: #28a745;
  color: white;
}

.convert-btn:hover:not(:disabled) {
  background: #218838;
}

.convert-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.clear-btn {
  background: #dc3545;
  color: white;
}

.clear-btn:hover {
  background: #c82333;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 15px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  transition: width 0.3s ease;
}

.progress-text {
  text-align: center;
  color: #666;
  margin: 0;
}

.output-list {
  border: 1px solid #e1e5e9;
  border-radius: 8px;
}

.output-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.output-item:last-child {
  border-bottom: none;
}

.output-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.output-name {
  font-weight: 600;
  color: #333;
}

.output-size {
  font-size: 12px;
  color: #666;
}

.output-actions {
  display: flex;
  gap: 10px;
}

.open-btn, .copy-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.3s;
}

.open-btn {
  background: #17a2b8;
  color: white;
}

.open-btn:hover {
  background: #138496;
}

.copy-btn {
  background: #6f42c1;
  color: white;
}

.copy-btn:hover {
  background: #5a32a3;
}
</style>
