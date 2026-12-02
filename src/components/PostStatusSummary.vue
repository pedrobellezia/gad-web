<template>
  <!-- Filtro por status com a contagem de cada um: é o resumo e o filtro ao mesmo tempo -->
  <div class="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto">
    <div role="tablist" aria-label="Filtrar posts por status" class="flex gap-1 border-b border-surface-200 dark:border-surface-800 min-w-max">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        role="tab"
        :aria-selected="active === opt.value"
        @click="emit('select', opt.value)"
        :class="[
          'relative px-3 pt-2 pb-3 text-sm whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 rounded-t-md',
          active === opt.value
            ? 'text-surface-900 dark:text-surface-50 font-semibold'
            : 'text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
        ]"
      >
        {{ opt.label }}
        <span :class="['ml-1.5 tabular-nums', countClass(opt.value)]">{{ countOf(opt.value) }}</span>
        <span v-if="active === opt.value" class="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-brand-600 dark:bg-brand-400"></span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PostStatus } from '@/types/api'

type FilterValue = PostStatus | 'all'

const props = defineProps<{
  counts: Partial<Record<PostStatus, number>>
  total: number
  // Filtro ativo ('all' para todos)
  active: string
}>()

const emit = defineEmits<{ select: [value: FilterValue] }>()

const options: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'draft', label: 'Rascunho' },
  { value: 'review', label: 'Em revisão' },
  { value: 'changes_requested', label: 'Alteração solicitada' },
  { value: 'approved', label: 'Aprovados' },
  { value: 'scheduled', label: 'Agendados' },
  { value: 'published', label: 'Publicados' },
  { value: 'denied', label: 'Reprovados' }
]

function countOf(value: FilterValue): number {
  return value === 'all' ? props.total : props.counts[value] ?? 0
}

// Só os status que pedem ação ganham cor quando têm posts
function countClass(value: FilterValue): string {
  const n = countOf(value)
  if (n > 0 && value === 'review') return 'text-amber-700 dark:text-amber-300'
  if (n > 0 && value === 'changes_requested') return 'text-orange-700 dark:text-orange-300'
  if (n > 0 && value === 'approved') return 'text-mint-700 dark:text-mint-300'
  if (n > 0 && value === 'denied') return 'text-red-600 dark:text-red-400'
  return 'text-surface-400 dark:text-surface-500'
}
</script>
