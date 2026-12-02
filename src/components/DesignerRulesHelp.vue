<template>
  <!-- O que o designer pode e não pode fazer: abre ao passar o mouse ou ao clicar (celular e teclado) -->
  <div ref="root" class="relative" @mouseenter="hoverOpen" @mouseleave="hoverClose" @keydown.esc="close">
    <button
      type="button"
      class="px-3 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 text-surface-700 dark:text-surface-200 hover:bg-surface-200/70 dark:hover:bg-surface-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
      :aria-expanded="open"
      aria-controls="designer-rules"
      @click="toggle"
    >
      <HelpCircle class="w-4 h-4" />O que posso fazer?
    </button>

    <div
      v-show="open"
      id="designer-rules"
      role="region"
      aria-label="O que o designer pode fazer"
      class="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-30 w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 p-5 text-sm shadow-[0_24px_60px_-20px_rgba(10,13,20,0.45)]"
    >
      <h3 class="font-semibold text-surface-900 dark:text-surface-50">Você pode</h3>
      <ul class="mt-1.5 space-y-1 text-surface-700 dark:text-surface-200 list-disc pl-5 marker:text-surface-400">
        <li>Enviar imagens JPG ou PNG e vídeos MP4, até 200 MB por arquivo.</li>
        <li>Renomear e excluir as mídias que você enviou.</li>
        <li>Ver todas as mídias da agência.</li>
      </ul>

      <h3 class="mt-4 font-semibold text-surface-900 dark:text-surface-50">Você não pode</h3>
      <ul class="mt-1.5 space-y-1 text-surface-700 dark:text-surface-200 list-disc pl-5 marker:text-surface-400">
        <li>Montar o post, ordenar o carrossel ou escolher a capa. Isso é com o redator.</li>
        <li>Editar ou excluir mídias de outros designers.</li>
        <li>Excluir uma mídia que está num post aprovado, reprovado, agendado ou publicado.</li>
      </ul>

      <h3 class="mt-4 font-semibold text-surface-900 dark:text-surface-50">Bom saber</h3>
      <ul class="mt-1.5 space-y-1 text-surface-700 dark:text-surface-200 list-disc pl-5 marker:text-surface-400">
        <li>Excluir uma mídia de um post em andamento tira ela do post, e o post volta para rascunho.</li>
        <li>Feed e carrossel aceitam imagens de 9:16 (vertical) a 1,91:1 (horizontal). Fora disso, a imagem só serve de capa de Reels.</li>
        <li>Vídeos: de 3 segundos a 15 minutos, 23 a 60 fps, até 1920 px de largura, codec H.264 e áudio AAC.</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { HelpCircle } from '@lucide/vue'

const open = ref(false)
// Aberto por clique fica aberto até clicar de novo, fora ou apertar Esc
const pinned = ref(false)
const root = ref<HTMLElement | null>(null)
let closeTimer: ReturnType<typeof setTimeout> | undefined

const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

function hoverOpen() {
  if (!canHover) return
  clearTimeout(closeTimer)
  open.value = true
}
function hoverClose() {
  if (!canHover || pinned.value) return
  closeTimer = setTimeout(() => { open.value = false }, 150)
}
function toggle() {
  pinned.value = !pinned.value
  open.value = pinned.value
}
function close() {
  pinned.value = false
  open.value = false
}

function onDocClick(event: MouseEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) close()
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  clearTimeout(closeTimer)
})
</script>
