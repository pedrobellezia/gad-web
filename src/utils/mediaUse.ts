import type { MediaItem, MediaUse } from '@/types/api'

export const MEDIA_USE_LABELS: Record<MediaUse, string> = {
  feed: 'o post',
  carousel: 'o post',
  reels: 'o Reels',
  cover: 'a capa do Reels'
}

// Mídia sem a informação (API antiga ou ainda não lida) não é escondida
export function fitsUse(media: MediaItem, use: MediaUse): boolean {
  return !media.compatible_uses || media.compatible_uses.includes(use)
}

// Imagem que só serve de capa: a proporção fica fora do feed
export function isCoverOnly(media: MediaItem): boolean {
  return media.media_type === 'image' && !!media.compatible_uses && !media.compatible_uses.includes('feed')
}
