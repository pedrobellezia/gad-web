<template>
  <!-- Métricas da conta do cliente no período e dos posts publicados pelo GAD -->
  <div>
    <div class="flex flex-wrap items-end justify-between gap-3 mb-6">
      <p v-if="data?.followers_count != null" class="text-sm text-surface-600 dark:text-surface-400">
        <strong class="font-display text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{{ formatCount(data.followers_count) }}</strong>
        seguidores
      </p>
      <span v-else></span>
      <div role="radiogroup" aria-label="Período" class="inline-flex rounded-lg border border-surface-300 dark:border-surface-700 p-0.5 text-sm">
        <button
          v-for="d in PERIODS"
          :key="d"
          type="button"
          role="radio"
          :aria-checked="days === d"
          :class="[
            'px-3 py-1.5 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600',
            days === d ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold' : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
          ]"
          @click="days = d"
        >
          {{ d }} dias
        </button>
      </div>
    </div>

    <p v-if="loading && !data" class="py-12 text-center text-sm text-surface-500 dark:text-surface-400">Carregando métricas...</p>
    <p v-else-if="error" class="py-12 text-center text-sm text-surface-500 dark:text-surface-400">{{ error }}</p>

    <div v-else-if="data" :class="['space-y-12 transition-opacity', loading ? 'opacity-60' : '']">
      <!-- Totais do período -->
      <dl class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-5">
        <div v-for="t in totals" :key="t.label">
          <dt class="text-sm text-surface-500 dark:text-surface-400">{{ t.label }}</dt>
          <dd class="mt-0.5 font-display text-2xl font-bold tabular-nums text-surface-900 dark:text-surface-50">{{ formatCount(t.value) }}</dd>
        </div>
      </dl>

      <!-- Por dia -->
      <section>
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-200 dark:border-surface-800">
          <h3 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">{{ chartMetric === 'reach' ? 'Alcance' : 'Visualizações' }} por dia</h3>
          <div role="radiogroup" aria-label="Métrica do gráfico" class="inline-flex rounded-lg border border-surface-300 dark:border-surface-700 p-0.5 text-sm">
            <button
              v-for="m in CHART_METRICS"
              :key="m.key"
              type="button"
              role="radio"
              :aria-checked="chartMetric === m.key"
              :class="[
                'px-3 py-1 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600',
                chartMetric === m.key ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold' : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
              ]"
              @click="chartMetric = m.key"
            >
              {{ m.label }}
            </button>
          </div>
        </div>

        <p v-if="data.days.length === 0" class="py-10 text-sm text-surface-500 dark:text-surface-400">
          Os números por dia ainda estão sendo buscados no Instagram. Volte em alguns minutos.
        </p>
        <template v-else>
          <DailyLineChart class="mt-5" :points="chartPoints" :label="chartMetric === 'reach' ? 'Alcance' : 'Visualizações'" />
          <details class="mt-3 text-sm">
            <summary class="cursor-pointer text-surface-600 dark:text-surface-400 underline underline-offset-2 w-fit">Ver como tabela</summary>
            <div class="mt-3 max-h-72 overflow-auto">
              <table class="w-full text-left tabular-nums">
                <thead class="text-surface-500 dark:text-surface-400">
                  <tr><th class="py-1.5 font-medium">Dia</th><th class="py-1.5 font-medium text-right">Alcance</th><th class="py-1.5 font-medium text-right">Visualizações</th><th class="py-1.5 font-medium text-right">Interações</th></tr>
                </thead>
                <tbody class="divide-y divide-surface-200 dark:divide-surface-800 text-surface-800 dark:text-surface-100">
                  <tr v-for="d in [...data.days].reverse()" :key="d.day">
                    <td class="py-1.5">{{ formatDay(d.day, true) }}</td>
                    <td class="py-1.5 text-right">{{ formatCount(d.metrics.reach) }}</td>
                    <td class="py-1.5 text-right">{{ formatCount(d.metrics.views) }}</td>
                    <td class="py-1.5 text-right">{{ formatCount(d.metrics.total_interactions) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
        </template>
      </section>

      <!-- Posts publicados pelo GAD no período -->
      <section>
        <h3 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">Posts publicados</h3>
        <p v-if="data.posts.length === 0" class="py-8 text-sm text-surface-500 dark:text-surface-400">Nenhum post publicado pelo GAD neste período.</p>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[40rem] text-sm text-left tabular-nums">
            <thead class="text-surface-500 dark:text-surface-400">
              <tr>
                <th class="py-2.5 pr-4 font-medium">Post</th>
                <th class="py-2.5 px-2 font-medium text-right">Alcance</th>
                <th class="py-2.5 px-2 font-medium text-right">Visualizações</th>
                <th class="py-2.5 px-2 font-medium text-right">Curtidas</th>
                <th class="py-2.5 px-2 font-medium text-right">Comentários</th>
                <th class="py-2.5 px-2 font-medium text-right">Salvamentos</th>
                <th class="py-2.5 pl-2 font-medium text-right">Compart.</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-200 dark:divide-surface-800 text-surface-800 dark:text-surface-100">
              <tr v-for="p in data.posts" :key="p.post_id">
                <td class="py-3 pr-4 max-w-[18rem]">
                  <a :href="postHref(p.post_id)" class="font-semibold text-surface-900 dark:text-surface-50 hover:underline underline-offset-2 line-clamp-1" @click="openPost($event, p.post_id)">{{ p.title }}</a>
                  <span class="text-xs text-surface-500 dark:text-surface-400">
                    {{ p.product_type === 'REELS' ? 'Reels' : 'Feed' }}<template v-if="p.published_at"> · {{ new Date(p.published_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) }}</template><template v-if="p.removed_at"> · removido do Instagram</template>
                  </span>
                </td>
                <td class="py-3 px-2 text-right">{{ formatCount(p.metrics?.reach) }}</td>
                <td class="py-3 px-2 text-right">{{ formatCount(p.metrics?.views) }}</td>
                <td class="py-3 px-2 text-right">{{ formatCount(p.metrics?.likes) }}</td>
                <td class="py-3 px-2 text-right">{{ formatCount(p.metrics?.comments) }}</td>
                <td class="py-3 px-2 text-right">{{ formatCount(p.metrics?.saved) }}</td>
                <td class="py-3 pl-2 text-right">{{ formatCount(p.metrics?.shares) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DailyLineChart from './DailyLineChart.vue'
import { instagramApi } from '@/api/instagram'
import { formatCount, formatDay } from '@/utils/insights'
import type { ClientInsights } from '@/types/api'

const props = defineProps<{ clientId: string }>()

const PERIODS = [7, 30, 90] as const
const CHART_METRICS = [
  { key: 'reach', label: 'Alcance' },
  { key: 'views', label: 'Visualizações' }
] as const

const days = ref<7 | 30 | 90>(30)
const chartMetric = ref<'reach' | 'views'>('reach')
const data = ref<ClientInsights | null>(null)
const loading = ref(false)
const error = ref('')

let requestId = 0
watch([() => props.clientId, days], async ([clientId], [prevClient]) => {
  if (clientId !== prevClient) data.value = null
  const id = ++requestId
  loading.value = true
  error.value = ''
  try {
    const result = await instagramApi.getClientInsights(clientId, days.value)
    if (id === requestId) data.value = result
  } catch (err: any) {
    if (id === requestId) error.value = err?.message || 'Não foi possível carregar as métricas.'
  } finally {
    if (id === requestId) loading.value = false
  }
}, { immediate: true })

const totals = computed(() => {
  const t = data.value?.totals
  if (!t) return []
  return [
    { label: 'Visualizações', value: t.views },
    { label: 'Interações', value: t.total_interactions },
    { label: 'Curtidas', value: t.likes },
    { label: 'Comentários', value: t.comments },
    { label: 'Compartilhamentos', value: t.shares },
    { label: 'Salvamentos', value: t.saves }
  ]
})

// Do primeiro ao último dia que veio, um ponto por dia; dia que não veio é lacuna
const chartPoints = computed(() => {
  const list = data.value?.days ?? []
  if (!list.length) return []
  const byDay = new Map(list.map(d => [d.day, d.metrics]))
  const out: { day: string; value: number | null }[] = []
  const cur = new Date(`${list[0].day}T00:00:00Z`)
  const end = new Date(`${list[list.length - 1].day}T00:00:00Z`)
  while (cur <= end) {
    const key = cur.toISOString().slice(0, 10)
    out.push({ day: key, value: byDay.get(key)?.[chartMetric.value] ?? null })
    cur.setUTCDate(cur.getUTCDate() + 1)
  }
  return out
})

// Título do post abre a página dele dentro do painel (?post=)
const route = useRoute()
const router = useRouter()
function postHref(postId: string) {
  return router.resolve({ query: { ...route.query, post: postId } }).href
}
function openPost(event: MouseEvent, postId: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  router.push({ query: { ...route.query, post: postId } })
}
</script>
