<template>
  <section ref="sectionEl" class="section-wrap">
    <div class="section-header">
      <p class="section-label">Detalle</p>
      <h2 class="section-title">Consumo individual</h2>
    </div>

    <!-- Filters -->
    <div class="filters">
      <!-- Search -->
      <div class="search-wrap">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35" stroke-linecap="round"/></svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por nombre..."
          class="search-input"
        />
        <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">✕</button>
      </div>

      <!-- Type filter -->
      <div class="type-filters">
        <button
          class="filter-chip"
          :class="{ 'filter-chip--active': selectedTypes.length === 0 }"
          @click="selectedTypes = []"
        >Todos</button>
        <button
          v-for="tipo in availableTypes"
          :key="tipo"
          class="filter-chip type-badge"
          :class="[typeBadgeClass(tipo), { 'filter-chip--active': selectedTypes.includes(tipo) }]"
          @click="toggleType(tipo)"
        >{{ tipo }}</button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.key" @click="sortBy(col.key)" class="th-sortable">
              {{ col.label }}
              <span class="sort-icon" :class="sortIconClass(col.key)">
                {{ sortKey === col.key ? (sortAsc ? '↑' : '↓') : '↕' }}
              </span>
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <template v-if="paginatedRows.length > 0">
            <template v-for="row in paginatedRows" :key="row['Nombre'] + row['Tipo']">
              <tr
                class="data-row"
                :class="{ 'data-row--expanded': expandedRow === rowKey(row) }"
                @click="toggleExpand(rowKey(row))"
              >
                <td class="td-name">
                  <span :title="row['Nombre']">{{ truncate(row['Nombre'], 50) }}</span>
                </td>
                <td>
                  <span class="type-badge" :class="typeBadgeClass(row['Tipo'])">{{ row['Tipo'] }}</span>
                </td>
                <td class="td-num">{{ (row['Accesos'] || 0).toLocaleString('es-ES') }}</td>
                <td class="td-num">{{ (row['Completados'] || 0).toLocaleString('es-ES') }}</td>
                <td class="td-num">
                  <span class="pct-chip" :style="pctStyle(row['Completados %'])">
                    {{ (row['Completados %'] || 0).toFixed(1) }}%
                  </span>
                </td>
                <td class="td-num">{{ (row['Tiempo medio'] || 0).toFixed(1) }} min</td>
                <td class="td-num">{{ row['Likes'] || 0 }}</td>
                <td class="td-num">{{ row['Favs'] || 0 }}</td>
                <td class="td-expand">
                  <span class="expand-icon" :class="{ 'expand-icon--open': expandedRow === rowKey(row) }">▾</span>
                </td>
              </tr>
              <!-- Expanded row -->
              <tr v-if="expandedRow === rowKey(row)" class="expanded-row">
                <td colspan="9">
                  <div class="expanded-content">
                    <div class="expanded-grid">
                      <div class="expanded-item" v-if="row['Autor']">
                        <span class="exp-label">Autor</span>
                        <span class="exp-value">{{ row['Autor'] }}</span>
                      </div>
                      <div class="expanded-item" v-if="row['Fecha publicación']">
                        <span class="exp-label">Publicado</span>
                        <span class="exp-value">{{ row['Fecha publicación'] }}</span>
                      </div>
                      <div class="expanded-item">
                        <span class="exp-label">Comentarios</span>
                        <span class="exp-value">{{ row['Comentarios'] || 0 }}</span>
                      </div>
                      <div class="expanded-item">
                        <span class="exp-label">Descargas</span>
                        <span class="exp-value">{{ row['Descargas'] || 0 }}</span>
                      </div>
                      <div class="expanded-item">
                        <span class="exp-label">Compartidos</span>
                        <span class="exp-value">{{ row['Compartidos'] || 0 }}</span>
                      </div>
                      <div class="expanded-item" v-if="row['Valoración media']">
                        <span class="exp-label">Valoración</span>
                        <span class="exp-value">{{ (row['Valoración media'] || 0).toFixed(2) }} ★</span>
                      </div>
                    </div>
                    <div class="expanded-path" v-if="row['Ruta']">
                      <span class="exp-label">Ruta</span>
                      <span class="exp-value exp-path">{{ row['Ruta'] }}</span>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </template>
          <tr v-else>
            <td colspan="9" class="td-empty">Sin resultados para este filtro</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="pagination">
      <span class="pagination-info">
        Mostrando {{ paginationFrom }}–{{ paginationTo }} de {{ filteredRows.length }} contenidos
      </span>
      <div class="pagination-controls">
        <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">‹</button>
        <span class="page-current">{{ currentPage }} / {{ totalPages }}</span>
        <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">›</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps({
  rows: { type: Array, required: true },
})

