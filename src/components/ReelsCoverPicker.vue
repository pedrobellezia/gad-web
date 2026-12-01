<template>
  <div>
    <label class="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1">Capa (opcional)</label>
    <p class="text-xs text-surface-500 dark:text-surface-400 mb-2">
      Imagem que aparece no grid do perfil. Sem capa, o Instagram usa o primeiro quadro do vídeo. De preferência na vertical (9:16).
    </p>

    <div v-if="selected" class="flex items-center gap-3 mb-3">
      <div class="w-16 aspect-[9/16] rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700/80 bg-surface-200/70 dark:bg-surface-900">
        <MediaImage :media-id="selected.id" :alt="selected.alias" />
      </div>
      <div class="min-w-0">
        <p class="text-sm text-surface-700 dark:text-surface-200 truncate" :title="selected.alias">{{ selected.alias }}</p>
        <button
          type="button"
          :disabled="disabled"
          @click="model = null"
          class="text-xs text-danger dark:text-red-400 hover:underline disabled:opacity-50 disabled:no-underline"
        >
          Remover capa
        </button>
      </div>
    </div>

    <div v-if="!disabled" class="border border-surface-200 dark:border-surface-700/80 rounded-xl p-3 bg-surface-100/70 dark:bg-surface-900/70">
      <div v-if="images.length === 0" class="text-xs text-surface-500 dark:text-surface-400 text-center py-4">
        Nenhuma imagem na biblioteca.
      </div>
      <div v-else class="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto pr-1">
        <button
          v-for="m in images"
          :key="m.id"
          type="button"
          @click="model = model === m.id ? null : m.id"
          :title="model === m.id ? `Remover ${m.alias} da capa` : `Usar ${m.alias} como capa`"
          :class="[
            'relative rounded-lg overflow-hidden border-2 transition',
            model === m.id ? 'border-brand-500' : 'border-transparent hover:border-brand-300 dark:hover:border-brand-500/50'
          ]"
        >
          <div class="aspect-square bg-surface-200/70 dark:bg-surface-800">
            <MediaImage :media-id="m.id" :alt="m.alias" />
          </div>
          <span
            v-if="model === m.id"
            class="absolute top-1 right-1 w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center"
          >
            <Check class="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check } from '@lucide/vue'
import MediaImage from './MediaImage.vue'
import type { MediaItem } from '@/types/api'

const props = defineProps<{
  library: MediaItem[]
  // Capa atual do post, para exibir mesmo fora da biblioteca carregada
  known?: MediaItem | null
  disabled?: boolean
}>()

const model = defineModel<string | null>({ required: true })

const images = computed(() => props.library.filter(m => m.media_type === 'image'))

const selected = computed(() => {
  if (!model.value) return null
  return props.library.find(m => m.id === model.value)
    ?? (props.known?.id === model.value ? props.known : null)
})
</script>
