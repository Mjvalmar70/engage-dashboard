<template>
  <section ref="sectionEl" class="section-wrap">
    <div class="section-header">
      <p class="section-label">Ranking</p>
      <h2 class="section-title">Top contenidos</h2>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ 'tab-btn--active': activeTab === tab.key }"
        @click="setTab(tab.key)"
      >
        {{ tab.emoji }} {{ tab.label }}
      </button>
    </div>

    <!-- List -->
    <TransitionGroup name="list" tag="ol" class="top-list" mode="out-in">
      <li
        v-for="(item, idx) in currentList"
        :key="item['Nombre'] + activeTab"
        class="top-item"
      >
        <!-- Rank -->
        <span class="rank" :class="{ 'rank--top': idx < 3 }">{{ idx + 1 }}</span>

        <!-- Name + badge -->
        <div class="item-info">
          <span
            class="item-name"
            :title="item['Nombre']"
          >{{ truncate(item['Nombre'], 50) }}</span>
          <span class="type-badge" :class="typeBadgeClass(item['Tipo'])">{{ item['Tipo'] }}</span>
        </div>

        <!-- Metric + bar -->
        <div class="item-metric">
          <span class="metric-value">{{ formatMetric(item, activeTab) }}</span>
          <div class="bar-track">
            <div
              class="bar-fill"
              :style="{ width: barWidth(item, activeTab) + '%' }"
            ></div>
          </div>
        </div>
      </li>
    </TransitionGroup>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps({
  tops: { type: Object, required: true },
})

const sectionEl = ref(null)
const activeTab = ref('accesos')

const tabs = [
  { key: 'accesos',    emoji: '🔥', label: 'Más vistos' },
  { key: 'completion', emoji: '✅', label: 'Más completados' },
  { key: 'tiempo',     emoji: '⏱',  label: 'Más tiempo' },
  { key: 'engagement', emoji: '❤️', label: 'Más engagement' },
]

function setTab(key) {
  activeTab.value = key
}

const currentList = computed(() => props.tops[activeTab.value] || [])

function getMetricValue(item, tab) {
  if (tab === 'accesos')    return item['Accesos']
  if (tab === 'completion') return item['Completados %']
  if (tab === 'tiempo')     return item['Tiempo (mins)']
  if (tab === 'engagement') return (item['Likes'] || 0) + (item['Favs'] || 0)
  return 0
}

function formatMetric(item, tab) {
  const val = getMetricValue(item, tab)
  if (tab === 'completion') return val.toFixed(1) + '%'
  if (tab === 'tiempo') {
    const hrs = Math.floor(val / 60)
    const mins = Math.round(val % 60)
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`
  }
  return Math.round(val).toLocaleString('es-ES')
}

function barWidth(item, tab) {
  const list = currentList.value
  if (list.length === 0) return 0
  const maxVal = getMetricValue(list[0], tab)
  if (maxVal === 0) return 0
  return (getMetricValue(item, tab) / maxVal) * 100
}

function truncate(str, n) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

function typeBadgeClass(tipo) {
  const map = { PDF: 'type-badge--pdf', VIDEO: 'type-badge--video', AUDIO: 'type-badge--audio', TEST: 'type-badge--test' }
  return map[tipo] || 'type-badge--other'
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

/* Tabs */
.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.tab-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text-muted);
  font-family: 'DM Sans', sans-serif;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.tab-btn:hover {
  border-color: rgba(235,28,121,0.3);
  color: var(--color-text);
}

.tab-btn--active {
  background: rgba(235,28,121,0.1);
  border-color: rgba(235,28,121,0.4);
  color: var(--color-primary);
}

/* List */
.top-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.top-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  transition: background 0.2s ease, border-color 0.2s ease;
  cursor: default;
}

.top-item:hover {
  background: rgba(255,255,255,0.03);
  border-color: var(--color-border);
}

/* Rank */
.rank {
  flex: 0 0 24px;
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text-muted);
  text-align: center;
}

.rank--top {
  color: var(--color-primary);
}

/* Info */
.item-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.item-name {
  font-size: 13px;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

/* Metric */
.item-metric {
  flex: 0 0 140px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.metric-value {
  font-family: 'Syne', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.bar-track {
  width: 100%;
  height: 3px;
  background: rgba(255,255,255,0.06);
  border-radius: 2px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #EB1C79, #3B189B);
  border-radius: 2px;
  transition: width 0.3s ease;
}

/* List transition */
.list-move,
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
.list-leave-active {
  position: absolute;
}
</style>
