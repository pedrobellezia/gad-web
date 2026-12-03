import type { PublishError } from '@/types/api'

// Mesmas mensagens da API (app/services/instagram_publish.py)
export const PUBLISH_ERROR_MESSAGES: Record<PublishError, string> = {
  token: 'A conexão com o Instagram do cliente expirou. Peça para ele reconectar.',
  not_connected: 'O cliente não está com o Instagram conectado.',
  media: 'O Instagram recusou uma das mídias. Confira o arquivo e tente de novo.',
  rate_limit: 'O Instagram limitou as publicações desta conta por agora. Tente de novo mais tarde.',
  blocked: 'O Instagram bloqueou temporariamente esta ação na conta do cliente. Tente de novo mais tarde.',
  uncertain: 'Não foi possível confirmar a publicação. Confira no Instagram antes de tentar de novo.',
  unknown: 'Não foi possível publicar no Instagram. Tente de novo.'
}

// Antecedência mínima do agendamento (igual à da API)
export const SCHEDULE_MIN_MINUTES = 5

// "05/12 às 18:00" no horário do navegador
export function formatScheduled(iso: string): string {
  const date = new Date(iso)
  const day = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return `${day} às ${time}`
}

// Valor de <input type="datetime-local"> (horário local, sem fuso)
export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
