<template>
  <div class="min-h-screen flex flex-col bg-surface-100/70 text-surface-800 dark:bg-surface-900 dark:text-surface-100 transition-colors duration-200">
    <ServerError v-if="fatalError" :kind="fatalError" />
    <template v-else>
      <router-view />
      <ChangePasswordModal />
      <DialogHost />
      <MediaViewer />
    </template>
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import ToastContainer from '@/components/ToastContainer.vue'
import ChangePasswordModal from '@/components/ChangePasswordModal.vue'
import DialogHost from '@/components/DialogHost.vue'
import MediaViewer from '@/components/MediaViewer.vue'
import ServerError from '@/pages/ServerError.vue'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { useFatalError } from '@/composables/useFatalError'
import { isServerError } from '@/api/client'

const { fetchProfile } = useAuth()
const { applyTheme } = useTheme()
const { fatalError, setFatalError } = useFatalError()

onMounted(() => {
  const savedTheme = localStorage.getItem('gad_theme')
  applyTheme(savedTheme !== 'light')

  const token = localStorage.getItem('gad_token')
  if (token) {
    // Sem o perfil nenhum painel funciona: se a API estiver fora do ar, mostra a tela de erro
    fetchProfile().catch(err => {
      if (isServerError(err)) setFatalError('server')
    })
  }
})
</script>
