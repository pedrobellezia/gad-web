<template>
  <ErrorScreen
    code="500"
    :title="kind === 'server' ? 'Não conseguimos falar com o servidor' : 'Algo deu errado'"
    :message="kind === 'server'
      ? 'O servidor do GAD está fora do ar ou com instabilidade. Seus dados estão seguros. Tente novamente em alguns instantes.'
      : 'Ocorreu um erro inesperado nesta página. Recarregar costuma resolver. Se o problema continuar, fale com o suporte.'"
    :icon="kind === 'server' ? ServerCrash : AlertTriangle"
  >
    <button
      type="button"
      class="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
      @click="retry"
    >
      <RefreshCw class="w-4 h-4" /> Tentar novamente
    </button>
    <a
      href="/"
      class="btn-secondary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
    >
      <House class="w-4 h-4" /> Voltar ao início
    </a>
  </ErrorScreen>
</template>

<script setup lang="ts">
import { House, RefreshCw, ServerCrash, AlertTriangle } from '@lucide/vue'
import ErrorScreen from '@/components/ErrorScreen.vue'
import type { FatalErrorKind } from '@/composables/useFatalError'

defineProps<{ kind: FatalErrorKind }>()

function retry() {
  window.location.reload()
}
</script>
