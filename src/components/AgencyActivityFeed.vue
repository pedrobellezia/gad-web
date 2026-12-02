<template>
  <div>
    <PageHeader title="Atividades" description="Tudo o que aconteceu na agência, inclusive itens excluídos e membros que saíram.">
      <template #actions>
        <button
          type="button"
          @click="reload"
          :disabled="isLoading"
          class="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw :class="['w-4 h-4', { 'animate-spin': isLoading }]" />Atualizar
        </button>
      </template>
    </PageHeader>

    <div class="relative max-w-3xl mb-4">
      <Search class="w-4 h-4 text-surface-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        v-model="search"
        type="search"
        maxlength="100"
        aria-label="Buscar nas atividades"
        placeholder="Buscar por nome, post ou mídia"
        :class="[fieldInputClass, 'pl-10']"
      />
    </div>

    <div class="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto mb-6">
      <div role="tablist" aria-label="Filtrar atividades" class="flex gap-1 border-b border-surface-200 dark:border-surface-800 min-w-max">
        <button
          v-for="opt in filterOptions"
          :key="opt.value"
          type="button"
          role="tab"
          :aria-selected="filter === opt.value"
          @click="setFilter(opt.value)"
          :class="[
            'relative px-3 pt-2 pb-3 text-sm whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 rounded-t-md',
            filter === opt.value ? 'text-surface-900 dark:text-surface-50 font-semibold' : 'text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
          ]"
        >
          {{ opt.label }}
          <span v-if="filter === opt.value" class="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-brand-600 dark:bg-brand-400"></span>
        </button>
      </div>
    </div>

    <div class="max-w-3xl">
      <AuditTimeline
        :entries="logs"
        show-resource
        :empty-text="emptyText"
      />

      <p v-if="loadError" class="text-sm text-danger dark:text-red-400 text-center mt-4">{{ loadError }}</p>

      <div v-if="hasMore" class="text-center mt-6">
        <button
          type="button"
          @click="loadMore"
          :disabled="isLoading"
          class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          {{ isLoading ? 'Carregando...' : 'Carregar mais' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import { fieldInputClass } from '@/components/auth/fieldClass'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { auditApi, type AuditLogParams } from '@/api/audit'
import type { AuditLogItem } from '@/types/api'
import AuditTimeline from './AuditTimeline.vue'
import { RefreshCw, Search } from '@lucide/vue'

type Filter = 'all' | NonNullable<AuditLogParams['resource_type']>

const PAGE_SIZE = 50

const filterOptions: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'post', label: 'Posts' },
  { value: 'media', label: 'Mídias' },
  { value: 'comment', label: 'Comentários' },
  { value: 'user', label: 'Membros' },
  { value: 'invite_token', label: 'Convites' }
]

const filter = ref<Filter>('all')
const logs = ref<AuditLogItem[]>([])
const isLoading = ref(false)
const hasMore = ref(false)
const loadError = ref('')
const search = ref('')
// Termo efetivamente enviado à API (após o debounce)
const appliedSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

const emptyText = computed(() =>
  appliedSearch.value
    ? `Nenhuma atividade encontrada para "${appliedSearch.value}".`
    : 'Nenhuma atividade registrada.'
)
// Ignora respostas de requisições antigas (ex.: troca rápida de filtro)
let requestSeq = 0

async function fetchPage(skip: number) {
  const seq = ++requestSeq
  isLoading.value = true
  loadError.value = ''
  try {
    const page = await auditApi.getAuditLogs({
      resource_type: filter.value === 'all' ? undefined : filter.value,
      search: appliedSearch.value || undefined,
      skip,
      limit: PAGE_SIZE
    })
    if (seq !== requestSeq) return
    logs.value = skip === 0 ? page : [...logs.value, ...page]
    hasMore.value = page.length === PAGE_SIZE
  } catch (err: any) {
    if (seq === requestSeq) loadError.value = err?.message || 'Erro ao carregar atividades'
  } finally {
    if (seq === requestSeq) isLoading.value = false
  }
}

function reload() {
  return fetchPage(0)
}

function loadMore() {
  return fetchPage(logs.value.length)
}

function setFilter(value: Filter) {
  if (filter.value === value) return
  filter.value = value
  logs.value = []
  reload()
}

// Busca no servidor (alcança todo o histórico, não só a página carregada), com debounce
watch(search, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    const term = value.trim()
    if (term === appliedSearch.value) return
    appliedSearch.value = term
    logs.value = []
    reload()
  }, 350)
})

onMounted(reload)

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>
