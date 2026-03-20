<template>
  <div class="dropzone-wrapper">
    <!-- Logo / Brand -->
    <div class="brand">
      <div class="logo-icon">iE</div>
      <div class="logo-text">
        <span class="brand-name">isEazy</span>
        <span class="brand-sub">Engage Dashboard</span>
      </div>
    </div>

    <!-- Drop area -->
    <div
      class="drop-area"
      :class="{ 'drop-area--over': isDragging, 'drop-area--error': hasError }"
      @dragenter.prevent="isDragging = true"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
      @click="triggerInput"
    >
      <!-- Icon -->
      <div class="drop-icon" :class="{ 'drop-icon--error': hasError }">
        <svg v-if="!hasError" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 17H7A5 5 0 0 1 7 7h1" stroke-linecap="round"/>
          <path d="M15 7h1a5 5 0 0 1 0 10h-2" stroke-linecap="round"/>
          <path d="M12 12v6" stroke-linecap="round"/>
          <path d="M9 15l3-3 3 3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <svg v-else width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15" stroke-linecap="round"/>
          <line x1="9" y1="9" x2="15" y2="15" stroke-linecap="round"/>
        </svg>
      </div>

      <div v-if="!hasError">
        <h2 class="drop-title">Sube el informe de Engage para generar el dashboard</h2>
        <p class="drop-subtitle">Arrastra tu archivo .xlsx aquí o haz clic para seleccionarlo</p>
      </div>
      <div v-else>
        <h2 class="drop-title drop-title--error">{{ errorMessage }}</h2>
        <p class="drop-subtitle">Haz clic para intentar con otro archivo</p>
      </div>

      <!-- File type hint -->
      <div class="drop-hint">
        <span class="hint-badge">XLSX</span>
        <span class="hint-text">Exportación de Engage · isEazy</span>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="spinner"></div>
      <p class="loading-text">Procesando datos...</p>
    </div>

    <!-- Hidden file input -->
    <input
      ref="fileInput"
      type="file"
      accept=".xlsx"
      class="hidden-input"
      @change="handleFileInput"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useExcelParser } from '../../composables/useExcelParser.js'
import { store, loadData } from '../../store/dashboard.js'

const { parseFile } = useExcelParser()

const isDragging = ref(false)
const isLoading  = ref(false)
const hasError   = ref(false)
const errorMessage = ref('')
const fileInput  = ref(null)

function triggerInput() {
  if (!isLoading.value) fileInput.value?.click()
}

function handleDrop(e) {
  isDragging.value = false
  const file = e.dataTransfer.files[0]
  if (file) processFile(file)
}

function handleFileInput(e) {
  const file = e.target.files[0]
  if (file) processFile(file)
  e.target.value = '' // reset para permitir re-subir el mismo archivo
}

async function processFile(file) {
  hasError.value  = false
  isLoading.value = true
  store.status    = 'loading'

  try {
    const { rows, clientName, reportDate } = await parseFile(file)
    loadData({ rows, clientName, reportDate })
  } catch (err) {
    isLoading.value = false
    hasError.value  = true
    store.status    = 'error'

    if (err.message === 'FORMAT_ERROR') {
      errorMessage.value = 'Formato no compatible. Por favor sube un archivo .xlsx de Engage'
    } else if (err.message === 'FORMAT_MISMATCH') {
      errorMessage.value = 'El archivo no tiene el formato esperado de Engage'
    } else {
      errorMessage.value = 'Error al leer el archivo. Inténtalo de nuevo.'
    }
  } finally {
    if (store.status !== 'error') isLoading.value = false
  }
}
</script>

<style scoped>
.dropzone-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  position: relative;
}

.brand {
  position: fixed;
  top: 20px;
  left: 28px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, #EB1C79, #3B189B);
  box-shadow: 0 4px 12px rgba(235,28,121,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  flex-shrink: 0;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
}

.brand-sub {
  font-size: 10.5px;
  color: rgba(255,255,255,0.28);
}

.drop-area {
  width: 100%;
  max-width: 540px;
  background: var(--color-surface);
  border: 1.5px dashed rgba(235,28,121,0.2);
  border-radius: 20px;
  padding: 56px 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
  text-align: center;
}

.drop-area:hover,
.drop-area--over {
  border-color: #EB1C79;
  box-shadow: 0 0 48px rgba(235,28,121,0.1), inset 0 0 32px rgba(235,28,121,0.04);
  background: rgba(235,28,121,0.04);
}

.drop-area--error {
  border-color: #EF4444;
  box-shadow: 0 0 40px rgba(239,68,68,0.08);
}

.drop-icon {
  background: linear-gradient(135deg, #EB1C79, #3B189B);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 4px;
  opacity: 0.9;
  /* SVG no acepta gradient via text, usamos color directo */
  color: #EB1C79;
}

.drop-icon--error {
  color: #EF4444;
  -webkit-text-fill-color: unset;
  background: none;
}

.drop-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
  margin-bottom: 4px;
}

.drop-title--error {
  color: #EF4444;
  font-size: 16px;
}

.drop-subtitle {
  font-size: 14px;
  color: var(--color-text-muted);
  line-height: 1.5;
}

.drop-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.hint-badge {
  background: var(--bg-pink-soft);
  color: var(--color-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  padding: 3px 8px;
  border-radius: 99px;
}

.hint-text {
  font-size: 12px;
  color: var(--color-text-muted);
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15,10,30,0.88);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 50;
  backdrop-filter: blur(8px);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(235,28,121,0.15);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 14px;
  color: var(--color-text-muted);
  font-family: 'Work Sans', sans-serif;
}

.hidden-input {
  display: none;
}
</style>
