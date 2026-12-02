<template>
  <!-- Arte fictícia de post, feita em CSS para os mockups da landing -->
  <div :class="['relative w-full h-full overflow-hidden flex flex-col justify-between dark:brightness-90 dark:saturate-[0.85]', theme.bg]">
    <div :class="['flex items-center justify-between px-[8%] pt-[8%] text-[0.55em] font-semibold', theme.ink]">
      <span>{{ brand }}</span>
      <span v-if="slides > 1" class="opacity-70 tabular-nums">1/{{ slides }}</span>
    </div>
    <p :class="['px-[8%] font-display font-extrabold leading-[0.95] tracking-tight text-[1.5em]', theme.ink]">
      {{ headline }}
    </p>
    <div class="px-[8%] pb-[8%] flex items-end justify-between">
      <span :class="['text-[0.5em] font-medium', theme.ink, 'opacity-80']">{{ footnote }}</span>
      <span :class="['block w-[22%] aspect-square rounded-full', theme.dot]"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  brand: string
  headline: string
  footnote?: string
  tone?: 'amber' | 'rose' | 'sky' | 'lime'
  slides?: number
}>(), {
  footnote: '',
  tone: 'amber',
  slides: 1
})

const themes = {
  amber: { bg: 'bg-amber-200', ink: 'text-amber-950', dot: 'bg-orange-500' },
  rose: { bg: 'bg-rose-200', ink: 'text-rose-950', dot: 'bg-rose-500' },
  sky: { bg: 'bg-sky-200', ink: 'text-sky-950', dot: 'bg-sky-600' },
  lime: { bg: 'bg-lime-200', ink: 'text-lime-950', dot: 'bg-lime-600' }
}

const theme = computed(() => themes[props.tone])
</script>
