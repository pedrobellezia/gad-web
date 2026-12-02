<template>
  <DashboardShell v-model="currentSection" :items="navItems">
    <PostRouteView :posts="posts" back-label="Posts">
    <!-- Posts -->
    <section v-if="currentSection === 'posts'">
      <PageHeader title="Posts" description="Monte os posts com as artes da biblioteca, mande para o cliente aprovar e publique no Instagram.">
        <template v-if="linkedAgency" #actions>
          <button @click="openCreatePostModal()" class="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
            <Plus class="w-4 h-4" />Novo post
          </button>
        </template>
      </PageHeader>

      <!-- Sem agência: não há clientes nem biblioteca, então não dá para criar posts -->
      <div v-if="agencyChecked && !linkedAgency" class="max-w-xl">
        <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">Entre numa agência para começar</h2>
        <p class="mt-1 mb-6 text-sm text-surface-600 dark:text-surface-400">Os posts são feitos para os clientes de uma agência. Use o código de convite que ela te mandou.</p>
        <AgencyLinkForm v-model="tokenInput" :linking="linking" @submit="handleLinkByToken" />
      </div>

      <template v-else-if="linkedAgency">
        <div class="flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <PostStatusSummary class="flex-1 min-w-0" :counts="visibleCounts" :total="ownerPosts.length" :active="statusFilter" @select="statusFilter = $event" />
          <div role="radiogroup" aria-label="De quem são os posts" class="inline-flex self-start sm:self-auto shrink-0 rounded-lg border border-surface-300 dark:border-surface-700 p-0.5 text-sm">
            <button
              v-for="opt in ownerOptions"
              :key="opt.value"
              type="button"
              role="radio"
              :aria-checked="ownerFilter === opt.value"
              @click="ownerFilter = opt.value"
              :class="[
                'px-3 py-1.5 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600',
                ownerFilter === opt.value
                  ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold'
                  : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <p v-if="ownerPosts.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
          {{ ownerFilter === 'mine' ? 'Você ainda não criou posts. Comece pelo botão "Novo post".' : 'A agência ainda não tem posts.' }}
        </p>

        <p v-else-if="visiblePosts.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
          Nenhum post com esse status.
        </p>

        <ul v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
          <li v-for="post in visiblePosts" :key="post.id">
          <PostTile :post="post" :href="postHref(post)" @open="openPostPage" />
        </li>
        </ul>
      </template>
    </section>

    <!-- Biblioteca da agência, só para consulta (edição fica com a agência e o designer) -->
    <section v-if="currentSection === 'medias'">
      <PageHeader title="Biblioteca" description="Artes e vídeos que os designers subiram. Escolha as mídias ao montar o post." />
      <MediaLibraryGrid
        :medias="medias"
        :empty-text="linkedAgency ? 'Nenhuma mídia enviada ainda para esta agência.' : 'Entre numa agência para ver a biblioteca.'"
      >
        <template #actions="{ media }">
          <button
            type="button"
            @click="openMediaDetailModal(media)"
            class="p-1.5 -mr-1 rounded-md text-surface-500 hover:text-surface-900 hover:bg-surface-200/70 dark:text-surface-400 dark:hover:text-surface-100 dark:hover:bg-surface-800 transition-colors shrink-0"
            title="Detalhes da mídia"
            aria-label="Detalhes da mídia"
          >
            <Menu class="w-4 h-4" />
          </button>
        </template>
      </MediaLibraryGrid>
    </section>

    <!-- Conta: agência e perfil -->
    <section v-if="currentSection === 'account'">
      <PageHeader title="Conta" description="Sua agência, seus dados e a segurança do acesso." />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mb-4">Agência</h2>
      <LinkedAgencyOverview v-if="linkedAgency" :agency="linkedAgency" :show-clients="true" can-view-instagram @unlink="handleSelfUnlink" />
      <AgencyLinkForm v-else v-model="tokenInput" :linking="linking" @submit="handleLinkByToken" />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mt-14 mb-6 pt-10 border-t border-surface-200 dark:border-surface-800">Perfil</h2>
      <AccountSettings
        v-model:name="profileName"
        v-model:email="profileEmail"
        email-editable
        @save="handleUpdateProfile"
        @deactivate="handleDeactivate"
      />
    </section>
    </PostRouteView>
  </DashboardShell>


  <!-- Modals -->
  <CreatePostModal />
  <EditPostModal />
  <MediaDetailModal />
</template>

