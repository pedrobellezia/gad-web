import { computed, ref, type Ref } from 'vue'
import type { MediaItem, MediaType, PostFormat } from '@/types/api'
import type { SelectedMedia } from '@/components/PostMediaPicker.vue'
import { isSingleVideoFeed } from '@/utils/postFormat'
import { useToast } from './useToast'

/**
 * Estado do formato no formulário de post (criar e editar).
 * Ao trocar para Reels, mantém só o primeiro vídeo selecionado e avisa o que saiu.
 * Ao voltar para Post, a capa sai.
 */
export function usePostFormatForm(
  selectedMedias: Ref<SelectedMedia[]>,
  lookup: () => MediaItem[]
) {
  const { showToast } = useToast()
  const format = ref<PostFormat>('feed')
  // Capa opcional, só no Reels
  const coverMediaId = ref<string | null>(null)

  function typeOf(id: string): MediaType | undefined {
    return lookup().find(m => m.id === id)?.media_type
  }

  const mediaTypes = computed(() =>
    selectedMedias.value.map(sm => typeOf(sm.media_id)).filter((t): t is MediaType => !!t)
  )

  const showReelsHint = computed(() => isSingleVideoFeed(format.value, mediaTypes.value))

  function changeFormat(next: PostFormat) {
    if (next === format.value) return
    if (next === 'reels' && selectedMedias.value.length > 0) {
      const video = selectedMedias.value.find(sm => typeOf(sm.media_id) === 'video')
      const removed = selectedMedias.value.length - (video ? 1 : 0)
      selectedMedias.value = video ? [{ media_id: video.media_id, position: 0 }] : []
      if (removed > 0) {
        showToast(
          video
            ? 'O Reels aceita só um vídeo. As outras mídias foram retiradas.'
            : 'O Reels aceita só um vídeo. As imagens selecionadas foram retiradas.',
          'info'
        )
      }
    }
    if (next !== 'reels') coverMediaId.value = null
    format.value = next
  }

  // v-model do seletor de formato passa por changeFormat
  const formatModel = computed({
    get: () => format.value,
    set: changeFormat
  })

  return { format, coverMediaId, formatModel, mediaTypes, showReelsHint, changeFormat }
}
