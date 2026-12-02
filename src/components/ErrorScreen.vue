<template>
  <div class="flex-1 min-h-screen flex flex-col bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <header class="px-6 py-5">
      <a href="/" class="inline-flex items-center gap-2">
        <img src="/favicon.png" alt="" width="26" height="26" class="w-[26px] h-[26px]" />
        <span class="font-display font-extrabold text-xl tracking-tight text-brand-600 dark:text-brand-400">GAD</span>
      </a>
    </header>

    <main class="flex-1 flex items-center px-6 pb-16">
      <div class="w-full max-w-xl mx-auto">
        <p class="font-display text-sm font-semibold tabular-nums text-brand-600 dark:text-brand-400 mb-3">Erro {{ code }}</p>
        <h1 class="font-display text-3xl sm:text-5xl font-extrabold text-surface-900 dark:text-surface-50 tracking-tight leading-tight mb-4">
          {{ title }}
        </h1>
        <p class="text-base sm:text-lg text-surface-600 dark:text-surface-300 leading-relaxed mb-8">
          {{ message }}
        </p>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
  icon?: Component
}>()
</script>
