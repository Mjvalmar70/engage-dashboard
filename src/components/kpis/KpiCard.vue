<template>
  <div ref="cardEl" class="kpi-card glow-hover" :class="`kpi-card--${variant}`">
    <!-- Top row: icon + label -->
    <div class="kpi-top">
      <span class="kpi-icon" v-html="icon"></span>
      <span class="kpi-label">{{ label }}</span>
    </div>

    <!-- Value -->
    <div class="kpi-value">
      <span ref="counterEl" class="kpi-number">0</span>
      <span v-if="suffix" class="kpi-suffix">{{ suffix }}</span>
    </div>

    <!-- Circular progress for completion % -->
    <div v-if="showCircle" class="kpi-circle-wrap">
      <svg class="kpi-circle" viewBox="0 0 36 36">
        <path
          class="circle-bg"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          class="circle-fill"
          :stroke-dasharray="`${animatedPct}, 100`"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
    </div>

    <!-- Subtext -->
    <p class="kpi-subtext">{{ subtext }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import gsap from 'gsap'

const props = defineProps({
  label:      { type: String, required: true },
  value:      { type: Number, required: true },
  suffix:     { type: String, default: '' },
  decimals:   { type: Number, default: 0 },
  subtext:    { type: String, default: '' },
  icon:       { type: String, default: '' },
  variant:    { type: String, default: 'default' }, // default | success | accent | primary
  showCircle: { type: Boolean, default: false },
  delay:      { type: Number, default: 0 },
})

const cardEl    = ref(null)
const counterEl = ref(null)
const animatedPct = ref(0)

onMounted(() => {
  animateCounter()
})

watch(() => props.value, () => {
  animateCounter()
})

function animateCounter() {
  const obj = { val: 0 }

  gsap.to(obj, {
    val: props.value,
    duration: 1.5,
    delay: props.delay,
    ease: 'power2.out',
    onUpdate() {
      if (counterEl.value) {
        counterEl.value.textContent = formatNumber(obj.val, props.decimals)
      }
      if (props.showCircle) {
        animatedPct.value = obj.val
      }
    },
    onComplete() {
      if (counterEl.value) {
        counterEl.value.textContent = formatNumber(props.value, props.decimals)
      }
      if (props.showCircle) {
        animatedPct.value = props.value
      }
    },
  })
}

function formatNumber(val, decimals) {
  if (decimals > 0) {
    return val.toFixed(decimals).replace('.', ',')
  }
  // Separador de miles con punto
  return Math.round(val).toLocaleString('es-ES')
}
</script>

<style scoped>
.kpi-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 28px 28px 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  overflow: hidden;
  /* Glassmorphism */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

/* Luminous border top accent */
.kpi-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 20%;
  right: 20%;
  height: 1px;
  background: var(--accent-color);
  opacity: 0.5;
  border-radius: 0 0 4px 4px;
}

.kpi-card--primary  {
  --accent-color: #EB1C79;
  background: linear-gradient(135deg, rgba(235,28,121,0.1) 0%, rgba(59,24,155,0.08) 100%);
  border-color: rgba(235,28,121,0.2);
}
.kpi-card--success  { --accent-color: var(--color-success); }
.kpi-card--accent   {
  --accent-color: #3B189B;
  background: linear-gradient(135deg, rgba(59,24,155,0.1) 0%, rgba(168,85,247,0.06) 100%);
  border-color: rgba(59,24,155,0.2);
}
.kpi-card--default  { --accent-color: rgba(255,255,255,0.2); }

.kpi-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kpi-icon {
  display: flex;
  align-items: center;
  color: var(--accent-color, var(--color-primary));
  opacity: 0.9;
}

.kpi-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.kpi-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  line-height: 1;
}

.kpi-number {
  font-family: 'Work Sans', sans-serif;
  font-size: 38px;
  font-weight: 800;
  color: var(--color-text);
  letter-spacing: -0.02em;
  line-height: 1;
}

.kpi-suffix {
  font-family: 'Work Sans', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: var(--accent-color, var(--color-primary));
  letter-spacing: -0.01em;
}

.kpi-subtext {
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.4;
  margin-top: 2px;
}

/* Circular progress */
.kpi-circle-wrap {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 52px;
  height: 52px;
}

.kpi-circle {
  width: 52px;
  height: 52px;
  transform: rotate(-90deg);
}

.circle-bg {
  fill: none;
  stroke: rgba(255,255,255,0.06);
  stroke-width: 3.5;
  stroke-linecap: round;
}

.circle-fill {
  fill: none;
  stroke: var(--accent-color, var(--color-primary));
  stroke-width: 3.5;
  stroke-linecap: round;
  transition: stroke-dasharray 0.05s linear;
}
</style>
