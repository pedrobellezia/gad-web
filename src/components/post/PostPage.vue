<template>
  <!-- Página própria do post, como a de um produto: galeria, caixa de decisão, legenda, comentários e histórico -->
  <article :class="{ 'pb-20 lg:pb-0': showMobileDecision }">
    <nav aria-label="Caminho" class="mb-6 text-sm text-surface-500 dark:text-surface-400 flex flex-wrap items-center gap-1.5">
      <a :href="backHref" class="hover:text-surface-900 dark:hover:text-surface-100 underline underline-offset-2" @click="onBack">{{ backLabel }}</a>
      <ChevronRight class="w-3.5 h-3.5" aria-hidden="true" />
      <span v-if="clientName">{{ clientName }}</span>
      <ChevronRight v-if="clientName" class="w-3.5 h-3.5" aria-hidden="true" />
      <span class="text-surface-900 dark:text-surface-100 truncate max-w-[16rem]" aria-current="page">{{ post.title }}</span>
    </nav>

    <div class="grid lg:grid-cols-12 gap-8 lg:gap-10">
      <PostGallery class="lg:col-span-7 min-w-0" :medias="post.medias" :format="post.format" :cover-media="post.cover_media" />

      <!-- Caixa de decisão, como a caixa de compra de uma loja -->
      <aside class="lg:col-span-5 min-w-0">
        <div class="lg:sticky lg:top-6 rounded-xl border border-surface-200 dark:border-surface-800 p-5 sm:p-6">
          <p :class="['text-sm font-semibold', status.colorClass]">{{ status.text }}</p>
          <h1 class="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-surface-900 dark:text-surface-50 break-words">{{ post.title }}</h1>
          <p class="mt-1 text-sm text-surface-600 dark:text-surface-400">{{ formatLabel }}</p>

          <dl class="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div class="min-w-0">
              <dt class="text-surface-500 dark:text-surface-400">Cliente</dt>
              <dd class="mt-1">
                <UserChip :user="post.client ?? null" :empty-text="post.published_client_name ? `${post.published_client_name} (não vinculado)` : 'Sem cliente'" size="sm" />
              </dd>
            </div>
            <div class="min-w-0">
              <dt class="text-surface-500 dark:text-surface-400">Redator</dt>
              <dd class="mt-1">
                <UserChip :user="post.writer ?? null" :empty-text="post.published_writer_name ? `${post.published_writer_name} (não vinculado)` : 'Sem redator'" size="sm" />
              </dd>
            </div>
          </dl>

          <p v-if="publishNote" :class="['mt-5 text-sm', post.publish_error ? 'text-red-700 dark:text-red-400' : 'text-surface-600 dark:text-surface-300']">{{ publishNote }}</p>
          <a
            v-if="post.instagram_permalink"
            :href="post.instagram_permalink"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2"
          >
            Ver no Instagram<ExternalLink class="w-3.5 h-3.5" />
          </a>

          <!-- Ações principais de quem está vendo -->
          <div class="mt-6 space-y-2.5">
            <template v-if="isClientReviewer">
              <button type="button" class="btn-success w-full py-3 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'approve')">Aprovar</button>
              <div class="grid grid-cols-2 gap-2.5">
                <button type="button" class="btn-secondary py-3 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'request_changes')">Solicitar alteração</button>
                <button type="button" class="btn-danger py-3 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'deny')">Reprovar</button>
              </div>
            </template>

            <template v-else-if="canManage && (post.status === 'draft' || post.status === 'changes_requested')">
              <button type="button" class="btn-primary w-full py-3 rounded-lg text-sm font-semibold disabled:opacity-50" :disabled="busy" @click="sendToReview">
                {{ post.status === 'changes_requested' ? 'Reenviar para revisão' : 'Enviar para revisão' }}
              </button>
            </template>

            <div v-else-if="canManage && ['approved', 'scheduled', 'publishing'].includes(post.status)" class="flex items-center gap-2">
              <PostPublishActions :post="post" @publish="openPublish" />
            </div>

            <p v-else-if="statusHint" class="text-sm text-surface-600 dark:text-surface-400">{{ statusHint }}</p>

            <!-- Ações secundárias -->
            <div v-if="secondaryActions" class="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <button v-if="canEdit" type="button" class="font-semibold text-surface-700 dark:text-surface-200 underline underline-offset-2 decoration-surface-300 dark:decoration-surface-600 hover:decoration-current" @click="openEditPostModal(post)">Editar post</button>
              <button v-if="canReturnToDraft" type="button" :disabled="busy" class="font-semibold text-surface-700 dark:text-surface-200 underline underline-offset-2 decoration-surface-300 dark:decoration-surface-600 hover:decoration-current disabled:opacity-50" @click="returnToDraft">Voltar para rascunho</button>
              <button v-if="isWriter" type="button" class="font-semibold text-surface-700 dark:text-surface-200 underline underline-offset-2 decoration-surface-300 dark:decoration-surface-600 hover:decoration-current" title="Criar um rascunho novo com o conteúdo deste post" @click="duplicateAsDraft(post)">Duplicar como rascunho</button>
              <button v-if="canDelete" type="button" class="font-semibold text-red-700 dark:text-red-400 underline underline-offset-2 decoration-red-300 dark:decoration-red-500/60 hover:decoration-current" @click="handleDelete">Excluir post</button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Legenda e comentários à esquerda; pessoas e histórico à direita -->
    <div class="mt-12 grid lg:grid-cols-12 gap-10 lg:gap-12">
      <div class="lg:col-span-7 space-y-12 min-w-0">
        <section>
          <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">Legenda</h2>
          <p v-if="post.content" class="mt-4 text-[15px] leading-relaxed text-surface-700 dark:text-surface-200 whitespace-pre-line break-words max-w-[65ch]">{{ post.content }}</p>
          <p v-else class="mt-4 text-sm text-surface-500 dark:text-surface-400">Sem legenda.</p>
        </section>

        <section>
          <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">
            Comentários <span class="text-surface-400 font-normal tabular-nums">{{ shownComments.length }}</span>
          </h2>
          <form class="mt-4 flex flex-col sm:flex-row gap-2" @submit.prevent="sendComment">
            <label for="post-new-comment" class="sr-only">Novo comentário</label>
            <input id="post-new-comment" v-model="newComment" type="text" placeholder="Escreva um comentário" required :class="[fieldInputClass, 'sm:flex-1']" />
            <button type="submit" :disabled="sending || !newComment.trim()" class="btn-primary px-5 py-3 rounded-lg text-sm font-semibold disabled:opacity-50">Comentar</button>
          </form>

          <p v-if="shownComments.length === 0" class="mt-6 text-sm text-surface-500 dark:text-surface-400">Nenhum comentário ainda.</p>
          <ul v-else class="mt-6 space-y-5">
            <li v-for="c in shownComments" :key="c.id" class="flex gap-3">
              <span class="w-8 h-8 shrink-0 rounded-full overflow-hidden bg-surface-200 dark:bg-surface-800 text-[11px] font-semibold text-surface-700 dark:text-surface-200 flex items-center justify-center">
                <img v-if="authorAvatar(c)" :src="authorAvatar(c)!" alt="" class="w-full h-full object-cover" />
                <span v-else>{{ authorInitials(c) }}</span>
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-sm flex flex-wrap items-baseline gap-x-2">
                  <strong class="font-semibold text-surface-900 dark:text-surface-50">{{ authorName(c) }}</strong>
                  <span class="text-surface-500 dark:text-surface-400">{{ formatDate(c.created_at) }}</span>
                  <button
                    v-if="canDeleteComment(c)"
                    type="button"
                    class="text-xs text-surface-500 dark:text-surface-400 underline underline-offset-2 hover:text-red-700 dark:hover:text-red-400"
                    @click="deleteComment(c.id)"
                  >Excluir</button>
                </p>
                <p class="mt-0.5 text-[15px] text-surface-700 dark:text-surface-200 whitespace-pre-line break-words">{{ c.content }}</p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <div class="lg:col-span-5 space-y-12 min-w-0">
        <section v-if="isAgencyOwner">
          <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800 mb-4">Redator e cliente</h2>
          <PostPeopleTab :post="post" @updated="replacePost" />
        </section>

        <section>
          <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800 mb-4">Histórico</h2>
          <AuditTimeline :key="`${post.id}:${post.version}`" resource-type="post" :resource-id="post.id" />
        </section>
      </div>
    </div>

    <!-- Celular: decisão do cliente fixa embaixo, acima das abas -->
    <div
      v-if="showMobileDecision"
      class="lg:hidden fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-20 border-t border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900 px-4 py-3 grid grid-cols-3 gap-2"
    >
      <button type="button" class="btn-success py-2.5 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'approve')">Aprovar</button>
      <button type="button" class="btn-secondary py-2.5 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'request_changes')">Alterar</button>
      <button type="button" class="btn-danger py-2.5 rounded-lg text-sm font-semibold" @click="openApprovalModal(post, 'deny')">Reprovar</button>
    </div>

    <PublishDialog v-model:post="publishTarget" :initial-mode="publishMode" />
  </article>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PostGallery from './PostGallery.vue'
