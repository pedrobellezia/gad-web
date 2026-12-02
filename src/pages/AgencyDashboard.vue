<template>
  <DashboardShell v-model="currentSection" :items="navItems">
    <!-- Posts -->
    <section v-if="currentSection === 'overview'">
      <PageHeader title="Posts" description="Tudo o que a equipe está produzindo para os clientes da agência." />

      <PostStatusSummary class="mb-6" :counts="statusCounts" :total="posts.length" :active="activeFilter" @select="setFilter" />

      <p v-if="filteredPosts.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
        {{ activeFilter === 'all' ? 'Nenhum post ainda. Os redatores criam os posts no painel deles.' : 'Nenhum post com esse status.' }}
      </p>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        <PostCard v-for="post in filteredPosts" :key="post.id" :post="post" @open="openPostDetailModal">
          <template #actions>
            <span v-if="post.status === 'denied'" class="flex-1 text-xs text-surface-500 dark:text-surface-400">Reprovado pelo cliente</span>
            <button
              v-else-if="post.status === 'draft' || post.status === 'changes_requested'"
              @click="sendToReview(post)"
              class="btn-primary flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold"
            >
              {{ post.status === 'changes_requested' ? 'Reenviar para revisão' : 'Enviar para revisão' }}
            </button>
            <span v-else-if="post.status === 'review'" class="flex-1 text-xs text-surface-500 dark:text-surface-400">Aguardando o cliente</span>
            <PostPublishActions v-else :post="post" @publish="openPublish" />
            <button
              v-if="canDelete(post)"
              @click="handleDeletePost(post.id)"
              class="p-2 text-surface-500 dark:text-surface-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              title="Excluir post"
              aria-label="Excluir post"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </template>
        </PostCard>
      </div>
    </section>

    <!-- Biblioteca -->
    <section v-if="currentSection === 'medias'">
      <PageHeader title="Biblioteca" description="Artes e vídeos que os designers subiram para a agência." />

      <MediaLibraryGrid :medias="medias">
        <template #actions="{ media }">
          <button
            type="button"
            @click="openMediaDetailModal(media)"
            class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
          >
            <Edit class="w-3.5 h-3.5" />Editar
          </button>
        </template>
      </MediaLibraryGrid>
    </section>

    <!-- Equipe: convites (tokens) e membros -->
    <section v-if="currentSection === 'members'">
      <PageHeader title="Equipe" description="Clientes, redatores e designers da agência. Para trazer alguém, gere um convite e mande o código para a pessoa.">
        <template #actions>
          <button @click="handleGenerateToken" :disabled="isGeneratingToken" class="btn-primary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
            <Plus class="w-4 h-4" />Gerar convite
          </button>
        </template>
      </PageHeader>

      <div class="mb-12">
        <h2 class="font-display text-base font-bold text-surface-900 dark:text-surface-50">Convites ativos</h2>
        <p class="mt-1 text-sm text-surface-600 dark:text-surface-400 max-w-2xl">
          A pessoa digita o código no painel dela para entrar na agência. Cada código vale para uma pessoa e por 7 dias.
        </p>

        <p v-if="tokens.length === 0" class="mt-4 text-sm text-surface-500 dark:text-surface-400">Nenhum convite ativo.</p>

        <ul v-else class="mt-4 flex flex-wrap gap-2">
          <li
            v-for="t in tokens"
            :key="t.token"
            :class="[
              'inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-lg border transition-colors',
              t.token === lastToken ? 'border-brand-500 dark:border-brand-400 bg-brand-50 dark:bg-brand-500/10' : 'border-surface-300 dark:border-surface-700'
            ]"
          >
            <code class="text-sm font-mono font-semibold text-surface-900 dark:text-surface-50 mr-1">{{ t.token }}</code>
            <span v-if="t.expires_at" class="text-xs text-surface-500 dark:text-surface-400 mr-1 whitespace-nowrap" :title="`Válido até ${formatTokenExpiry(t.expires_at)}`">{{ expiresInLabel(t) }}</span>
            <button @click="copyToken(t.token)" class="p-1.5 rounded-md text-surface-500 hover:text-surface-900 hover:bg-surface-200/70 dark:text-surface-400 dark:hover:text-surface-100 dark:hover:bg-surface-800 transition-colors" title="Copiar" aria-label="Copiar convite">
              <Copy class="w-3.5 h-3.5" />
            </button>
            <button @click="handleDeleteToken(t.token)" class="p-1.5 rounded-md text-surface-500 hover:text-red-600 hover:bg-red-50 dark:text-surface-400 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors" title="Excluir" aria-label="Excluir convite">
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </li>
        </ul>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-x-10 gap-y-10">
        <MemberGroupCard
          v-for="group in memberGroups"
          :key="group.key"
          :title="group.title"
          :members="group.members"
          :empty-text="group.emptyText"
          :instagram-clickable="group.key === 'clients'"
          @instagram="instagramClient = $event"
        >
          <template #actions="{ member }">
            <button
              v-if="group.key === 'clients'"
              type="button"
              role="switch"
              :aria-checked="!!member.is_premium"
              :disabled="premiumBusy === member.id"
              @click="togglePremium(member)"
              class="shrink-0 inline-flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400 hover:text-surface-800 dark:hover:text-surface-100 disabled:opacity-50 transition-colors"
              :title="member.is_premium ? `Desativar o premium de ${member.user.name}` : `Ativar o premium de ${member.user.name}`"
            >
              <span
                :class="[
                  'relative inline-block w-7 h-4 rounded-full transition-colors',
                  member.is_premium ? 'bg-brand-600 dark:bg-brand-500' : 'bg-surface-300 dark:bg-surface-600'
                ]"
              >
                <span
                  :class="[
                    'absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all',
                    member.is_premium ? 'left-3.5' : 'left-0.5'
                  ]"
                />
              </span>
              Premium
            </button>
            <button
              type="button"
              @click="handleUnlink(member.user.id, member.user.name)"
              class="p-1.5 rounded-md text-surface-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors shrink-0"
              :title="`Desvincular ${member.user.name}`"
              :aria-label="`Desvincular ${member.user.name}`"
            >
              <UserMinus class="w-4 h-4" />
            </button>
          </template>
        </MemberGroupCard>
      </div>
    </section>

    <!-- Atividades -->
    <AgencyActivityFeed v-if="currentSection === 'activity'" />
  </DashboardShell>

  <PublishDialog v-model:post="publishTarget" :initial-mode="publishMode" />

  <!-- Modals -->
  <CreatePostModal />
  <EditPostModal />
  <PostDetailModal />
  <MediaDetailModal />
  <InstagramClientModal :client="instagramClient" @close="instagramClient = null" />
