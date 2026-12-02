<template>
  <header class="sticky top-0 z-30 bg-surface-50/95 dark:bg-surface-900/95 border-b border-surface-200 dark:border-surface-800 transition-colors duration-200">
    <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
      <router-link to="/" class="inline-flex items-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
        <img src="/favicon.png" alt="" width="26" height="26" class="w-[26px] h-[26px]" />
        <span class="font-display font-extrabold text-xl tracking-tight text-brand-600 dark:text-brand-400">GAD</span>
        <span class="sr-only">Página inicial</span>
      </router-link>

      <div class="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          @click="toggleTheme"
          class="p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-200/70 dark:hover:bg-surface-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
          :aria-label="isDark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'"
          :title="isDark ? 'Modo claro' : 'Modo escuro'"
        >
          <Sun v-if="isDark" class="w-[18px] h-[18px]" />
          <Moon v-else class="w-[18px] h-[18px]" />
        </button>

        <router-link v-if="currentUser" :to="dashboardRoute" class="btn-primary px-4 py-2 rounded-lg text-sm font-semibold">
          Ir para o painel
        </router-link>

        <template v-else>
          <router-link to="/login" class="px-3 py-2 rounded-lg text-sm font-semibold text-surface-700 dark:text-surface-200 hover:bg-surface-200/70 dark:hover:bg-surface-800 transition-colors">
            Entrar
          </router-link>
          <router-link to="/register" class="btn-primary px-4 py-2 rounded-lg text-sm font-semibold">
            Criar conta
          </router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { Sun, Moon } from '@lucide/vue'

const { currentUser } = useAuth()
const { isDark, toggleTheme } = useTheme()

const dashboardRoute = computed(() => {
  if (!currentUser.value) return '/'
  switch (currentUser.value.type) {
    case 'agency': return '/dashboard-agency'
    case 'client': return '/dashboard-client'
    case 'writer': return '/dashboard-writer'
    case 'designer': return '/dashboard-designer'
    default: return '/'
  }
})
</script>
