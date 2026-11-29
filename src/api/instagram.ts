import { apiFetch } from './client'
import type { DetailsResponse, InstagramAccount } from '@/types/api'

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
  }
}

/** Leva o cliente para a tela de autorização do Instagram. */
export async function startInstagramConnect() {
  const { url } = await instagramApi.getAuthorizeUrl()
  window.location.href = url
}
