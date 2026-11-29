<template>
  <div class="flex-1 min-h-screen flex items-center justify-center p-6 bg-surface-100/70 dark:bg-surface-900 text-surface-800 dark:text-surface-100">
    <div class="w-full max-w-md bg-surface-50 dark:bg-surface-800/90 rounded-2xl border border-surface-200 dark:border-surface-700/80 shadow-card dark:shadow-card-dark p-8">
      <template v-if="!errorMessage">
        <Loader2 class="w-6 h-6 text-brand-600 dark:text-brand-400 animate-spin" />
        <h1 class="font-display text-lg font-semibold text-surface-900 dark:text-surface-50 mt-4">Conectando sua conta do Instagram</h1>
        <p class="text-sm text-surface-500 dark:text-surface-400 mt-1">Isso leva só alguns segundos.</p>
      </template>

      <template v-else>
        <h1 class="font-display text-lg font-semibold text-surface-900 dark:text-surface-50">{{ errorTitle }}</h1>
        <p class="text-sm text-surface-600 dark:text-surface-300 mt-2 leading-relaxed">{{ errorMessage }}</p>
        <router-link
          to="/dashboard-client?aba=instagram"
          class="btn-primary inline-flex mt-6 px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          Voltar para o painel
        </router-link>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loader2 } from '@lucide/vue'
import { instagramApi } from '@/api/instagram'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const { showToast } = useToast()

const errorTitle = ref('Não foi possível conectar')
const errorMessage = ref('')

onMounted(async () => {
  const code = typeof route.query.code === 'string' ? route.query.code : ''
  const state = typeof route.query.state === 'string' ? route.query.state : ''

  if (route.query.error) {
    errorTitle.value = 'Conexão cancelada'
    errorMessage.value = 'Você não autorizou o acesso no Instagram. Se quiser, tente de novo pelo painel.'
    return
  }
  if (!code || !state) {
    errorMessage.value = 'O Instagram não devolveu as informações da conexão. Tente de novo pelo painel.'
    return
  }

  try {
    const account = await instagramApi.connect(code, state)
    showToast(`Instagram @${account.username} conectado`, 'success')
    // replace: o código só vale uma vez, voltar para esta página daria erro
    router.replace('/dashboard-client?aba=instagram')
  } catch (err: any) {
    errorMessage.value = err.message || 'Algo deu errado ao conectar. Tente de novo pelo painel.'
  }
})
</script>
