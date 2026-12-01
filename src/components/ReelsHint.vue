<template>
  <div class="text-xs text-surface-600 dark:text-surface-300 border-l-2 border-amber-400 dark:border-amber-500/70 pl-3 py-1">
    <p>
      Um vídeo sozinho é publicado no Instagram como Reels, e não pode ir para revisão como Post.
    </p>
    <p class="mt-1 flex flex-wrap gap-x-3">
      <button
        type="button"
        @click="emit('convert')"
        class="font-medium text-brand-600 dark:text-brand-300 hover:underline"
      >
        Transformar em Reels
      </button>
      <button
        type="button"
        @click="expanded = !expanded"
        :aria-expanded="expanded"
        class="text-surface-500 dark:text-surface-400 hover:underline"
      >
        {{ expanded ? 'Mostrar menos' : 'Saiba mais' }}
      </button>
    </p>
    <p v-if="expanded" class="mt-2 leading-relaxed text-surface-500 dark:text-surface-400">
      Desde 2022 o Instagram não tem mais "vídeo de feed": todo vídeo postado sozinho vira Reels.
      Para quem segue a conta, ele aparece no feed e no grid do perfil como qualquer post. A diferença
      é que também fica na aba Reels e pode ser recomendado para quem ainda não segue a conta.
      Para publicar o vídeo junto com outras mídias, adicione mais itens e ele vira um carrossel.
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ convert: [] }>()
const expanded = ref(false)
</script>
