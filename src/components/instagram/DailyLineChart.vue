<template>
  <!-- Linha diária de uma métrica; dia sem dado vira lacuna. Passar o mouse (ou tocar) mostra o dia. -->
  <div ref="boxRef" class="relative select-none">
    <svg
      ref="svgRef"
      :viewBox="`0 0 ${W} ${H}`"
      class="block w-full overflow-visible touch-pan-y"
      :height="H"
      role="img"
      :aria-label="ariaLabel"
      @pointermove="onPointer"
      @pointerdown="onPointer"
      @pointerleave="hover = null"
    >
      <!-- Grade e eixo Y -->
      <g class="text-surface-200 dark:text-surface-800">
        <line v-for="t in yTicks" :key="t" :x1="PAD_L" :x2="W" :y1="y(t)" :y2="y(t)" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" />
      </g>
      <g class="fill-surface-500 dark:fill-surface-400" font-size="11">
        <text v-for="t in yTicks" :key="`l${t}`" :x="PAD_L - 8" :y="y(t) + 4" text-anchor="end">{{ formatCompact(t) }}</text>
        <text v-for="i in xLabelIdx" :key="`x${i}`" :x="x(i)" :y="H - 4" :text-anchor="i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'">{{ formatDay(points[i].day) }}</text>
      </g>

      <!-- Linha, quebrada nas lacunas -->
      <path :d="pathD" fill="none" class="stroke-brand-600 dark:stroke-brand-400" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      <!-- Dia isolado entre lacunas: um ponto, para não sumir -->
      <circle v-for="i in loneIdx" :key="`p${i}`" :cx="x(i)" :cy="y(points[i].value!)" r="4" class="fill-brand-600 dark:fill-brand-400" />

      <!-- Mira do dia em foco -->
      <g v-if="hover !== null">
        <line :x1="x(hover)" :x2="x(hover)" :y1="PAD_T" :y2="H - PAD_B" class="stroke-surface-400 dark:stroke-surface-500" stroke-width="1" vector-effect="non-scaling-stroke" />
        <circle v-if="points[hover].value !== null" :cx="x(hover)" :cy="y(points[hover].value!)" r="5" class="fill-brand-600 dark:fill-brand-400 stroke-white dark:stroke-surface-900" stroke-width="2" />
      </g>
    </svg>

    <div
      v-if="hover !== null"
      class="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 px-2.5 py-1.5 text-xs shadow-sm whitespace-nowrap"
      :style="{ left: `${Math.min(92, Math.max(8, (x(hover) / W) * 100))}%` }"
    >
      <p class="text-surface-500 dark:text-surface-400">{{ formatDay(points[hover].day, true) }}</p>
      <p class="font-semibold tabular-nums text-surface-900 dark:text-surface-50">
        {{ points[hover].value === null ? 'Sem dado' : `${formatCount(points[hover].value)} ${label.toLowerCase()}` }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { formatCompact, formatCount, formatDay } from '@/utils/insights'

const props = defineProps<{
  // Dias em ordem crescente; value null = sem dado (lacuna)
  points: { day: string; value: number | null }[]
  label: string
}>()

const H = 220, PAD_L = 44, PAD_T = 8, PAD_B = 24
// Largura real do gráfico: o texto fica sempre do mesmo tamanho, sem esticar
const boxRef = ref<HTMLElement | null>(null)
const W = ref(640)
let observer: ResizeObserver | null = null
onMounted(() => {
  observer = new ResizeObserver(([entry]) => { W.value = Math.max(240, Math.round(entry.contentRect.width)) })
  if (boxRef.value) observer.observe(boxRef.value)
})
onBeforeUnmount(() => observer?.disconnect())
const svgRef = ref<SVGSVGElement | null>(null)
const hover = ref<number | null>(null)

const max = computed(() => Math.max(0, ...props.points.map(p => p.value ?? 0)))
// Topo "redondo" e 3 linhas de grade
const top = computed(() => {
  if (max.value <= 0) return 4
  const step = Math.pow(10, Math.floor(Math.log10(max.value)))
  const nice = [1, 2, 2.5, 5, 10].find(n => n * step >= max.value)! * step
  return nice
})
const yTicks = computed(() => [0, top.value / 2, top.value].map(v => (Number.isInteger(v) ? v : Math.round(v * 10) / 10)))

function x(i: number) {
  const n = props.points.length
  return n <= 1 ? (PAD_L + W.value) / 2 : PAD_L + (i / (n - 1)) * (W.value - PAD_L)
}
function y(v: number) {
  return H - PAD_B - (v / top.value) * (H - PAD_B - PAD_T)
}

const pathD = computed(() => {
  let d = '', open = false
  props.points.forEach((p, i) => {
    if (p.value === null) { open = false; return }
    d += `${open ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`
    open = true
  })
  return d
})
const loneIdx = computed(() => props.points.map((p, i) => i).filter(i =>
  props.points[i].value !== null && props.points[i - 1]?.value == null && props.points[i + 1]?.value == null
))
const xLabelIdx = computed(() => {
  const n = props.points.length
  if (n === 0) return []
  return [...new Set([0, Math.floor((n - 1) / 2), n - 1])]
})

const ariaLabel = computed(() => {
  const vals = props.points.filter(p => p.value !== null)
  if (!vals.length) return `${props.label}: sem dados no período`
  return `${props.label} por dia, de ${formatDay(props.points[0].day)} a ${formatDay(props.points[props.points.length - 1].day)}; maior valor ${formatCount(max.value)}`
})

function onPointer(event: PointerEvent) {
  const svg = svgRef.value
  if (!svg || props.points.length === 0) return
  const rect = svg.getBoundingClientRect()
  const px = ((event.clientX - rect.left) / rect.width) * W.value
  const n = props.points.length
  const i = n <= 1 ? 0 : Math.round(((px - PAD_L) / (W.value - PAD_L)) * (n - 1))
  hover.value = Math.max(0, Math.min(n - 1, i))
}
</script>
