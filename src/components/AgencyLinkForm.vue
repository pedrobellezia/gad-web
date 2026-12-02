<template>
  <!-- Campo para entrar numa agência com o código de convite -->
  <form class="max-w-lg" @submit.prevent="emit('submit')">
    <label for="agency-token" class="block text-sm font-semibold text-surface-800 dark:text-surface-100 mb-1.5">Código de convite</label>
    <p class="mb-3 text-sm text-surface-600 dark:text-surface-400">{{ description }}</p>
    <div class="flex flex-col sm:flex-row gap-2">
      <input
        id="agency-token"
        v-model="token"
        type="text"
        required
        placeholder="Ex: K7M2QP"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        :class="[fieldInputClass, 'sm:flex-1 font-mono uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal']"
      />
      <button
        type="submit"
        :disabled="linking || !token.trim()"
        class="btn-primary px-5 py-3 rounded-lg text-sm font-semibold disabled:opacity-50"
      >
        {{ linking ? 'Entrando...' : 'Entrar na agência' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { fieldInputClass } from '@/components/auth/fieldClass'

withDefaults(defineProps<{
  linking?: boolean
  description?: string
}>(), {
  linking: false,
  description: 'Peça o código para a agência. Ele vale por 7 dias e só pode ser usado uma vez.'
})

const token = defineModel<string>({ required: true })
const emit = defineEmits<{ submit: [] }>()
</script>
