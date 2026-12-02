<template>
  <section :id="id" class="scroll-mt-24">
    <h2 class="font-display flex items-center gap-2.5 text-lg md:text-xl font-semibold text-surface-900 dark:text-surface-50 mb-3">
      <span class="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-lg bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-100 dark:border-brand-500/25">
        <component :is="icon" v-if="icon" class="w-4 h-4" />
        <span v-else class="text-xs font-bold">{{ number }}</span>
      </span>
      <span><span v-if="icon" class="text-surface-400 dark:text-surface-500 font-medium mr-1">{{ number }}.</span>{{ title }}</span>
    </h2>
    <div class="space-y-3 text-surface-700 dark:text-surface-300 text-sm md:text-[15px] leading-relaxed [&_strong]:font-semibold [&_strong]:text-surface-900 dark:[&_strong]:text-surface-100 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_a]:text-brand-600 dark:[&_a]:text-brand-400 [&_a]:font-medium [&_a:hover]:underline [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-surface-200/70 dark:[&_code]:bg-surface-900 [&_code]:text-brand-700 dark:[&_code]:text-brand-300 [&_code]:text-xs">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  id: string
  number: number
  title: string
  icon?: Component
}>()
</script>