import UserChip from '../UserChip.vue'
import PostPublishActions from '../PostPublishActions.vue'
import PublishDialog from '../PublishDialog.vue'
import PostPeopleTab from '../PostPeopleTab.vue'
import AuditTimeline from '../AuditTimeline.vue'
import { fieldInputClass } from '@/components/auth/fieldClass'
import { useAuth } from '@/composables/useAuth'
import { usePosts } from '@/composables/usePosts'
import { useModals } from '@/composables/useModals'
import { useDialog } from '@/composables/useDialog'
import { useToast } from '@/composables/useToast'
import { useMediaCache } from '@/composables/useMediaCache'
import { usePostDuplication } from '@/composables/usePostDuplication'
import { postStatusLine } from '@/utils/postStatusLine'
import { PUBLISH_ERROR_MESSAGES, formatScheduled } from '@/utils/publish'
import { POST_FORMAT_LABELS, formatIssue } from '@/utils/postFormat'
import type { CommentItem, PostItem } from '@/types/api'
import { ChevronRight, ExternalLink } from '@lucide/vue'

const props = defineProps<{
  post: PostItem
  backHref: string
  backLabel: string
}>()
const emit = defineEmits<{ back: [] }>()

const { currentUser, userAvatarUrl } = useAuth()
const { comments, fetchComments, addComment, removeComment, updateStatus, deletePost, replacePost } = usePosts()
const { openApprovalModal, openEditPostModal } = useModals()
const { confirmDialog } = useDialog()
const { showToast } = useToast()
const { getAvatarUrl, loadAvatar } = useMediaCache()
const { duplicateAsDraft } = usePostDuplication()

