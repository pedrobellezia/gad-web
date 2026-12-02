<template>
  <AuthLayout title="Entrar no GAD" subtitle="Use o e-mail e a senha do seu cadastro.">
    <form class="space-y-5" @submit.prevent="handleLogin">
      <div>
        <label for="login-email" :class="fieldLabelClass">E-mail</label>
        <input
          v-model="email"
          id="login-email"
          type="email"
          autocomplete="email"
          required
          :class="fieldInputClass"
          placeholder="seu@email.com"
        />
      </div>

      <div>
        <label for="login-pass" :class="fieldLabelClass">Senha</label>
        <PasswordInput id="login-pass" v-model="password" autocomplete="current-password" />
      </div>

      <button type="submit" :disabled="isLoading" :class="[submitButtonClass, 'mt-2']">
        {{ isLoading ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>

    <p class="mt-8 text-sm text-surface-600 dark:text-surface-300">
      Ainda não tem conta?
      <router-link to="/register" class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2 decoration-brand-300 dark:decoration-brand-500/60 hover:decoration-current">Criar conta</router-link>
    </p>

    <!-- Modal to restore deactivated account -->
    <RestoreAccountModal @confirm-restore="handleConfirmRestore" />
  </AuthLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useModals } from '@/composables/useModals'
import RestoreAccountModal from '@/components/RestoreAccountModal.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import PasswordInput from '@/components/auth/PasswordInput.vue'
import { fieldInputClass, fieldLabelClass, submitButtonClass } from '@/components/auth/fieldClass'

const { login, isLoading } = useAuth()
const { openRestoreAccountModal, closeRestoreAccountModal } = useModals()

const email = ref('')
const password = ref('')

async function handleLogin() {
  try {
    await login({
      email: email.value.trim(),
      pswd: password.value
    })
  } catch (err: any) {
    if (err.status === 409) {
      openRestoreAccountModal()
    }
  }
}

async function handleConfirmRestore() {
  closeRestoreAccountModal()
  try {
    await login({
      email: email.value.trim(),
      pswd: password.value,
      restore: true
    })
  } catch {}
}
</script>