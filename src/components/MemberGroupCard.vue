<template>
  <section>
    <div class="flex items-baseline justify-between gap-3 pb-3 border-b border-surface-200 dark:border-surface-800">
      <h3 class="font-display text-base font-bold text-surface-900 dark:text-surface-50">{{ title }}</h3>
      <span class="text-sm tabular-nums text-surface-500 dark:text-surface-400">{{ members.length }}</span>
    </div>

    <p v-if="loading" class="py-4 text-sm text-surface-500 dark:text-surface-400">Carregando...</p>
    <p v-else-if="members.length === 0" class="py-4 text-sm text-surface-500 dark:text-surface-400">{{ emptyText }}</p>
    <ul v-else class="divide-y divide-surface-200 dark:divide-surface-800 max-h-[28rem] overflow-y-auto">
      <li v-for="member in members" :key="member.id" class="flex items-center justify-between gap-2 py-3">
        <UserChip class="flex-1 min-w-0" :user="member.user" :empty-text="member.user.name" />
        <button
          v-if="member.instagram_username && instagramClickable"
          type="button"
          class="text-xs text-surface-500 dark:text-surface-400 hover:text-brand-700 dark:hover:text-brand-300 underline underline-offset-2 decoration-surface-300 dark:decoration-surface-600 truncate max-w-[40%]"
          :title="`Ver o Instagram de ${member.user.name}`"
          @click="emit('instagram', member)"
        >@{{ member.instagram_username }}</button>
        <span v-else-if="member.instagram_username" class="text-xs text-surface-500 dark:text-surface-400 truncate max-w-[40%]">@{{ member.instagram_username }}</span>
        <slot name="actions" :member="member" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import UserChip from './UserChip.vue'
import type { AgencyMember } from '@/types/api'

// Grupo de membros da agência (foto e nome), usado no painel da agência e na aba de vínculo
defineProps<{
  title: string
  members: AgencyMember[]
  emptyText: string
  loading?: boolean
  // Clientes: o @ do Instagram abre o perfil (agência e redator)
  instagramClickable?: boolean
}>()
const emit = defineEmits<{ instagram: [member: AgencyMember] }>()
</script>
