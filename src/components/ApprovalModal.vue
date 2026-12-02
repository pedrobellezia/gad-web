<template>
  <div
    v-if="approvalModalOpen && selectedPostForApproval"
    class="fixed inset-0 bg-navy-950/60 flex items-end sm:items-center justify-center z-50 sm:p-4"
    @keydown.esc="close"
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-title"
      class="bg-surface-50 dark:bg-surface-800 rounded-t-xl sm:rounded-xl p-6 w-full sm:max-w-md fade-in shadow-[0_24px_60px_-20px_rgba(10,13,20,0.45)] border border-surface-200 dark:border-surface-700/80"
    >
      <h3 id="approval-title" class="font-display text-xl font-bold text-surface-900 dark:text-surface-50">{{ copy.title }}</h3>
      <p class="mt-1 text-sm text-surface-600 dark:text-surface-400">{{ selectedPostForApproval.title }}</p>

      <form class="mt-5" @submit.prevent="submit">
        <label for="approval-comment" class="block text-sm font-semibold text-surface-900 dark:text-surface-50">
          {{ copy.label }}
        </label>
        <p v-if="copy.hint" id="approval-comment-hint" class="mt-0.5 text-sm text-surface-600 dark:text-surface-400">{{ copy.hint }}</p>
        <textarea
          id="approval-comment"
          ref="textareaRef"
          v-model="comment"
          rows="4"
          :required="commentRequired"
          :aria-describedby="copy.hint ? 'approval-comment-hint' : undefined"
          :placeholder="copy.placeholder"
          :class="[fieldInputClass, 'mt-2 resize-y']"
        ></textarea>

        <div class="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button type="button" @click="close" class="btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold">
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isLoading || (commentRequired && !comment.trim())"
            :class="[copy.buttonClass, 'px-4 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50']"
          >
            {{ isLoading ? 'Enviando...' : copy.confirm }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useModals } from '@/composables/useModals'
import { usePosts } from '@/composables/usePosts'
import { fieldInputClass } from '@/components/auth/fieldClass'

const { approvalModalOpen, selectedPostForApproval, currentApprovalAction, closeApprovalModal } = useModals()
const { updateStatus, addComment, requestChanges } = usePosts()

const comment = ref('')
const isLoading = ref(false)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

// Reprovar e solicitar alteração precisam explicar o motivo
const commentRequired = computed(() => currentApprovalAction.value !== 'approve')

const copy = computed(() => {
  switch (currentApprovalAction.value) {
    case 'request_changes':
      return {
        title: 'Solicitar alteração',
        label: 'O que você quer que seja alterado?',
        hint: 'A equipe ajusta o post e manda de novo para você aprovar.',
        placeholder: 'Ex: trocar a foto da capa e corrigir o horário na legenda',
        confirm: 'Enviar pedido',
        buttonClass: 'btn-primary'
      }
    case 'deny':
      return {
        title: 'Reprovar post',
        label: 'Por que este post foi reprovado?',
        hint: 'O post reprovado não volta para aprovação. Se quiser só uma mudança, use "Solicitar alteração".',
        placeholder: 'Explique o motivo',
        confirm: 'Reprovar',
        buttonClass: 'bg-red-600 hover:bg-red-700 text-white transition-colors'
      }
    default:
      return {
        title: 'Aprovar post',
        label: 'Comentário (opcional)',
        hint: '',
        placeholder: 'Algum recado para a equipe?',
        confirm: 'Aprovar',
        buttonClass: 'btn-success'
      }
  }
})

watch(approvalModalOpen, async (open) => {
  if (!open) return
  comment.value = ''
  await nextTick()
  textareaRef.value?.focus()
})

function close() {
  if (isLoading.value) return
  closeApprovalModal()
  comment.value = ''
}

async function submit() {
  const post = selectedPostForApproval.value
  if (!post) return
  const text = comment.value.trim()
  if (commentRequired.value && !text) return

  isLoading.value = true
  try {
    if (currentApprovalAction.value === 'request_changes') {
      await requestChanges(post, text)
    } else {
      await updateStatus(post.id, currentApprovalAction.value === 'approve' ? 'approved' : 'denied', post.version)
      if (text) await addComment(post.id, text)
    }
    closeApprovalModal()
    comment.value = ''
  } catch {
    // erro já exibido via toast
  } finally {
    isLoading.value = false
  }
}
</script>
