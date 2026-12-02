<template>
  <!-- Galeria do post, como a de um produto: mídia grande e miniaturas ao lado (desktop) ou embaixo (celular) -->
  <div class="flex flex-col-reverse lg:flex-row gap-3">
    <div v-if="slides.length > 1" class="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[36rem] pb-1 lg:pb-0 lg:pr-1">
      <button
        v-for="(media, i) in slides"
        :key="media.id"
        type="button"
        :aria-label="`Ver mídia ${i + 1} de ${slides.length}${isCover(media) ? ' (capa)' : ''}`"
        :aria-pressed="active === i"
        :class="[
          'relative shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 bg-surface-200/70 dark:bg-surface-900 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
          active === i ? 'border-brand-600 dark:border-brand-400' : 'border-transparent hover:border-surface-300 dark:hover:border-surface-600'
        ]"
        @click="active = i"
        @mouseenter="active = i"
      >
        <MediaImage :media-id="media.id" :alt="media.alias" :video="media.media_type === 'video'" />
        <span v-if="isCover(media)" class="absolute inset-x-0 bottom-0 bg-surface-950/70 text-surface-50 text-[10px] font-semibold text-center leading-4">Capa</span>
      </button>
    </div>

    <div class="relative flex-1 aspect-square rounded-lg overflow-hidden border border-surface-200 dark:border-surface-800 bg-surface-200/70 dark:bg-surface-900">
      <button
        v-if="current"
        type="button"
        class="w-full h-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
        :aria-label="current.media_type === 'video' ? `Assistir ${current.alias}` : `Ver ${current.alias} no tamanho original`"
        @click="openMediaViewer(current)"
      >
        <MediaImage :key="current.id" :media-id="current.id" :alt="current.alias" :video="current.media_type === 'video'" img-class="!object-contain" />
      </button>
      <div v-else class="w-full h-full flex flex-col items-center justify-center text-surface-400 dark:text-surface-500 text-sm">
        <ImageOff class="w-10 h-10 mb-1" />Sem mídia
      </div>

      <span v-if="slides.length > 1" class="pointer-events-none absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold tabular-nums" aria-live="polite">
        {{ active + 1 }}/{{ slides.length }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import MediaImage from '../MediaImage.vue'
import { useMediaViewer } from '@/composables/useMediaViewer'
import type { MediaItem, PostFormat, PostMediaItem } from '@/types/api'
import { ImageOff } from '@lucide/vue'

const props = defineProps<{
  medias: PostMediaItem[]
  format?: PostFormat
  coverMedia?: MediaItem | null
}>()

const { openMediaViewer } = useMediaViewer()
const active = ref(0)

// Reels: a capa primeiro (como aparece no feed), depois o vídeo
const slides = computed<MediaItem[]>(() => {
  const ordered = [...props.medias].sort((a, b) => a.position - b.position).map(pm => pm.media)
  if (props.format === 'reels' && props.coverMedia && !ordered.some(m => m.id === props.coverMedia!.id)) {
    return [props.coverMedia, ...ordered]
  }
  return ordered
})

const current = computed(() => slides.value[active.value] ?? slides.value[0] ?? null)

function isCover(media: MediaItem): boolean {
  return props.format === 'reels' && props.coverMedia?.id === media.id
}

// Mídias trocadas (post editado): volta para a primeira se a atual sumiu
watch(() => slides.value.length, (n) => { if (active.value >= n) active.value = 0 })
</script>
