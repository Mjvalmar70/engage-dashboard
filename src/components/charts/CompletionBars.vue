<template>
  <section ref="sectionEl" class="section-wrap">
    <div class="section-header">
      <p class="section-label">Tasa de completación</p>
      <h2 class="section-title">Completados vs. Solo accedidos</h2>
    </div>

    <!-- Global summary -->
    <div class="summary-banner">
      <span class="summary-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </span>
      <span class="summary-text">
        El <strong>{{ globalCompletionPct.toFixed(1) }}%</strong> de los accesos han resultado en una completación
      </span>
    </div>

    <!-- Bars -->
    <div class="bars-list">
      <div
        v-for="cat in completionByCategory"
        :key="cat.categoria"
        class="bar-row"
        @mouseenter="hoveredCat = cat"
        @mouseleave="hoveredCat = null"
      >
        <!-- Category label -->
        <div class="cat-label-wrap">
          <span class="cat-label">{{ cat.categoria }}</span>
          <span class="cat-accesos">{{ cat.accesos.toLocaleString('es-ES') }} accesos</span>
        </div>

        <!-- Stacked bar -->
        <div class="bar-stack-wrap">
          <div class="bar-stack" :title="tooltipText(cat)">
            <div
              class="bar-segment bar-segment--completados"
              :style="{ width: cat.completionPct + '%' }"
            >
              <span v-if="cat.completionPct > 8" class="segment-label">{{ cat.completionPct.toFixed(0) }}%</span>
            </div>
            <div
              class="bar-segment bar-segment--accedidos"
              :style="{ width: cat.noCompletadosPct + '%' }"
            >
              <span v-if="cat.noCompletadosPct > 8" class="segment-label">{{ cat.noCompletadosPct.toFixed(0) }}%</span>
            </div>
          </div>
        </div>

        <!-- Tooltip on hover -->
        <Transition name="fade">
          <div v-if="hoveredCat?.categoria === cat.categoria" class="bar-tooltip">
            <strong>{{ cat.categoria }}</strong>
            <p>Accesos totales: {{ cat.accesos.toLocaleString('es-ES') }}</p>
            <p>Completados: {{ cat.completados.toLocaleString('es-ES') }} ({{ cat.completionPct.toFixed(1) }}%)</p>
            <p>Solo accedidos: {{ (cat.accesos - cat.completados).toLocaleString('es-ES') }} ({{ cat.noCompletadosPct.toFixed(1) }}%)</p>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Legend -->
    <div class="legend">
      <span class="legend-item">
        <span class="legend-dot legend-dot--completados"></span>
        Completados
      </span>
      <span class="legend-item">
        <span class="legend-dot legend-dot--accedidos"></span>
        Solo accedidos
      </span>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps({
  completionByCategory: { type: Array, required: true },
  globalCompletionPct:  { type: Number, required: true },
})

const sectionEl = ref(null)
const hoveredCat = ref(null)

function tooltipText(cat) {
  return `${cat.categoria} · ${cat.completionPct.toFixed(1)}% completado · ${cat.accesos.toLocaleString('es-ES')} accesos`
}

onMounted(() => {
  gsap.fromTo(
    sectionEl.value,
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: sectionEl.value, start: 'top 85%', once: true },
    }
  )
})
</script>

<style scoped>
.section-wrap {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 28px;
}

.section-header { margin-bottom: 20px; }

/* Summary banner */
.summary-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(74,222,128,0.08);
  border: 1px solid rgba(74,222,128,0.2);
  border-radius: 10px;
  padding: 10px 16px;
  margin-bottom: 24px;
}

.summary-icon {
  color: var(--color-success);
  display: flex;
  align-items: center;
}

.summary-text {
  font-size: 13px;
  color: var(--color-text-muted);
}

.summary-text strong {
  color: var(--color-success);
  font-weight: 700;
}

/* Bars */
.bars-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bar-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: default;
}

.cat-label-wrap {
  flex: 0 0 180px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.cat-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 175px;
}

.cat-accesos {
  font-size: 10px;
  color: var(--color-text-muted);
}

.bar-stack-wrap {
  flex: 1;
}

.bar-stack {
  display: flex;
  height: 28px;
  border-radius: 6px;
  overflow: hidden;
  background: rgba(255,255,255,0.04);
}

.bar-segment {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  transition: width 0.8s ease;
  min-width: 0;
}

.bar-segment--completados {
  background: var(--color-success);
  opacity: 0.85;
}

.bar-segment--accedidos {
  background: rgba(255,255,255,0.1);
}

.segment-label {
  font-size: 10px;
  font-weight: 700;
  color: rgba(0,0,0,0.6);
  white-space: nowrap;
  pointer-events: none;
}

.bar-segment--accedidos .segment-label {
  color: var(--color-text-muted);
}

/* Tooltip */
.bar-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 180px;
  background: #1E2535;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 10px 14px;
  z-index: 20;
  min-width: 220px;
  pointer-events: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
}

.bar-tooltip strong {
  display: block;
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  color: var(--color-text);
  margin-bottom: 6px;
}

.bar-tooltip p {
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.6;
}

/* Legend */
.legend {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-muted);
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-dot--completados { background: var(--color-success); opacity: 0.85; }
.legend-dot--accedidos   { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); }

/* Fade transition */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