const busy = ref(false)

// RN-15/RN-18: só a agência dona do post e o redator autor manipulam o post
const isAgencyOwner = computed(() => currentUser.value?.type === 'agency' && props.post.agency_id === currentUser.value.id)
const isWriterOwner = computed(() => currentUser.value?.type === 'writer' && props.post.writer_id === currentUser.value.id)
const canManage = computed(() => isAgencyOwner.value || isWriterOwner.value)
// Só redatores criam posts (RN-14), então só eles duplicam
const isWriter = computed(() => currentUser.value?.type === 'writer')
const isClientReviewer = computed(() => currentUser.value?.type === 'client' && props.post.status === 'review')
const showMobileDecision = isClientReviewer

const isFinal = computed(() => props.post.status === 'denied' || props.post.status === 'published')
// Agendado e Publicando estão travados (o que vai ao ar é o que foi aprovado)
const isLocked = computed(() => props.post.status === 'scheduled' || props.post.status === 'publishing')
const canEdit = computed(() => canManage.value && !isFinal.value && !isLocked.value)
const canReturnToDraft = computed(() => canManage.value && ['review', 'approved', 'changes_requested'].includes(props.post.status))
// Publicado é registro; Agendado e Publicando estão travados
const canDelete = computed(() => {
  if (isAgencyOwner.value) return !['published', 'scheduled', 'publishing'].includes(props.post.status)
  return isWriterOwner.value && !isFinal.value && !isLocked.value
})
const secondaryActions = computed(() => canEdit.value || canReturnToDraft.value || isWriter.value || canDelete.value)

const status = computed(() => postStatusLine(props.post, currentUser.value?.type))
const clientName = computed(() => props.post.client?.name ?? props.post.published_client_name ?? '')

const formatLabel = computed(() => {
  if (props.post.format === 'reels') return 'Reels'
  const n = props.post.medias.length
  if (n > 1) return `${POST_FORMAT_LABELS[props.post.format] ?? 'Carrossel'} com ${n} mídias`
  return POST_FORMAT_LABELS[props.post.format] ?? 'Post'
})

const publishNote = computed(() => {
  const post = props.post
  if (post.status === 'approved' && post.publish_error) return PUBLISH_ERROR_MESSAGES[post.publish_error]
  if (post.publish_warning === 'caption_not_attached') return 'Publicado, mas o Instagram não anexou a legenda. Edite a legenda direto no Instagram.'
  return ''
})

