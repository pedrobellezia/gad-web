const numberFormat = new Intl.NumberFormat('pt-BR')
const compactFormat = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export function formatCount(value: number | null | undefined): string {
  return value == null ? '–' : numberFormat.format(value)
}

// Para eixos e espaços curtos: 12,3 mil
export function formatCompact(value: number): string {
  return value < 10000 ? numberFormat.format(value) : compactFormat.format(value)
}

// Tempo médio assistido do Reels (ms) em "8,4 s" ou "1 min 12 s"
export function formatWatchTime(ms: number | null | undefined): string {
  if (ms == null) return '–'
  const seconds = ms / 1000
  if (seconds < 60) return `${seconds.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`
  return `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`
}

// "há 12 min", "há 3 h", "em 02/12"
export function formatSyncedAgo(iso: string | null): string {
  if (!iso) return ''
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `há ${minutes} min`
  if (minutes < 60 * 24) return `há ${Math.round(minutes / 60)} h`
  return `em ${new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
}

export function formatDay(day: string, withYear = false): string {
  const [y, m, d] = day.split('-')
  return withYear ? `${d}/${m}/${y}` : `${d}/${m}`
}
