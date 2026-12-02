<template>
  <!-- Último comentário do post, de quem for e em qualquer status: nome e texto, cortado com reticências -->
  <p
    v-if="last"
    :class="['text-surface-700 dark:text-surface-200 break-words', size === 'md' ? 'text-sm' : 'text-xs', lines === 1 ? 'line-clamp-1' : 'line-clamp-2']"
    :title="authorName ? `${authorName}: ${last.content}` : last.content"
  >
    <strong v-if="authorName" class="font-semibold text-surface-900 dark:text-surface-50">{{ authorName }}:</strong>
    {{ last.content }}
  </p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PostItem } from '@/types/api'

const props = withDefaults(defineProps<{
  post: PostItem
  size?: 'sm' | 'md'
  lines?: 1 | 2
}>(), { size: 'sm', lines: 2 })

// A API manda os comentários do mais antigo para o mais novo; ordena para garantir
const last = computed(() => {
  const list = props.post.comments
  if (list.length === 0) return null
  return list.reduce((latest, c) => (c.created_at >= latest.created_at ? c : latest))
})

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

</script>
