<template>
  <!-- Celular com a tela de aprovação do cliente (ilustração, não é o app real) -->
  <div class="w-[260px] sm:w-[280px] rounded-[2.4rem] bg-navy-950 p-2.5 shadow-[0_30px_60px_-20px_rgba(10,13,20,0.55)] ring-1 ring-white/10" aria-hidden="true">
    <div class="rounded-[1.9rem] overflow-hidden bg-surface-50 text-surface-800 dark:bg-surface-800 dark:text-surface-100">
      <!-- Barra superior -->
      <div class="flex items-center justify-between px-5 pt-3 pb-2 text-[10px] font-semibold text-surface-500 dark:text-surface-400">
        <span class="tabular-nums">9:41</span>
        <span class="w-16 h-4 rounded-full bg-navy-950"></span>
        <span>GAD</span>
      </div>

      <div class="px-4 pb-3 flex items-center gap-2.5 border-b border-surface-200 dark:border-surface-700">
        <span class="w-8 h-8 rounded-full bg-amber-300 text-amber-950 text-xs font-bold flex items-center justify-center">CA</span>
        <div class="leading-tight">
          <p class="text-[13px] font-semibold text-surface-900 dark:text-surface-50">Café Aurora</p>
          <p class="text-[11px] text-surface-500 dark:text-surface-400">Carrossel para quinta, 18h</p>
        </div>
      </div>

      <div class="aspect-square text-[22px]">
        <MockPostArt brand="Café Aurora" headline="Novo blend de outono" footnote="cafeaurora" tone="amber" :slides="4" />
      </div>

      <div class="px-4 pt-3 pb-4 space-y-3">
        <p class="text-[12px] leading-snug text-surface-700 dark:text-surface-200">
          Chegou o blend de outono: notas de caramelo e castanha. Disponível nas lojas a partir de quinta.
        </p>
        <div class="rounded-lg bg-surface-100 dark:bg-surface-900/70 px-3 py-2 text-[11px] text-surface-600 dark:text-surface-300">
          <span class="font-semibold text-surface-800 dark:text-surface-100">Bia (redatora):</span> troquei "sexta" por "quinta" como você pediu.
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <span class="rounded-lg border border-surface-300 dark:border-surface-600 py-2 text-center text-[12px] font-semibold text-surface-700 dark:text-surface-200">Pedir ajuste</span>
          <span class="rounded-lg bg-mint-600 py-2 text-center text-[12px] font-semibold text-white">Aprovar</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import MockPostArt from './MockPostArt.vue'
</script>
