export type UserType = 'admin' | 'agency' | 'writer' | 'designer' | 'client'

export interface User {
  id: string
  name: string
  email: string
  type: UserType
  avatar: string | null
  created_at: string
}

export interface Agency {
  id: string
  cnpj: string
  user: User
}

// Agência vista por um membro (sem e-mail)
export interface AgencyPublic {
  id: string
  cnpj: string
  user: UserSummary
}

// Membro listado em /agency/clients, /agency/writers e /agency/designers (sem e-mail)
export interface AgencyMember {
  id: string
  user: UserSummary
  // Só para clientes: @ do Instagram conectado
  instagram_username?: string | null
  // Só para clientes: plano premium, libera o Instagram (API v1.4.0+)
  is_premium?: boolean | null
}

export interface InstagramAccount {
  username: string
  name: string | null
  account_type: string | null
  profile_picture_url: string | null
  followers_count: number | null
  follows_count: number | null
  media_count: number | null
  profile_synced_at: string
  connected_at: string
  needs_reconnect: boolean
}

export interface ClientProfile {
  id: string
  user: User
  agency: AgencyPublic | null
  // Plano premium, ligado pela agência: libera o Instagram (API v1.4.0+)
  is_premium?: boolean
}

export interface WriterProfile {
  id: string
  user: User
  agency: AgencyPublic | null
}

export interface DesignerProfile {
  id: string
  user: User
  agency: AgencyPublic | null
}

export type ProfileResponse = Agency | ClientProfile | WriterProfile | DesignerProfile

export type MediaType = 'image' | 'video'

// Usos de uma mídia no Instagram: post de 1 imagem, item de carrossel, vídeo do Reels e capa
export type MediaUse = 'feed' | 'carousel' | 'reels' | 'cover'

export interface MediaItem {
  id: string
  designer_id: string | null
  // Resumo público do designer (API v1.0.8+); null se não houver ou estiver desativado
  designer?: UserSummary | null
  agency_id: string | null
  alias: string
  filename: string
  media_type: MediaType
  mime_type: string
  size_bytes: number
  url?: string | null
  // Medidas e usos do Instagram em que a mídia serve (API v1.5.0+)
  width?: number | null
  height?: number | null
  duration_ms?: number | null
  compatible_uses?: MediaUse[]
}

export interface PostMediaItem {
  position: number
  media: MediaItem
}

export interface UserSummary {
  id: string
  name: string
  type: UserType
  avatar_url: string | null
}

export interface CommentItem {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
  author?: UserSummary | null
}

// changes_requested: o cliente pediu alteração com um comentário (API v1.7.0+)
export type PostStatus = 'draft' | 'review' | 'approved' | 'denied' | 'changes_requested' | 'scheduled' | 'publishing' | 'published'

// Por que a última publicação no Instagram falhou (API v1.6.0+). O post segue Aprovado.
export type PublishError = 'token' | 'not_connected' | 'media' | 'rate_limit' | 'blocked' | 'uncertain' | 'unknown'

// Formato de publicação no Instagram (API v1.2.0+): define quais mídias o post aceita
export type PostFormat = 'feed' | 'reels'

export interface PostItem {
  id: string
  title: string
  content: string
  format: PostFormat
  // Capa opcional do Reels (API v1.3.0+)
  cover_media?: MediaItem | null
  status: PostStatus
  version: number
  agency_id: string | null
  client_id: string | null
  writer_id: string | null
  // Resumo público (sem e-mail); null se não houver ou se o usuário foi desativado
  client?: UserSummary | null
  writer?: UserSummary | null
  // Registro da publicação (API v1.0.6+): nomes no momento em que o post foi publicado
  published_at?: string | null
  published_client_name?: string | null
  published_writer_name?: string | null
  // Publicação no Instagram (API v1.6.0+). publish_error não vem para o cliente.
  scheduled_for?: string | null
  publish_error?: PublishError | null
  publish_failed_at?: string | null
  publish_warning?: string | null
  instagram_permalink?: string | null
  medias: PostMediaItem[]
  comments: CommentItem[]
  created_at: string
  updated_at: string
}

export interface InviteTokenItem {
  token: string
  agency_id: string
  created_at?: string
  // Tokens valem 7 dias (API v1.0.7+)
  expires_at?: string
}

export interface AuditLogItem {
  id: string
  agency_id: string | null
  actor_id: string | null
  actor_name: string
  action: string
  resource_type: string
  resource_id: string | null
  resource_name: string | null
  message: string
  created_at: string
}

export interface DetailsResponse {
  details: string
  errors?: any[] | null
}

// Métricas do Instagram (API v1.8.0+)
export interface PostInstagramMetrics {
  reach?: number
  views?: number
  likes?: number
  comments?: number
  saved?: number
  shares?: number
  // Só Reels, em milissegundos
  ig_reels_avg_watch_time?: number
}

export interface PostInstagramInsights {
  // null: o post foi apagado no Instagram
  permalink: string | null
  product_type: 'FEED' | 'REELS'
  published_at: string | null
  // null até a primeira leitura
  metrics: PostInstagramMetrics | null
  metrics_synced_at: string | null
  removed_at: string | null
  // false: a conta que publicou não está mais conectada (números congelados)
  account_connected: boolean
}

export interface AccountDayMetrics {
  reach: number
  views: number
  accounts_engaged: number
  total_interactions: number
  likes: number
  comments: number
  shares: number
  saves: number
}

export interface ClientInsights {
  username: string | null
  followers_count: number | null
  // Ordem crescente, até ontem; dia sem linha é lacuna, não 0
  days: { day: string; metrics: AccountDayMetrics }[]
  // Soma do período (alcance e contas engajadas não somam)
  totals: { views: number; total_interactions: number; likes: number; comments: number; shares: number; saves: number }
  posts: (PostInstagramInsights & { post_id: string; title: string })[]
}
