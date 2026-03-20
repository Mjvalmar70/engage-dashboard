<template>
  <section ref="sectionEl" class="section-wrap">
    <div class="section-header">
      <p class="section-label">Distribución</p>
      <h2 class="section-title">Tipos de contenido</h2>
    </div>

    <div class="donut-layout">
      <!-- Dona -->
      <div class="chart-side">
        <div class="chart-container">
          <Doughnut
            v-if="chartData"
            :data="chartData"
            :options="chartOptions"
            @mousemove="onChartHover"
          />
          <!-- Centro del dona -->
          <div class="donut-center">
            <span class="donut-center-value">{{ highlightedType?.accesos?.toLocaleString('es-ES') ?? totalAccesos.toLocaleString('es-ES') }}</span>
            <span class="donut-center-label">{{ highlightedType?.tipo ?? 'accesos' }}</span>
          </div>
        </div>
      </div>

      <!-- Tabla lateral -->
      <div class="table-side">
        <table class="type-table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th class="text-right">Contenidos</th>
              <th class="text-right">Accesos</th>
              <th class="text-right">% Completion</th>
              <th class="text-right">T. medio (min)</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in byType"
              :key="row.tipo"
              :class="{ 'row-highlighted': highlightedType?.tipo === row.tipo }"
              @mouseenter="highlightedType = row"
              @mouseleave="highlightedType = null"
            >
              <td>
                <span class="type-badge" :class="typeBadgeClass(row.tipo)">
                  {{ row.tipo }}
                </span>
              </td>
              <td class="text-right num-cell">{{ row.count.toLocaleString('es-ES') }}</td>
              <td class="text-right num-cell">{{ row.accesos.toLocaleString('es-ES') }}</td>
              <td class="text-right num-cell">
                <span class="pct-bar-wrap">
                  <span class="pct-bar" :style="{ width: row.completionPct + '%', background: typeColor(row.tipo) }"></span>
                  <span class="pct-text">{{ row.completionPct.toFixed(1) }}%</span>
                </span>
              </td>
              <td class="text-right num-cell">{{ row.tiempoMedio.toFixed(1) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  byType: { type: Array, required: true },
})

const sectionEl = ref(null)
const highlightedType = ref(null)

const TYPE_COLORS = {
  PDF:    '#3B82F6',
  VIDEO:  '#A855F7',
  AUDIO:  '#4ADE80',
  TEST:   '#F97316',
}

function typeColor(tipo) {
  return TYPE_COLORS[tipo] || '#7B8298'
}

function typeBadgeClass(tipo) {
  const map = { PDF: 'type-badge--pdf', VIDEO: 'type-badge--video', AUDIO: 'type-badge--audio', TEST: 'type-badge--test' }
  return map[tipo] || 'type-badge--other'
}

const totalAccesos = computed(() =>
  props.byType.reduce((sum, t) => sum + t.accesos, 0)
)

const chartData = computed(() => ({
  labels: props.byType.map(t => t.tipo),
  datasets: [{
    data: props.byType.map(t => t.accesos),
    backgroundColor: props.byType.map(t => typeColor(t.tipo)),
    borderColor: '#0D0F14',
    borderWidth: 3,
    hoverBorderColor: '#EB1C79',
    hoverBorderWidth: 2,
    hoverOffset: 8,
  }],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: '70%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#161B27',
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 1,
      titleColor: '#E8EAF0',
      bodyColor: '#7B8298',
      titleFont: { family: 'Syne', weight: '700', size: 13 },
      bodyFont: { family: 'DM Sans', size: 12 },
      padding: 12,
      callbacks: {
        label(ctx) {
          const row = props.byType[ctx.dataIndex]
          return [
            ` Accesos: ${row.accesos.toLocaleString('es-ES')}`,
            ` Completion: ${row.completionPct.toFixed(1)}%`,
            ` Contenidos: ${row.count}`,
          ]
        },
      },
    },
  },
  onHover(event, elements) {
    if (elements.length > 0) {
      highlightedType.value = props.byType[elements[0].index]
    } else {
      highlightedType.value = null
    }
  },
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

.section-header {
  margin-bottom: 24px;
}

.donut-layout {
  display: flex;
  gap: 32px;
  align-items: flex-start;
}

.chart-side {
  flex: 0 0 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-container {
  position: relative;
  width: 200px;
  height: 200px;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.donut-center-value {
  font-family: 'Syne', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1;
}

.donut-center-label {
  font-size: 11px;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-top: 4px;
}

.table-side {
  flex: 1;
  overflow-x: auto;
}

.type-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.type-table thead tr {
  border-bottom: 1px solid var(--color-border);
}

.type-table th {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  padding: 0 12px 10px 0;
  white-space: nowrap;
}

.type-table th:first-child { padding-left: 0; }

.type-table tbody tr {
  border-bottom: 1px solid var(--color-border);
  transition: background 0.2s ease;
  cursor: default;
}

.type-table tbody tr:hover,
.row-highlighted {
  background: rgba(255,255,255,0.03);
}

.row-highlighted td { color: var(--color-text); }

.type-table td {
  padding: 10px 12px 10px 0;
  color: var(--color-text-muted);
  transition: color 0.2s ease;
}

.type-table td:first-child { padding-left: 0; }

.text-right { text-align: right; }
.num-cell { font-variant-numeric: tabular-nums; color: var(--color-text); }

.pct-bar-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.pct-bar {
  display: block;
  height: 4px;
  border-radius: 2px;
  max-width: 60px;
  min-width: 2px;
}

.pct-text {
  font-variant-numeric: tabular-nums;
  min-width: 40px;
  text-align: right;
}
</style>
