<template>
  <DashboardShell v-model="currentSection" :items="navItems">
    <PostRouteView :posts="posts" :back-label="currentSection === 'history' ? 'Histórico' : 'Para aprovar'">
    <!-- Para aprovar -->
    <section v-if="currentSection === 'posts'">
      <PageHeader
        title="Para aprovar"
        :description="pendingReviewCount > 0
          ? `${pendingReviewCount} ${pendingReviewCount === 1 ? 'post espera' : 'posts esperam'} a sua decisão. Abra o post para aprovar, pedir alteração ou reprovar.`
          : 'Quando a agência mandar um post para você revisar, ele aparece aqui.'"
      >
        <template #actions>
          <button
            @click="() => fetchPosts()"
            class="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
          >
            <RefreshCw :class="['w-4 h-4', { 'animate-spin': isLoading }]" />
            Atualizar
          </button>
        </template>
      </PageHeader>

      <p v-if="isLoading && pendingReviewPosts.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
        Carregando posts...
      </p>

      <div v-else-if="pendingReviewPosts.length === 0" class="py-16 text-center">
        <p class="font-display text-xl font-bold text-surface-900 dark:text-surface-50">Nada para aprovar agora</p>
        <p class="mt-2 text-sm text-surface-600 dark:text-surface-400">
          Os posts que você já decidiu estão no
          <button type="button" class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2" @click="currentSection = 'history'">histórico</button>.
        </p>
      </div>

      <ul v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        <li v-for="post in pendingReviewPosts" :key="post.id">
          <PostTile :post="post" :href="postHref(post)" @open="openPostPage" />
        </li>
      </ul>

      <!-- Pedidos de alteração em andamento: a equipe está ajustando -->
      <div v-if="changesRequestedPosts.length > 0" class="mt-14 pt-10 border-t border-surface-200 dark:border-surface-800">
        <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">Esperando ajustes</h2>
        <p class="mt-1 mb-6 text-sm text-surface-600 dark:text-surface-400">Você pediu alteração nestes posts. Quando a equipe reenviar, eles voltam para cima para você aprovar.</p>
        <ul class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          <li v-for="post in changesRequestedPosts" :key="post.id">
            <PostTile :post="post" :href="postHref(post)" @open="openPostPage" />
          </li>
        </ul>
      </div>
    </section>

    <!-- Histórico -->
    <section v-else-if="currentSection === 'history'">
      <PageHeader title="Histórico" description="Posts que você já aprovou ou reprovou, e os que já foram publicados." />

      <p v-if="historyPosts.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
        Nenhum post no histórico ainda.
      </p>

      <ul v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        <li v-for="post in historyPosts" :key="post.id">
          <PostTile :post="post" :href="postHref(post)" @open="openPostPage" />
        </li>
      </ul>
    </section>

    <!-- Instagram -->
    <section v-else-if="currentSection === 'instagram'">
      <PageHeader title="Instagram" description="A conta onde a agência publica os posts que você aprova." />

      <p v-if="instagramLoading && !instagramLoaded" class="text-sm text-surface-500 dark:text-surface-400">Carregando...</p>
      <div v-else-if="instagramAccount" class="space-y-14">
      <InstagramProfile
        class="max-w-2xl"
        :account="instagramAccount"
        :busy="instagramBusy"
        :refreshing="instagramRefreshing"
        @refresh="handleInstagramRefresh"
        @disconnect="handleInstagramDisconnect"
        @reconnect="handleInstagramConnect"
      />
      <section v-if="user">
        <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 mb-5">Métricas</h2>
        <ClientInsights :client-id="user.id" />
      </section>
      </div>
      <InstagramConnect v-else-if="isPremium" class="max-w-2xl" :busy="instagramBusy" @connect="handleInstagramConnect" />
      <div v-else class="max-w-2xl border-l-2 border-brand-500 pl-4">
        <h2 class="font-semibold text-surface-900 dark:text-surface-50">Disponível no plano premium</h2>
        <p class="mt-1 text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
          Com o Instagram conectado, a agência publica no seu perfil os posts que você aprovar. Fale com a sua agência para ativar.
        </p>
      </div>
    </section>

    <!-- Conta: agência e perfil -->
    <section v-else-if="currentSection === 'account'">
      <PageHeader title="Conta" description="Sua agência, seus dados e a segurança do acesso." />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mb-4">Agência</h2>
      <LinkedAgencyOverview v-if="linkedAgency" :agency="linkedAgency" :show-clients="false" :unlinking="unlinking" @unlink="handleUnlink" />
      <AgencyLinkForm
        v-else
        v-model="tokenInput"
        :linking="linking"
        description="Peça o código para a agência que cuida das suas redes. Com ele, ela consegue mandar os posts para você aprovar."
        @submit="handleLinkAgency"
      />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mt-14 mb-6 pt-10 border-t border-surface-200 dark:border-surface-800">Perfil</h2>
      <AccountSettings
        v-model:name="profileName"
        :email="user?.email ?? ''"
        name-label="Nome da empresa"
        :saving="savingProfile"
        :can-save="profileName.trim() !== '' && profileName !== user?.name"
        @save="handleSaveProfile"
        @deactivate="handleDeactivateAccount"
      />
    </section>
    </PostRouteView>
  </DashboardShell>

  <!-- Modais -->
  <ApprovalModal />
