import type { PostItem, UserType } from '@/types/api'
import { formatScheduled } from './publish'

export interface StatusLine {
  text: string
  colorClass: string
}

const COLORS = {
  wait: 'text-amber-700 dark:text-amber-300',
  change: 'text-orange-700 dark:text-orange-300',
  ok: 'text-emerald-700 dark:text-mint-300',
  brand: 'text-brand-700 dark:text-brand-300',
  bad: 'text-red-700 dark:text-red-400',
  muted: 'text-surface-500 dark:text-surface-400'
}

// Status do post escrito como frase, do ponto de vista de quem vê (no lugar do selo colorido)
export function postStatusLine(post: PostItem, viewer: UserType | undefined): StatusLine {
  const isClient = viewer === 'client'
  switch (post.status) {
    case 'draft':
      return { text: 'Rascunho', colorClass: COLORS.muted }
    case 'review':
      return isClient
        ? { text: 'Esperando sua aprovação', colorClass: COLORS.wait }
        : { text: 'Com o cliente para aprovar', colorClass: COLORS.wait }
    case 'changes_requested':
      return isClient
        ? { text: 'Você pediu alteração', colorClass: COLORS.change }
        : { text: 'Cliente pediu alteração', colorClass: COLORS.change }
    case 'approved':
      if (isClient) return { text: 'Aprovado por você', colorClass: COLORS.ok }
      if (post.publish_error) return { text: 'Falha ao publicar', colorClass: COLORS.bad }
      return { text: 'Aprovado, falta publicar', colorClass: COLORS.ok }
    case 'scheduled':
      return { text: post.scheduled_for ? `Sai ${formatScheduled(post.scheduled_for)}` : 'Agendado', colorClass: COLORS.brand }
    case 'publishing':
      return { text: 'Publicando no Instagram', colorClass: COLORS.brand }
    case 'published':
      return { text: 'Publicado no Instagram', colorClass: COLORS.ok }
    case 'denied':
      return { text: isClient ? 'Reprovado por você' : 'Reprovado pelo cliente', colorClass: COLORS.bad }
    default:
      return { text: post.status, colorClass: COLORS.muted }
  }
}
