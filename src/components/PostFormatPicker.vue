<template>
  <div>
    <label class="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1">Formato</label>
    <div class="inline-flex gap-1 bg-surface-100/70 dark:bg-surface-900/70 border border-surface-200 dark:border-surface-700/80 p-1 rounded-lg text-sm">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        :disabled="disabled"
        @click="model = opt.value"
        :class="[
          'px-3 py-1.5 rounded-md font-medium transition disabled:cursor-not-allowed',
          model === opt.value
            ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold'
            : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 disabled:hover:text-surface-600 dark:disabled:hover:text-surface-400'
        ]"
      >
        {{ opt.label }}
      </button>
    </div>
    <p class="mt-1 text-xs text-surface-500 dark:text-surface-400">
      <template v-if="disabled">O formato só pode ser alterado enquanto o post é rascunho.</template>
      <template v-else-if="model === 'reels'">Um vídeo, publicado como Reels.</template>
      <template v-else>Uma imagem ou um carrossel de até {{ FEED_MAX_MEDIAS }} mídias.</template>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { PostFormat } from '@/types/api'
import { FEED_MAX_MEDIAS, POST_FORMAT_LABELS } from '@/utils/postFormat'

defineProps<{ disabled?: boolean }>()
const model = defineModel<PostFormat>({ required: true })

const options = (Object.keys(POST_FORMAT_LABELS) as PostFormat[]).map(value => ({
  value,
  label: POST_FORMAT_LABELS[value]
}))
</script>