</template>

<script setup lang="ts">
import { useDialog } from '@/composables/useDialog'
import { ref, computed, onMounted } from 'vue'
import PostCard from '@/components/PostCard.vue'
import DashboardShell from '@/components/DashboardShell.vue'
import PageHeader from '@/components/PageHeader.vue'
import CreatePostModal from '@/components/CreatePostModal.vue'
import EditPostModal from '@/components/EditPostModal.vue'
import PostDetailModal from '@/components/PostDetailModal.vue'
import MediaDetailModal from '@/components/MediaDetailModal.vue'
import MediaLibraryGrid from '@/components/MediaLibraryGrid.vue'
import MemberGroupCard from '@/components/MemberGroupCard.vue'
import InstagramClientModal from '@/components/instagram/InstagramClientModal.vue'
import { useAuth } from '@/composables/useAuth'
import { useDashboardSection } from '@/composables/useDashboardSection'
import { usePosts } from '@/composables/usePosts'
import { useAutoRefresh } from '@/composables/useAutoRefresh'
import { usePublishingRefresh } from '@/composables/usePublishingRefresh'
import { useMedia } from '@/composables/useMedia'
import { useAgencyMembers } from '@/composables/useAgencyMembers'
import { useModals } from '@/composables/useModals'
import { useToast } from '@/composables/useToast'
import AgencyActivityFeed from '@/components/AgencyActivityFeed.vue'
import type { AgencyMember, PostItem, PostStatus, InviteTokenItem } from '@/types/api'
import PostStatusSummary from '@/components/PostStatusSummary.vue'
import PostPublishActions from '@/components/PostPublishActions.vue'
import PublishDialog from '@/components/PublishDialog.vue'
import { countByStatus } from '@/utils/postStatus'
import { formatIssue } from '@/utils/postFormat'
import {
  LayoutDashboard, Image, Users, Activity,
  Plus, Edit, Trash2, Copy, UserMinus
} from '@lucide/vue'

const { confirmDialog } = useDialog()
const currentSection = useDashboardSection(['overview', 'medias', 'members', 'activity'] as const, 'overview')

const navItems = [
  { key: 'overview' as const, label: 'Posts', icon: LayoutDashboard },
  { key: 'medias' as const, label: 'Biblioteca', icon: Image },
  { key: 'members' as const, label: 'Equipe', icon: Users },
  { key: 'activity' as const, label: 'Atividades', icon: Activity }
]


const { fetchProfile } = useAuth()
const { posts, filteredPosts, activeFilter, setFilter, fetchPosts, refreshPostsSilently, updateStatus, deletePost } = usePosts()
useAutoRefresh(() => refreshPostsSilently())
usePublishingRefresh(posts, () => refreshPostsSilently())
const { medias, fetchMedias } = useMedia()
const { tokens, clients, writers, designers, fetchTokens, createTokens, deleteToken, fetchAllMembers, unlinkMember, setClientPremium } = useAgencyMembers()
const { openPostDetailModal, openMediaDetailModal } = useModals()
const { showToast } = useToast()

