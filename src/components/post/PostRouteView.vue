<template>
  <!-- Com ?post=<id> na URL mostra a página do post; senão, o conteúdo normal do painel -->
  <template v-if="openPostId">
    <PostPage v-if="openPost" :post="openPost" :back-href="backHref" :back-label="backLabel" @back="closePostPage" />
    <p v-else-if="!postsLoaded" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">Carregando post...</p>
    <div v-else class="py-16 text-center">
      <p class="font-display text-xl font-bold text-surface-900 dark:text-surface-50">Post não encontrado</p>
      <p class="mt-2 text-sm text-surface-600 dark:text-surface-400">Ele pode ter sido excluído ou não estar mais com você.</p>
      <a :href="backHref" class="mt-4 inline-block text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2" @click.prevent="closePostPage">Voltar para {{ backLabel.toLowerCase() }}</a>
    </div>
  </template>
  <slot v-else />
</template>

<script setup lang="ts">
import { computed, nextTick, toRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PostPage from './PostPage.vue'
import { useOpenPost } from '@/composables/useOpenPost'
import { usePosts } from '@/composables/usePosts'
import type { PostItem } from '@/types/api'

const props = defineProps<{ posts: PostItem[]; backLabel: string }>()

const { postsLoaded } = usePosts()
const { openPostId, openPost, closePostPage } = useOpenPost(toRef(props, 'posts'))

const route = useRoute()
const router = useRouter()
const backHref = computed(() => {
  const { post: _post, ...rest } = route.query
  return router.resolve({ query: rest }).href
})

// O painel rola dentro do <main>: abrir um post vai para o topo, e voltar devolve a lista onde estava
let listScroll = 0
watch(openPostId, async (id, prev) => {
  const main = document.querySelector('main')
  if (!main) return
  if (id && !prev) listScroll = main.scrollTop
  await nextTick()
  main.scrollTo({ top: id ? 0 : listScroll })
})
</script>
