<template>
  <!-- Mídias do post em carrossel, na ordem do post; tocar numa mídia abre no tamanho real -->
  <div class="relative aspect-square bg-surface-200/70 dark:bg-surface-900 overflow-hidden group/carousel" role="region" :aria-label="`Mídias de ${title}`" aria-roledescription="carrossel">
    <div
      v-if="slides.length > 0"
      ref="trackRef"
      class="flex h-full overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      @scroll.passive="onScroll"
      @scrollend="onScrollEnd"
    >
      <button
        v-for="(media, i) in slides"
        :key="media.id"
        type="button"
        class="relative shrink-0 w-full h-full snap-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
        :aria-label="`Abrir mídia ${i + 1} de ${slides.length}: ${media.alias}`"
        @click="openMediaViewer(media)"
      >
        <MediaImage :media-id="media.id" :alt="media.alias" :video="media.media_type === 'video'" />
      </button>
    </div>

    <div v-else class="w-full h-full flex flex-col items-center justify-center text-surface-400 dark:text-surface-500 text-sm">
      <ImageOff class="w-10 h-10 mb-1" />Sem mídia
    </div>

    <span
      v-if="format === 'reels'"
      class="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold"
    >
      <Clapperboard class="w-3.5 h-3.5" />Reels
    </span>
    <span
      v-else-if="slides.length > 1"
      class="pointer-events-none absolute top-3 right-3 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold tabular-nums"
      aria-live="polite"
    >
      {{ current + 1 }}/{{ slides.length }}
    </span>

    <template v-if="slides.length > 1">
      <button
        type="button"
        class="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-50/90 dark:bg-surface-900/90 text-surface-900 dark:text-surface-50 flex items-center justify-center transition-opacity disabled:opacity-0 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
        :disabled="current === 0"
        aria-label="Mídia anterior"
        @click="go(current - 1)"
      >
        <ChevronLeft class="w-5 h-5" />
      </button>
      <button
        type="button"
        class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-surface-50/90 dark:bg-surface-900/90 text-surface-900 dark:text-surface-50 flex items-center justify-center transition-opacity disabled:opacity-0 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
        :disabled="current === slides.length - 1"
        aria-label="Próxima mídia"
        @click="go(current + 1)"
      >
        <ChevronRight class="w-5 h-5" />
      </button>

      <div class="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center gap-1.5" aria-hidden="true">
        <span
          v-for="(media, i) in slides"
          :key="media.id"
          :class="['h-1.5 rounded-full transition-all', i === current ? 'w-4 bg-white' : 'w-1.5 bg-white/60']"
        ></span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import MediaImage from './MediaImage.vue'
import { useMediaViewer } from '@/composables/useMediaViewer'
import type { MediaItem, PostFormat, PostMediaItem } from '@/types/api'
import { ChevronLeft, ChevronRight, Clapperboard, ImageOff } from '@lucide/vue'

const props = defineProps<{
  title: string
  medias: PostMediaItem[]
  format?: PostFormat
  coverMedia?: MediaItem | null
}>()

const { openMediaViewer } = useMediaViewer()

// Reels: a capa primeiro (como aparece no feed), depois o vídeo
const slides = computed<MediaItem[]>(() => {
  const ordered = [...props.medias].sort((a, b) => a.position - b.position).map(pm => pm.media)
  if (props.format === 'reels' && props.coverMedia && !ordered.some(m => m.id === props.coverMedia!.id)) {
    return [props.coverMedia, ...ordered]
  }
  return ordered
})

const trackRef = ref<HTMLElement | null>(null)
const current = ref(0)

// Durante a rolagem suave o scrollLeft passa pela metade do caminho e o índice
// arredondado oscila. Por isso o índice só é recalculado quando a rolagem para.
// Navegando pelas setas, o índice alvo é fixado na hora e a rolagem é ignorada até terminar.
let navigating = false
let settleTimer: ReturnType<typeof setTimeout> | undefined

function indexFromScroll(): number | null {
  const el = trackRef.value
  if (!el || el.clientWidth === 0) return null
  return Math.round(el.scrollLeft / el.clientWidth)
}

function settle() {
  clearTimeout(settleTimer)
  if (navigating) {
    navigating = false
    return
  }
  const i = indexFromScroll()
  if (i !== null) current.value = i
}

// Fallback para navegadores sem o evento scrollend (Safari): considera parado após 120 ms sem rolar
function onScroll() {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settle, navigating ? 700 : 120)
}

function onScrollEnd() {
  settle()
}

function go(index: number) {
  const el = trackRef.value
  if (!el) return
  const i = Math.max(0, Math.min(slides.value.length - 1, index))
  if (i === current.value) return
  navigating = true
  current.value = i
  el.scrollTo({ left: i * el.clientWidth })
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settle, 700)
}

onBeforeUnmount(() => clearTimeout(settleTimer))
</script>
