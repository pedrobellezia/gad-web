<template>
  <DashboardShell v-model="currentSection" :items="navItems">
    <!-- Biblioteca -->
    <section v-if="currentSection === 'gallery'">
      <PageHeader title="Biblioteca" description="Suba as artes e os vídeos. O redator escolhe as mídias daqui para montar os posts.">
        <template #actions>
          <DesignerRulesHelp />
          <button v-if="linkedAgency" @click="openUploadMediaModal" class="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
            <Upload class="w-4 h-4" />Enviar mídias
          </button>
        </template>
      </PageHeader>

      <!-- Sem agência: não há biblioteca para onde enviar -->
      <div v-if="agencyChecked && !linkedAgency" class="max-w-xl">
        <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">Entre numa agência para começar</h2>
        <p class="mt-1 mb-6 text-sm text-surface-600 dark:text-surface-400">As mídias vão para a biblioteca de uma agência. Use o código de convite que ela te mandou.</p>
        <AgencyLinkForm v-model="tokenInput" :linking="linking" @submit="handleLinkAgency" />
      </div>

      <p v-else-if="loadingMedias && medias.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">
        Carregando mídias...
      </p>

      <div v-else-if="medias.length === 0" class="py-16 text-center">
        <p class="font-display text-xl font-bold text-surface-900 dark:text-surface-50">A biblioteca está vazia</p>
        <p class="mt-2 mb-6 text-sm text-surface-600 dark:text-surface-400">Envie as primeiras artes ou vídeos para a agência.</p>
        <button @click="openUploadMediaModal" class="btn-primary px-5 py-2.5 rounded-lg text-sm font-semibold">
          Enviar mídias
        </button>
      </div>

      <!-- Mesma grade da biblioteca da agência; o designer edita só as próprias mídias -->
      <template v-else>
        <div role="radiogroup" aria-label="De quem são as mídias" class="inline-flex mb-6 rounded-lg border border-surface-300 dark:border-surface-700 p-0.5 text-sm">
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
            {{ opt.label }} <span class="tabular-nums opacity-70">{{ opt.value === 'mine' ? myMedias.length : medias.length }}</span>
          </button>
        </div>

        <MediaLibraryGrid
          :medias="visibleMedias"
          :empty-text="ownerFilter === 'mine' ? 'Você ainda não enviou mídias.' : 'Nenhuma mídia enviada ainda para esta agência.'"
        >
          <template #actions="{ media }">
            <button
              v-if="isMine(media)"
              type="button"
              @click="openMediaDetailModal(media)"
              class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <Edit class="w-3.5 h-3.5" />Editar
            </button>
            <button
              v-else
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
      </template>
    </section>

    <!-- Conta: agência e perfil -->
    <section v-else-if="currentSection === 'account'">
      <PageHeader title="Conta" description="Sua agência, seus dados e a segurança do acesso." />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mb-4">Agência</h2>
      <LinkedAgencyOverview v-if="linkedAgency" :agency="linkedAgency" :show-clients="true" :unlinking="unlinking" @unlink="handleUnlink" />
      <AgencyLinkForm v-else v-model="tokenInput" :linking="linking" @submit="handleLinkAgency" />

      <h2 class="font-display text-lg font-bold text-surface-900 dark:text-surface-50 mt-14 mb-6 pt-10 border-t border-surface-200 dark:border-surface-800">Perfil</h2>
      <AccountSettings
        v-model:name="profileName"
        :email="user?.email ?? ''"
        :saving="savingProfile"
        :can-save="profileName.trim() !== '' && profileName !== user?.name"
        @save="handleSaveProfile"
        @deactivate="handleDeactivateAccount"
      />
    </section>
  </DashboardShell>

  <!-- Modais -->
  <UploadMediaModal />
  <MediaDetailModal />
</template>

<script setup lang="ts">
import DesignerRulesHelp from '@/components/DesignerRulesHelp.vue'
import { useDialog } from '@/composables/useDialog'
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useDashboardSection } from '@/composables/useDashboardSection'
import { useMedia } from '@/composables/useMedia'
import { useModals } from '@/composables/useModals'
import { useToast } from '@/composables/useToast'
import { agencyApi } from '@/api/agency'
import { meApi } from '@/api/me'
import type { AgencyPublic, MediaItem } from '@/types/api'
import UploadMediaModal from '@/components/UploadMediaModal.vue'
import DashboardShell from '@/components/DashboardShell.vue'
import PageHeader from '@/components/PageHeader.vue'
import AgencyLinkForm from '@/components/AgencyLinkForm.vue'
import AccountSettings from '@/components/AccountSettings.vue'
import LinkedAgencyOverview from '@/components/LinkedAgencyOverview.vue'
import MediaDetailModal from '@/components/MediaDetailModal.vue'
import MediaLibraryGrid from '@/components/MediaLibraryGrid.vue'
import { Image, User, Upload, Edit, Menu } from '@lucide/vue'

const { confirmDialog } = useDialog()
const { user, logout, fetchProfile } = useAuth()
const { medias, isLoading: loadingMedias, fetchMedias } = useMedia()

// A API lista a biblioteca inteira da agência; o designer edita só as próprias mídias
type OwnerFilter = 'mine' | 'all'
const ownerFilter = ref<OwnerFilter>('mine')
const ownerOptions: { value: OwnerFilter; label: string }[] = [
  { value: 'mine', label: 'Minhas mídias' },
  { value: 'all', label: 'Todas da agência' }
]

function isMine(media: MediaItem): boolean {
  return !!user.value && media.designer_id === user.value.id
}

const myMedias = computed(() => medias.value.filter(isMine))
const visibleMedias = computed(() => (ownerFilter.value === 'mine' ? myMedias.value : medias.value))
const { openUploadMediaModal, openMediaDetailModal } = useModals()
const { showToast } = useToast()

const currentSection = useDashboardSection(['gallery', 'account'] as const, 'gallery')

const navItems = [
  { key: 'gallery' as const, label: 'Biblioteca', icon: Image },
  { key: 'account' as const, label: 'Conta', icon: User }
]
const profileName = ref('')
const linkedAgency = ref<AgencyPublic | null>(null)
const tokenInput = ref('')
const linking = ref(false)
const unlinking = ref(false)
const savingProfile = ref(false)
// Evita mostrar o aviso de "sem agência" antes de a consulta terminar
const agencyChecked = ref(false)

onMounted(async () => {
  await fetchProfile()
  if (user.value) {
    profileName.value = user.value.name
  }
  fetchMedias()
  loadAgencyInfo()
})

async function loadAgencyInfo() {
  try {
    linkedAgency.value = await agencyApi.getMyAgency()
  } catch {
    linkedAgency.value = null
  } finally {
    agencyChecked.value = true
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
    showToast('Perfil atualizado!', 'success')
  } catch (err: any) {
    showToast(err.message || 'Erro ao atualizar perfil', 'error')
  } finally {
    savingProfile.value = false
  }
}

async function handleDeactivateAccount() {
  if (!(await confirmDialog({ title: 'Desativar conta', message: 'Tem certeza absoluta que deseja desativar sua conta? Você será deslogado imediatamente.', confirmLabel: 'Desativar', danger: true }))) return
  try {
    await meApi.deactivateAccount()
    showToast('Conta desativada com sucesso.', 'info')
    logout()
  } catch (err: any) {
    showToast(err.message || 'Erro ao desativar conta', 'error')
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR')
  } catch {
    return iso
  }
}
</script>