<template>
  <div>
    <div class="flex items-center justify-between mb-2">
      <label class="block text-sm font-medium text-surface-700 dark:text-surface-200">{{ label }}</label>
      <span class="text-xs text-surface-500 dark:text-surface-400">{{ countText }}</span>
    </div>

    <!-- Mídias selecionadas, na ordem de exibição do post -->
    <div v-if="model.length > 0" class="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
      <SelectedMediaTile
        v-for="(sm, idx) in model"
        :key="sm.media_id"
        :media-id="sm.media_id"
        :alias="aliasOf(sm.media_id)"
        :video="mediaById(sm.media_id)?.media_type === 'video'"
        :position="isReels ? undefined : idx"
        :movable="!isReels"
        :is-first="idx === 0"
        :is-last="idx === model.length - 1"
        @preview="preview(sm.media_id)"
        @remove="remove(sm.media_id)"
        @move="dir => move(idx, dir)"
      />
    </div>

    <button
      type="button"
      @click="pickerOpen = true"
      :class="[
        'w-full rounded-xl border border-dashed border-surface-300 dark:border-surface-600 text-sm font-medium text-surface-600 dark:text-surface-300 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-300 transition inline-flex items-center justify-center gap-2',
        model.length === 0 ? 'py-6' : 'py-2.5'
      ]"
    >
      <Search class="w-4 h-4" />{{ pickButtonText }}
    </button>

    <MediaSearchModal
      v-model:open="pickerOpen"
      :library="library"
      :selected="model.map(sm => sm.media_id)"
      :type="isReels ? 'video' : undefined"
      :use="isReels ? 'reels' : 'carousel'"
      :max="isReels ? 1 : FEED_MAX_MEDIAS"
      :title="isReels ? 'Escolher vídeo do Reels' : 'Escolher mídias do post'"
      :confirm-label="isReels ? 'Usar vídeo' : 'Usar mídias'"
      @confirm="applySelection"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import SelectedMediaTile from './SelectedMediaTile.vue'
import MediaSearchModal from './MediaSearchModal.vue'
import type { MediaItem, PostFormat } from '@/types/api'
import { FEED_MAX_MEDIAS } from '@/utils/postFormat'
import { Search } from '@lucide/vue'
import { useMediaViewer } from '@/composables/useMediaViewer'

export interface SelectedMedia {
  media_id: string
  position: number
}

const props = defineProps<{
  label: string
  // Biblioteca de mídias da agência
  library: MediaItem[]
  // Mídias já anexadas ao post (para exibir nome/tipo mesmo fora da biblioteca carregada)
  known?: MediaItem[]
  // Reels: só vídeos e uma única escolha. Post: até FEED_MAX_MEDIAS mídias
  format?: PostFormat
}>()

const model = defineModel<SelectedMedia[]>({ required: true })

const pickerOpen = ref(false)

const isReels = computed(() => props.format === 'reels')

const countText = computed(() => {
  if (isReels.value) return model.value.length > 0 ? '1 vídeo selecionado' : 'Nenhum vídeo selecionado'
  return `${model.value.length}/${FEED_MAX_MEDIAS} selecionada(s)`
})

const pickButtonText = computed(() => {
  if (isReels.value) return model.value.length > 0 ? 'Trocar vídeo' : 'Escolher vídeo'
  return model.value.length > 0 ? 'Adicionar ou remover mídias' : 'Escolher mídias'
})

const { openMediaViewer } = useMediaViewer()

// Abre o original sob demanda (a grade mostra só miniaturas)
function preview(id: string) {
  const media = mediaById(id)
  if (media) openMediaViewer(media)
}

function mediaById(id: string): MediaItem | undefined {
  return props.library.find(m => m.id === id) ?? props.known?.find(m => m.id === id)
}

function aliasOf(id: string): string {
  return mediaById(id)?.alias ?? 'Mídia'
}

function reindex(list: SelectedMedia[]): SelectedMedia[] {
  return list.map((sm, idx) => ({ media_id: sm.media_id, position: idx }))
}

function applySelection(ids: string[]) {
  model.value = ids.map((media_id, position) => ({ media_id, position }))
}

function remove(id: string) {
  model.value = reindex(model.value.filter(sm => sm.media_id !== id))
}

function move(index: number, direction: -1 | 1) {
  const target = index + direction
  if (target < 0 || target >= model.value.length) return
  const list = [...model.value]
  ;[list[index], list[target]] = [list[target], list[index]]
  model.value = reindex(list)
}
</script>
