import { ref } from 'vue'
import { agencyApi } from '@/api/agency'
import type {
  InviteTokenItem,
  AgencyMember,
  AgencyPublic
} from '@/types/api'
import { useToast } from './useToast'

const tokens = ref<InviteTokenItem[]>([])
const clients = ref<AgencyMember[]>([])
const writers = ref<AgencyMember[]>([])
const designers = ref<AgencyMember[]>([])
const linkedAgency = ref<AgencyPublic | null>(null)
const isLoading = ref<boolean>(false)

// Ao sair da conta: agência e membros da conta anterior não aparecem para a próxima
export function clearAgencyMembersState() {
  tokens.value = []
  clients.value = []
  writers.value = []
  designers.value = []
  linkedAgency.value = null
}

export function useAgencyMembers() {
  const { showToast } = useToast()

  async function fetchTokens() {
    try {
      const data = await agencyApi.getInviteTokens()
      tokens.value = data
      return data
    } catch (err: any) {
      showToast(err.message || 'Erro ao carregar tokens de convite', 'error')
      throw err
    }
  }

  // Retorna os tokens que não existiam antes (a API só responde com uma mensagem)
  async function createTokens(quantity: number): Promise<string[]> {
    try {
      const before = new Set(tokens.value.map(t => t.token))
      await agencyApi.createInviteTokens(quantity)
      await fetchTokens()
      return tokens.value.map(t => t.token).filter(token => !before.has(token))
    } catch (err: any) {
      showToast(err.message || 'Erro ao gerar tokens', 'error')
      throw err
    }
  }

  async function deleteToken(tokenStr: string) {
    try {
      await agencyApi.deleteInviteToken(tokenStr)
      tokens.value = tokens.value.filter(t => t.token !== tokenStr)
      showToast('Token removido com sucesso!', 'info')
    } catch (err: any) {
      showToast(err.message || 'Erro ao remover token', 'error')
      throw err
    }
  }

  async function fetchAllMembers() {
    isLoading.value = true
    try {
      const [c, w, d] = await Promise.all([
        agencyApi.getClients().catch(() => []),
        agencyApi.getWriters().catch(() => []),
        agencyApi.getDesigners().catch(() => [])
      ])
      clients.value = c
      writers.value = w
      designers.value = d
    } catch (err: any) {
      showToast(err.message || 'Erro ao listar membros', 'error')
    } finally {
      isLoading.value = false
    }
  }

  async function setClientPremium(clientId: string, isPremium: boolean) {
    try {
      const updated = await agencyApi.setClientPremium(clientId, isPremium)
      clients.value = clients.value.map(c => (c.id === clientId ? updated : c))
      showToast(isPremium ? 'Premium ativado.' : 'Premium desativado.', 'success')
    } catch (error: any) {
      showToast(error.message || 'Erro ao alterar o premium', 'error')
      throw error
    }
  }

  async function unlinkMember(userId: string) {
    try {
      await agencyApi.unlinkMember(userId)
      clients.value = clients.value.filter(c => c.user.id !== userId)
      writers.value = writers.value.filter(w => w.user.id !== userId)
      designers.value = designers.value.filter(d => d.user.id !== userId)
      showToast('Membro desvinculado com sucesso!', 'info')
    } catch (err: any) {
      showToast(err.message || 'Erro ao desvincular membro', 'error')
      throw err
    }
  }

  async function linkWithToken(tokenStr: string) {
    try {
      const res = await agencyApi.linkByToken(tokenStr)
      showToast(res.details || 'Vinculado com sucesso à agência!', 'success')
      await fetchMyAgency()
      return res
    } catch (err: any) {
      showToast(err.message || 'Erro ao vincular token', 'error')
      throw err
    }
  }

  async function selfUnlink() {
    try {
      const res = await agencyApi.selfUnlink()
      linkedAgency.value = null
      showToast('Desvinculado da agência com sucesso!', 'info')
      return res
    } catch (err: any) {
      showToast(err.message || 'Erro ao se desvincular', 'error')
      throw err
    }
  }

  async function fetchMyAgency() {
    try {
      const data = await agencyApi.getMyAgency()
      linkedAgency.value = data
      return data
    } catch (err: any) {
      linkedAgency.value = null
      return null
    }
  }

  return {
    tokens,
    clients,
    writers,
    designers,
    linkedAgency,
    isLoading,
    fetchTokens,
    createTokens,
    deleteToken,
    fetchAllMembers,
    unlinkMember,
    setClientPremium,
    linkWithToken,
    selfUnlink,
    fetchMyAgency
  }
}
