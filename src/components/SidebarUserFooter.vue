<template>
  <div class="p-3 border-t border-surface-200 dark:border-surface-800 mt-auto space-y-1">
    <div class="flex items-center gap-3 px-2 py-2">
      <div class="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0 bg-surface-200 text-surface-700 dark:bg-surface-800 dark:text-surface-200">
        <img v-if="userAvatarUrl" :src="userAvatarUrl" :alt="userName" class="w-full h-full object-cover" />
        <span v-else>{{ userInitials }}</span>
      </div>
      <div class="flex-1 min-w-0 leading-tight">
        <p class="text-sm font-semibold text-surface-900 dark:text-surface-50 truncate" :title="userName">{{ userName }}</p>
        <p class="text-xs text-surface-500 dark:text-surface-400">{{ roleLabel }}</p>
      </div>
    </div>

    <button
      type="button"
      @click="toggleTheme"
      class="nav-item w-full flex items-center gap-3 px-3 py-2 text-sm"
    >
      <Sun v-if="isDark" class="w-4 h-4" />
      <Moon v-else class="w-4 h-4" />
      <span>{{ isDark ? 'Modo claro' : 'Modo escuro' }}</span>
    </button>

    <button
      type="button"
      @click="() => logout()"
      class="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg text-surface-600 dark:text-surface-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      <LogOut class="w-4 h-4" />
      <span>Sair</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { LogOut, Moon, Sun } from '@lucide/vue'

const { currentUser, userAvatarUrl, logout } = useAuth()
const { isDark, toggleTheme } = useTheme()

const userName = computed(() => currentUser.value?.name || 'Carregando...')

const userInitials = computed(() => {
  if (!currentUser.value?.name) return ''
  return currentUser.value.name.substring(0, 2).toUpperCase()
})

const roleLabel = computed(() => {
  switch (currentUser.value?.type) {
    case 'agency':
      return 'Agência'
    case 'client':
      return 'Cliente'
    case 'writer':
      return 'Redator'
    case 'designer':
      return 'Designer'
    default:
      return ''
  }
})
</script>
