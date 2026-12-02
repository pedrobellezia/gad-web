<template>
  <!-- Painel da agência (ilustração, não é o app real) -->
  <div class="rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 overflow-hidden shadow-[0_24px_50px_-24px_rgba(15,19,30,0.35)]" aria-hidden="true">
    <div class="flex items-center gap-1.5 px-4 py-2.5 border-b border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-900">
      <span class="w-2.5 h-2.5 rounded-full bg-surface-300 dark:bg-surface-700"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-surface-300 dark:bg-surface-700"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-surface-300 dark:bg-surface-700"></span>
      <span class="ml-3 text-[11px] text-surface-500 dark:text-surface-400">gadagencia.com/dashboard-agency</span>
    </div>

    <div class="grid grid-cols-12">
      <!-- Clientes -->
      <aside class="hidden sm:block col-span-3 border-r border-surface-200 dark:border-surface-700 p-3 space-y-1">
        <p class="px-2 pb-2 text-[11px] font-semibold text-surface-500 dark:text-surface-400">Clientes</p>
        <div
          v-for="c in clients"
          :key="c.name"
          :class="[
            'flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px]',
            c.active ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-200 font-semibold' : 'text-surface-600 dark:text-surface-300'
          ]"
        >
          <span :class="['w-5 h-5 rounded-full text-[9px] font-bold flex items-center justify-center', c.avatar]">{{ c.initials }}</span>
          <span class="truncate">{{ c.name }}</span>
          <span v-if="c.pending" class="ml-auto text-[10px] tabular-nums text-amber-700 dark:text-amber-300">{{ c.pending }}</span>
        </div>
      </aside>

      <!-- Posts -->
      <div class="col-span-12 sm:col-span-9 p-4">
        <div class="flex items-center justify-between mb-3">
          <p class="font-display font-semibold text-sm text-surface-900 dark:text-surface-50">Café Aurora</p>
          <span class="text-[11px] text-surface-500 dark:text-surface-400">Novembro</span>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div v-for="p in posts" :key="p.title" class="rounded-lg border border-surface-200 dark:border-surface-700 overflow-hidden bg-surface-50 dark:bg-surface-900">
            <div class="relative aspect-square text-[11px] sm:text-[13px]">
              <MockPostArt brand="Café Aurora" :headline="p.headline" :tone="p.tone" :slides="p.slides" />
              <span
                v-if="p.reels"
                class="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-[9px] font-semibold"
              >
                <Clapperboard class="w-2.5 h-2.5" />Reels
              </span>
            </div>
            <div class="p-2 space-y-1.5">
              <p class="text-[11px] font-semibold text-surface-900 dark:text-surface-100 truncate">{{ p.title }}</p>
              <StatusBadge :status="p.status" class="!text-[10px] !px-2" />
            </div>
          </div>
        </div>

        <!-- Histórico -->
        <div class="mt-4 pt-3 border-t border-surface-200 dark:border-surface-700 space-y-1.5">
          <p v-for="h in history" :key="h.text" class="flex items-center gap-2 text-[11px] text-surface-600 dark:text-surface-300">
            <span :class="['w-1.5 h-1.5 rounded-full shrink-0', h.dot]"></span>
            <span class="truncate">{{ h.text }}</span>
            <span class="ml-auto shrink-0 tabular-nums text-surface-400">{{ h.time }}</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Clapperboard } from '@lucide/vue'
import StatusBadge from '@/components/StatusBadge.vue'
import MockPostArt from './MockPostArt.vue'

const clients = [
  { name: 'Café Aurora', initials: 'CA', avatar: 'bg-amber-300 text-amber-950', active: true, pending: 2 },
  { name: 'Studio Pilates Ritmo', initials: 'SP', avatar: 'bg-rose-300 text-rose-950', active: false, pending: 0 },
  { name: 'Ótica Lume', initials: 'OL', avatar: 'bg-sky-300 text-sky-950', active: false, pending: 1 },
  { name: 'Horta da Vila', initials: 'HV', avatar: 'bg-lime-300 text-lime-950', active: false, pending: 0 }
]

const posts = [
  { title: 'Blend de outono', headline: 'Novo blend', tone: 'amber' as const, slides: 4, reels: false, status: 'approved' },
  { title: 'Bastidores da torra', headline: 'Da torra à xícara', tone: 'rose' as const, slides: 1, reels: true, status: 'review' },
  { title: 'Promo de sexta', headline: '2 por 1 no café', tone: 'lime' as const, slides: 1, reels: false, status: 'scheduled' }
]

const history = [
  { text: 'Café Aurora aprovou "Blend de outono"', time: '14:02', dot: 'bg-mint-500' },
  { text: 'Bia (redatora) enviou "Blend de outono" para aprovação', time: '11:37', dot: 'bg-brand-500' },
  { text: '"Promo de sexta" agendado no Instagram para sex, 12h', time: 'ontem', dot: 'bg-surface-400' }
]
</script>
