<template>
  <section ref="sectionEl" class="section-wrap">
    <div class="section-header">
      <p class="section-label">Árbol de categorías</p>
      <h2 class="section-title">Distribución por categoría</h2>
    </div>

    <!-- Breadcrumb -->
    <nav class="breadcrumb">
      <button class="crumb crumb--root" @click="goToLevel(0)">Todas las categorías</button>
      <template v-if="breadcrumb.length > 0">
        <span class="crumb-sep">›</span>
        <button
          v-for="(crumb, i) in breadcrumb"
          :key="crumb.name"
          class="crumb"
          :class="{ 'crumb--active': i === breadcrumb.length - 1 }"
          @click="goToLevel(i + 1)"
        >{{ crumb.name }}</button>
        <span v-if="i < breadcrumb.length - 2" class="crumb-sep">›</span>
      </template>
    </nav>

    <!-- Treemap grid -->
    <Transition name="zoom" mode="out-in">
      <div :key="currentLevelKey" class="treemap-grid" ref="treemapEl">
        <button
          v-for="block in currentNodes"
          :key="block.name"
          class="treemap-block"
          :style="blockStyle(block)"
          :title="tooltipText(block)"
          @click="drillDown(block)"
          @mouseenter="hoveredBlock = block"
          @mouseleave="hoveredBlock = null"
        >
          <div class="block-inner">
            <span class="block-name">{{ block.name }}</span>
            <span class="block-count">{{ block.count }} contenidos</span>
            <span class="block-accesos">{{ block.accesos.toLocaleString('es-ES') }} accesos</span>
            <span class="block-pct">{{ block.completionPct.toFixed(0) }}% completado</span>
          </div>

          <!-- Tooltip on hover -->
          <div v-if="hoveredBlock?.name === block.name" class="block-tooltip">
            <strong>{{ block.name }}</strong>
            <p>Contenidos: {{ block.count }}</p>
            <p>Accesos: {{ block.accesos.toLocaleString('es-ES') }}</p>
            <p>Completion: {{ block.completionPct.toFixed(1) }}%</p>
          </div>
        </button>
      </div>
    </Transition>

    <!-- Back button -->
    <div v-if="depth > 0" class="back-wrap">
      <button class="back-btn" @click="goBack">
        ← Volver
      </button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps({
  categoryTree: { type: Array, required: true },
})

const sectionEl   = ref(null)
const treemapEl   = ref(null)
const hoveredBlock = ref(null)

// Navigation state
const depth      = ref(0)       // 0 = root, 1 = L2, 2 = L3
const breadcrumb = ref([])      // array of { name, children }
const currentLevelKey = computed(() => breadcrumb.value.map(b => b.name).join('/') || 'root')

const currentNodes = computed(() => {
  if (depth.value === 0) return props.categoryTree
  const last = breadcrumb.value[breadcrumb.value.length - 1]
  return last?.children || []
})

const maxAccesos = computed(() => Math.max(...currentNodes.value.map(n => n.accesos), 1))

function drillDown(block) {
  if (!block.children || block.children.length === 0) return
  if (depth.value >= 2) return // max depth
  breadcrumb.value.push(block)
  depth.value++
}

function goBack() {
  if (depth.value === 0) return
  breadcrumb.value.pop()
  depth.value--
}

function goToLevel(level) {
  if (level === 0) {
    breadcrumb.value = []
    depth.value = 0
  } else {
    breadcrumb.value = breadcrumb.value.slice(0, level)
    depth.value = level
  }
}

// Color palette for treemap blocks
const TREEMAP_COLORS = [
  'rgba(0, 196, 204, 0.18)',
  'rgba(168, 85, 247, 0.18)',
  'rgba(74, 222, 128, 0.18)',
  'rgba(249, 115, 22, 0.18)',
  'rgba(59, 130, 246, 0.18)',
  'rgba(255, 107, 107, 0.18)',
  'rgba(234, 179, 8,  0.18)',
  'rgba(20, 184, 166, 0.18)',
]

const TREEMAP_BORDER = [
  'rgba(0, 196, 204, 0.35)',
  'rgba(168, 85, 247, 0.35)',
  'rgba(74, 222, 128, 0.35)',
  'rgba(249, 115, 22, 0.35)',
  'rgba(59, 130, 246, 0.35)',
  'rgba(255, 107, 107, 0.35)',
  'rgba(234, 179, 8,  0.35)',
  'rgba(20, 184, 166, 0.35)',
]

function blockStyle(block) {
  const idx = currentNodes.value.indexOf(block)
  // Width proportional to accesos — use flex-grow instead
  const grow = Math.max((block.accesos / maxAccesos.value) * 10, 1)
  return {
    flexGrow: grow,
    minWidth: '100px',
    background: TREEMAP_COLORS[idx % TREEMAP_COLORS.length],
    borderColor: TREEMAP_BORDER[idx % TREEMAP_BORDER.length],
  }
}

function tooltipText(block) {
  return `${block.name} · ${block.count} contenidos · ${block.accesos.toLocaleString('es-ES')} accesos · ${block.completionPct.toFixed(1)}% completado`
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

/* Breadcrumb */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  min-height: 28px;
}

.crumb {
  background: none;
  border: none;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  transition: color 0.2s ease, background 0.2s ease;
}

.crumb:hover,
.crumb--root:hover {
  color: var(--color-primary);
  background: rgba(235,28,121,0.08);
}

.crumb--active {
  color: var(--color-text);
  cursor: default;
  pointer-events: none;
}

.crumb--root {
  color: var(--color-primary);
  font-weight: 500;
}

.crumb-sep {
  color: var(--color-text-muted);
  font-size: 13px;
  opacity: 0.5;
}

/* Treemap */
.treemap-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
  min-height: 180px;
}

.treemap-block {
  position: relative;
  min-height: 120px;
  border-radius: 12px;
  border: 1px solid transparent;
  padding: 16px;
  cursor: pointer;
  text-align: left;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: visible;
}

.treemap-block:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0,0,0,0.3);
}

.block-inner {
  display: flex;
  flex-direction: column;
  gap: 2px;
  pointer-events: none;
}

.block-name {
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
  word-break: break-word;
  hyphens: auto;
}

.block-count,
.block-accesos,
.block-pct {
  font-size: 11px;
  color: var(--color-text-muted);
}

.block-accesos {
  color: var(--color-primary);
  font-weight: 500;
}

/* Tooltip */
.block-tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: #1E2535;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 10px 14px;
  z-index: 20;
  min-width: 180px;
  pointer-events: none;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
}

.block-tooltip strong {
  display: block;
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  color: var(--color-text);
  margin-bottom: 6px;
}

.block-tooltip p {
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.5;
}

/* Back */
.back-wrap {
  margin-top: 16px;
}

.back-btn {
  background: none;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  padding: 6px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:hover {
  border-color: rgba(235,28,121,0.3);
  color: var(--color-primary);
}

/* Transition */
.zoom-enter-active,
.zoom-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.zoom-enter-from {
  opacity: 0;
  transform: scale(0.97);
}
.zoom-leave-to {
  opacity: 0;
  transform: scale(1.02);
}
</style>
