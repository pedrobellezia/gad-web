<template>
  <div class="flex-1 flex flex-col min-h-screen bg-surface-100/70 dark:bg-surface-900 text-surface-800 dark:text-surface-100 antialiased transition-colors duration-200">
    <Navbar />

    <header class="relative overflow-hidden w-full px-6 pt-12 pb-10 md:pt-16 md:pb-12 bg-gradient-to-b from-brand-50/75 via-surface-50 to-surface-100/70 dark:from-brand-900/30 dark:via-surface-900 dark:to-surface-900 border-b border-surface-200/80 dark:border-surface-800">
      <div class="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[680px] h-[300px] rounded-full bg-brand-500/10 dark:bg-brand-500/15 blur-3xl"></div>
      <div class="relative max-w-6xl mx-auto fade-in">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand-100/80 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 border border-brand-200/80 dark:border-brand-500/30 mb-4">
          <component :is="badgeIcon" class="w-3.5 h-3.5 text-mint-600 dark:text-mint-400" />
          <span>{{ badge }}</span>
        </div>
        <h1 class="font-display text-3xl sm:text-4xl font-semibold text-surface-900 dark:text-surface-50 tracking-tight leading-tight mb-3">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="text-base text-surface-600 dark:text-surface-300 max-w-2xl leading-relaxed mb-3">{{ subtitle }}</p>
        <p class="inline-flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400">
          <CalendarDays class="w-3.5 h-3.5" />
          Última atualização: {{ company.updatedAt }}
        </p>
      </div>
    </header>

    <main class="flex-1 w-full max-w-6xl mx-auto px-6 py-10 md:py-12 grid lg:grid-cols-12 gap-8">
      <!-- Índice -->
      <aside class="lg:col-span-3">
        <details class="lg:hidden group bg-surface-50 dark:bg-surface-800/90 rounded-xl border border-surface-200 dark:border-surface-700/80 shadow-card">
          <summary class="flex items-center justify-between px-4 py-3 cursor-pointer select-none text-sm font-semibold text-surface-800 dark:text-surface-100 list-none">
            Nesta página
            <ChevronDown class="w-4 h-4 text-surface-500 transition-transform group-open:rotate-180" />
          </summary>
          <nav class="px-2 pb-3">
            <a v-for="(s, i) in sections" :key="s.id" :href="`#${s.id}`" :class="tocItemClass(s.id)" @click.prevent="goTo(s.id)">
              <span class="text-surface-400 dark:text-surface-500 w-5 shrink-0">{{ i + 1 }}.</span>{{ s.title }}
            </a>
          </nav>
        </details>

        <nav class="hidden lg:block sticky top-24 space-y-0.5">
          <p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">Nesta página</p>
          <a v-for="(s, i) in sections" :key="s.id" :href="`#${s.id}`" :class="tocItemClass(s.id)" @click.prevent="goTo(s.id)">
            <span class="text-surface-400 dark:text-surface-500 w-5 shrink-0">{{ i + 1 }}.</span>{{ s.title }}
          </a>
        </nav>
      </aside>

      <!-- Conteúdo -->
      <div class="lg:col-span-9 min-w-0">
        <article class="bg-surface-50 dark:bg-surface-800/90 rounded-2xl border border-surface-200 dark:border-surface-700/80 shadow-card dark:shadow-card-dark p-6 sm:p-8 md:p-10 space-y-10 transition-colors">
          <slot />

          <!-- Identificação do controlador -->
          <div class="pt-6 border-t border-surface-200 dark:border-surface-700/80 text-[11px] leading-relaxed text-surface-500 dark:text-surface-400 space-y-1">
            <p>
              <strong class="font-semibold text-surface-600 dark:text-surface-300">Responsável:</strong>
              {{ company.responsible }}, responsável pela plataforma {{ company.productName }} · {{ company.city }} · Contato:
              <a :href="`mailto:${company.email}`" class="underline hover:text-brand-600 dark:hover:text-brand-400">{{ company.email }}</a>
            </p>
            <p v-if="company.cnpj">
              {{ company.legalName }} · CNPJ {{ company.cnpj }}
            </p>
            <p v-else>
              A empresa {{ company.legalName }} está em processo de constituição. Assim que o CNPJ for emitido, ela passará a constar como responsável e este documento será atualizado.
            </p>
          </div>
        </article>

        <div class="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
          <router-link to="/" class="inline-flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition">
            <ArrowLeft class="w-4 h-4" /> Página inicial
          </router-link>
          <div class="flex flex-wrap gap-2">
            <router-link
              v-for="link in otherPages"
              :key="link.to"
              :to="link.to"
              class="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold"
            >
              <component :is="link.icon" class="w-3.5 h-3.5" /> {{ link.label }}
            </router-link>
          </div>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, CalendarDays, ChevronDown, FileText, ShieldCheck, Trash2 } from '@lucide/vue'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { company } from '@/legal/company'

const props = defineProps<{
  badge: string
  badgeIcon: Component
  title: string
  subtitle?: string
  sections: { id: string; title: string }[]
}>()

const route = useRoute()

const legalPages = [
  { to: '/terms', label: 'Termos de Uso', icon: FileText },
  { to: '/privacy', label: 'Política de Privacidade', icon: ShieldCheck },
  { to: '/data-deletion', label: 'Exclusão de dados', icon: Trash2 },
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
    'flex items-start gap-1 px-3 py-1.5 rounded-lg text-[13px] leading-snug transition',
    activeId.value === id
      ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 font-semibold'
      : 'text-surface-600 dark:text-surface-400 hover:bg-surface-200/60 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-surface-100',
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