const sectionEl   = ref(null)
const searchQuery = ref('')
const selectedTypes = ref([])
const sortKey     = ref('Accesos')
const sortAsc     = ref(false)
const currentPage = ref(1)
const expandedRow = ref(null)
const PAGE_SIZE   = 25

const columns = [
  { key: 'Nombre',        label: 'Nombre' },
  { key: 'Tipo',          label: 'Tipo' },
  { key: 'Accesos',       label: 'Accesos' },
  { key: 'Completados',   label: 'Completados' },
  { key: 'Completados %', label: '% Completion' },
  { key: 'Tiempo medio',  label: 'T. medio' },
  { key: 'Likes',         label: 'Likes' },
  { key: 'Favs',          label: 'Favs' },
]

const availableTypes = computed(() => {
  const set = new Set(props.rows.map(r => r['Tipo']).filter(Boolean))
  return [...set].sort()
})

const filteredRows = computed(() => {
  let list = props.rows

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(r => r['Nombre']?.toLowerCase().includes(q))
  }

  if (selectedTypes.value.length > 0) {
    list = list.filter(r => selectedTypes.value.includes(r['Tipo']))
  }

  // Sort
  return [...list].sort((a, b) => {
    let va = a[sortKey.value] ?? ''
    let vb = b[sortKey.value] ?? ''
    // Numeric sort for numeric fields
    if (typeof va === 'number' || !isNaN(va)) {
      va = Number(va); vb = Number(vb)
    } else {
      va = String(va).toLowerCase(); vb = String(vb).toLowerCase()
    }
    if (va < vb) return sortAsc.value ? -1 : 1
    if (va > vb) return sortAsc.value ? 1 : -1
    return 0
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / PAGE_SIZE)))

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredRows.value.slice(start, start + PAGE_SIZE)
})

const paginationFrom = computed(() => filteredRows.value.length === 0 ? 0 : (currentPage.value - 1) * PAGE_SIZE + 1)
const paginationTo   = computed(() => Math.min(currentPage.value * PAGE_SIZE, filteredRows.value.length))

// Reset page on filter change
watch([searchQuery, selectedTypes, sortKey, sortAsc], () => { currentPage.value = 1 })

function sortBy(key) {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    sortAsc.value = false
  }
}

function sortIconClass(key) {
  if (sortKey.value !== key) return 'sort-icon--neutral'
  return sortAsc.value ? 'sort-icon--asc' : 'sort-icon--desc'
}

function toggleType(tipo) {
  const idx = selectedTypes.value.indexOf(tipo)
  if (idx === -1) selectedTypes.value.push(tipo)
  else selectedTypes.value.splice(idx, 1)
}

function toggleExpand(key) {
  expandedRow.value = expandedRow.value === key ? null : key
}

function rowKey(row) {
  return `${row['Nombre']}-${row['Tipo']}-${row['Accesos']}`
}

function truncate(str, n) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

function typeBadgeClass(tipo) {
  const map = { PDF: 'type-badge--pdf', VIDEO: 'type-badge--video', AUDIO: 'type-badge--audio', TEST: 'type-badge--test' }
  return map[tipo] || 'type-badge--other'
}

function pctStyle(pct) {
  const val = pct || 0
  if (val >= 80) return { color: 'var(--color-success)', background: 'rgba(74,222,128,0.1)' }
  if (val >= 50) return { color: 'var(--color-primary)', background: 'rgba(235,28,121,0.1)' }
  return { color: 'var(--color-text-muted)', background: 'rgba(255,255,255,0.05)' }
}

