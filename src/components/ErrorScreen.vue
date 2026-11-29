<template>
  <div class="relative flex-1 min-h-screen flex flex-col overflow-hidden bg-gradient-to-b from-brand-50/75 via-surface-50 to-surface-100/70 dark:from-brand-900/30 dark:via-surface-900 dark:to-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <div class="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[680px] h-[300px] rounded-full bg-brand-500/10 dark:bg-brand-500/15 blur-3xl"></div>

    <header class="relative px-6 py-4">
      <a href="/" class="font-extrabold text-brand-600 dark:text-brand-400 text-2xl tracking-tight">GAD</a>
    </header>

    <main class="relative flex-1 flex items-center justify-center px-6 pb-16">
      <div class="w-full max-w-lg text-center fade-in">
        <div class="mx-auto mb-6 w-16 h-16 rounded-2xl flex items-center justify-center bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-100 dark:border-brand-500/25">
          <component :is="icon" class="w-8 h-8" />
        </div>

        <p class="font-display text-7xl sm:text-8xl font-bold tracking-tight bg-gradient-to-br from-brand-500 to-mint-500 bg-clip-text text-transparent leading-none mb-4">
          {{ code }}
        </p>
        <h1 class="font-display text-2xl sm:text-3xl font-semibold text-surface-900 dark:text-surface-50 tracking-tight mb-3">
          {{ title }}
        </h1>
        <p class="text-sm sm:text-base text-surface-600 dark:text-surface-300 leading-relaxed mb-8">
          {{ message }}
        </p>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <slot />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  code: string
  title: string
  message: string
  icon: Component
}>()
</script>
