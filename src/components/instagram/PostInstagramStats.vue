<template>
  <!-- Números do post publicado pelo GAD no Instagram -->
  <section>
    <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">Instagram</h2>

    <p v-if="loading && !data" class="mt-4 text-sm text-surface-500 dark:text-surface-400">Carregando números...</p>

    <template v-else-if="data">
      <p v-if="data.removed_at" class="mt-4 text-sm text-surface-700 dark:text-surface-200">
        Removido do Instagram em {{ new Date(data.removed_at).toLocaleDateString('pt-BR') }}.
      </p>

      <dl v-if="stats.length" class="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-5">
        <div v-for="s in stats" :key="s.label">
          <dt class="text-sm text-surface-500 dark:text-surface-400">{{ s.label }}</dt>
          <dd class="mt-0.5 font-display text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{{ s.value }}</dd>
        </div>
      </dl>
      <p v-else-if="!data.removed_at" class="mt-4 text-sm text-surface-500 dark:text-surface-400">Os números aparecem algumas horas depois da publicação.</p>

      <p class="mt-4 text-xs text-surface-500 dark:text-surface-400 flex flex-wrap gap-x-3 gap-y-1">
        <span v-if="data.metrics_synced_at">Atualizado {{ formatSyncedAgo(data.metrics_synced_at) }}</span>
        <span v-if="!data.account_connected">A conta do cliente foi desconectada; os números pararam de atualizar.</span>
      </p>

      <a
        v-if="data.permalink && !data.removed_at"
        :href="data.permalink"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2"
      >
        Ver no Instagram<ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </template>

    <!-- Post publicado antes das métricas (ou erro): só o link que já existia -->
    <a
      v-else-if="fallbackPermalink"
      :href="fallbackPermalink"
      target="_blank"
      rel="noopener noreferrer"
      class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2"
    >
      Ver no Instagram<ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
    </a>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { instagramApi } from '@/api/instagram'
import { formatCount, formatSyncedAgo, formatWatchTime } from '@/utils/insights'
import type { PostInstagramInsights } from '@/types/api'
import { ExternalLink } from '@lucide/vue'

const props = defineProps<{ postId: string; fallbackPermalink?: string | null }>()

const data = ref<PostInstagramInsights | null>(null)
const loading = ref(false)

watch(() => props.postId, async (id) => {
  data.value = null
  loading.value = true
  try {
    data.value = await instagramApi.getPostInsights(id)
  } catch {
    data.value = null
  } finally {
    loading.value = false
  }
}, { immediate: true })

const stats = computed(() => {
  const m = data.value?.metrics
  if (!m) return []
  const list: { label: string; value: string }[] = []
  const add = (label: string, v: number | undefined) => { if (v != null) list.push({ label, value: formatCount(v) }) }
  add('Alcance', m.reach)
  add('Visualizações', m.views)
  add('Curtidas', m.likes)
  add('Comentários', m.comments)
  add('Salvamentos', m.saved)
  add('Compartilhamentos', m.shares)
  if (m.ig_reels_avg_watch_time != null) list.push({ label: 'Tempo médio assistido', value: formatWatchTime(m.ig_reels_avg_watch_time) })
  return list
})
</script>
