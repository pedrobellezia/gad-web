<template>
  <!-- Card simples de post, como um produto numa vitrine: abre a página do post -->
  <a
    :href="href"
    class="group flex flex-col h-full rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-800/40 overflow-hidden hover:border-surface-300 dark:hover:border-surface-700 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
    @click="onClick"
  >
    <div class="relative aspect-square overflow-hidden border-b border-surface-200 dark:border-surface-800 bg-surface-200/70 dark:bg-surface-900">
      <MediaImage v-if="cover" :media-id="cover.id" :alt="cover.alias" :video="cover.media_type === 'video'" />
      <div v-else class="w-full h-full flex flex-col items-center justify-center text-surface-400 dark:text-surface-500 text-sm">
        <ImageOff class="w-8 h-8 mb-1" />Sem mídia
      </div>
      <span
        v-if="post.format === 'reels' || post.medias.length > 1"
        class="pointer-events-none absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-[11px] font-semibold tabular-nums"
      >
        <template v-if="post.format === 'reels'"><Clapperboard class="w-3 h-3" />Reels</template>
        <template v-else><Images class="w-3 h-3" />{{ post.medias.length }}</template>
      </span>
    </div>

    <div class="flex-1 p-3.5 space-y-0.5">
      <h3 class="text-[15px] font-semibold leading-snug text-surface-900 dark:text-surface-50 line-clamp-2 group-hover:underline underline-offset-2">{{ post.title }}</h3>
      <p v-if="personLine" class="text-sm text-surface-600 dark:text-surface-400 truncate">{{ personLine }}</p>
      <p :class="['text-sm font-semibold', status.colorClass]">{{ status.text }}</p>
      <p v-if="post.comments.length > 0" class="pt-1 inline-flex items-center gap-1 text-xs text-surface-500 dark:text-surface-400">
        <MessageCircle class="w-3.5 h-3.5" aria-hidden="true" />{{ post.comments.length }} {{ post.comments.length === 1 ? 'comentário' : 'comentários' }}
      </p>
    </div>
  </a>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MediaImage from '../MediaImage.vue'
import { useAuth } from '@/composables/useAuth'
import { postStatusLine } from '@/utils/postStatusLine'
import type { MediaItem, PostItem } from '@/types/api'
import { Clapperboard, ImageOff, Images, MessageCircle } from '@lucide/vue'

const props = defineProps<{ post: PostItem; href: string }>()
const emit = defineEmits<{ open: [post: PostItem] }>()

const { currentUser } = useAuth()

// Reels mostra a capa; os outros, a primeira mídia na ordem do post
const cover = computed<MediaItem | null>(() => {
  if (props.post.format === 'reels' && props.post.cover_media) return props.post.cover_media
  const first = [...props.post.medias].sort((a, b) => a.position - b.position)[0]
  return first?.media ?? null
})

// O cliente vê quem escreveu; a equipe vê para qual cliente é
const personLine = computed(() => {
  if (currentUser.value?.type === 'client') {
    return props.post.writer ? `por ${props.post.writer.name}` : ''
  }
  return props.post.client?.name ?? props.post.published_client_name ?? 'Sem cliente'
})

const status = computed(() => postStatusLine(props.post, currentUser.value?.type))

// Clique normal abre dentro do app; Ctrl/Cmd+clique ou botão do meio abrem em outra aba
function onClick(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  emit('open', props.post)
}
</script>
