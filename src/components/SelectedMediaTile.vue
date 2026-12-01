<template>
  <div class="relative rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700/80 bg-surface-100/80 dark:bg-surface-900/75">
    <div class="aspect-square relative">
      <MediaImage :media-id="mediaId" :alt="alias" :video="video" />
      <button
        type="button"
        @click="emit('preview')"
        class="absolute bottom-1 right-1 p-1 rounded-md bg-surface-950/70 text-white hover:bg-surface-950/90 transition"
        title="Ver original"
      >
        <Maximize2 class="w-3.5 h-3.5" />
      </button>
    </div>
    <span
      v-if="position !== undefined"
      class="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-surface-950/75 text-surface-50 text-[10px] font-mono font-semibold"
    >
      #{{ position + 1 }}
    </span>
    <div class="px-1.5 py-1">
      <p class="text-[11px] text-surface-700 dark:text-surface-200 truncate" :title="alias">{{ alias }}</p>
      <div class="flex items-center justify-between mt-0.5">
        <div v-if="movable" class="flex items-center">
          <button
            type="button"
            :disabled="isFirst"
            @click="emit('move', -1)"
            class="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded disabled:opacity-30"
            title="Mover para antes"
          >
            <ArrowLeft class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            :disabled="isLast"
            @click="emit('move', 1)"
            class="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded disabled:opacity-30"
            title="Mover para depois"
          >
            <ArrowRight class="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          type="button"
          @click="emit('remove')"
          class="ml-auto p-0.5 hover:bg-red-50 dark:hover:bg-red-500/15 text-danger dark:text-red-400 rounded"
          :title="removeTitle"
        >
          <Trash2 class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, ArrowRight, Maximize2, Trash2 } from '@lucide/vue'
import MediaImage from './MediaImage.vue'

/** Card de uma mídia já escolhida (miniatura, nome, ver original, remover e, opcionalmente, mover). */
withDefaults(defineProps<{
  mediaId: string
  alias: string
  video?: boolean
  // Posição exibida como #n; sem ela, o número não aparece (ex.: escolha única)
  position?: number
  movable?: boolean
  isFirst?: boolean
  isLast?: boolean
  removeTitle?: string
}>(), { removeTitle: 'Remover do post' })

const emit = defineEmits<{ preview: []; remove: []; move: [direction: -1 | 1] }>()
</script>
