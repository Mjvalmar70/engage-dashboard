<template>
  <div id="app-root">
    <!-- EMPTY / ERROR: DropZone -->
    <Transition name="fade" mode="out-in">
      <DropZone v-if="store.status === 'empty' || store.status === 'error' || store.status === 'loading'" />

      <!-- READY: Dashboard -->
      <div v-else-if="store.status === 'ready'" class="dashboard-root">
        <!-- Header -->
        <AppHeader
          :client-name="store.clientName"
          :report-date="store.reportDate"
          @change="resetStore"
        />

        <!-- Main content -->
        <main class="dashboard-main">
          <div class="dashboard-container">

            <!-- No data banner -->
            <div v-if="store.kpis.totalAccesos === 0" class="no-data-banner">
              No hay datos de consumo en este período
            </div>

            <!-- Hero KPIs -->
            <KpiGrid :kpis="store.kpis" />

            <!-- Row: Dona + Top contenidos -->
            <div class="grid-2col">
              <ContentTypeDonut :by-type="store.byType" />
              <TopContentsList :tops="store.tops" />
            </div>

            <!-- Treemap (full width) -->
            <CategoryTreemap :category-tree="store.categoryTree" />

            <!-- Row: Completion bars + Table -->
            <div class="grid-2col grid-2col--40-60">
              <CompletionBars
                :completion-by-category="store.completionByCategory"
                :global-completion-pct="store.kpis.completionPct"
              />
              <div class="table-col" :class="{ 'table-col--hidden': isMobile }">
                <ContentTable :rows="store.rows" />
              </div>
            </div>

            <!-- Mobile: show table button -->
            <div v-if="isMobile" class="mobile-table-btn-wrap">
              <button class="mobile-table-btn" @click="showMobileTable = true">
                Ver tabla completa
              </button>
            </div>

            <!-- Mobile table modal -->
            <Transition name="fade">
              <div v-if="isMobile && showMobileTable" class="mobile-table-overlay">
                <div class="mobile-table-container">
                  <button class="mobile-table-close" @click="showMobileTable = false">✕ Cerrar</button>
                  <ContentTable :rows="store.rows" />
                </div>
              </div>
            </Transition>

          </div>
        </main>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { store, resetStore } from './store/dashboard.js'

import DropZone        from './components/upload/DropZone.vue'
import AppHeader       from './components/layout/AppHeader.vue'
import KpiGrid         from './components/kpis/KpiGrid.vue'
import ContentTypeDonut from './components/charts/ContentTypeDonut.vue'
import TopContentsList from './components/charts/TopContentsList.vue'
import CategoryTreemap from './components/charts/CategoryTreemap.vue'
import CompletionBars  from './components/charts/CompletionBars.vue'
import ContentTable    from './components/table/ContentTable.vue'

const MOBILE_BREAKPOINT = 1024
const isMobile = ref(false)
const showMobileTable = ref(false)

function checkMobile() {
  isMobile.value = window.innerWidth < MOBILE_BREAKPOINT
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.dashboard-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.dashboard-main {
  flex: 1;
  padding: 32px 0 64px;
}

.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 2-column grid — equal columns */
.grid-2col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

/* 40/60 split */
.grid-2col--40-60 {
  grid-template-columns: 2fr 3fr;
}

.table-col--hidden {
  display: none;
}

/* No data banner */
.no-data-banner {
  background: rgba(255,107,107,0.08);
  border: 1px solid rgba(255,107,107,0.25);
  border-radius: 12px;
  padding: 14px 20px;
  font-size: 14px;
  color: var(--color-accent);
  text-align: center;
}

/* Mobile table button */
.mobile-table-btn-wrap {
  display: flex;
  justify-content: center;
}

.mobile-table-btn {
  background: rgba(235,28,121,0.1);
  border: 1px solid rgba(235,28,121,0.3);
  color: var(--color-primary);
  font-family: 'DM Sans', sans-serif;
  font-size: 14px;
  font-weight: 500;
  padding: 12px 28px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mobile-table-btn:hover {
  background: rgba(235,28,121,0.15);
}

/* Mobile overlay */
.mobile-table-overlay {
  position: fixed;
  inset: 0;
  background: var(--color-bg);
  z-index: 200;
  overflow-y: auto;
  padding: 24px 16px;
}

.mobile-table-container {
  max-width: 900px;
  margin: 0 auto;
}

.mobile-table-close {
  background: none;
  border: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 20px;
  transition: all 0.2s ease;
}

.mobile-table-close:hover {
  border-color: rgba(235,28,121,0.4);
  color: var(--color-primary);
}

/* Responsive */
@media (max-width: 1024px) {
  .dashboard-container { padding: 0 20px; }
  .grid-2col,
  .grid-2col--40-60 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .dashboard-container { padding: 0 12px; }
  .dashboard-main { padding: 20px 0 48px; }
}

/* App root fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
