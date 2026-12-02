<template>
  <!-- No body: dentro de um pai com transform (ex.: .fade-in), o fixed ficaria preso ao pai -->
  <Teleport to="body">
  <div
    v-if="client"
    class="fixed inset-0 bg-navy-950/60 flex items-center justify-center z-50 p-4 overflow-auto"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-xl bg-surface-100 dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700/80 shadow-[0_24px_60px_-20px_rgba(10,13,20,0.45)] p-5 fade-in">
      <div class="flex items-center justify-between mb-4">
        <p class="text-sm text-surface-600 dark:text-surface-300">
          Instagram de <span class="font-semibold text-surface-900 dark:text-surface-50">{{ client.user.name }}</span>
        </p>
        <button
          type="button"
          class="p-1.5 rounded-md text-surface-500 hover:text-surface-900 dark:hover:text-surface-100 hover:bg-surface-200/70 dark:hover:bg-surface-800"
          title="Fechar"
          @click="emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <p v-if="loading" class="text-sm text-surface-500 dark:text-surface-400 py-10 text-center">Carregando...</p>
      <p v-else-if="error" class="text-sm text-surface-500 dark:text-surface-400 py-10 text-center">{{ error }}</p>
      <p v-else-if="!account" class="text-sm text-surface-500 dark:text-surface-400 py-10 text-center">Este cliente ainda não conectou o Instagram.</p>
      <InstagramProfile v-else :account="account" readonly />
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { X } from '@lucide/vue'
import { instagramApi } from '@/api/instagram'
import InstagramProfile from './InstagramProfile.vue'
import type { AgencyMember, InstagramAccount } from '@/types/api'

const props = defineProps<{ client: AgencyMember | null }>()
const emit = defineEmits<{ close: [] }>()

const account = ref<InstagramAccount | null>(null)
const loading = ref(false)
const error = ref('')

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

// Aberto: Esc fecha e a página atrás não rola
watch(() => !!props.client, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
}, { immediate: true })

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})

watch(() => props.client?.id, async (id) => {
  account.value = null
  error.value = ''
  if (!id) return
  loading.value = true
  try {
    account.value = await instagramApi.getForClient(id)
  } catch (err: any) {
    error.value = err.message || 'Não foi possível carregar o Instagram deste cliente.'
  } finally {
    loading.value = false
  }
}, { immediate: true })
</script>
