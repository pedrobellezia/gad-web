<template>
  <div :class="['p-4 rounded-xl border text-sm', variants[variant]]">
    <p v-if="title" class="font-semibold mb-1">{{ title }}</p>
    <div class="space-y-1.5 text-[13px] leading-relaxed opacity-95">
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
  info: 'bg-surface-100 dark:bg-surface-900/70 border-surface-200 dark:border-surface-700/80 text-surface-700 dark:text-surface-300',
  brand: 'bg-brand-50 dark:bg-brand-500/10 border-brand-200 dark:border-brand-500/30 text-brand-900 dark:text-brand-200',
  mint: 'bg-mint-50 dark:bg-mint-500/10 border-mint-200 dark:border-mint-500/30 text-mint-900 dark:text-mint-200',
}
</script>
