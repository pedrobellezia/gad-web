<template>
  <!-- Ações de publicação na página do post (agência e redator autor): Aprovado, Agendado, Publicando e Publicado -->
  <div v-if="post.status === 'approved'" class="flex-1 min-w-0">
    <p v-if="errorMessage" class="text-xs text-danger dark:text-red-400 leading-snug mb-1.5">{{ errorMessage }}</p>
    <div class="flex gap-2">
      <button
        type="button"
        @click="emit('publish', post, 'now')"
        class="flex-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-700 dark:bg-mint-600 dark:hover:bg-mint-700 text-white inline-flex items-center justify-center gap-1.5 shadow-xs transition"
      >
        <Send class="w-3.5 h-3.5" />{{ post.publish_error ? 'Tentar de novo' : 'Publicar' }}
      </button>
      <button
        type="button"
        @click="emit('publish', post, 'schedule')"
        class="flex-1 btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5"
      >
        <CalendarClock class="w-3.5 h-3.5" />Agendar
      </button>
    </div>
  </div>

  <template v-else-if="post.status === 'scheduled'">
    <span class="flex-1 min-w-0 text-xs text-surface-600 dark:text-surface-300">
      Agendado para {{ post.scheduled_for ? formatScheduled(post.scheduled_for) : '...' }}
    </span>
    <button
      type="button"
      :disabled="busy"
      @click="cancel"
      class="btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50 shrink-0"
    >
      Cancelar agendamento
    </button>
  </template>

  <span v-else-if="post.status === 'publishing'" class="flex-1 text-xs text-surface-600 dark:text-surface-300">
    Publicando no Instagram...
  </span>

  <template v-else-if="post.status === 'published'">
    <a
      v-if="post.instagram_permalink"
      :href="post.instagram_permalink"
      target="_blank"
      rel="noopener noreferrer"
      class="flex-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-300 hover:underline"
    >
      Ver no Instagram<ExternalLink class="w-3.5 h-3.5" />
    </a>
    <span v-else class="flex-1 text-xs text-surface-500 dark:text-surface-400">Publicado</span>
  </template>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { CalendarClock, ExternalLink, Send } from '@lucide/vue'
import { usePosts } from '@/composables/usePosts'
import type { PostItem } from '@/types/api'
import { PUBLISH_ERROR_MESSAGES, formatScheduled } from '@/utils/publish'

const props = defineProps<{ post: PostItem }>()
// Abre o diálogo de publicar já no modo escolhido (o diálogo fica na página)
const emit = defineEmits<{ publish: [post: PostItem, mode: 'now' | 'schedule'] }>()

const { cancelSchedule } = usePosts()
const busy = ref(false)

const errorMessage = computed(() => (props.post.publish_error ? PUBLISH_ERROR_MESSAGES[props.post.publish_error] : ''))

async function cancel() {
  busy.value = true
  try {
    await cancelSchedule(props.post)
  } catch {} finally {
    busy.value = false
  }
}
</script>
