<template>
  <section ref="sectionEl" class="kpi-section">
    <div class="kpi-grid">
      <KpiCard
        label="Total Accesos"
        :value="kpis.totalAccesos"
        subtext="Interacciones con contenidos"
        :icon="icons.accesos"
        variant="primary"
        :delay="0"
      />
      <KpiCard
        label="Completados"
        :value="kpis.totalCompletados"
        subtext="Contenidos finalizados"
        :icon="icons.completados"
        variant="success"
        :delay="0.1"
      />
      <KpiCard
        label="% Completion Global"
        :value="kpis.completionPct"
        suffix="%"
        :decimals="1"
        subtext="Tasa de finalización"
        :icon="icons.completion"
        variant="primary"
        show-circle
        :delay="0.2"
      />
      <KpiCard
        label="Tiempo consumido"
        :value="kpis.totalHoras"
        suffix="h"
        :decimals="0"
        subtext="Horas de formación totales"
        :icon="icons.tiempo"
        variant="default"
        :delay="0.3"
      />
      <KpiCard
        label="Total Contenidos"
        :value="kpis.totalContenidos"
        subtext="Contenidos con accesos"
        :icon="icons.contenidos"
        variant="default"
        :delay="0.4"
      />
      <KpiCard
        label="Engagement Score"
        :value="kpis.engagementScore"
        suffix="/10"
        :decimals="1"
        subtext="Interacción media ponderada"
        :icon="icons.engagement"
        variant="accent"
        :delay="0.5"
      />
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import KpiCard from './KpiCard.vue'

gsap.registerPlugin(ScrollTrigger)

defineProps({
  kpis: { type: Object, required: true },
})

const sectionEl = ref(null)

const icons = {
  accesos: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  completados: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  completion: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  tiempo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  contenidos: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  engagement: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
}

onMounted(() => {
  if (!sectionEl.value) return

  const cards = sectionEl.value.querySelectorAll('.kpi-card')
  gsap.fromTo(
    cards,
    { opacity: 0, y: 32, scale: 0.96 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionEl.value,
        start: 'top 85%',
        once: true,
      },
    }
  )
})
</script>

<style scoped>
.kpi-section {
  padding: 0 0 8px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

@media (max-width: 1024px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
