<template>
  <div class="flex-1 flex flex-col min-h-screen bg-surface-50 dark:bg-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <Navbar />

    <header class="w-full px-6 pt-14 pb-10 md:pt-20 md:pb-14 border-b border-surface-200 dark:border-surface-800">
      <div class="max-w-6xl mx-auto">
        <h1 class="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] text-surface-900 dark:text-surface-50">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="mt-4 text-lg text-surface-600 dark:text-surface-300 max-w-2xl leading-relaxed">{{ subtitle }}</p>
        <p class="mt-5 text-sm text-surface-500 dark:text-surface-400">Atualizado em {{ company.updatedAt }}</p>
      </div>
    </header>

    <main class="flex-1 w-full max-w-6xl mx-auto px-6 py-10 md:py-14 grid lg:grid-cols-12 gap-10">
      <!-- Índice -->
      <aside class="lg:col-span-3">
        <details class="lg:hidden group border-y border-surface-200 dark:border-surface-800">
          <summary class="flex items-center justify-between py-3 cursor-pointer select-none text-sm font-semibold text-surface-800 dark:text-surface-100 list-none">
            Nesta página
            <ChevronDown class="w-4 h-4 text-surface-500 transition-transform group-open:rotate-180" />
          </summary>
          <nav class="pb-3">
            <a v-for="(s, i) in sections" :key="s.id" :href="`#${s.id}`" :class="tocItemClass(s.id)" @click.prevent="goTo(s.id)">
              <span class="tabular-nums w-6 shrink-0">{{ i + 1 }}.</span>{{ s.title }}
            </a>
          </nav>
        </details>

        <nav class="hidden lg:block sticky top-24">
          <p class="mb-3 text-sm font-semibold text-surface-900 dark:text-surface-50">Nesta página</p>
          <div class="border-l border-surface-200 dark:border-surface-800">
            <a v-for="(s, i) in sections" :key="s.id" :href="`#${s.id}`" :class="tocItemClass(s.id)" @click.prevent="goTo(s.id)">
              <span class="tabular-nums w-6 shrink-0">{{ i + 1 }}.</span>{{ s.title }}
            </a>
          </div>
        </nav>
      </aside>

      <!-- Conteúdo -->
      <div class="lg:col-span-9 min-w-0">
        <article class="max-w-[70ch] space-y-10">
          <slot />

          <!-- Identificação do controlador -->
          <div class="pt-8 border-t border-surface-200 dark:border-surface-800 text-sm leading-relaxed text-surface-500 dark:text-surface-400 space-y-2">
            <p>
              A plataforma {{ company.productName }} é mantida por {{ company.responsible }}, em {{ company.city }}.
              Contato: <a :href="`mailto:${company.email}`" class="underline underline-offset-2 hover:text-brand-700 dark:hover:text-brand-300">{{ company.email }}</a>.
            </p>
            <p v-if="company.cnpj">{{ company.legalName }}, CNPJ {{ company.cnpj }}.</p>
            <p v-else>
              A empresa {{ company.legalName }} está em processo de constituição. Assim que o CNPJ for emitido, ela passará a constar como responsável e este documento será atualizado.
            </p>
          </div>

          <nav class="pt-8 border-t border-surface-200 dark:border-surface-800 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <router-link
              v-for="link in otherPages"
              :key="link.to"
              :to="link.to"
              class="font-semibold text-brand-700 dark:text-brand-300 underline underline-offset-2 decoration-brand-300 dark:decoration-brand-500/60 hover:decoration-current"
            >
              {{ link.label }}
            </router-link>
            <router-link to="/" class="text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100 sm:ml-auto">
              Voltar para a página inicial
            </router-link>
          </nav>
        </article>
      </div>
    </main>

    <Footer />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown } from '@lucide/vue'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { company } from '@/legal/company'

const props = defineProps<{
  title: string
  subtitle?: string
  sections: { id: string; title: string }[]
}>()

const route = useRoute()

const legalPages = [
  { to: '/terms', label: 'Termos de Uso' },
  { to: '/privacy', label: 'Política de Privacidade' },
  { to: '/data-deletion', label: 'Exclusão de dados' },
]
const otherPages = computed(() => legalPages.filter(p => p.to !== route.path))

const activeId = ref(props.sections[0]?.id ?? '')
let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver(
    entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) activeId.value = visible[0].target.id
    },
    { rootMargin: '-96px 0px -60% 0px' }
  )
  for (const s of props.sections) {
    const el = document.getElementById(s.id)
    if (el) observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())

function tocItemClass(id: string) {
  return [
    'flex items-start py-1.5 lg:pl-4 lg:-ml-px lg:border-l-2 text-sm leading-snug transition-colors',
    activeId.value === id
      ? 'lg:border-brand-600 dark:lg:border-brand-400 text-surface-900 dark:text-surface-50 font-semibold'
      : 'lg:border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100',
  ]
}

function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(history.state, '', `#${id}`)
  activeId.value = id
}
</script>
