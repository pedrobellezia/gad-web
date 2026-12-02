<template>
  <div class="relative">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :minlength="minlength"
      :aria-describedby="describedby"
      required
      :class="[fieldInputClass, 'pr-12']"
    />
    <button
      type="button"
      class="absolute inset-y-0 right-0 px-3.5 flex items-center text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 rounded-r-lg focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
      :aria-label="visible ? 'Esconder senha' : 'Mostrar senha'"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <EyeOff v-if="visible" class="w-[18px] h-[18px]" />
      <Eye v-else class="w-[18px] h-[18px]" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff } from '@lucide/vue'
import { fieldInputClass } from './fieldClass'

defineProps<{
  id: string
  autocomplete: 'current-password' | 'new-password'
  minlength?: number
  describedby?: string
}>()

const model = defineModel<string>({ required: true })
const visible = ref(false)
</script>
