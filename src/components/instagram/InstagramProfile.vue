<template>
  <div class="space-y-3">
    <div
      v-if="account.needs_reconnect"
      class="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
    >
      <p v-if="readonly">A conexão com este Instagram expirou. Peça ao cliente para conectar a conta de novo.</p>
      <p v-else>A conexão com o Instagram expirou. Conecte de novo para o GAD continuar acessando a conta.</p>
      <button
        v-if="!readonly"
        type="button"
        class="btn-primary px-4 py-2 rounded-lg text-sm font-medium shrink-0 disabled:opacity-50"
        :disabled="busy"
        @click="emit('reconnect')"
      >
        Reconectar
      </button>
    </div>

    <div class="bg-surface-50 dark:bg-surface-800/85 rounded-2xl border border-surface-200 dark:border-surface-700/80 shadow-xs dark:shadow-card-dark">
      <div class="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
        <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden shrink-0 bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-2xl font-semibold text-surface-600 dark:text-surface-300">
          <img
            v-if="account.profile_picture_url && !imageFailed"
            :src="account.profile_picture_url"
            :alt="`Foto de @${account.username}`"
            referrerpolicy="no-referrer"
            class="w-full h-full object-cover"
            @error="imageFailed = true"
          />
          <span v-else>{{ initials }}</span>
        </div>

        <div class="min-w-0 flex-1">
          <a
            :href="`https://www.instagram.com/${account.username}/`"
            target="_blank"
            rel="noopener"
            class="font-display text-xl sm:text-2xl font-semibold text-surface-900 dark:text-surface-50 hover:underline break-all"
          >@{{ account.username }}</a>
          <p v-if="account.name" class="text-sm text-surface-700 dark:text-surface-200 mt-0.5">{{ account.name }}</p>
          <p v-if="accountTypeLabel" class="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{{ accountTypeLabel }}</p>

          <dl class="flex gap-8 mt-5">
            <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse">
              <dt class="text-xs text-surface-500 dark:text-surface-400">{{ stat.label }}</dt>
              <dd class="text-lg font-semibold text-surface-900 dark:text-surface-50 tabular-nums" :title="stat.exact">{{ stat.value }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="px-6 sm:px-8 py-3 border-t border-surface-200 dark:border-surface-700/80 flex flex-wrap items-center justify-between gap-3 text-xs text-surface-500 dark:text-surface-400">
        <span :title="new Date(account.profile_synced_at).toLocaleString('pt-BR')">
          Atualizado {{ syncedAgo }}
        </span>
        <div v-if="!readonly" class="flex items-center gap-4">
          <button
            type="button"
            class="font-medium text-surface-700 dark:text-surface-200 hover:text-brand-600 dark:hover:text-brand-400 disabled:opacity-50"
            :disabled="busy || account.needs_reconnect"
            @click="emit('refresh')"
          >
            {{ refreshing ? 'Atualizando...' : 'Atualizar' }}
          </button>
          <button
            type="button"
            class="font-medium text-surface-500 dark:text-surface-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50"
            :disabled="busy"
            @click="emit('disconnect')"
          >
            Desconectar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { InstagramAccount } from '@/types/api'

const props = defineProps<{
  account: InstagramAccount
  readonly?: boolean
  busy?: boolean
  refreshing?: boolean
}>()
const emit = defineEmits<{ refresh: []; disconnect: []; reconnect: [] }>()

const imageFailed = ref(false)
// Link novo da foto (após atualizar) merece nova tentativa
watch(() => props.account.profile_picture_url, () => { imageFailed.value = false })

const initials = computed(() => {
  const source = props.account.name || props.account.username
  const parts = source.split(/[\s._]+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return source.slice(0, 2).toUpperCase()
})

const accountTypeLabel = computed(() => {
  switch (props.account.account_type?.toUpperCase()) {
    case 'BUSINESS': return 'Conta comercial'
    case 'MEDIA_CREATOR': return 'Conta de criador de conteúdo'
    default: return ''
  }
})

const exactFormat = new Intl.NumberFormat('pt-BR')
// Como o Instagram: 12.345 vira "12,3 mil"
function formatCount(value: number | null): string {
  if (value == null) return '—'
  if (value < 10000) return exactFormat.format(value)
  return new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

const stats = computed(() => [
  { label: 'posts', value: formatCount(props.account.media_count), exact: exact(props.account.media_count) },
  { label: 'seguidores', value: formatCount(props.account.followers_count), exact: exact(props.account.followers_count) },
  { label: 'seguindo', value: formatCount(props.account.follows_count), exact: exact(props.account.follows_count) },
])

function exact(value: number | null) {
  return value == null ? '' : exactFormat.format(value)
}

const syncedAgo = computed(() => {
  const minutes = Math.round((Date.now() - new Date(props.account.profile_synced_at).getTime()) / 60000)
  if (minutes < 1) return 'agora mesmo'
  if (minutes < 60) return `há ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `há ${hours} h`
  const days = Math.round(hours / 24)
  return days === 1 ? 'há 1 dia' : `há ${days} dias`
})
</script>
