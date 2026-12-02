<template>
  <!-- Destaque dentro do texto: só uma linha à esquerda, sem caixa colorida -->
  <div :class="['border-l-2 pl-4 py-0.5', variants[variant]]">
    <p v-if="title" class="font-semibold text-surface-900 dark:text-surface-50 mb-1">{{ title }}</p>
    <div class="space-y-1.5 text-surface-700 dark:text-surface-300">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  variant?: 'info' | 'brand' | 'mint'
}>(), { variant: 'info' })

const variants = {
  info: 'border-surface-300 dark:border-surface-600',
  brand: 'border-brand-500 dark:border-brand-400',
  mint: 'border-mint-500 dark:border-mint-400',
}
</script>
