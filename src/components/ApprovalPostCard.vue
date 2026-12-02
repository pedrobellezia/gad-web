<template>
  <!-- Card de post do cliente: mídias em carrossel, redator, legenda, último comentário e as decisões (ou o status) -->
  <!-- Em "Esperando ajustes" com legenda longa, o texto vem primeiro e as mídias por último, embaixo -->
  <article
    :class="[
      'grid rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-800/40 overflow-hidden',
      stacked ? '' : 'md:grid-cols-[minmax(0,22rem)_1fr] md:gap-6'
    ]"
  >
    <PostMediaCarousel
      :class="stacked ? 'order-last w-full sm:max-w-sm sm:mx-5 sm:mb-5 sm:rounded-lg' : ''"
      :title="post.title"
      :medias="post.medias"
      :format="post.format"
      :cover-media="post.cover_media"
    />

    <div :class="['flex flex-col p-4 sm:p-5', stacked ? '' : 'md:pl-0']">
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
import { computed } from 'vue'
import PostMediaCarousel from './PostMediaCarousel.vue'
import UserChip from './UserChip.vue'
import PostLastComment from './PostLastComment.vue'
import type { PostItem } from '@/types/api'

const props = defineProps<{ post: PostItem }>()

// Legenda longa: mais de ~300 caracteres ou mais de 6 linhas
const LONG_TEXT_CHARS = 300
const LONG_TEXT_LINES = 6
const stacked = computed(() => {
  if (props.post.status === 'review') return false
  const text = props.post.content ?? ''
  return text.length > LONG_TEXT_CHARS || text.split('\n').length > LONG_TEXT_LINES
})
const emit = defineEmits<{
  open: [post: PostItem]
  approve: [post: PostItem]
  deny: [post: PostItem]
  'request-changes': [post: PostItem]
}>()
</script>
