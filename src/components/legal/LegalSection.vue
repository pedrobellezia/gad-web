<template>
  <section :id="id" class="scroll-mt-24 pt-10 first:pt-0 border-t first:border-t-0 border-surface-200 dark:border-surface-800">
    <h2 class="font-display flex items-baseline gap-3 text-xl md:text-2xl font-bold tracking-tight text-surface-900 dark:text-surface-50 mb-4">
      <span class="tabular-nums text-brand-600 dark:text-brand-400">{{ number }}.</span>
      <span>{{ title }}</span>
    </h2>
    <div class="space-y-4 text-surface-700 dark:text-surface-300 text-[15px] md:text-base leading-[1.7] [&_strong]:font-semibold [&_strong]:text-surface-900 dark:[&_strong]:text-surface-100 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_li]:marker:text-surface-400 [&_a]:text-brand-700 dark:[&_a]:text-brand-300 [&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-brand-300 dark:[&_a]:decoration-brand-500/60 [&_a:hover]:decoration-current [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-surface-200/70 dark:[&_code]:bg-surface-800 [&_code]:text-surface-900 dark:[&_code]:text-surface-100 [&_code]:text-[0.85em]">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  id: string
  number: number
  title: string
}>()
</script>
