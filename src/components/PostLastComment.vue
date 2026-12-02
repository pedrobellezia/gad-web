<template>
  <!-- Último comentário do post, de quem for; num post com alteração solicitada, o do cliente é o pedido -->
  <div v-if="last" :class="['border-l-2 pl-3 py-0.5', isChangeRequest ? 'border-orange-500' : 'border-surface-300 dark:border-surface-600']">
    <p :class="['text-[11px] font-semibold', isChangeRequest ? 'text-orange-700 dark:text-orange-300' : 'text-surface-500 dark:text-surface-400']">
      {{ heading }}
    </p>
    <p :class="['text-surface-700 dark:text-surface-200 whitespace-pre-line', size === 'md' ? 'text-sm line-clamp-4' : 'text-xs line-clamp-3']">{{ last.content }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PostItem } from '@/types/api'

const props = withDefaults(defineProps<{
  post: PostItem
  size?: 'sm' | 'md'
}>(), { size: 'sm' })

// A API manda os comentários do mais antigo para o mais novo; ordena para garantir
const last = computed(() => {
  const list = props.post.comments
  if (list.length === 0) return null
  return list.reduce((latest, c) => (c.created_at >= latest.created_at ? c : latest))
})

const isChangeRequest = computed(() =>
  props.post.status === 'changes_requested' && !!last.value && last.value.author_id === props.post.client_id
)

// author vem da API v1.7.1+ (null = usuário desativado ou excluído).
// Antes disso, cai no cliente ou redator do post quando o author_id bate.
const authorName = computed<string | null>(() => {
  const c = last.value
  if (!c) return null
  if (c.author === null) return 'Usuário removido'
  if (c.author) return c.author.name
  if (c.author_id === props.post.client_id) return props.post.client?.name ?? null
  if (c.author_id === props.post.writer_id) return props.post.writer?.name ?? null
  return null
})

const heading = computed(() => {
  if (isChangeRequest.value) return authorName.value ? `Pedido de alteração de ${authorName.value}` : 'Pedido de alteração do cliente'
  return authorName.value ? `Último comentário, de ${authorName.value}` : 'Último comentário'
})
</script>
