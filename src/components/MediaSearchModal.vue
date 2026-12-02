<template>
  <!-- No body: dentro de um pai com transform (ex.: .fade-in), o fixed ficaria preso ao pai -->
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 bg-navy-950/60 flex items-center justify-center z-[55] p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="close"
    >
      <div class="w-full max-w-3xl max-h-[85vh] flex flex-col bg-surface-50 dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700/80 shadow-[0_24px_60px_-20px_rgba(10,13,20,0.45)] fade-in">
        <div class="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-semibold text-surface-900 dark:text-surface-50">{{ title }}</h3>
            <p class="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{{ hintText }}</p>
            <p v-if="hiddenText" class="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{{ hiddenText }}</p>
          </div>
          <button
            type="button"
            @click="close"
            class="p-1.5 hover:bg-surface-200/60 dark:hover:bg-surface-700/70 rounded-lg transition"
            title="Fechar"
          >
            <X class="w-5 h-5 text-surface-400" />
          </button>
        </div>

        <div class="px-5 pb-3 flex items-center gap-3 flex-wrap">
          <div class="relative flex-1 min-w-[12rem]">
            <Search class="w-4 h-4 text-surface-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref="searchInput"
              v-model="search"
              type="search"
              placeholder="Buscar pelo nome..."
              class="w-full pl-9 pr-3 py-2 rounded-lg border border-surface-300 dark:border-surface-600 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/25 outline-none text-sm bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 placeholder:text-surface-400 dark:placeholder:text-surface-500"
              @keydown.enter.prevent
            />
          </div>
          <div
            v-if="!type"
            class="flex gap-1 bg-surface-100/70 dark:bg-surface-900/70 border border-surface-200 dark:border-surface-700/80 p-1 rounded-lg text-xs"
          >
            <button
              v-for="opt in typeOptions"
              :key="opt.value"
              type="button"
              @click="typeFilter = opt.value"
              :class="['px-2.5 py-1 rounded-md font-medium transition', typeFilter === opt.value ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold' : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100']"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="px-5 pb-4 overflow-y-auto flex-1 min-h-[12rem]">
          <p v-if="available.length === 0" class="text-sm text-surface-500 dark:text-surface-400 text-center py-10">
            {{ emptyText }}
          </p>
          <p v-else-if="filtered.length === 0" class="text-sm text-surface-500 dark:text-surface-400 text-center py-10">
            Nada encontrado para "{{ search }}".
          </p>
          <div v-else class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            <div v-for="m in filtered" :key="m.id" class="relative">
              <button
                type="button"
                @click="toggle(m.id)"
                @dblclick="single && confirm()"
                :disabled="isFull && !isPicked(m.id)"
                :title="isPicked(m.id) ? `Desmarcar ${m.alias}` : isFull ? `Limite de ${max} atingido` : `Selecionar ${m.alias}`"
                :class="[
                  'relative w-full rounded-lg overflow-hidden border-2 text-left transition disabled:opacity-40 disabled:cursor-not-allowed',
                  isPicked(m.id) ? 'border-brand-500' : 'border-transparent hover:border-brand-300 dark:hover:border-brand-500/50'
                ]"
              >
                <div class="aspect-square bg-surface-200/70 dark:bg-surface-900">
                  <MediaImage :media-id="m.id" :alt="m.alias" :video="m.media_type === 'video'" />
                </div>
                <span
                  v-if="isPicked(m.id)"
                  class="absolute top-1 right-1 min-w-5 h-5 px-1 rounded-full bg-brand-500 text-white text-[11px] font-semibold flex items-center justify-center"
                >
                  <Check v-if="single" class="w-3.5 h-3.5" />
                  <template v-else>{{ draft.indexOf(m.id) + 1 }}</template>
                </span>
                <p class="px-1.5 py-1 text-[11px] text-surface-700 dark:text-surface-200 truncate bg-surface-50 dark:bg-surface-800" :title="m.alias">{{ m.alias }}</p>
              </button>
              <button
                type="button"
                @click="openMediaViewer(m)"
                class="absolute top-1 left-1 p-1 rounded-md bg-surface-950/70 text-white hover:bg-surface-950/90 transition"
                title="Ver original"
              >
                <Maximize2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div class="px-5 py-3 border-t border-surface-200 dark:border-surface-700/80 flex items-center justify-between gap-3">
          <span class="text-xs text-surface-500 dark:text-surface-400">{{ countText }}</span>
          <div class="flex gap-2">
            <button type="button" @click="close" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">
              Cancelar
            </button>
            <button type="button" @click="confirm" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Check, Maximize2, Search, X } from '@lucide/vue'