</template>

<script setup lang="ts">
import { useDialog } from '@/composables/useDialog'
import { ref, computed, onMounted, watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useDashboardSection } from '@/composables/useDashboardSection'
import { usePosts } from '@/composables/usePosts'
import { useAutoRefresh } from '@/composables/useAutoRefresh'
import { useToast } from '@/composables/useToast'
import { agencyApi } from '@/api/agency'
import { meApi } from '@/api/me'
import type { AgencyPublic } from '@/types/api'
import PostTile from '@/components/post/PostTile.vue'
import PostRouteView from '@/components/post/PostRouteView.vue'
import { useOpenPost } from '@/composables/useOpenPost'
import DashboardShell from '@/components/DashboardShell.vue'
import PageHeader from '@/components/PageHeader.vue'
import AgencyLinkForm from '@/components/AgencyLinkForm.vue'
import AccountSettings from '@/components/AccountSettings.vue'
import LinkedAgencyOverview from '@/components/LinkedAgencyOverview.vue'
import ApprovalModal from '@/components/ApprovalModal.vue'
import { CheckSquare, History, Camera, User, RefreshCw } from '@lucide/vue'
import InstagramProfile from '@/components/instagram/InstagramProfile.vue'
import ClientInsights from '@/components/instagram/ClientInsights.vue'
import InstagramConnect from '@/components/instagram/InstagramConnect.vue'
import { instagramApi, startInstagramConnect } from '@/api/instagram'
import type { InstagramAccount } from '@/types/api'

const { confirmDialog } = useDialog()
const { user, logout, fetchProfile, currentProfile } = useAuth()
// Premium vem do /me; é atualizado ao abrir a aba Instagram (a agência pode ter mudado)
const isPremium = computed(() => {
  const profile = currentProfile.value
  return !!profile && 'is_premium' in profile && !!profile.is_premium
})
const { posts, isLoading, fetchPosts, refreshPostsSilently } = usePosts()
const { postHref, openPostPage } = useOpenPost(posts)
useAutoRefresh(() => refreshPostsSilently())

const { showToast } = useToast()

const currentSection = useDashboardSection(['posts', 'history', 'instagram', 'account'] as const, 'posts')
const profileName = ref('')
const linkedAgency = ref<AgencyPublic | null>(null)
const tokenInput = ref('')
const linking = ref(false)
const unlinking = ref(false)
const savingProfile = ref(false)

const pendingReviewPosts = computed(() => {
  return posts.value.filter(p => p.status === 'review')
})

const pendingReviewCount = computed(() => pendingReviewPosts.value.length)

// O cliente continua vendo o post e pode comentar, mas só decide de novo quando a equipe reenviar
const changesRequestedPosts = computed(() => posts.value.filter(p => p.status === 'changes_requested'))

const navItems = computed(() => [
  { key: 'posts' as const, label: 'Para aprovar', shortLabel: 'Aprovar', icon: CheckSquare, badge: pendingReviewCount.value },
  { key: 'history' as const, label: 'Histórico', icon: History },
  { key: 'instagram' as const, label: 'Instagram', icon: Camera },
  { key: 'account' as const, label: 'Conta', icon: User }
])

const historyPosts = computed(() => {
  return posts.value.filter(p => !['review', 'draft', 'changes_requested'].includes(p.status))
})

onMounted(async () => {
  await fetchProfile()
  if (user.value) {
    profileName.value = user.value.name
  }
  fetchPosts()
  loadAgencyInfo()
})

