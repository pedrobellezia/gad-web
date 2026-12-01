import type { MediaType, PostFormat } from '@/types/api'

// Limite do Instagram para carrossel (igual ao da API)
export const FEED_MAX_MEDIAS = 20

export const POST_FORMAT_LABELS: Record<PostFormat, string> = {
  feed: 'Post',
  reels: 'Reels'
}

// Post com um vídeo sozinho: no Instagram isso só pode ser publicado como Reels
export function isSingleVideoFeed(format: PostFormat, mediaTypes: MediaType[]): boolean {
  return format === 'feed' && mediaTypes.length === 1 && mediaTypes[0] === 'video'
}

/**
 * Motivo pelo qual o post não pode sair do rascunho por causa do formato, ou null.
 * Mesmas regras e mensagens da API.
 */
export function formatIssue(format: PostFormat, mediaTypes: MediaType[]): string | null {
  if (format === 'reels') {
    if (mediaTypes.length > 1 || mediaTypes.some(t => t !== 'video')) return 'O Reels aceita apenas um vídeo'
    return null
  }
  if (mediaTypes.length > FEED_MAX_MEDIAS) return `Um post aceita no máximo ${FEED_MAX_MEDIAS} mídias`
  if (isSingleVideoFeed(format, mediaTypes)) {
    return 'Um vídeo sozinho é publicado como Reels. Mude o formato do post para Reels.'
  }
  return null
}
