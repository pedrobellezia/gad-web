import { computed, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { PostItem } from '@/types/api'

/**
 * Post aberto na página própria dentro do painel, guardado na URL como `?post=<id>`.
 * O "voltar" do navegador volta para a lista, e o link do post pode ser recarregado.
 */
export function useOpenPost(posts: Ref<PostItem[]>) {
  const route = useRoute()
  const router = useRouter()

  const openPostId = computed(() => {
    const id = route.query.post
    return typeof id === 'string' && id ? id : null
  })

  const openPost = computed(() => {
    const id = openPostId.value
    return id ? posts.value.find(p => p.id === id) ?? null : null
  })

  function postHref(post: PostItem): string {
    return router.resolve({ query: { ...route.query, post: post.id } }).href
  }

  function openPostPage(post: PostItem) {
    router.push({ query: { ...route.query, post: post.id } })
  }

  function closePostPage() {
    const { post: _post, ...rest } = route.query
    router.push({ query: rest })
  }

  return { openPostId, openPost, postHref, openPostPage, closePostPage }
}
