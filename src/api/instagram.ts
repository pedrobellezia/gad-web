import { apiFetch } from './client'
import type { DetailsResponse, InstagramAccount, ClientInsights, PostInstagramInsights } from '@/types/api'

export const instagramApi = {
  getAuthorizeUrl() {
    return apiFetch<{ url: string }>('/instagram/authorize-url')
  },

  connect(code: string, state: string) {
    return apiFetch<InstagramAccount>('/instagram/connect', {
      method: 'POST',
      bodyData: { code, state }
    })
  },

  getMine() {
    return apiFetch<InstagramAccount | null>('/instagram/me')
  },

  refreshMine() {
    return apiFetch<InstagramAccount>('/instagram/me/refresh', { method: 'POST' })
  },

  disconnect() {
    return apiFetch<DetailsResponse>('/instagram/me', { method: 'DELETE' })
  },

  getForClient(clientId: string) {
    return apiFetch<InstagramAccount | null>(`/instagram/clients/${clientId}`)
  },

  // Métricas da conta no período (7, 30 ou 90 dias) e dos posts publicados pelo GAD
  getClientInsights(clientId: string, days: 7 | 30 | 90) {
    return apiFetch<ClientInsights>(`/instagram/clients/${clientId}/insights`, { params: { days } })
  },

  // Números de um post publicado pelo GAD (404 se não foi publicado por aqui)
  getPostInsights(postId: string) {
    return apiFetch<PostInstagramInsights>(`/posts/${postId}/instagram`)
  }
}

/** Leva o cliente para a tela de autorização do Instagram. */
export async function startInstagramConnect() {
  const { url } = await instagramApi.getAuthorizeUrl()
  window.location.href = url
}
