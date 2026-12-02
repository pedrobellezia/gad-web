<template>
  <div v-if="postDetailModalOpen && selectedPostForDetail" class="fixed inset-0 bg-surface-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-auto">
    <div class="bg-surface-50 dark:bg-surface-800 rounded-2xl w-full max-w-3xl fade-in shadow-2xl dark:shadow-card-dark my-8 border border-surface-200 dark:border-surface-700/80 overflow-hidden flex flex-col max-h-[90vh] transition-colors">
      <!-- Header -->
      <div class="p-6 border-b border-surface-200 dark:border-surface-700/80 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <h3 class="text-xl font-bold text-surface-900 dark:text-surface-50">{{ selectedPostForDetail.title }}</h3>
          <StatusBadge :status="selectedPostForDetail.status" />
          <span class="text-sm text-surface-500 dark:text-surface-400">{{ POST_FORMAT_LABELS[selectedPostForDetail.format] ?? 'Post' }}</span>
        </div>
        <button @click="closePostDetailModal" class="p-1.5 hover:bg-surface-200/60 dark:hover:bg-surface-700/70 rounded-lg transition">
          <X class="w-5 h-5 text-surface-400" />
        </button>
      </div>

      <!-- Publicação no Instagram: agendamento, link, ressalva ou última falha -->
      <div
        v-if="publishNote || selectedPostForDetail.instagram_permalink"
        class="px-6 py-2.5 border-b border-surface-200 dark:border-surface-700/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs shrink-0"
      >
        <span v-if="publishNote" :class="selectedPostForDetail.publish_error ? 'text-danger dark:text-red-400' : 'text-surface-600 dark:text-surface-300'">
          {{ publishNote }}
        </span>
        <a
          v-if="selectedPostForDetail.instagram_permalink"
          :href="selectedPostForDetail.instagram_permalink"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 font-medium text-brand-600 dark:text-brand-300 hover:underline"
        >
          Ver no Instagram<ExternalLink class="w-3.5 h-3.5" />
        </a>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex border-b border-surface-200 dark:border-surface-700/80 px-6 bg-surface-100/70 dark:bg-surface-900/70 shrink-0 overflow-x-auto">
        <button
          @click="activeTab = 'content'"
          :class="['px-4 py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 shrink-0', activeTab === 'content' ? 'border-brand-500 text-brand-600 dark:text-brand-300 bg-surface-50 dark:bg-surface-800' : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-200']"
        >
          <FileText class="w-4 h-4" />Conteúdo
        </button>
        <button
          @click="activeTab = 'people'"
          :class="['px-4 py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 shrink-0', activeTab === 'people' ? 'border-brand-500 text-brand-600 dark:text-brand-300 bg-surface-50 dark:bg-surface-800' : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-200']"
        >
          <Users class="w-4 h-4" />Redator & Cliente
        </button>
        <button
          @click="activeTab = 'comments'"
          :class="['px-4 py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 shrink-0', activeTab === 'comments' ? 'border-brand-500 text-brand-600 dark:text-brand-300 bg-surface-50 dark:bg-surface-800' : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-200']"
        >
          <MessageCircle class="w-4 h-4" />Comentários ({{ comments.length }})
        </button>
        <button
          @click="activeTab = 'history'"
          :class="['px-4 py-3 text-sm font-medium border-b-2 transition flex items-center gap-2 shrink-0', activeTab === 'history' ? 'border-brand-500 text-brand-600 dark:text-brand-300 bg-surface-50 dark:bg-surface-800' : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-200']"
        >
          <History class="w-4 h-4" />Histórico
        </button>
      </div>

      <!-- Content Area -->
      <div class="p-6 overflow-y-auto flex-1 space-y-6">
        <!-- TAB 1: Content & Medias -->
        <div v-if="activeTab === 'content'" class="space-y-6">
          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-2">Conteúdo do Post</h4>
            <div class="p-4 bg-surface-100/70 dark:bg-surface-900/75 rounded-xl border border-surface-200 dark:border-surface-700/80 text-sm text-surface-700 dark:text-surface-200 leading-relaxed whitespace-pre-wrap">
              {{ selectedPostForDetail.content }}
            </div>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-2">
              Mídias Anexadas (Ordenadas por Posição)
            </h4>
            <div v-if="selectedPostForDetail.medias.length === 0" class="text-sm text-surface-500 dark:text-surface-400 p-4 border border-dashed border-surface-300 dark:border-surface-700 rounded-xl text-center">
              Nenhuma mídia anexada a este post.
            </div>
            <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div
                v-for="pm in selectedPostForDetail.medias"
                :key="pm.media.id"
                class="border border-surface-200 dark:border-surface-700/80 rounded-xl overflow-hidden bg-surface-100/70 dark:bg-surface-900/75 flex flex-col group relative"
              >
                <div class="absolute top-2 left-2 px-2 py-0.5 rounded bg-surface-950/75 text-surface-50 text-xs font-mono font-semibold z-10">
                  Posição #{{ pm.position }}
                </div>
                <button
                  type="button"
                  @click="openMediaViewer(pm.media)"
                  class="h-36 w-full bg-surface-200 dark:bg-surface-900 flex items-center justify-center overflow-hidden cursor-zoom-in"
                  :title="pm.media.media_type === 'video' ? 'Assistir vídeo original' : 'Ver imagem original'"
                >
                  <MediaImage
                    :media-id="pm.media.id"
                    :alt="pm.media.alias"
                    :video="pm.media.media_type === 'video'"
                  />
                </button>
                <div class="p-2.5">
                  <p class="text-xs font-medium text-surface-700 dark:text-surface-200 truncate">{{ pm.media.alias }}</p>
                  <p class="text-[11px] text-surface-500 dark:text-surface-400 font-mono">{{ formatBytes(pm.media.size_bytes) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="selectedPostForDetail.format === 'reels'">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-2">Capa do Reels</h4>
            <button
              v-if="selectedPostForDetail.cover_media"
              type="button"
              @click="openMediaViewer(selectedPostForDetail.cover_media)"
              class="w-24 aspect-[9/16] rounded-xl overflow-hidden border border-surface-200 dark:border-surface-700/80 bg-surface-200 dark:bg-surface-900 cursor-zoom-in"
              :title="`Ver ${selectedPostForDetail.cover_media.alias}`"
            >
              <MediaImage :media-id="selectedPostForDetail.cover_media.id" :alt="selectedPostForDetail.cover_media.alias" />
            </button>
            <p v-else class="text-sm text-surface-500 dark:text-surface-400">Sem capa: o Instagram usa o primeiro quadro do vídeo.</p>
          </div>
        </div>

        <!-- TAB 2: Comments -->
        <div v-if="activeTab === 'comments'" class="space-y-4">
          <form @submit.prevent="handleSendComment" class="flex gap-2">
            <input
              v-model="newComment"
              type="text"
              placeholder="Escreva um comentário neste post..."
              required
              class="flex-1 px-4 py-2.5 rounded-lg border border-surface-300 dark:border-surface-600 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/25 outline-none text-sm bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 placeholder:text-surface-400 dark:placeholder:text-surface-500"
            />
            <button type="submit" class="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 shrink-0">
              <Send class="w-4 h-4" />Enviar
            </button>
          </form>

          <div v-if="comments.length === 0" class="text-center py-8 text-sm text-surface-500 dark:text-surface-400">
            Nenhum comentário adicionado ainda.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="cmt in comments"
              :key="cmt.id"
              class="p-4 bg-surface-100/70 dark:bg-surface-900/75 rounded-xl border border-surface-200 dark:border-surface-700/80 flex items-start justify-between gap-3"
            >
              <div class="flex items-start gap-3 flex-1 min-w-0">
                <!-- Avatar / Iniciais do autor -->
                <div class="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center font-bold text-xs shrink-0 select-none overflow-hidden border border-surface-200 dark:border-brand-500/30">
                  <img
                    v-if="getCommentAuthorAvatar(cmt)"
                    :src="getCommentAuthorAvatar(cmt)!"
                    :alt="getCommentAuthorName(cmt)"
                    class="w-full h-full object-cover"
                  />
                  <span v-else>
                    {{ getCommentAuthorInitials(cmt) }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1 flex-wrap">
                    <span class="text-xs font-semibold text-surface-800 dark:text-surface-100">{{ getCommentAuthorName(cmt) }}</span>
                    <span class="text-[11px] text-surface-500 dark:text-surface-400">{{ formatDate(cmt.created_at) }}</span>
                  </div>
                  <p class="text-sm text-surface-700 dark:text-surface-200 leading-relaxed whitespace-pre-wrap break-words">{{ cmt.content }}</p>
                </div>
              </div>
              <button
                v-if="canDeleteComment(cmt)"
                @click="handleDeleteComment(cmt.id)"
                class="text-surface-400 hover:text-danger dark:hover:text-red-400 p-1 rounded transition shrink-0"
                title="Excluir comentário"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Redator e cliente do post -->
        <PostPeopleTab
          v-if="activeTab === 'people'"
          :post="selectedPostForDetail"
          @updated="onPeopleUpdated"
        />

        <!-- TAB 3: Audit History -->
        <div v-if="activeTab === 'history'">
          <AuditTimeline resource-type="post" :resource-id="selectedPostForDetail.id" />
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="p-4 border-t border-surface-200 dark:border-surface-700/80 bg-surface-100/70 dark:bg-surface-900/70 flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div class="text-xs text-surface-500 dark:text-surface-400">
          Versão do Post: <strong class="text-surface-700 dark:text-surface-200">{{ selectedPostForDetail.version }}</strong>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <button
            v-if="canManagePost && canReturnToDraft"
            @click="handleReturnToDraft"
            :disabled="isChangingStatus"
            class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Undo2 class="w-4 h-4" />Voltar para rascunho
          </button>
          <button
            v-if="isWriter"
            @click="duplicateAsDraft(selectedPostForDetail)"
            class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
            title="Criar um rascunho novo com o conteúdo deste post"
          >
            <Copy class="w-4 h-4" />Duplicar como rascunho
          </button>
          <button
            v-if="canManagePost && !isFinalStatus && !isLocked"
            @click="handleEdit"
            class="btn-secondary px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1.5"
          >
            <Edit class="w-4 h-4" />Editar
          </button>
          <button @click="closePostDetailModal" class="btn-secondary px-5 py-2 rounded-lg text-sm font-medium">
            Fechar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDialog } from '@/composables/useDialog'
import { ref, watch, computed } from 'vue'
import { useModals } from '@/composables/useModals'
import { usePosts } from '@/composables/usePosts'
import { useAuth } from '@/composables/useAuth'
import { useMediaCache } from '@/composables/useMediaCache'
import { usePostDuplication } from '@/composables/usePostDuplication'
import { useMediaViewer } from '@/composables/useMediaViewer'
import StatusBadge from './StatusBadge.vue'
import { PUBLISH_ERROR_MESSAGES, formatScheduled } from '@/utils/publish'
import PostPeopleTab from './PostPeopleTab.vue'
import AuditTimeline from './AuditTimeline.vue'
import MediaImage from './MediaImage.vue'
import { formatBytes } from '@/utils/format'
import type { CommentItem, PostItem } from '@/types/api'
import { X, FileText, MessageCircle, History, Send, Trash2, Undo2, Edit, Copy, Users, ExternalLink } from '@lucide/vue'
import { POST_FORMAT_LABELS } from '@/utils/postFormat'

const { confirmDialog } = useDialog()
const { postDetailModalOpen, selectedPostForDetail, closePostDetailModal, openEditPostModal } = useModals()
const { comments, fetchComments, addComment, removeComment, updateStatus } = usePosts()
const { currentUser, userAvatarUrl } = useAuth()
const { getAvatarUrl, loadAvatar } = useMediaCache()
const { duplicateAsDraft } = usePostDuplication()
const { openMediaViewer } = useMediaViewer()

const activeTab = ref<'content' | 'people' | 'comments' | 'history'>('content')
const newComment = ref('')
const isChangingStatus = ref(false)

// RN-15/RN-18: só a agência dona do post e o redator autor manipulam o post
const isAgencyOwner = computed(() =>
  currentUser.value?.type === 'agency' && selectedPostForDetail.value?.agency_id === currentUser.value.id
)
const isWriterOwner = computed(() =>
  currentUser.value?.type === 'writer' && selectedPostForDetail.value?.writer_id === currentUser.value.id
)
const canManagePost = computed(() => isAgencyOwner.value || isWriterOwner.value)
// Só redatores criam posts (RN-14), então só eles duplicam
const isWriter = computed(() => currentUser.value?.type === 'writer')
const isFinalStatus = computed(() =>
  selectedPostForDetail.value?.status === 'denied' || selectedPostForDetail.value?.status === 'published'
)
// Agendado e Publicando estão travados (o que vai ao ar é o que foi aprovado)
const isLocked = computed(() =>
  selectedPostForDetail.value?.status === 'scheduled' || selectedPostForDetail.value?.status === 'publishing'
)
const publishNote = computed(() => {
  const post = selectedPostForDetail.value
  if (!post) return ''
  if (post.status === 'scheduled' && post.scheduled_for) {
    return `Agendado para ${formatScheduled(post.scheduled_for)} no Instagram.`
  }
  if (post.status === 'publishing') return 'Publicando no Instagram...'
  if (post.status === 'approved' && post.publish_error) return PUBLISH_ERROR_MESSAGES[post.publish_error]
  if (post.publish_warning === 'caption_not_attached') {
    return 'Publicado, mas o Instagram não anexou a legenda. Edite a legenda direto no Instagram.'
  }
  return ''
})
const canReturnToDraft = computed(() =>
  selectedPostForDetail.value?.status === 'review' || selectedPostForDetail.value?.status === 'approved'
)

async function handleReturnToDraft() {
  const post = selectedPostForDetail.value
  if (!post) return
  const ok = await confirmDialog({
    title: 'Voltar para rascunho',
    message: `O post "${post.title}" sairá de ${post.status === 'review' ? 'revisão' : 'aprovado'} e voltará para rascunho.`,
    confirmLabel: 'Voltar para rascunho'
  })
  if (!ok) return
  isChangingStatus.value = true
  try {
    selectedPostForDetail.value = await updateStatus(post.id, 'draft', post.version)
  } catch {
    // erro já exibido via toast
  } finally {
    isChangingStatus.value = false
  }
}

// Troca de redator ou cliente na aba Redator & Cliente
function onPeopleUpdated(post: PostItem) {
  selectedPostForDetail.value = post
}

function handleEdit() {
  const post = selectedPostForDetail.value
  if (!post) return
  closePostDetailModal()
  openEditPostModal(post)
}

watch(() => selectedPostForDetail.value?.id, (postId) => {
  if (postId) {
    activeTab.value = 'content'
    fetchComments(postId).catch(() => {})
  }
})

// Baixa (uma vez, via cache) a foto de perfil de cada autor dos comentários
watch(comments, (list) => {
  const paths = new Set(
    list
      .filter(cmt => !isOwnComment(cmt) && cmt.author?.avatar_url)
      .map(cmt => cmt.author!.avatar_url!)
  )
  paths.forEach(path => loadAvatar(path))
})

async function handleSendComment() {
  if (!selectedPostForDetail.value || !newComment.value.trim()) return
  try {
    await addComment(selectedPostForDetail.value.id, newComment.value.trim())
    newComment.value = ''
  } catch {}
}

async function handleDeleteComment(commentId: string) {
  if (!selectedPostForDetail.value) return
  if (!(await confirmDialog({ title: 'Remover comentário', message: 'Deseja realmente remover este comentário?', confirmLabel: 'Remover', danger: true }))) return
  await removeComment(selectedPostForDetail.value.id, commentId)
}

function canDeleteComment(cmt: CommentItem): boolean {
  if (!currentUser.value) return false
  return currentUser.value.type === 'agency' || currentUser.value.id === cmt.author_id
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR')
  } catch {
    return iso
  }
}

function isOwnComment(cmt: CommentItem): boolean {
  return !!currentUser.value && currentUser.value.id === cmt.author_id
}

function getCommentAuthorName(cmt: CommentItem): string {
  // author é null quando a conta do autor foi desativada (undefined: API sem o campo)
  if (cmt.author === null) return 'Usuário desativado'
  if (!cmt.author) return isOwnComment(cmt) ? 'Você' : 'Usuário'
  return isOwnComment(cmt) ? `${cmt.author.name} (Você)` : cmt.author.name
}

function getCommentAuthorInitials(cmt: CommentItem): string {
  if (!cmt.author) return '?'
  const parts = cmt.author.name.split(' ').filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return cmt.author.name.slice(0, 2).toUpperCase()
}

function getCommentAuthorAvatar(cmt: CommentItem): string | null {
  if (isOwnComment(cmt) && userAvatarUrl.value) {
    return userAvatarUrl.value
  }
  return getAvatarUrl(cmt.author?.avatar_url) || null
}
</script>