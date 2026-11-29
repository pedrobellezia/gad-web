<template>
  <section class="bg-surface-50 dark:bg-surface-800/85 rounded-2xl border border-surface-200 dark:border-surface-700/80 p-5 shadow-xs dark:shadow-card-dark">
    <div class="flex items-center justify-between mb-4">
      <h4 class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">{{ title }}</h4>
      <span class="text-xs px-2 py-0.5 rounded-full bg-surface-200/80 dark:bg-surface-700 text-surface-700 dark:text-surface-200 font-semibold">
        {{ members.length }}
      </span>
    </div>

    <p v-if="loading" class="text-xs text-surface-500 dark:text-surface-400">Carregando...</p>
    <p v-else-if="members.length === 0" class="text-xs text-surface-500 dark:text-surface-400">{{ emptyText }}</p>
    <ul v-else class="space-y-3 max-h-96 overflow-y-auto pr-1">
      <li v-for="member in members" :key="member.id" class="flex items-center justify-between gap-2">
        <UserChip class="flex-1" :user="member.user" :empty-text="member.user.name" />
        <button
          v-if="member.instagram_username && instagramClickable"
          type="button"
          class="text-xs text-surface-500 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 hover:underline truncate max-w-[45%]"
          :title="`Ver o Instagram de ${member.user.name}`"
          @click="emit('instagram', member)"
        >@{{ member.instagram_username }}</button>
        <span v-else-if="member.instagram_username" class="text-xs text-surface-500 dark:text-surface-400 truncate max-w-[45%]">@{{ member.instagram_username }}</span>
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
