<template>
  <article
    class="bg-surface-50 dark:bg-surface-800/85 rounded-xl border border-surface-200 dark:border-surface-700/80 overflow-hidden flex flex-col hover:border-brand-300 dark:hover:border-brand-500/40 transition-colors cursor-pointer"
    @click="emit('open', post)"
  >
    <!-- Quem está ligado ao post: cliente à esquerda, redator espelhado à direita -->
    <div
      v-if="post.client !== undefined || post.writer !== undefined"
      class="px-3.5 py-2.5 border-b border-surface-200/80 dark:border-surface-700/80 flex items-center justify-between gap-3"
    >
      <UserChip
        v-if="post.client !== undefined"
        class="flex-1"
        :user="post.client"
        label="Cliente"
        :empty-text="emptyText(post.published_client_name, 'Sem cliente')"
        size="sm"
      />
      <UserChip
        v-if="post.writer !== undefined"
        class="flex-1 ml-auto"
        :user="post.writer"
        label="Redator"
        :empty-text="emptyText(post.published_writer_name, 'Sem redator')"
        size="sm"
        reverse
      />
    </div>

    <!-- Mídias do post em carrossel (navegar não abre os detalhes) -->
    <div @click.stop>
      <PostMediaCarousel :title="post.title" :medias="post.medias" :format="post.format" :cover-media="post.cover_media" />
    </div>

    <div class="p-4 flex-1 flex flex-col gap-2">
      <div class="flex items-start justify-between gap-2">
        <h4 class="font-semibold text-sm text-surface-900 dark:text-surface-100 line-clamp-1" :title="post.title">{{ post.title }}</h4>
        <StatusBadge :status="post.status" class="shrink-0" />
      </div>
      <p class="text-xs text-surface-600 dark:text-surface-300 line-clamp-3 whitespace-pre-line">{{ post.content }}</p>
      <!-- Pedido de alteração do cliente: o comentário mais recente dele no post -->
      <div v-if="changeRequest" class="border-l-2 border-orange-500 pl-3 py-0.5">
        <p class="text-[11px] font-semibold text-orange-700 dark:text-orange-300">Pedido do cliente</p>
        <p class="text-xs text-surface-700 dark:text-surface-200 line-clamp-3 whitespace-pre-line">{{ changeRequest.content }}</p>
      </div>
      <p
        v-if="post.comments.length > 0"
        class="inline-flex items-center gap-1 text-[11px] text-surface-500 dark:text-surface-400"
        :title="`${post.comments.length} comentário(s)`"
      >
        <MessageCircle class="w-3.5 h-3.5" />{{ post.comments.length }} {{ post.comments.length === 1 ? 'comentário' : 'comentários' }}
      </p>

      <div v-if="$slots.actions" class="mt-auto pt-3 border-t border-surface-200/80 dark:border-surface-700/80 flex items-center gap-2" @click.stop>
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatusBadge from './StatusBadge.vue'
import PostMediaCarousel from './PostMediaCarousel.vue'
import UserChip from './UserChip.vue'
import type { PostItem } from '@/types/api'
import { MessageCircle } from '@lucide/vue'

const props = defineProps<{ post: PostItem }>()
const emit = defineEmits<{ open: [post: PostItem] }>()

// undefined = API ainda sem o campo (não afirmar "Sem cliente"); null = realmente sem pessoa.
// Post publicado guarda o nome de quem era o cliente/redator, mesmo após desvínculo.
function emptyText(recorded: string | null | undefined, fallback: string): string {
  return recorded ? `${recorded} (não vinculado)` : fallback
}

// Em "Alteração solicitada", o pedido é o comentário mais recente do cliente do post
const changeRequest = computed(() => {
  if (props.post.status !== 'changes_requested' || !props.post.client_id) return null
  const fromClient = props.post.comments.filter(c => c.author_id === props.post.client_id)
  if (fromClient.length === 0) return null
  return fromClient.reduce((latest, c) => (c.created_at > latest.created_at ? c : latest))
})
</script>
