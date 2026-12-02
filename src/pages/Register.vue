<template>
  <AuthLayout title="Criar conta" subtitle="Escolha como você vai usar o GAD e preencha seus dados.">
    <form class="space-y-5" @submit.prevent="handleRegister">
      <fieldset>
        <legend :class="fieldLabelClass">Você é</legend>
        <div class="grid grid-cols-2 gap-2.5">
          <label
            v-for="opt in roleOptions"
            :key="opt.value"
            :class="[
              'relative cursor-pointer rounded-lg border px-3.5 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600',
              role === opt.value
                ? 'border-brand-600 dark:border-brand-400 bg-brand-50 dark:bg-brand-500/10'
                : 'border-surface-300 dark:border-surface-700 hover:border-surface-400 dark:hover:border-surface-500'
            ]"
          >
            <input v-model="role" type="radio" name="role" :value="opt.value" required class="sr-only" />
            <span :class="['block text-sm font-semibold', role === opt.value ? 'text-brand-700 dark:text-brand-200' : 'text-surface-900 dark:text-surface-50']">{{ opt.label }}</span>
            <span class="block mt-0.5 text-xs leading-snug text-surface-600 dark:text-surface-400">{{ opt.hint }}</span>
          </label>
        </div>
        <p v-if="role && role !== 'agency'" class="mt-2.5 text-xs leading-relaxed text-surface-600 dark:text-surface-400">
          Depois do cadastro, você entra no painel e usa o token que a sua agência passou para se vincular a ela.
        </p>
      </fieldset>

      <div>
        <label for="reg-name" :class="fieldLabelClass">{{ nameLabel }}</label>
        <input
          v-model="name"
          id="reg-name"
          type="text"
          :autocomplete="role === 'agency' || role === 'client' ? 'organization' : 'name'"
          required
          :class="fieldInputClass"
          :placeholder="role === 'agency' ? 'Ex: Agência Criativa Ltda' : role === 'client' ? 'Ex: Café Aurora' : 'Seu nome completo'"
        />
      </div>

      <div v-if="role === 'agency'">
        <label for="reg-cnpj" :class="fieldLabelClass">CNPJ da agência</label>
        <input
          v-model="cnpj"
          id="reg-cnpj"
          type="text"
          inputmode="numeric"
          required
          :class="fieldInputClass"
          placeholder="00.000.000/0000-00"
        />
      </div>

      <div>
        <label for="reg-email" :class="fieldLabelClass">E-mail</label>
        <input
          v-model="email"
          id="reg-email"
          type="email"
          autocomplete="email"
          required
          :class="fieldInputClass"
          placeholder="seu@email.com"
        />
      </div>

      <div>
        <label for="reg-pass" :class="fieldLabelClass">Senha</label>
        <PasswordInput id="reg-pass" v-model="password" autocomplete="new-password" :minlength="8" describedby="reg-pass-hint" />
        <p id="reg-pass-hint" class="mt-1.5 text-xs text-surface-500 dark:text-surface-400">Pelo menos 8 caracteres.</p>
      </div>

      <div class="flex items-start gap-2.5">
        <input
          v-model="termsAccepted"
          id="reg-terms"
          type="checkbox"
          required
          class="mt-0.5 h-4 w-4 rounded border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-brand-600 focus:ring-brand-500 cursor-pointer shrink-0"
        />
        <label for="reg-terms" class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed cursor-pointer select-none">
          Li e concordo com os
          <router-link to="/terms" target="_blank" class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2">Termos de Uso</router-link>
          e com a
          <router-link to="/privacy" target="_blank" class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2">Política de Privacidade</router-link>.
        </label>
      </div>

      <button type="submit" :disabled="isLoading" :class="[submitButtonClass, 'mt-2']">
        {{ isLoading ? 'Criando conta...' : 'Criar conta' }}
      </button>
    </form>

    <p class="mt-8 text-sm text-surface-600 dark:text-surface-300">
      Já tem conta?
      <router-link to="/login" class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2 decoration-brand-300 dark:decoration-brand-500/60 hover:decoration-current">Entrar</router-link>
    </p>
  </AuthLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import type { RegisterPayload } from '@/api/auth'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import PasswordInput from '@/components/auth/PasswordInput.vue'
import { fieldInputClass, fieldLabelClass, submitButtonClass } from '@/components/auth/fieldClass'

const router = useRouter()
const { register, isLoading } = useAuth()
const { showToast } = useToast()

const name = ref('')
const email = ref('')
const role = ref<'agency' | 'client' | 'writer' | 'designer' | ''>('')
const cnpj = ref('')
const password = ref('')
const termsAccepted = ref(false)

const roleOptions = [
  { value: 'agency', label: 'Agência', hint: 'Gera os tokens que conectam equipe e clientes.' },
  { value: 'client', label: 'Cliente', hint: 'Aprova os posts da sua marca.' },
  { value: 'writer', label: 'Redator', hint: 'Monta os posts e publica no Instagram.' },
  { value: 'designer', label: 'Designer', hint: 'Sobe artes e vídeos na biblioteca.' }
] as const

const nameLabel = computed(() => {
  if (role.value === 'agency') return 'Nome da agência'
  if (role.value === 'client') return 'Nome da empresa'
  return 'Nome completo'
})

async function handleRegister() {
  if (!termsAccepted.value) {
    showToast('Você deve aceitar os Termos de Uso e a Política de Privacidade para continuar!', 'error')
    return
  }

  if (!role.value) {
    showToast('Selecione o tipo de perfil!', 'error')
    return
  }

  let payload: RegisterPayload
  if (role.value === 'agency') {
    const cleanCnpj = cnpj.value.replace(/\D/g, '')
    if (cleanCnpj.length !== 14) {
      showToast('CNPJ deve conter 14 dígitos válidos!', 'error')
      return
    }
    payload = {
      kind: 'agency',
      cnpj: cleanCnpj,
      user: {
        name: name.value.trim(),
        email: email.value.trim(),
        pswd: password.value
      }
    }
  } else {
    payload = {
      kind: role.value,
      user: {
        name: name.value.trim(),
        email: email.value.trim(),
        pswd: password.value
      }
    }
  }

  try {
    await register(payload)
    router.push('/login')
  } catch {}
}
</script>