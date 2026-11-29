<template>
  <div class="bg-surface-50 dark:bg-surface-800/85 rounded-2xl border border-surface-200 dark:border-surface-700/80 p-6 sm:p-8 shadow-xs dark:shadow-card-dark">
    <h3 class="font-display text-lg font-semibold text-surface-900 dark:text-surface-50">Conecte o seu Instagram</h3>
    <p class="text-sm text-surface-600 dark:text-surface-300 mt-2 leading-relaxed max-w-xl">
      Com a conta conectada, a agência pode publicar no seu perfil os posts que você aprovar e acompanhar como eles estão indo. Nada é publicado sem a sua aprovação.
    </p>
    <p class="text-xs text-surface-500 dark:text-surface-400 mt-3 max-w-xl leading-relaxed">
      É preciso ter uma conta profissional (comercial ou de criador de conteúdo). Você pode desconectar quando quiser.
      Saiba como usamos esses dados na <router-link to="/privacy#instagram" class="underline hover:text-brand-600 dark:hover:text-brand-400">política de privacidade</router-link>.
    </p>
    <button
      type="button"
      class="btn-primary mt-6 px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
      :disabled="busy"
      @click="emit('connect')"
    >
      {{ busy ? 'Abrindo o Instagram...' : 'Conectar Instagram' }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ busy?: boolean }>()
const emit = defineEmits<{ connect: [] }>()
</script>
