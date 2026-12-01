<template>
  <div v-if="uploadMediaModalOpen" class="fixed inset-0 bg-surface-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-auto">
    <div class="bg-surface-50 dark:bg-surface-800 rounded-2xl p-6 w-full max-w-xl fade-in shadow-2xl dark:shadow-card-dark my-8 border border-surface-200 dark:border-surface-700/80 transition-colors">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-surface-900 dark:text-surface-50">Enviar Mídias</h3>
        <button @click="closeUploadMediaModal" class="p-1.5 hover:bg-surface-200/60 dark:hover:bg-surface-700/70 rounded-lg transition">
          <X class="w-5 h-5 text-surface-400" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-surface-700 dark:text-surface-200 mb-1">Selecionar Arquivos (Imagens JPEG/PNG ou Vídeos MP4)</label>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,video/mp4"
            @change="handleFileSelection"
            class="w-full text-sm text-surface-600 dark:text-surface-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-50 dark:file:bg-brand-500/15 file:text-brand-600 dark:file:text-brand-300 hover:file:bg-brand-100 dark:hover:file:bg-brand-500/25 transition"
          />
        </div>

        <div v-if="files.length > 0" class="space-y-3 pt-2 max-h-[55vh] overflow-y-auto pr-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
            Defina o Alias de Cada Mídia (Obrigatório)
          </h4>
          <div v-for="(file, index) in files" :key="previews[index]" class="p-3 bg-surface-100/80 dark:bg-surface-900/75 rounded-xl border border-surface-200 dark:border-surface-700/80 flex gap-3">
            <!-- Prévia local do arquivo (nada é enviado antes de confirmar) -->
            <div class="relative w-20 h-20 rounded-lg overflow-hidden bg-surface-200 dark:bg-surface-900 shrink-0">
              <video
                v-if="file.type.startsWith('video/')"
                :src="`${previews[index]}#t=0.1`"
                muted
                playsinline
                preload="metadata"
                class="w-full h-full object-cover"
              ></video>
              <img v-else :src="previews[index]" :alt="file.name" class="w-full h-full object-cover" />
              <span v-if="file.type.startsWith('video/')" class="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span class="w-7 h-7 rounded-full bg-surface-950/60 text-white flex items-center justify-center">
                  <Play class="w-3.5 h-3.5 ml-0.5" fill="currentColor" />
                </span>
              </span>
            </div>

            <div class="flex-1 min-w-0 space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-xs text-surface-700 dark:text-surface-200">
                <span class="font-medium truncate" :title="file.name">{{ file.name }}</span>
                <div class="flex items-center gap-1 shrink-0">
                  <span class="text-surface-500 dark:text-surface-400">{{ formatBytes(file.size) }}</span>
                  <button
                    type="button"
                    @click="removeFile(index)"
                    class="p-1 rounded-md text-surface-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
                    title="Remover da lista"
                  >
                    <X class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <input
              v-model="aliases[index]"
              type="text"
              required
              placeholder="Ex: banner-promocional-instagram"
              class="w-full px-3 py-1.5 rounded-lg border border-surface-300 dark:border-surface-600 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/25 outline-none text-xs bg-surface-50 dark:bg-surface-950/60 text-surface-800 dark:text-surface-100 placeholder:text-surface-400 dark:placeholder:text-surface-500"
            />
              <p v-if="fileErrors[previews[index]]" class="text-xs text-danger dark:text-red-400 leading-snug">
                {{ fileErrors[previews[index]] }}
              </p>
            </div>
          </div>
        </div>

        <div class="flex gap-2 justify-end pt-4 border-t border-surface-200 dark:border-surface-700/80">
          <button type="button" @click="closeUploadMediaModal" class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium">
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isLoading || files.length === 0"
            class="btn-primary px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 disabled:opacity-50"
          >
            <Upload class="w-4 h-4" />
            {{ isLoading ? 'Enviando...' : 'Enviar Mídias' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { useModals } from '@/composables/useModals'
import { useMedia } from '@/composables/useMedia'
import { formatBytes } from '@/utils/format'
import { X, Upload, Play } from '@lucide/vue'

const { uploadMediaModalOpen, closeUploadMediaModal } = useModals()
const { uploadFiles, isLoading } = useMedia()

const files = ref<File[]>([])
const aliases = ref<string[]>([])
// URLs locais (blob:) das prévias; liberadas ao trocar, remover ou fechar
const previews = ref<string[]>([])

function releasePreviews() {
  previews.value.forEach(url => URL.revokeObjectURL(url))
  previews.value = []
}

// Motivo da recusa de cada arquivo, pela URL da prévia (única por arquivo)
const fileErrors = ref<Record<string, string>>({})

function resetSelection() {
  releasePreviews()
  files.value = []
  aliases.value = []
  fileErrors.value = {}
}

function toAlias(name: string): string {
  return name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase()
}

// Novos arquivos entram no fim da lista (dá para escolher em mais de uma vez)
function handleFileSelection(event: Event) {
  const target = event.target as HTMLInputElement
  if (!target.files) return
  const selected = Array.from(target.files)
  files.value = [...files.value, ...selected]
  aliases.value = [...aliases.value, ...selected.map(f => toAlias(f.name))]
  previews.value = [...previews.value, ...selected.map(f => URL.createObjectURL(f))]
  // Permite escolher o mesmo arquivo de novo depois de removê-lo
  target.value = ''
}

function removeFile(index: number) {
  URL.revokeObjectURL(previews.value[index])
  delete fileErrors.value[previews.value[index]]
  files.value.splice(index, 1)
  aliases.value.splice(index, 1)
  previews.value.splice(index, 1)
}

watch(uploadMediaModalOpen, (open) => { if (!open) resetSelection() })
onBeforeUnmount(releasePreviews)

async function handleSubmit() {
  if (files.value.length === 0) return
  try {
    const res = await uploadFiles(files.value, aliases.value)
    const errors: { alias: string; message: string }[] = res?.errors ?? []
    if (errors.length === 0) {
      resetSelection()
      closeUploadMediaModal()
      return
    }
    keepOnlyFailed(errors)
  } catch {}
}

// Os enviados saem da lista; os recusados ficam com o motivo, para trocar o arquivo
function keepOnlyFailed(errors: { alias: string; message: string }[]) {
  const failed = new Map<number, string>()
  for (const err of errors) {
    const index = aliases.value.findIndex((a, i) => a === err.alias && !failed.has(i))
    if (index !== -1) failed.set(index, err.message)
  }
  const keep = [...failed.keys()].sort((a, b) => a - b)
  previews.value.forEach((url, i) => { if (!failed.has(i)) URL.revokeObjectURL(url) })
  files.value = keep.map(i => files.value[i])
  aliases.value = keep.map(i => aliases.value[i])
  previews.value = keep.map(i => previews.value[i])
  fileErrors.value = Object.fromEntries(keep.map((i, n) => [previews.value[n], failed.get(i)!]))
}
</script>