<script setup lang="ts">
import { useDialog } from '@/composables/useDialog'
import { ref, computed, watch, onMounted } from 'vue'
import PostTile from '@/components/post/PostTile.vue'
import PostRouteView from '@/components/post/PostRouteView.vue'
import { useOpenPost } from '@/composables/useOpenPost'
import DashboardShell from '@/components/DashboardShell.vue'
import PageHeader from '@/components/PageHeader.vue'
import AgencyLinkForm from '@/components/AgencyLinkForm.vue'
import AccountSettings from '@/components/AccountSettings.vue'
import LinkedAgencyOverview from '@/components/LinkedAgencyOverview.vue'
import CreatePostModal from '@/components/CreatePostModal.vue'
import EditPostModal from '@/components/EditPostModal.vue'
import { useAuth } from '@/composables/useAuth'
import { useDashboardSection } from '@/composables/useDashboardSection'
import { usePosts } from '@/composables/usePosts'
import { useAutoRefresh } from '@/composables/useAutoRefresh'
import { usePublishingRefresh } from '@/composables/usePublishingRefresh'
import { useAgencyMembers } from '@/composables/useAgencyMembers'
import { useModals } from '@/composables/useModals'
import { meApi } from '@/api/me'
import { useToast } from '@/composables/useToast'
import type { PostItem, PostStatus } from '@/types/api'
import { FileText, User, Plus, Image, Menu } from '@lucide/vue'
import MediaLibraryGrid from '@/components/MediaLibraryGrid.vue'
import MediaDetailModal from '@/components/MediaDetailModal.vue'
import { useMedia } from '@/composables/useMedia'
import PostStatusSummary from '@/components/PostStatusSummary.vue'
import { countByStatus } from '@/utils/postStatus'

const { confirmDialog } = useDialog()
const currentSection = useDashboardSection(['posts', 'medias', 'account'] as const, 'posts')

const navItems = [
  { key: 'posts' as const, label: 'Posts', icon: FileText },
  { key: 'medias' as const, label: 'Biblioteca', icon: Image },
  { key: 'account' as const, label: 'Conta', icon: User }
]

const { currentUser, logout, fetchProfile } = useAuth()
const { posts, fetchPosts, refreshPostsSilently } = usePosts()
const { postHref, openPostPage } = useOpenPost(posts)
const { medias, fetchMedias } = useMedia()

// Biblioteca de mídias da agência (só consulta): carrega ao abrir a seção,
// inclusive quando a página é recarregada já nela (?aba=medias)
useAutoRefresh(() => refreshPostsSilently())
usePublishingRefresh(posts, () => refreshPostsSilently())
const { linkedAgency, fetchMyAgency, linkWithToken, selfUnlink } = useAgencyMembers()
watch(
  () => currentSection.value === 'medias' && !!linkedAgency.value,
  (shouldLoad) => { if (shouldLoad) fetchMedias().catch(() => {}) },
  { immediate: true }
)
const { openCreatePostModal, openMediaDetailModal } = useModals()
const { showToast } = useToast()

const profileName = ref('')
const profileEmail = ref('')
const tokenInput = ref('')
const linking = ref(false)
// Evita mostrar o aviso de "sem agência" antes de a consulta terminar
const agencyChecked = ref(false)

onMounted(async () => {
  await Promise.all([
    fetchProfile().catch(() => {}),
    fetchPosts().catch(() => {}),
    fetchMyAgency().catch(() => {}).finally(() => { agencyChecked.value = true })
  ])
  if (currentUser.value) {
    profileName.value = currentUser.value.name
    profileEmail.value = currentUser.value.email
  }
})

async function handleLinkByToken() {
  if (!tokenInput.value.trim()) return
  linking.value = true
  try {
    await linkWithToken(tokenInput.value.trim())
    tokenInput.value = ''
    await fetchPosts()
  } catch {} finally {
    linking.value = false
  }
}

async function handleSelfUnlink() {
  if (!(await confirmDialog({ title: 'Desvincular da agência', message: 'Deseja realmente se desvincular da agência?', confirmLabel: 'Desvincular', danger: true }))) return
  await selfUnlink()
  await fetchPosts()
}

async function handleUpdateProfile() {
  try {
    await meApi.updateProfile({
      name: profileName.value.trim(),
      email: profileEmail.value.trim()
    })
    await fetchProfile()
    showToast('Perfil atualizado com sucesso!', 'success')
  } catch (err: any) {
    showToast(err.message || 'Erro ao atualizar perfil', 'error')
  }
}

async function handleDeactivate() {
  if (!(await confirmDialog({ title: 'Desativar conta', message: 'Tem certeza de que deseja desativar sua conta?', confirmLabel: 'Desativar', danger: true }))) return
  try {
    await meApi.deactivateAccount()
    logout(false)
    showToast('Conta desativada com sucesso.', 'info')
  } catch (err: any) {
    showToast(err.message || 'Erro ao desativar conta', 'error')
  }
}

function isMyPost(post: PostItem): boolean {
  return !!currentUser.value && post.writer_id === currentUser.value.id
}

// Mini dashboard: contagem dos posts de autoria do redator e filtros da lista
type StatusFilter = 'all' | PostStatus
type OwnerFilter = 'mine' | 'all'

const statusFilter = ref<StatusFilter>('all')
const ownerFilter = ref<OwnerFilter>('mine')

const ownerOptions: { value: OwnerFilter; label: string }[] = [
  { value: 'mine', label: 'Meus posts' },
  { value: 'all', label: 'Todos da agência' }
]


const myPosts = computed(() => posts.value.filter(isMyPost))

// A contagem por status acompanha o filtro de dono (meus posts ou todos da agência)
const ownerPosts = computed(() => ownerFilter.value === 'mine' ? myPosts.value : posts.value)
const visibleCounts = computed(() => countByStatus(ownerPosts.value))

const visiblePosts = computed(() => {
  const base = ownerPosts.value
  return statusFilter.value === 'all' ? base : base.filter(p => p.status === statusFilter.value)
})
</script>