<template>
  <!-- Post esperando o cliente: arte grande, legenda inteira e as duas decisões bem visíveis -->
  <article class="grid md:grid-cols-[minmax(0,22rem)_1fr] gap-0 md:gap-6 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-800/40 overflow-hidden">
    <button
      type="button"
      class="relative block aspect-square bg-surface-200/70 dark:bg-surface-900 overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
      :aria-label="`Ver todas as mídias de ${post.title}`"
      @click="emit('open', post)"
    >
      <MediaImage
        v-if="coverMedia"
        :media-id="coverMedia.id"
        :alt="coverMedia.alias"
        :video="coverMedia.media_type === 'video'"
      />
      <span v-else class="w-full h-full flex flex-col items-center justify-center text-surface-400 dark:text-surface-500 text-sm">
        <ImageOff class="w-10 h-10 mb-1" />Sem mídia
      </span>
      <span
        v-if="post.format === 'reels'"
        class="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold"
      >
        <Clapperboard class="w-3.5 h-3.5" />Reels
      </span>
      <span
        v-else-if="post.medias.length > 1"
        class="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold"
      >
        <Layers class="w-3.5 h-3.5" />{{ post.medias.length }} mídias
      </span>
    </button>

    <div class="flex flex-col p-4 sm:p-5 md:pl-0">
      <div class="flex items-start justify-between gap-3">
        <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">{{ post.title }}</h2>
        <span v-if="post.writer" class="shrink-0 text-xs text-surface-500 dark:text-surface-400 mt-1.5">por {{ post.writer.name }}</span>
      </div>

      <p class="mt-3 text-[15px] leading-relaxed text-surface-700 dark:text-surface-200 whitespace-pre-line">{{ post.content }}</p>

      <button
        type="button"
        class="mt-4 self-start text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2 decoration-brand-300 dark:decoration-brand-500/60 hover:decoration-current"
        @click="emit('open', post)"
      >
        {{ post.comments.length > 0 ? `Ver detalhes e ${post.comments.length} ${post.comments.length === 1 ? 'comentário' : 'comentários'}` : 'Ver detalhes' }}
      </button>

      <div class="mt-auto pt-5 grid grid-cols-2 gap-2.5">
        <button type="button" class="btn-danger py-3 rounded-lg text-sm font-semibold" @click="emit('deny', post)">
          Reprovar
        </button>
        <button type="button" class="btn-success py-3 rounded-lg text-sm font-semibold" @click="emit('approve', post)">
          Aprovar
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MediaImage from './MediaImage.vue'
import type { PostItem } from '@/types/api'
import { Clapperboard, ImageOff, Layers } from '@lucide/vue'

const props = defineProps<{ post: PostItem }>()
const emit = defineEmits<{
  open: [post: PostItem]
  approve: [post: PostItem]
  deny: [post: PostItem]
}>()

// Mesma regra do PostCard: capa do reels ou a primeira mídia do post
const coverMedia = computed(() => {
  if (props.post.format === 'reels' && props.post.cover_media) return props.post.cover_media
  if (props.post.medias.length === 0) return null
  return [...props.post.medias].sort((a, b) => a.position - b.position)[0].media
})
</script>
