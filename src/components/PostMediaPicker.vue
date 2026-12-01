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

    <!-- Biblioteca da agência com busca por nome -->
    <div class="border border-surface-200 dark:border-surface-700/80 rounded-xl p-3 bg-surface-100/70 dark:bg-surface-900/70">
      <div class="relative mb-2">
        <Search class="w-4 h-4 text-surface-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          v-model="search"
          type="search"
          placeholder="Buscar mídia pelo nome..."
          class="w-full pl-9 pr-3 py-2 rounded-lg border border-surface-300 dark:border-surface-600 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/25 outline-none text-sm bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 placeholder:text-surface-400 dark:placeholder:text-surface-500"
          @keydown.enter.prevent
        />
      </div>

      <div v-if="available.length === 0" class="text-xs text-surface-500 dark:text-surface-400 text-center py-4">
        {{ isReels ? 'Nenhum vídeo encontrado na biblioteca.' : 'Nenhuma mídia encontrada na biblioteca.' }}
      </div>
      <div v-else-if="filtered.length === 0" class="text-xs text-surface-500 dark:text-surface-400 text-center py-4">
        Nenhuma mídia corresponde a "{{ search }}".
      </div>
      <div v-else class="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
        <div v-for="m in filtered" :key="m.id" class="relative">
        <button
          type="button"
          @click="toggle(m.id)"
          :disabled="isFull && !isSelected(m.id)"
          :title="isSelected(m.id) ? `Remover ${m.alias}` : isFull ? `Limite de ${FEED_MAX_MEDIAS} mídias atingido` : `Adicionar ${m.alias}`"
          :class="[
            'relative w-full rounded-lg overflow-hidden border-2 text-left transition disabled:opacity-40 disabled:cursor-not-allowed',
            isSelected(m.id) ? 'border-brand-500' : 'border-transparent hover:border-brand-300 dark:hover:border-brand-500/50'
          ]"
        >
          <div class="aspect-square bg-surface-200/70 dark:bg-surface-800">
            <MediaImage :media-id="m.id" :alt="m.alias" :video="m.media_type === 'video'" />
          </div>
          <span
            v-if="isSelected(m.id)"
            class="absolute top-1 right-1 w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center"
          >
            <Check class="w-3.5 h-3.5" />
          </span>
          <p class="px-1.5 py-1 text-[11px] text-surface-700 dark:text-surface-200 truncate bg-surface-50 dark:bg-surface-800">{{ m.alias }}</p>
        </button>
        <button
          type="button"
          @click="preview(m.id)"
          class="absolute top-1 left-1 p-1 rounded-md bg-surface-950/70 text-white hover:bg-surface-950/90 transition"
          title="Ver original"
        >
          <Maximize2 class="w-3.5 h-3.5" />
        </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import MediaImage from './MediaImage.vue'
import type { MediaItem, PostFormat } from '@/types/api'
import { FEED_MAX_MEDIAS } from '@/utils/postFormat'
import { Search, Check, Trash2, ArrowLeft, ArrowRight, Maximize2 } from '@lucide/vue'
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

const isReels = computed(() => props.format === 'reels')
const isFull = computed(() => !isReels.value && model.value.length >= FEED_MAX_MEDIAS)

const countText = computed(() => {
  if (isReels.value) return model.value.length > 0 ? '1 vídeo selecionado' : 'Nenhum vídeo selecionado'
  return `${model.value.length}/${FEED_MAX_MEDIAS} selecionada(s)`
})

const { openMediaViewer } = useMediaViewer()

// Abre o original sob demanda (a grade mostra só miniaturas)
function preview(id: string) {
  const media = mediaById(id)
  if (media) openMediaViewer(media)
}

const search = ref('')

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

const available = computed(() =>
  isReels.value ? props.library.filter(m => m.media_type === 'video') : props.library
)

const filtered = computed(() => {
  const term = normalize(search.value.trim())
  if (!term) return available.value
  return available.value.filter(m => normalize(m.alias).includes(term))
})

function mediaById(id: string): MediaItem | undefined {
  return props.library.find(m => m.id === id) ?? props.known?.find(m => m.id === id)
}

function aliasOf(id: string): string {
  return mediaById(id)?.alias ?? 'Mídia'
}

function isSelected(id: string): boolean {
  return model.value.some(sm => sm.media_id === id)
}

function reindex(list: SelectedMedia[]): SelectedMedia[] {
  return list.map((sm, idx) => ({ media_id: sm.media_id, position: idx }))
}

function toggle(id: string) {
  if (isSelected(id)) {
    remove(id)
  } else if (isReels.value) {
    // Reels tem um vídeo só: escolher outro substitui o atual
    model.value = [{ media_id: id, position: 0 }]
  } else if (!isFull.value) {
    model.value = reindex([...model.value, { media_id: id, position: model.value.length }])
  }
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