// Instagram: carrega ao abrir a aba (a API atualiza o perfil se tiver mais de 1 hora)
const instagramAccount = ref<InstagramAccount | null>(null)
const instagramLoading = ref(false)
const instagramLoaded = ref(false)
const instagramBusy = ref(false)
const instagramRefreshing = ref(false)

async function loadInstagram() {
  instagramLoading.value = true
  try {
    const [account] = await Promise.all([instagramApi.getMine(), fetchProfile().catch(() => null)])
    instagramAccount.value = account
    instagramLoaded.value = true
  } catch (err: any) {
    showToast(err.message || 'Erro ao carregar o Instagram', 'error')
  } finally {
    instagramLoading.value = false
  }
}

watch(currentSection, (section) => {
  if (section === 'instagram') loadInstagram()
}, { immediate: true })

async function handleInstagramConnect() {
  instagramBusy.value = true
  try {
    await startInstagramConnect()
  } catch (err: any) {
    showToast(err.message || 'Não foi possível abrir o Instagram', 'error')
    instagramBusy.value = false
  }
}

async function handleInstagramRefresh() {
  instagramBusy.value = true
  instagramRefreshing.value = true
  try {
    instagramAccount.value = await instagramApi.refreshMine()
  } catch (err: any) {
    showToast(err.message || 'Erro ao atualizar o Instagram', 'error')
    loadInstagram()
  } finally {
    instagramBusy.value = false
    instagramRefreshing.value = false
  }
}

async function handleInstagramDisconnect() {
  const username = instagramAccount.value?.username
  const ok = await confirmDialog({
    title: 'Desconectar Instagram',
    message: `O GAD deixa de acessar @${username}. Posts já publicados continuam no Instagram. Você pode conectar de novo quando quiser.`,
    confirmLabel: 'Desconectar',
    danger: true
  })
  if (!ok) return
  instagramBusy.value = true
  try {
    await instagramApi.disconnect()
    instagramAccount.value = null
    showToast('Instagram desconectado', 'success')
  } catch (err: any) {
    showToast(err.message || 'Erro ao desconectar o Instagram', 'error')
  } finally {
    instagramBusy.value = false
  }
}

async function loadAgencyInfo() {
  try {
    linkedAgency.value = await agencyApi.getMyAgency()
  } catch {
    linkedAgency.value = null
  }
}

async function handleLinkAgency() {
  if (!tokenInput.value.trim()) return
  linking.value = true
  try {
    const res = await agencyApi.linkByToken(tokenInput.value.trim())
    showToast(res.details || 'Vinculado com sucesso!', 'success')
    tokenInput.value = ''
    await loadAgencyInfo()
    fetchPosts()
  } catch (err: any) {
    showToast(err.message || 'Erro ao vincular agência', 'error')
  } finally {
    linking.value = false
  }
}

async function handleUnlink() {
  if (!(await confirmDialog({ title: 'Desvincular da agência', message: 'Deseja realmente se desvincular desta agência?', confirmLabel: 'Desvincular', danger: true }))) return
  unlinking.value = true
  try {
    const res = await agencyApi.selfUnlink()
    showToast(res.details || 'Desvinculado com sucesso', 'success')
    linkedAgency.value = null
    fetchPosts()
  } catch (err: any) {
    showToast(err.message || 'Erro ao desvincular', 'error')
  } finally {
    unlinking.value = false
  }
}

async function handleSaveProfile() {
  if (!profileName.value.trim()) return
  savingProfile.value = true
  try {
    await meApi.updateProfile({ name: profileName.value.trim() })
    await fetchProfile()
    showToast('Perfil atualizado com sucesso!', 'success')
  } catch (err: any) {
    showToast(err.message || 'Erro ao atualizar perfil', 'error')
  } finally {
    savingProfile.value = false
  }
}

async function handleDeactivateAccount() {
  if (!(await confirmDialog({ title: 'Desativar conta', message: 'Tem certeza absoluta que deseja desativar sua conta? Você precisará de restauração para acessá-la novamente.', confirmLabel: 'Desativar', danger: true }))) return
  try {
    await meApi.deactivateAccount()
    showToast('Conta desativada com sucesso.', 'info')
    logout()
  } catch (err: any) {
    showToast(err.message || 'Erro ao desativar conta', 'error')
  }
}
</script>