import MediaImage from './MediaImage.vue'
import { useMediaViewer } from '@/composables/useMediaViewer'
import type { MediaItem, MediaType, MediaUse } from '@/types/api'
import { MEDIA_USE_LABELS, fitsUse } from '@/utils/mediaUse'

/**
 * Popup de busca e seleção de mídias da biblioteca.
 * `type` restringe a imagens ou vídeos; sem ele, o usuário filtra pelas abas.
 * `max` = 1 vira seleção única (clicar troca a escolha; duplo clique confirma).
 */
const props = withDefaults(defineProps<{
  library: MediaItem[]
  // IDs já escolhidos, na ordem
  selected: string[]
  type?: MediaType
  // Uso no Instagram: esconde as mídias que não servem para ele
  use?: MediaUse
  max?: number
  title?: string
  confirmLabel?: string
}>(), {
  max: Infinity,
  title: 'Escolher mídias',
  confirmLabel: 'Usar seleção'
})

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ confirm: [ids: string[]] }>()

const { viewerMedia, openMediaViewer } = useMediaViewer()

type TypeFilter = 'all' | MediaType
const typeOptions: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'image', label: 'Imagens' },
  { value: 'video', label: 'Vídeos' }
]

const search = ref('')
const typeFilter = ref<TypeFilter>('all')
const draft = ref<string[]>([])
const searchInput = ref<HTMLInputElement | null>(null)

const single = computed(() => props.max === 1)
const isFull = computed(() => !single.value && draft.value.length >= props.max)

const noun = computed(() => (props.type === 'video' ? 'vídeo' : props.type === 'image' ? 'imagem' : 'mídia'))
const nounPlural = computed(() => (props.type === 'video' ? 'vídeos' : props.type === 'image' ? 'imagens' : 'mídias'))

const hintText = computed(() => {
  if (single.value) return `Escolha 1 ${noun.value}.`
  if (Number.isFinite(props.max)) return `Escolha até ${props.max} ${nounPlural.value}. A ordem dos cliques é a ordem no post.`
  return `Escolha as ${nounPlural.value}. A ordem dos cliques é a ordem no post.`
})

const countText = computed(() => {
  const n = draft.value.length
  if (single.value) return n ? `1 ${noun.value} selecionada` : `Nenhuma ${noun.value} selecionada`
  return Number.isFinite(props.max) ? `${n}/${props.max} selecionada(s)` : `${n} selecionada(s)`
})

const emptyText = computed(() => `Nenhuma ${noun.value} na biblioteca.`)

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

const ofType = computed(() => {
  const kind = props.type ?? (typeFilter.value === 'all' ? null : typeFilter.value)
  return kind ? props.library.filter(m => m.media_type === kind) : props.library
})

// Já escolhidas continuam visíveis, para poderem ser desmarcadas
const available = computed(() => {
  const use = props.use
  if (!use) return ofType.value
  return ofType.value.filter(m => fitsUse(m, use) || props.selected.includes(m.id))
})

const hiddenText = computed(() => {
  if (!props.use) return ''
  const hidden = ofType.value.length - available.value.length
  if (hidden <= 0) return ''
  const label = MEDIA_USE_LABELS[props.use]
  return hidden === 1
    ? `1 mídia oculta: não serve para ${label} no Instagram.`
    : `${hidden} mídias ocultas: não servem para ${label} no Instagram.`
})

const filtered = computed(() => {
  const term = normalize(search.value.trim())
  if (!term) return available.value
  return available.value.filter(m => normalize(m.alias).includes(term))
})

function isPicked(id: string): boolean {
  return draft.value.includes(id)
}

function toggle(id: string) {
  if (isPicked(id)) {
    draft.value = draft.value.filter(d => d !== id)
  } else if (single.value) {
    draft.value = [id]
  } else if (!isFull.value) {
    draft.value = [...draft.value, id]
  }
}

function close() {
  open.value = false
}

function confirm() {
  emit('confirm', [...draft.value])
  close()
}

// Cada abertura começa da seleção atual, com a busca limpa
watch(open, async (isOpen) => {
  if (!isOpen) return
  draft.value = [...props.selected]
  search.value = ''
  typeFilter.value = 'all'
  await nextTick()
  searchInput.value?.focus()
})

function onKeydown(e: KeyboardEvent) {
  // Com o visualizador aberto por cima, o Esc fecha só o visualizador. O listener
  // roda na captura, antes do visualizador limpar o estado.
  if (e.key === 'Escape' && open.value && !viewerMedia.value) close()
}
onMounted(() => window.addEventListener('keydown', onKeydown, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown, true))
</script>
