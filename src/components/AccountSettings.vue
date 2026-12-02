<template>
  <!-- Perfil, senha e desativação: o mesmo bloco na aba Conta de cliente, redator e designer -->
  <div class="max-w-2xl">
    <AvatarUpload />

    <form class="mt-8 space-y-5" @submit.prevent="emit('save')">
      <div>
        <label for="account-name" :class="fieldLabelClass">{{ nameLabel }}</label>
        <input id="account-name" v-model="name" type="text" required autocomplete="name" :class="fieldInputClass" />
      </div>
      <div>
        <label for="account-email" :class="fieldLabelClass">E-mail</label>
        <input
          v-if="emailEditable"
          id="account-email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          :class="fieldInputClass"
        />
        <template v-else>
          <input
            id="account-email"
            :value="email"
            type="email"
            disabled
            aria-describedby="account-email-hint"
            class="w-full px-3.5 py-3 rounded-lg border border-surface-200 dark:border-surface-800 bg-surface-100 dark:bg-surface-800/50 text-[15px] text-surface-500 dark:text-surface-400 cursor-not-allowed"
          />
          <p id="account-email-hint" class="mt-1.5 text-xs text-surface-500 dark:text-surface-400">O e-mail não pode ser alterado por aqui.</p>
        </template>
      </div>
      <button type="submit" :disabled="saving || !canSave" class="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50">
        {{ saving ? 'Salvando...' : 'Salvar alterações' }}
      </button>
    </form>

    <div class="mt-12 divide-y divide-surface-200 dark:divide-surface-800 border-y border-surface-200 dark:border-surface-800">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5">
        <div>
          <h3 class="text-sm font-semibold text-surface-900 dark:text-surface-50">Senha</h3>
          <p class="text-sm text-surface-600 dark:text-surface-400">Troque a senha que você usa para entrar no GAD.</p>
        </div>
        <button type="button" class="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold self-start sm:self-auto" @click="openChangePasswordModal">
          Alterar senha
        </button>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5">
        <div>
          <h3 class="text-sm font-semibold text-surface-900 dark:text-surface-50">Desativar conta</h3>
          <p class="text-sm text-surface-600 dark:text-surface-400">{{ deactivateHint }}</p>
        </div>
        <button type="button" class="btn-danger px-4 py-2 rounded-lg text-sm font-semibold self-start sm:self-auto" @click="emit('deactivate')">
          Desativar conta
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AvatarUpload from '@/components/AvatarUpload.vue'
import { useModals } from '@/composables/useModals'
import { fieldInputClass, fieldLabelClass } from '@/components/auth/fieldClass'

withDefaults(defineProps<{
  nameLabel?: string
  emailEditable?: boolean
  saving?: boolean
  canSave?: boolean
  deactivateHint?: string
}>(), {
  nameLabel: 'Nome completo',
  emailEditable: false,
  saving: false,
  canSave: true,
  deactivateHint: 'Você perde o acesso e o vínculo com a agência. Dá para restaurar em até 30 dias.'
})

const name = defineModel<string>('name', { required: true })
const email = defineModel<string>('email', { default: '' })
const emit = defineEmits<{ save: []; deactivate: [] }>()

const { openChangePasswordModal } = useModals()
</script>
