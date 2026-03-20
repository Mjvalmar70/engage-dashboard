<template>
  <header class="app-header">
    <div class="header-inner">
      <!-- Brand -->
      <div class="header-brand">
        <div class="logo-icon">iE</div>
        <div class="logo-text">
          <span class="brand-name">isEazy</span>
          <span class="brand-product">Engage Dashboard</span>
        </div>
      </div>

      <!-- Report info -->
      <div class="header-meta">
        <div class="report-info">
          <span class="report-client">{{ clientName }}</span>
          <span class="report-sep">·</span>
          <span class="report-date">{{ formattedDate }}</span>
        </div>
      </div>

      <!-- Change file -->
      <button class="change-btn" @click="$emit('change')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        Cambiar archivo
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  clientName: { type: String, default: '' },
  reportDate: { type: String, default: '' },
})

defineEmits(['change'])

const formattedDate = computed(() => {
  if (!props.reportDate) return ''
  // Try to parse and format nicely
  try {
    const d = new Date(props.reportDate)
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
    }
  } catch {}
  return props.reportDate
})
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(15, 10, 30, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(235,28,121,0.12);
}

.header-inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
  height: 60px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #EB1C79, #3B189B);
  box-shadow: 0 4px 12px rgba(235,28,121,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
  flex-shrink: 0;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.brand-name {
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
}

.brand-product {
  font-size: 10.5px;
  color: rgba(255,255,255,0.28);
  line-height: 1;
}

.header-meta {
  flex: 1;
  display: flex;
  align-items: center;
}

.report-info {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(235,28,121,0.07);
  border: 1px solid rgba(235,28,121,0.15);
  padding: 6px 14px;
  border-radius: 8px;
}

.report-client {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text);
}

.report-sep {
  color: var(--color-text-muted);
  opacity: 0.5;
}

.report-date {
  font-size: 12px;
  color: var(--color-text-muted);
  text-transform: capitalize;
}

.change-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-family: 'Work Sans', sans-serif;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.change-btn:hover {
  border-color: rgba(235,28,121,0.4);
  color: var(--color-primary);
  background: rgba(235,28,121,0.06);
}

@media (max-width: 640px) {
  .header-inner { padding: 0 16px; gap: 12px; }
  .brand-product { display: none; }
  .report-info { padding: 4px 10px; }
  .change-btn { padding: 6px 10px; }
  .change-btn span { display: none; }
}
</style>
