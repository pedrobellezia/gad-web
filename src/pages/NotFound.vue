<template>
  <ErrorScreen
    code="404"
    title="Página não encontrada"
    message="O endereço que você abriu não existe ou foi movido. Confira o link ou volte para um lugar conhecido."
    :icon="Compass"
  >
    <router-link
      v-if="dashboardPath"
      :to="dashboardPath"
      class="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
    >
      <LayoutDashboard class="w-4 h-4" /> Ir para o meu painel
    </router-link>
    <router-link
      to="/"
      :class="[dashboardPath ? 'btn-secondary' : 'btn-primary', 'px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2']"
    >
      <House class="w-4 h-4" /> Voltar ao início
    </router-link>
  </ErrorScreen>
</template>

<script setup lang="ts">
import { Compass, House, LayoutDashboard } from '@lucide/vue'
import ErrorScreen from '@/components/ErrorScreen.vue'

const roles = ['agency', 'client', 'writer', 'designer']
const role = localStorage.getItem('gad_role')
const dashboardPath = localStorage.getItem('gad_token') && role && roles.includes(role) ? `/dashboard-${role}` : null
</script>
