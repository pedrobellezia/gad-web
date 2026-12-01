<template>
  <div>
    <div class="flex items-center justify-between mb-2">
      <label class="block text-sm font-medium text-surface-700 dark:text-surface-200">{{ label }}</label>
      <span class="text-xs text-surface-500 dark:text-surface-400">{{ countText }}</span>
    </div>

    <!-- Mídias selecionadas, na ordem de exibição do post -->
    <div v-if="model.length > 0" class="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
      <div
        v-for="(sm, idx) in model"
        :key="sm.media_id"
        class="relative rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700/80 bg-surface-100/80 dark:bg-surface-900/75"
      >
        <div class="aspect-square relative">
          <MediaImage :media-id="sm.media_id" :alt="aliasOf(sm.media_id)" :video="mediaById(sm.media_id)?.media_type === 'video'" />
          <button
            type="button"
            @click="preview(sm.media_id)"
            class="absolute bottom-1 right-1 p-1 rounded-md bg-surface-950/70 text-white hover:bg-surface-950/90 transition"
            title="Ver original"
          >
            <Maximize2 class="w-3.5 h-3.5" />
          </button>
        </div>
        <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-surface-950/75 text-surface-50 text-[10px] font-mono font-semibold">
          #{{ idx + 1 }}
        </span>
        <div class="px-1.5 py-1">
          <p class="text-[11px] text-surface-700 dark:text-surface-200 truncate" :title="aliasOf(sm.media_id)">{{ aliasOf(sm.media_id) }}</p>
          <div class="flex items-center justify-between mt-0.5">
            <div v-if="!isReels" class="flex items-center">
              <button
                type="button"
                :disabled="idx === 0"
                @click="move(idx, -1)"
                class="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded disabled:opacity-30"
                title="Mover para antes"
              >
                <ArrowLeft class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                :disabled="idx === model.length - 1"
                @click="move(idx, 1)"
                class="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded disabled:opacity-30"
                title="Mover para depois"
              >
                <ArrowRight class="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              @click="remove(sm.media_id)"
              class="ml-auto p-0.5 hover:bg-red-50 dark:hover:bg-red-500/15 text-danger dark:text-red-400 rounded"
              title="Remover do post"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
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
      :max="isReels ? 1 : FEED_MAX_MEDIAS"
      :title="isReels ? 'Escolher vídeo do Reels' : 'Escolher mídias do post'"
      :confirm-label="isReels ? 'Usar vídeo' : 'Usar mídias'"
      @confirm="applySelection"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import MediaImage from './MediaImage.vue'
import MediaSearchModal from './MediaSearchModal.vue'
import type { MediaItem, PostFormat } from '@/types/api'
import { FEED_MAX_MEDIAS } from '@/utils/postFormat'
import { Search, Trash2, ArrowLeft, ArrowRight, Maximize2 } from '@lucide/vue'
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