onMounted(async () => {
  await Promise.all([
    fetchProfile().catch(() => {}),
    fetchPosts().catch(() => {}),
    fetchMedias().catch(() => {}),
    fetchTokens().catch(() => {}),
    fetchAllMembers().catch(() => {})
  ])
})

const statusCounts = computed(() => countByStatus(posts.value))


async function sendToReview(post: PostItem) {
  if (post.medias.length === 0) {
    showToast('O post precisa de pelo menos 1 mídia anexada para entrar em revisão!', 'error')
    return
  }
  const issue = formatIssue(post.format, post.medias.map(pm => pm.media.media_type))
  if (issue) {
    showToast(issue, 'error')
    return
  }
  await updateStatus(post.id, 'review', post.version)
}

// Post aberto no diálogo de publicar e o modo escolhido no card
const publishTarget = ref<PostItem | null>(null)
const publishMode = ref<'now' | 'schedule'>('now')
function openPublish(post: PostItem, mode: 'now' | 'schedule') {
  publishMode.value = mode
  publishTarget.value = post
}

// Publicado é registro; Agendado e Publicando estão travados
function canDelete(post: PostItem): boolean {
  return !['published', 'scheduled', 'publishing'].includes(post.status)
}

async function handleDeletePost(postId: string) {
  if (!(await confirmDialog({ title: 'Excluir post', message: 'Deseja realmente excluir este post?', confirmLabel: 'Excluir', danger: true }))) return
  await deletePost(postId)
}

// Gera um token na hora e já copia, para colar direto no convite
const isGeneratingToken = ref(false)
const lastToken = ref<string | null>(null)

async function handleGenerateToken() {
  isGeneratingToken.value = true
  try {
    const [created] = await createTokens(1)
    if (!created) return
    lastToken.value = created
    const copied = await writeClipboard(created)
    showToast(copied ? 'Token gerado e copiado!' : 'Token gerado!', 'success')
  } catch {
    // erro já exibido via toast pelo composable
  } finally {
    isGeneratingToken.value = false
  }
}

// Tokens valem 7 dias: mostra quanto falta para vencer.
// O restante é limitado à validade do token: se o relógio do computador estiver
// alguns segundos atrás do servidor, um token novo não aparece como "8 dias".
function expiresInLabel(t: InviteTokenItem): string {
  if (!t.expires_at) return ''
  const expires = new Date(t.expires_at).getTime()
  let ms = expires - Date.now()
  if (t.created_at) ms = Math.min(ms, expires - new Date(t.created_at).getTime())
  if (ms <= 0) return 'vencido'
  const hours = Math.ceil(ms / 3_600_000)
  if (hours < 24) return `expira em ${hours}h`
  const days = Math.ceil(hours / 24)
  return `expira em ${days} dia${days > 1 ? 's' : ''}`
}

function formatTokenExpiry(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR')
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

async function copyToken(tokenStr: string) {
  const copied = await writeClipboard(tokenStr)
  showToast(copied ? 'Token copiado!' : 'Não foi possível copiar o token', copied ? 'success' : 'error')
}

async function handleDeleteToken(tokenStr: string) {
  if (!(await confirmDialog({ title: 'Excluir token', message: 'Deseja excluir este token de convite?', confirmLabel: 'Excluir', danger: true }))) return
  await deleteToken(tokenStr)
}

const instagramClient = ref<AgencyMember | null>(null)

const memberGroups = computed(() => [
  { key: 'clients', title: 'Clientes', members: clients.value, emptyText: 'Nenhum cliente vinculado.' },
  { key: 'writers', title: 'Redatores', members: writers.value, emptyText: 'Nenhum redator vinculado.' },
  { key: 'designers', title: 'Designers', members: designers.value, emptyText: 'Nenhum designer vinculado.' }
])

// Premium libera o Instagram do cliente; desligar desconecta a conta dele
const premiumBusy = ref<string | null>(null)
async function togglePremium(member: AgencyMember) {
  const next = !member.is_premium
  if (!next) {
    const message = member.instagram_username
      ? `O Instagram @${member.instagram_username} de ${member.user.name} será desconectado. Deseja continuar?`
      : `${member.user.name} deixa de poder conectar o Instagram. Deseja continuar?`
    if (!(await confirmDialog({ title: 'Desativar premium', message, confirmLabel: 'Desativar', danger: true }))) return
  }
  premiumBusy.value = member.id
  try {
    await setClientPremium(member.id, next)
  } catch {} finally {
    premiumBusy.value = null
  }
}

async function handleUnlink(userId: string, name?: string) {
  if (!(await confirmDialog({ title: 'Desvincular membro', message: `Deseja realmente desvincular ${name ?? 'este membro'} da agência?`, confirmLabel: 'Desvincular', danger: true }))) return
  await unlinkMember(userId)
}
</script>