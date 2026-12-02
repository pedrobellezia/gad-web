import { computed, onBeforeUnmount, watch, type Ref } from 'vue'
import type { PostItem } from '@/types/api'

const INTERVAL_MS = 5_000

/**
 * Enquanto algum post está sendo publicado (ou o agendamento já venceu),
 * atualiza a lista a cada 5 s para o card mudar sozinho para Publicado ou falha.
 */
export function usePublishingRefresh(posts: Ref<PostItem[]>, refresh: () => Promise<unknown>) {
  const pending = computed(() =>
    posts.value.some(
      p => p.status === 'publishing' || (p.status === 'scheduled' && !!p.scheduled_for && new Date(p.scheduled_for).getTime() <= Date.now())
    )
  )
  let timer: ReturnType<typeof setInterval> | null = null

  function stop() {
    if (timer) clearInterval(timer)
    timer = null
  }

  watch(
    pending,
    (active) => {
      stop()
      if (active) timer = setInterval(() => { refresh() }, INTERVAL_MS)
    },
    { immediate: true }
  )

  onBeforeUnmount(stop)
}