// Frase de apoio quando quem vê não tem ação a tomar
const statusHint = computed(() => {
  const isClient = currentUser.value?.type === 'client'
  switch (props.post.status) {
    case 'review': return 'O cliente ainda não decidiu.'
    case 'changes_requested': return isClient ? 'A equipe está ajustando este post. Ele volta para você aprovar quando for reenviado.' : ''
    case 'approved': return isClient ? 'A equipe vai publicar ou agendar.' : ''
    case 'scheduled':
      return props.post.scheduled_for ? `Agendado para ${formatScheduled(props.post.scheduled_for)}. Ele sai sozinho no horário.` : 'Agendado no Instagram.'
    default: return ''
  }
})

function onBack(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  emit('back')
}

async function sendToReview() {
  const post = props.post
  if (post.medias.length === 0) {
    showToast('O post precisa de pelo menos 1 mídia anexada para entrar em revisão!', 'error')
    return
  }
  const issue = formatIssue(post.format, post.medias.map(pm => pm.media.media_type))
  if (issue) {
    showToast(issue, 'error')
    return
  }
  busy.value = true
  try {
    await updateStatus(post.id, 'review', post.version)
  } catch {
    // erro já exibido via toast
  } finally {
    busy.value = false
  }
}

async function returnToDraft() {
  const post = props.post
  const from = post.status === 'review' ? 'revisão' : post.status === 'approved' ? 'aprovado' : 'alteração solicitada'
  const ok = await confirmDialog({
    title: 'Voltar para rascunho',
    message: `O post "${post.title}" sairá de ${from} e voltará para rascunho.`,
    confirmLabel: 'Voltar para rascunho'
  })
  if (!ok) return
  busy.value = true
  try {
    await updateStatus(post.id, 'draft', post.version)
  } catch {
    // erro já exibido via toast
  } finally {
    busy.value = false
  }
}

async function handleDelete() {
  const ok = await confirmDialog({ title: 'Excluir post', message: `Deseja realmente excluir o post "${props.post.title}"?`, confirmLabel: 'Excluir', danger: true })
  if (!ok) return
  try {
    await deletePost(props.post.id)
    emit('back')
  } catch {
    // erro já exibido via toast
  }
}

// Publicar agora ou agendar (diálogo próprio da página)
const publishTarget = ref<PostItem | null>(null)
const publishMode = ref<'now' | 'schedule'>('now')
function openPublish(post: PostItem, mode: 'now' | 'schedule') {
  publishMode.value = mode
  publishTarget.value = post
}

// Comentários: a lista completa vem de GET /posts/{id}/comments; até chegar, usa a que veio no post
const commentsLoadedFor = ref<string | null>(null)
watch(() => props.post.id, (id) => {
  commentsLoadedFor.value = null
  fetchComments(id).then(() => { commentsLoadedFor.value = id }).catch(() => {})
}, { immediate: true })

const shownComments = computed<CommentItem[]>(() => {
  const list = commentsLoadedFor.value === props.post.id ? comments.value : props.post.comments
  return [...list].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
})

// Baixa (uma vez, via cache) a foto de perfil de cada autor
watch(shownComments, (list) => {
  new Set(list.map(c => c.author?.avatar_url).filter((p): p is string => !!p)).forEach(p => loadAvatar(p))
}, { immediate: true })

const newComment = ref('')
const sending = ref(false)
async function sendComment() {
  const text = newComment.value.trim()
  if (!text) return
  sending.value = true
  try {
    await addComment(props.post.id, text)
    newComment.value = ''
  } catch {
    // erro já exibido via toast
  } finally {
    sending.value = false
  }
}

async function deleteComment(commentId: string) {
  const ok = await confirmDialog({ title: 'Remover comentário', message: 'Deseja realmente remover este comentário?', confirmLabel: 'Remover', danger: true })
  if (!ok) return
  await removeComment(props.post.id, commentId).catch(() => {})
}

function isOwn(c: CommentItem) {
  return !!currentUser.value && currentUser.value.id === c.author_id
}
function canDeleteComment(c: CommentItem) {
  return currentUser.value?.type === 'agency' || isOwn(c)
}
// author é null quando a conta foi desativada ou excluída
function authorName(c: CommentItem): string {
  if (c.author === null) return 'Usuário removido'
  if (!c.author) return isOwn(c) ? 'Você' : 'Usuário'
  return isOwn(c) ? `${c.author.name} (você)` : c.author.name
}
function authorInitials(c: CommentItem): string {
  if (!c.author) return '?'
  return c.author.name.split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase()
}
function authorAvatar(c: CommentItem): string | null {
  if (isOwn(c) && userAvatarUrl.value) return userAvatarUrl.value
  return getAvatarUrl(c.author?.avatar_url) || null
}
function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>