onMounted(() => {
  gsap.fromTo(
    sectionEl.value,
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: sectionEl.value, start: 'top 90%', once: true },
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

/* Filters */
.filters {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  max-width: 360px;
}

.search-icon {
  position: absolute;
  left: 12px;
  color: var(--color-text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 8px 36px 8px 36px;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  color: var(--color-text);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease;
}

.search-input::placeholder { color: var(--color-text-muted); }
.search-input:focus { border-color: rgba(235,28,121,0.4); }

.search-clear {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  font-size: 11px;
  padding: 2px 4px;
  border-radius: 4px;
  transition: color 0.2s;
}
.search-clear:hover { color: var(--color-text); }

.type-filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.filter-chip {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  background: transparent;
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  color: var(--color-text-muted);
  transition: all 0.2s ease;
}

.filter-chip:hover { border-color: rgba(255,255,255,0.2); color: var(--color-text); }
.filter-chip--active { opacity: 1 !important; }
.filter-chip--active.type-badge--pdf   { background: rgba(59,130,246,0.2); border-color: #3B82F6; }
.filter-chip--active.type-badge--video { background: rgba(168,85,247,0.2); border-color: #A855F7; }
.filter-chip--active.type-badge--audio { background: rgba(74,222,128,0.2); border-color: #4ADE80; }
.filter-chip--active.type-badge--test  { background: rgba(249,115,22,0.2); border-color: #F97316; }
.filter-chip--active.type-badge--other { background: rgba(123,130,152,0.2); border-color: #7B8298; }
.filter-chip[class*="type-badge--"]:not(.filter-chip--active) { opacity: 0.5; }

/* Table */
.table-wrap {
  overflow-x: auto;
  border-radius: 12px;
  border: 1px solid var(--color-border);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table thead tr {
  background: rgba(255,255,255,0.02);
  border-bottom: 1px solid var(--color-border);
}

.th-sortable {
  padding: 10px 12px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  text-align: left;
  transition: color 0.2s ease;
}

.th-sortable:hover { color: var(--color-text); }

.sort-icon {
  font-size: 10px;
  margin-left: 4px;
  opacity: 0.4;
}
.sort-icon--asc,
.sort-icon--desc { opacity: 1; color: var(--color-primary); }

.data-row {
  border-bottom: 1px solid var(--color-border);
  cursor: pointer;
  transition: background 0.15s ease;
}

.data-row:hover,
.data-row--expanded {
  background: rgba(255,255,255,0.03);
}

.data-row td {
  padding: 10px 12px;
  color: var(--color-text);
  vertical-align: middle;
}

.td-name {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.td-num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.td-expand {
  text-align: center;
  width: 32px;
}

.expand-icon {
  display: inline-block;
  color: var(--color-text-muted);
  font-size: 16px;
  transition: transform 0.25s ease;
}

.expand-icon--open {
  transform: rotate(180deg);
}

.pct-chip {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

/* Expanded row */
.expanded-row td {
  padding: 0;
}

.expanded-content {
  padding: 16px 16px 20px;
  background: rgba(255,255,255,0.015);
  border-top: 1px solid var(--color-border);
  animation: expandIn 0.25s ease;
}

@keyframes expandIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.expanded-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 12px;
}

.expanded-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.exp-label {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.exp-value {
  font-size: 14px;
  color: var(--color-text);
}

.expanded-path {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.exp-path {
  font-size: 12px;
  color: var(--color-text-muted);
  word-break: break-all;
}

.td-empty {
  text-align: center;
  padding: 48px 24px;
  color: var(--color-text-muted);
  font-size: 14px;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  gap: 16px;
}

.pagination-info {
  font-size: 12px;
  color: var(--color-text-muted);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  width: 32px;
  height: 32px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-btn:hover:not(:disabled) {
  border-color: rgba(235,28,121,0.4);
  color: var(--color-primary);
}

.page-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.page-current {
  font-size: 12px;
  color: var(--color-text-muted);
  min-width: 60px;
  text-align: center;
}
</style>
