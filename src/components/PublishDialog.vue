<template>
  <!-- No body: dentro de um pai com transform (ex.: .fade-in), o fixed ficaria preso ao pai -->
  <Teleport to="body">
    <div
      v-if="post"
      class="fixed inset-0 bg-navy-950/60 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="close"
    >
      <div class="w-full max-w-md bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700/80 shadow-[0_24px_60px_-20px_rgba(10,13,20,0.45)] p-5 fade-in">
        <div class="flex items-start justify-between gap-3 mb-4">
          <div class="min-w-0">
            <h3 class="text-base font-semibold text-surface-900 dark:text-surface-50">{{ title }}</h3>
            <p class="text-xs text-surface-500 dark:text-surface-400 mt-0.5 truncate">{{ post.title }}</p>
          </div>
          <button
            type="button"
            @click="close"
            class="p-1.5 hover:bg-surface-200/60 dark:hover:bg-surface-700/70 rounded-lg transition"
            title="Fechar"
          >
            <X class="w-5 h-5 text-surface-400" />
          </button>
        </div>

        <p v-if="loading" class="text-sm text-surface-500 dark:text-surface-400 py-6 text-center">Carregando a conta do cliente...</p>
        <p v-else-if="blocker" class="text-sm text-surface-600 dark:text-surface-300 py-4 leading-relaxed">{{ blocker }}</p>
        <template v-else-if="account">
          <div class="flex items-center gap-3 p-3 rounded-xl bg-surface-100/80 dark:bg-surface-900/70 border border-surface-200 dark:border-surface-700/80">
            <img
              v-if="account.profile_picture_url && !imageFailed"
              :src="account.profile_picture_url"
              alt=""
              class="w-10 h-10 rounded-full object-cover"
              referrerpolicy="no-referrer"
              @error="imageFailed = true"
            />
            <div v-else class="w-10 h-10 rounded-full bg-surface-200 dark:bg-surface-700 flex items-center justify-center text-sm font-semibold text-surface-600 dark:text-surface-300">
              {{ account.username.slice(0, 1).toUpperCase() }}
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-surface-900 dark:text-surface-50 truncate">@{{ account.username }}</p>
              <p class="text-xs text-surface-500 dark:text-surface-400">Conta de destino</p>
            </div>
          </div>

          <fieldset class="mt-4 space-y-2">
            <legend class="sr-only">Quando publicar</legend>
            <label class="flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200 cursor-pointer">
              <input v-model="mode" type="radio" value="now" class="accent-brand-500" />
              Publicar agora
            </label>
            <label class="flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200 cursor-pointer">
              <input v-model="mode" type="radio" value="schedule" class="accent-brand-500" />
              Agendar
            </label>
            <div v-if="mode === 'schedule'" class="pl-6">
              <input
                v-model="when"
                type="datetime-local"
                :min="minValue"
                class="w-full px-3 py-2 rounded-lg border border-surface-300 dark:border-surface-600 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/25 outline-none text-sm bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100"
              />
              <p class="text-xs text-surface-500 dark:text-surface-400 mt-1">
                Pelo menos {{ SCHEDULE_MIN_MINUTES }} minutos à frente. Agendado, o post fica travado até sair ou até você cancelar.
              </p>
            </div>
          </fieldset>

          <p v-if="post.publish_error === 'uncertain'" class="mt-4 text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
            A última tentativa pode ter sido publicada. Confira o perfil no Instagram antes de publicar de novo.
          </p>
        </template>

        <div class="flex gap-2 justify-end pt-4 mt-4 border-t border-surface-200 dark:border-surface-700/80">
          <button type="button" @click="close" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">Cancelar</button>
          <button
            type="button"
            :disabled="!canConfirm || busy"
            @click="confirm"
            class="btn-primary px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {{ busy ? 'Enviando...' : mode === 'schedule' ? 'Agendar' : 'Publicar agora' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { X } from '@lucide/vue'
import { instagramApi } from '@/api/instagram'
import { usePosts } from '@/composables/usePosts'
import type { InstagramAccount, PostItem } from '@/types/api'
import { SCHEDULE_MIN_MINUTES, toLocalInputValue } from '@/utils/publish'

// Post aberto no diálogo; null fecha
const post = defineModel<PostItem | null>('post', { required: true })
// Modo em que o diálogo abre (botão "Publicar" ou "Agendar" da página do post)
const props = withDefaults(defineProps<{ initialMode?: 'now' | 'schedule' }>(), { initialMode: 'now' })

const { publishPost } = usePosts()

const account = ref<InstagramAccount | null>(null)
const loading = ref(false)
const loadError = ref('')
const imageFailed = ref(false)
const mode = ref<'now' | 'schedule'>('now')
const when = ref('')
const busy = ref(false)

const title = computed(() => (mode.value === 'schedule' ? 'Agendar no Instagram' : 'Publicar no Instagram'))

const minValue = computed(() => toLocalInputValue(new Date(Date.now() + SCHEDULE_MIN_MINUTES * 60_000)))

const blocker = computed(() => {
  if (loadError.value) return loadError.value
  if (!account.value) {
    return 'O cliente não está com o Instagram conectado. Publicar fica disponível para clientes premium com a conta conectada.'
  }
  if (account.value.needs_reconnect) {
    return 'A conexão com o Instagram do cliente expirou. Peça para ele reconectar na aba Instagram.'
  }
  return ''
})

const canConfirm = computed(() => {
  if (loading.value || blocker.value || !account.value) return false
  return mode.value === 'now' || !!when.value
})

watch(post, async (current) => {
  account.value = null
  loadError.value = ''
  imageFailed.value = false
  mode.value = props.initialMode
  when.value = ''
  if (!current?.client_id) {
    if (current) loadError.value = 'O post não tem cliente.'
    return
  }
  loading.value = true
  try {
    account.value = await instagramApi.getForClient(current.client_id)
  } catch (err: any) {
    loadError.value = err.message || 'Não foi possível carregar o Instagram do cliente.'
  } finally {
    loading.value = false
  }
})

function close() {
  if (!busy.value) post.value = null
}

async function confirm() {
  if (!post.value || !canConfirm.value) return
  busy.value = true
  try {
    // datetime-local vem no horário do navegador; a API recebe em UTC
    const scheduledFor = mode.value === 'schedule' ? new Date(when.value).toISOString() : null
    await publishPost(post.value, scheduledFor)
    post.value = null
  } catch {
    // O toast já mostrou o motivo; o diálogo fica aberto para corrigir
  } finally {
    busy.value = false
  }
}
</script>
