<template>
  <div>
    <div class="flex items-center justify-between mb-1">
      <label class="block text-sm font-medium text-surface-700 dark:text-surface-200">Capa (opcional)</label>
      <span class="text-xs text-surface-500 dark:text-surface-400">{{ selected ? '1 imagem selecionada' : 'Sem capa' }}</span>
    </div>
    <p class="text-xs text-surface-500 dark:text-surface-400 mb-2">
      Imagem que aparece no grid do perfil. Sem capa, o Instagram usa o primeiro quadro do vídeo. De preferência na vertical (9:16).
    </p>

    <div v-if="selected" class="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
      <SelectedMediaTile
        :media-id="selected.id"
        :alias="selected.alias"
        remove-title="Remover capa"
        @preview="openMediaViewer(selected)"
        @remove="model = null"
      />
    </div>

    <button
      type="button"
      @click="pickerOpen = true"
      :class="[
        'w-full rounded-xl border border-dashed border-surface-300 dark:border-surface-600 text-sm font-medium text-surface-600 dark:text-surface-300 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-300 transition inline-flex items-center justify-center gap-2',
        selected ? 'py-2.5' : 'py-6'
      ]"
    >
      <Search class="w-4 h-4" />{{ selected ? 'Trocar capa' : 'Escolher capa' }}
    </button>

    <MediaSearchModal
      v-model:open="pickerOpen"
      :library="library"
      :selected="model ? [model] : []"
      type="image"
      use="cover"
      :max="1"
      title="Escolher capa do Reels"
      confirm-label="Usar como capa"
      @confirm="ids => (model = ids[0] ?? null)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from '@lucide/vue'
import SelectedMediaTile from './SelectedMediaTile.vue'
import MediaSearchModal from './MediaSearchModal.vue'
import { useMediaViewer } from '@/composables/useMediaViewer'
import type { MediaItem } from '@/types/api'

const props = defineProps<{
  library: MediaItem[]
  // Capa atual do post, para exibir mesmo fora da biblioteca carregada
  known?: MediaItem | null
}>()

const model = defineModel<string | null>({ required: true })

const pickerOpen = ref(false)
const { openMediaViewer } = useMediaViewer()

const selected = computed(() => {
  if (!model.value) return null
  return props.library.find(m => m.id === model.value)
    ?? (props.known?.id === model.value ? props.known : null)
})
</script>
