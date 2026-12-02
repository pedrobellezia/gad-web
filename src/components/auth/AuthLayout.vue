<template>
  <div class="flex-1 min-h-screen grid lg:grid-cols-2 bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <!-- Formulário -->
    <div class="flex flex-col px-6 py-6 sm:px-10 lg:px-16">
      <router-link to="/" class="self-start inline-flex items-center gap-2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
        <img src="/favicon.png" alt="" width="28" height="28" class="w-7 h-7" />
        <span class="font-display font-extrabold text-xl tracking-tight text-brand-600 dark:text-brand-400">GAD</span>
        <span class="sr-only">Ir para a página inicial</span>
      </router-link>

      <main class="flex-1 flex items-center py-10">
        <div class="w-full max-w-[26rem] mx-auto lg:mx-0">
          <h1 class="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-surface-900 dark:text-surface-50">{{ title }}</h1>
          <p v-if="subtitle" class="mt-2 text-surface-600 dark:text-surface-300">{{ subtitle }}</p>
          <div class="mt-8">
            <slot />
          </div>
        </div>
      </main>

      <p class="text-xs text-surface-500 dark:text-surface-400">
        <router-link to="/terms" class="hover:text-surface-900 dark:hover:text-surface-100">Termos de Uso</router-link>
        <span class="mx-2" aria-hidden="true">/</span>
        <router-link to="/privacy" class="hover:text-surface-900 dark:hover:text-surface-100">Privacidade</router-link>
      </p>
    </div>

    <!-- Lado da marca: o que o GAD faz, com o mesmo mockup da landing -->
    <aside class="hidden lg:flex relative overflow-hidden bg-brand-600 dark:bg-brand-800 text-white flex-col justify-between px-14 py-14">
      <GadChevron class="absolute -right-16 -bottom-20 w-[420px] text-mint-400/90 dark:text-mint-500/60" />
      <p class="relative max-w-sm font-display text-3xl font-bold leading-tight tracking-tight">
        Seu cliente aprova pelo celular. Você publica no Instagram.
      </p>
      <div class="relative self-center">
        <PhoneApprovalMock />
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import GadChevron from '@/components/landing/GadChevron.vue'
import PhoneApprovalMock from '@/components/landing/PhoneApprovalMock.vue'

defineProps<{
  title: string
  subtitle?: string
}>()
</script>
