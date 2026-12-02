<template>
  <div class="h-screen flex flex-col lg:flex-row overflow-hidden bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <!-- Barra superior (celular e tablet) -->
    <header class="lg:hidden shrink-0 flex items-center justify-between gap-3 px-4 h-14 border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900">
      <router-link to="/" class="inline-flex items-center gap-2">
        <img src="/favicon.png" alt="" width="24" height="24" class="w-6 h-6" />
        <span class="font-display font-extrabold text-lg tracking-tight text-brand-600 dark:text-brand-400">GAD</span>
        <span class="sr-only">Página inicial</span>
      </router-link>
      <button
        type="button"
        class="p-2 -mr-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-200/70 dark:hover:bg-surface-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
        :aria-expanded="accountOpen"
        aria-controls="dashboard-account-sheet"
        aria-label="Conta e preferências"
        @click="accountOpen = true"
      >
        <Menu class="w-5 h-5" />
      </button>
    </header>

    <!-- Menu lateral (desktop) -->
    <aside class="hidden lg:flex w-60 shrink-0 flex-col border-r border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900">
      <router-link to="/" class="px-5 h-16 flex items-center gap-2 border-b border-surface-200 dark:border-surface-800">
        <img src="/favicon.png" alt="" width="26" height="26" class="w-[26px] h-[26px]" />
        <span class="font-display font-extrabold text-xl tracking-tight text-brand-600 dark:text-brand-400">GAD</span>
        <span class="sr-only">Página inicial</span>
      </router-link>

      <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-0.5" aria-label="Seções do painel">
        <button
          v-for="item in items"
          :key="item.key"
          type="button"
          :aria-current="section === item.key ? 'page' : undefined"
          :class="['nav-item w-full flex items-center gap-3 px-3 py-2.5 text-sm text-left', { active: section === item.key }]"
          @click="section = item.key"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
          <span v-if="item.badge" class="ml-auto min-w-[1.25rem] px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums text-center bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
            {{ item.badge }}
          </span>
        </button>
      </nav>

      <SidebarUserFooter />
    </aside>

    <!-- Conteúdo -->
    <main class="relative flex-1 min-h-0 overflow-y-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10 pb-24 lg:pb-10">
        <slot />
      </div>
    </main>

    <!-- Abas embaixo (celular e tablet) -->
    <nav
      class="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900 pb-[env(safe-area-inset-bottom)]"
      aria-label="Seções do painel"
    >
      <div class="grid" :style="{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }">
        <button
          v-for="item in items"
          :key="item.key"
          type="button"
          :aria-current="section === item.key ? 'page' : undefined"
          :class="[
            'relative flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600',
            section === item.key ? 'text-brand-700 dark:text-brand-300' : 'text-surface-500 dark:text-surface-400'
          ]"
          @click="section = item.key"
        >
          <span v-if="section === item.key" class="absolute top-0 inset-x-6 h-0.5 rounded-full bg-brand-600 dark:bg-brand-400"></span>
          <span class="relative">
            <component :is="item.icon" class="w-5 h-5" />
            <span v-if="item.badge" class="absolute -top-1.5 -right-2.5 min-w-[1.1rem] px-1 rounded-full text-[10px] leading-4 font-semibold tabular-nums text-center bg-amber-500 text-white">
              {{ item.badge }}
            </span>
          </span>
          <span class="truncate max-w-full px-1">{{ item.shortLabel ?? item.label }}</span>
        </button>
      </div>
    </nav>

    <!-- Folha de conta (celular e tablet) -->
    <div v-if="accountOpen" class="lg:hidden fixed inset-0 z-40" @keydown.esc="accountOpen = false">
      <div class="absolute inset-0 bg-navy-950/50" aria-hidden="true" @click="accountOpen = false"></div>
      <div
        id="dashboard-account-sheet"
        ref="sheetRef"
        role="dialog"
        aria-modal="true"
        aria-label="Conta e preferências"
        tabindex="-1"
        class="absolute top-0 right-0 h-full w-72 max-w-[85vw] flex flex-col bg-surface-50 dark:bg-surface-900 border-l border-surface-200 dark:border-surface-800 outline-none"
      >
        <div class="flex items-center justify-end px-3 h-14 border-b border-surface-200 dark:border-surface-800">
          <button
            type="button"
            class="p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-200/70 dark:hover:bg-surface-800"
            aria-label="Fechar"
            @click="accountOpen = false"
          >
            <X class="w-5 h-5" />
          </button>
        </div>
        <SidebarUserFooter class="!border-t-0 !mt-0" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import { nextTick, ref, watch } from 'vue'
import { Menu, X } from '@lucide/vue'
import SidebarUserFooter from '@/components/SidebarUserFooter.vue'
import type { DashboardNavItem } from '@/types/dashboard'

defineProps<{
  items: DashboardNavItem<T>[]
}>()

const section = defineModel<T>({ required: true })

const accountOpen = ref(false)
const sheetRef = ref<HTMLElement | null>(null)

watch(accountOpen, async (open) => {
  if (open) {
    await nextTick()
    sheetRef.value?.focus()
  }
})

// Trocar de aba volta o conteúdo para o topo
watch(section, () => {
  accountOpen.value = false
  document.querySelector('main')?.scrollTo({ top: 0 })
})
</script>
