<template>
  <!-- Cabeçalho das seções dos painéis: título, uma linha de contexto e as ações -->
  <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
    <div class="min-w-0">
      <h1 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-surface-900 dark:text-surface-50">{{ title }}</h1>
      <p v-if="description" class="mt-1.5 text-sm sm:text-[15px] text-surface-600 dark:text-surface-400 max-w-2xl">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>
