<template>
  <div>
    <label class="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1">Capa (opcional)</label>
    <p class="text-xs text-surface-500 dark:text-surface-400 mb-2">
      Imagem que aparece no grid do perfil. Sem capa, o Instagram usa o primeiro quadro do vídeo. De preferência na vertical (9:16).
    </p>

    <div class="flex items-center gap-3">
      <button
        v-if="selected"
        type="button"
        @click="openMediaViewer(selected)"
        class="w-16 aspect-[9/16] rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700/80 bg-surface-200/70 dark:bg-surface-900 cursor-zoom-in shrink-0"
        :title="`Ver ${selected.alias}`"
      >
        <MediaImage :media-id="selected.id" :alt="selected.alias" />
      </button>
      <div class="min-w-0 flex flex-col items-start gap-1">
        <p v-if="selected" class="text-sm text-surface-700 dark:text-surface-200 truncate max-w-full" :title="selected.alias">{{ selected.alias }}</p>
        <div class="flex gap-3 text-xs">
          <button
            type="button"
            @click="pickerOpen = true"
            class="font-medium text-brand-600 dark:text-brand-300 hover:underline"
          >
            {{ selected ? 'Trocar capa' : 'Escolher capa' }}
          </button>
          <button
            v-if="selected"
            type="button"
            @click="model = null"
            class="text-danger dark:text-red-400 hover:underline"
          >
            Remover capa
          </button>
        </div>
      </div>
    </div>

    <MediaSearchModal
      v-model:open="pickerOpen"
      :library="library"
      :selected="model ? [model] : []"
      type="image"
      :max="1"
      title="Escolher capa do Reels"
      confirm-label="Usar como capa"
      @confirm="ids => (model = ids[0] ?? null)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import MediaImage from './MediaImage.vue'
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
