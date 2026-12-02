<template>
  <!-- Card de post do cliente: mídias em carrossel, redator, legenda, último comentário e as decisões (ou o status) -->
  <article class="grid md:grid-cols-[minmax(0,22rem)_1fr] gap-0 md:gap-6 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-800/40 overflow-hidden">
    <PostMediaCarousel :title="post.title" :medias="post.medias" :format="post.format" :cover-media="post.cover_media" />

    <div class="flex flex-col p-4 sm:p-5 md:pl-0">
      <UserChip
        v-if="post.writer !== undefined"
        :user="post.writer"
        label="Redator"
        empty-text="Sem redator"
        size="sm"
      />

      <h2 class="mt-3 font-display text-lg font-bold text-surface-900 dark:text-surface-50">{{ post.title }}</h2>

      <p class="mt-2 text-[15px] leading-relaxed text-surface-700 dark:text-surface-200 whitespace-pre-line">{{ post.content }}</p>

      <PostLastComment class="mt-4" :post="post" size="md" />

      <button
        type="button"
        class="mt-4 self-start text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2 decoration-brand-300 dark:decoration-brand-500/60 hover:decoration-current"
        @click="emit('open', post)"
      >
        {{ post.comments.length > 0 ? `Ver detalhes e ${post.comments.length} ${post.comments.length === 1 ? 'comentário' : 'comentários'}` : 'Ver detalhes e comentar' }}
      </button>

      <!-- Ações: só quando o post espera a decisão do cliente -->
      <div v-if="post.status === 'review'" class="mt-auto pt-5 grid grid-cols-2 gap-2.5">
        <button type="button" class="btn-success col-span-2 py-3 rounded-lg text-sm font-semibold" @click="emit('approve', post)">
          Aprovar
        </button>
        <button type="button" class="btn-secondary py-3 rounded-lg text-sm font-semibold" @click="emit('request-changes', post)">
          Solicitar alteração
        </button>
        <button type="button" class="btn-danger py-3 rounded-lg text-sm font-semibold" @click="emit('deny', post)">
          Reprovar
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import PostMediaCarousel from './PostMediaCarousel.vue'
import UserChip from './UserChip.vue'
import PostLastComment from './PostLastComment.vue'
import type { PostItem } from '@/types/api'

defineProps<{ post: PostItem }>()
const emit = defineEmits<{
  open: [post: PostItem]
  approve: [post: PostItem]
  deny: [post: PostItem]
  'request-changes': [post: PostItem]
}>()
</script>
