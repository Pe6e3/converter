<template>
  <div id="app">
    <div class="container">
      <header class="header">
        <h1>🎬 Конвертер видео</h1>
        <p>Конвертируйте AVI файлы в формат для Final Cut Pro и DaVinci Resolve</p>
      </header>
      
      <main class="main">
        <VideoConverter />
      </main>
      
      <footer class="footer">
        <p>Поддерживаемые форматы: AVI → MOV (ProRes/H.264)</p>
      </footer>
    </div>
  </div>
</template>

<script>
import VideoConverter from './components/VideoConverter.vue'

export default {
  name: 'App',
  components: {
    VideoConverter
  }
}
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  text-align: center;
  color: white;
  margin-bottom: 40px;
}

.header h1 {
  font-size: 3rem;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.header p {
  font-size: 1.2rem;
  margin: 0;
  opacity: 0.9;
}

.main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.footer {
  text-align: center;
  color: white;
  margin-top: 40px;
  opacity: 0.8;
}
</style>
