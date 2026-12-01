import { apiFetch } from './client'
import type {
  AgencyPublic,
  AgencyMember,
  InviteTokenItem,
  DetailsResponse
} from '@/types/api'

export const agencyApi = {
  // Invite tokens (Agency only)
  getInviteTokens() {
    return apiFetch<InviteTokenItem[]>('/invite_token')
  },

  createInviteTokens(quantity: number = 1) {
    return apiFetch<DetailsResponse>('/invite_token', {
      method: 'POST',
      bodyData: { quantity }
    })
  },

  deleteInviteToken(token: string) {
    return apiFetch<DetailsResponse>(`/invite_token/${token}`, {
      method: 'DELETE'
    })
  },

  // Members lists
  getClients() {
    return apiFetch<AgencyMember[]>('/agency/clients')
  },

  getWriters() {
    return apiFetch<AgencyMember[]>('/agency/writers')
  },

  getDesigners() {
    return apiFetch<AgencyMember[]>('/agency/designers')
  },

  setClientPremium(clientId: string, isPremium: boolean) {
    return apiFetch<AgencyMember>(`/agency/clients/${clientId}/premium`, {
      method: 'PATCH',
      bodyData: { is_premium: isPremium }
    })
  },

  unlinkMember(userId: string) {
    return apiFetch<DetailsResponse>(`/agency/member/${userId}/unlink`, {
      method: 'DELETE'
    })
  },

  // Member actions
  linkByToken(token: string) {
    return apiFetch<DetailsResponse>('/agency/link', {
      method: 'POST',
      bodyData: { token }
    })
  },

  selfUnlink() {
    return apiFetch<DetailsResponse>('/agency/unlink', {
      method: 'DELETE'
    })
  },

  getMyAgency() {
    return apiFetch<AgencyPublic>('/agency/my')
  }
}
