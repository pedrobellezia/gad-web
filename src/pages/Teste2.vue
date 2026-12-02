<template>
  <!-- Protótipo (dados fictícios): posts como vitrine de produtos e página própria de cada post -->
  <DashboardShell v-model="section" :items="navItems">
    <!-- Barra do protótipo: escolher de qual perfil ver -->
    <div class="mb-8 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-surface-300 dark:border-surface-700 px-4 py-3 text-sm">
      <span class="font-semibold text-surface-900 dark:text-surface-50">Protótipo</span>
      <span class="text-surface-600 dark:text-surface-400">Ver como:</span>
      <div role="radiogroup" aria-label="Perfil" class="inline-flex rounded-lg border border-surface-300 dark:border-surface-700 p-0.5">
        <button
          v-for="r in roles"
          :key="r.value"
          type="button"
          role="radio"
          :aria-checked="role === r.value"
          :class="[
            'px-3 py-1.5 rounded-md transition-colors',
            role === r.value ? 'bg-surface-900 text-white dark:bg-surface-100 dark:text-surface-900 font-semibold' : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100'
          ]"
          @click="role = r.value"
        >
          {{ r.label }}
        </button>
      </div>
    </div>

    <!-- ===================== LISTA (vitrine) ===================== -->
    <section v-if="!openPost">
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-surface-900 dark:text-surface-50">Posts</h1>
          <p class="mt-1.5 text-sm text-surface-600 dark:text-surface-400">{{ filtered.length }} {{ filtered.length === 1 ? 'post' : 'posts' }}</p>
        </div>
        <div class="flex gap-2">
          <div class="relative flex-1 sm:w-72">
            <Search class="w-4 h-4 text-surface-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input v-model="search" type="search" placeholder="Buscar por título ou cliente" aria-label="Buscar posts" :class="[fieldInputClass, 'pl-9 !py-2.5 text-sm']" />
          </div>
          <select v-model="sort" aria-label="Ordenar" :class="[fieldInputClass, '!w-auto !py-2.5 text-sm']">
            <option value="new">Mais recentes</option>
            <option value="old">Mais antigos</option>
          </select>
        </div>
      </div>

      <PostStatusSummary class="mb-6" :counts="counts" :total="visibleByRole.length" :active="statusFilter" @select="statusFilter = $event" />

      <p v-if="filtered.length === 0" class="py-16 text-center text-sm text-surface-500 dark:text-surface-400">Nenhum post encontrado.</p>

      <ul v-else class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
        <li v-for="post in filtered" :key="post.id">
          <a
            :href="`?post=${post.id}`"
            class="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
            @click.prevent="open(post.id)"
          >
            <div class="relative aspect-square rounded-lg overflow-hidden border border-surface-200 dark:border-surface-800 text-[15px] sm:text-[18px]">
              <MockPostArt :brand="post.client" :headline="post.slides[0].headline" :tone="post.slides[0].tone" :slides="post.slides.length" />
              <span v-if="post.format === 'reels'" class="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-[11px] font-semibold">
                <Clapperboard class="w-3 h-3" />Reels
              </span>
            </div>
            <div class="mt-3 space-y-0.5">
              <h2 class="text-[15px] font-semibold leading-snug text-surface-900 dark:text-surface-50 line-clamp-2 group-hover:underline underline-offset-2">{{ post.title }}</h2>
              <p class="text-sm text-surface-600 dark:text-surface-400 truncate">{{ role === 'client' ? `por ${post.writer}` : post.client }}</p>
              <p :class="['text-sm font-semibold', statusLine(post).cls]">{{ statusLine(post).text }}</p>
              <p v-if="lastComment(post)" class="text-xs text-surface-500 dark:text-surface-400 line-clamp-1">
                <strong class="font-semibold text-surface-700 dark:text-surface-200">{{ lastComment(post)!.author }}:</strong> {{ lastComment(post)!.text }}
              </p>
            </div>
          </a>
        </li>
      </ul>
    </section>

    <!-- ===================== PÁGINA DO POST ===================== -->
    <article v-else>
      <nav aria-label="Caminho" class="mb-6 text-sm text-surface-500 dark:text-surface-400 flex flex-wrap items-center gap-1.5">
        <a href="?" class="hover:text-surface-900 dark:hover:text-surface-100 underline underline-offset-2" @click.prevent="close">Posts</a>
        <ChevronRight class="w-3.5 h-3.5" aria-hidden="true" />
        <span>{{ openPost.client }}</span>
        <ChevronRight class="w-3.5 h-3.5" aria-hidden="true" />
        <span class="text-surface-900 dark:text-surface-100 truncate max-w-[16rem]" aria-current="page">{{ openPost.title }}</span>
      </nav>

      <div class="grid lg:grid-cols-12 gap-8 lg:gap-10">
        <!-- Galeria: miniaturas na lateral (desktop) ou embaixo (celular) e a mídia grande -->
        <div class="lg:col-span-7 flex flex-col-reverse lg:flex-row gap-3">
          <div v-if="openPost.slides.length > 1" class="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
            <button
              v-for="(slide, i) in openPost.slides"
              :key="i"
              type="button"
              :aria-label="`Ver mídia ${i + 1}`"
              :aria-pressed="activeSlide === i"
              :class="[
                'shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 text-[7px] transition-colors',
                activeSlide === i ? 'border-brand-600 dark:border-brand-400' : 'border-transparent hover:border-surface-300 dark:hover:border-surface-600'
              ]"
              @click="activeSlide = i"
              @mouseenter="activeSlide = i"
            >
              <MockPostArt :brand="openPost.client" :headline="slide.headline" :tone="slide.tone" />
            </button>
          </div>
          <div class="relative flex-1 aspect-square rounded-lg overflow-hidden border border-surface-200 dark:border-surface-800 text-[26px] sm:text-[40px]">
            <MockPostArt :brand="openPost.client" :headline="openPost.slides[activeSlide].headline" :tone="openPost.slides[activeSlide].tone" :slides="openPost.slides.length" />
            <span v-if="openPost.slides.length > 1" class="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-surface-950/70 text-surface-50 text-xs font-semibold tabular-nums">
              {{ activeSlide + 1 }}/{{ openPost.slides.length }}
            </span>
          </div>
        </div>

        <!-- Caixa de decisão, como a caixa de compra de uma loja -->
        <aside class="lg:col-span-5">
          <div class="lg:sticky lg:top-6 rounded-xl border border-surface-200 dark:border-surface-800 p-5 sm:p-6">
            <p :class="['text-sm font-semibold', statusLine(openPost).cls]">{{ statusLine(openPost).text }}</p>
            <h1 class="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-surface-900 dark:text-surface-50">{{ openPost.title }}</h1>
            <p class="mt-1 text-sm text-surface-600 dark:text-surface-400">{{ openPost.format === 'reels' ? 'Reels' : openPost.slides.length > 1 ? `Carrossel com ${openPost.slides.length} mídias` : 'Post de imagem' }}</p>

            <dl class="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt class="text-surface-500 dark:text-surface-400">Cliente</dt>
                <dd class="mt-1 flex items-center gap-2 font-semibold text-surface-900 dark:text-surface-50">
                  <span class="w-7 h-7 rounded-full bg-surface-200 dark:bg-surface-800 text-[11px] flex items-center justify-center">{{ initials(openPost.client) }}</span>
                  <span class="truncate">{{ openPost.client }}</span>
                </dd>
              </div>
              <div>
                <dt class="text-surface-500 dark:text-surface-400">Redator</dt>
                <dd class="mt-1 flex items-center gap-2 font-semibold text-surface-900 dark:text-surface-50">
                  <span class="w-7 h-7 rounded-full bg-surface-200 dark:bg-surface-800 text-[11px] flex items-center justify-center">{{ initials(openPost.writer) }}</span>
                  <span class="truncate">{{ openPost.writer }}</span>
                </dd>
              </div>
            </dl>

            <!-- Ações de cada perfil -->
            <div class="mt-6 space-y-2.5">
              <template v-if="role === 'client' && openPost.status === 'review'">
                <button type="button" class="btn-success w-full py-3 rounded-lg text-sm font-semibold">Aprovar</button>
                <div class="grid grid-cols-2 gap-2.5">
                  <button type="button" class="btn-secondary py-3 rounded-lg text-sm font-semibold">Solicitar alteração</button>
                  <button type="button" class="btn-danger py-3 rounded-lg text-sm font-semibold">Reprovar</button>
                </div>
              </template>
              <template v-else-if="role !== 'client' && (openPost.status === 'draft' || openPost.status === 'changes_requested')">
                <button type="button" class="btn-primary w-full py-3 rounded-lg text-sm font-semibold">
                  {{ openPost.status === 'draft' ? 'Enviar para revisão' : 'Reenviar para revisão' }}
                </button>
                <button type="button" class="btn-secondary w-full py-3 rounded-lg text-sm font-semibold">Editar post</button>
              </template>
              <template v-else-if="role !== 'client' && openPost.status === 'approved'">
                <button type="button" class="btn-primary w-full py-3 rounded-lg text-sm font-semibold">Publicar agora</button>
                <button type="button" class="btn-secondary w-full py-3 rounded-lg text-sm font-semibold">Agendar</button>
              </template>
              <p v-else class="text-sm text-surface-600 dark:text-surface-400">{{ statusHint(openPost) }}</p>
            </div>
          </div>
        </aside>
      </div>

      <!-- Legenda, comentários e histórico, como descrição e perguntas de um produto -->
      <div class="mt-12 grid lg:grid-cols-12 gap-10">
        <div class="lg:col-span-7 space-y-12">
          <section>
            <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">Legenda</h2>
            <p class="mt-4 text-[15px] leading-relaxed text-surface-700 dark:text-surface-200 whitespace-pre-line max-w-[65ch]">{{ openPost.caption }}</p>
          </section>

          <section>
            <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">
              Comentários <span class="text-surface-400 font-normal tabular-nums">{{ openPost.comments.length }}</span>
            </h2>
            <form class="mt-4 flex flex-col sm:flex-row gap-2" @submit.prevent>
              <input type="text" placeholder="Escreva um comentário" aria-label="Novo comentário" :class="[fieldInputClass, 'sm:flex-1']" />
              <button type="submit" class="btn-primary px-5 py-3 rounded-lg text-sm font-semibold">Comentar</button>
            </form>
            <ul class="mt-6 space-y-5">
              <li v-for="(c, i) in [...openPost.comments].reverse()" :key="i" class="flex gap-3">
                <span class="w-8 h-8 shrink-0 rounded-full bg-surface-200 dark:bg-surface-800 text-[11px] font-semibold flex items-center justify-center">{{ initials(c.author) }}</span>
                <div class="min-w-0">
                  <p class="text-sm"><strong class="font-semibold text-surface-900 dark:text-surface-50">{{ c.author }}</strong> <span class="text-surface-500 dark:text-surface-400">{{ c.when }}</span></p>
                  <p class="mt-0.5 text-[15px] text-surface-700 dark:text-surface-200">{{ c.text }}</p>
                </div>
              </li>
            </ul>
          </section>
        </div>

        <section class="lg:col-span-5">
          <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 pb-3 border-b border-surface-200 dark:border-surface-800">Histórico</h2>
          <ol class="mt-4 border-l border-surface-200 dark:border-surface-800 space-y-4">
            <li v-for="(h, i) in openPost.history" :key="i" class="relative pl-5">
              <span class="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-surface-400 dark:bg-surface-500"></span>
              <p class="text-sm text-surface-800 dark:text-surface-100">{{ h.text }}</p>
              <p class="text-xs text-surface-500 dark:text-surface-400">{{ h.when }}</p>
            </li>
          </ol>
        </section>
      </div>

      <!-- Mais posts do mesmo cliente, como "produtos relacionados" -->
      <section v-if="related.length > 0" class="mt-16">
        <h2 class="font-display text-xl font-bold text-surface-900 dark:text-surface-50 mb-5">Outros posts de {{ openPost.client }}</h2>
        <ul class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <li v-for="post in related" :key="post.id">
            <a :href="`?post=${post.id}`" class="group block" @click.prevent="open(post.id)">
              <div class="aspect-square rounded-lg overflow-hidden border border-surface-200 dark:border-surface-800 text-[14px]">
                <MockPostArt :brand="post.client" :headline="post.slides[0].headline" :tone="post.slides[0].tone" :slides="post.slides.length" />
              </div>
              <p class="mt-2 text-sm font-semibold text-surface-900 dark:text-surface-50 line-clamp-2 group-hover:underline underline-offset-2">{{ post.title }}</p>
              <p :class="['text-xs font-semibold', statusLine(post).cls]">{{ statusLine(post).text }}</p>
            </a>
          </li>
        </ul>
      </section>

      <!-- Celular: ações do cliente fixas embaixo, como "Comprar agora" -->
      <div
        v-if="role === 'client' && openPost.status === 'review'"
        class="lg:hidden fixed inset-x-0 bottom-[60px] z-20 border-t border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900 px-4 py-3 grid grid-cols-[1fr_auto] gap-2"
      >
        <button type="button" class="btn-success py-3 rounded-lg text-sm font-semibold">Aprovar</button>
        <button type="button" class="btn-secondary px-4 py-3 rounded-lg text-sm font-semibold">Mais opções</button>
      </div>
    </article>
  </DashboardShell>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DashboardShell from '@/components/DashboardShell.vue'
import PostStatusSummary from '@/components/PostStatusSummary.vue'
import MockPostArt from '@/components/landing/MockPostArt.vue'
import { fieldInputClass } from '@/components/auth/fieldClass'
import type { PostStatus } from '@/types/api'
import { ChevronRight, Clapperboard, FileText, Image, Search, User } from '@lucide/vue'

type Tone = 'amber' | 'rose' | 'sky' | 'lime'
interface MockPost {
  id: string
  title: string
  client: string
  writer: string
  status: PostStatus
  format: 'feed' | 'reels'
  createdAt: number
  scheduledFor?: string
  slides: { headline: string; tone: Tone }[]
  caption: string
  comments: { author: string; text: string; when: string }[]
  history: { text: string; when: string }[]
}

const section = ref<'posts' | 'medias' | 'account'>('posts')
const navItems = [
  { key: 'posts' as const, label: 'Posts', icon: FileText },
  { key: 'medias' as const, label: 'Biblioteca', icon: Image },
  { key: 'account' as const, label: 'Conta', icon: User }
]

const roles = [
  { value: 'client' as const, label: 'Cliente' },
  { value: 'writer' as const, label: 'Redator' },
  { value: 'agency' as const, label: 'Agência' }
]
const role = ref<'client' | 'writer' | 'agency'>('client')

const posts: MockPost[] = [
  {
    id: 'p1', title: 'Blend de outono chegou', client: 'Café Aurora', writer: 'Bia Souza', status: 'review', format: 'feed', createdAt: 9,
    slides: [{ headline: 'Novo blend de outono', tone: 'amber' }, { headline: 'Notas de caramelo', tone: 'rose' }, { headline: 'Torra média', tone: 'amber' }, { headline: 'Nas lojas quinta', tone: 'lime' }],
    caption: 'Chegou o blend de outono: notas de caramelo e castanha, torra média.\n\nDisponível em todas as lojas a partir de quinta. Conta pra gente qual vai ser o seu primeiro café da estação.',
    comments: [{ author: 'Bia Souza', text: 'Troquei "sexta" por "quinta" como você pediu.', when: 'hoje, 11:40' }],
    history: [
      { text: 'Bia Souza enviou para revisão', when: 'hoje, 11:41' },
      { text: 'Bia Souza editou a legenda', when: 'hoje, 11:38' },
      { text: 'Bia Souza trocou a capa do carrossel', when: 'hoje, 11:30' },
      { text: 'Café Aurora solicitou alterações', when: 'hoje, 09:05' },
      { text: 'Bia Souza enviou para revisão', when: 'ontem, 18:12' },
      { text: 'Bia Souza reordenou as mídias do carrossel', when: 'ontem, 18:05' },
      { text: 'Rafa Lima subiu 1 arte nova', when: 'ontem, 17:50' },
      { text: 'Rafa Lima removeu 1 arte', when: 'ontem, 17:48' },
      { text: 'Café Aurora solicitou alterações', when: 'ontem, 14:20' },
      { text: 'Bia Souza enviou para revisão', when: 'seg, 19:00' },
      { text: 'Bia Souza editou o título', when: 'seg, 18:55' },
      { text: 'Rafa Lima subiu 4 artes', when: 'seg, 17:02' },
      { text: 'Agência GAD adicionou Café Aurora como cliente', when: 'seg, 15:25' },
      { text: 'Agência GAD atribuiu Bia Souza como redatora', when: 'seg, 15:22' },
      { text: 'Bia Souza criou o post', when: 'seg, 15:20' }
    ]
  },
  {
    id: 'p2', title: 'Bastidores da torra', client: 'Café Aurora', writer: 'Bia Souza', status: 'changes_requested', format: 'reels', createdAt: 8,
    slides: [{ headline: 'Da torra à xícara', tone: 'rose' }],
    caption: 'Um minuto dentro da nossa torrefação: do grão verde até a xícara.',
    comments: [{ author: 'Café Aurora', text: 'Pode trocar a música por algo mais calmo? E a capa por uma foto mais clara.', when: 'hoje, 09:12' }],
    history: [{ text: 'Café Aurora solicitou alterações', when: 'hoje, 09:12' }, { text: 'Bia Souza enviou para revisão', when: 'ontem, 18:30' }]
  },
  {
    id: 'p3', title: 'Promo de sexta: 2 por 1', client: 'Café Aurora', writer: 'Léo Martins', status: 'scheduled', format: 'feed', createdAt: 7, scheduledFor: 'sexta, 12:00',
    slides: [{ headline: '2 por 1 no café', tone: 'lime' }],
    caption: 'Sexta é dia de dividir: comprou um, leva dois. Só nas lojas físicas, das 12h às 15h.',
    comments: [{ author: 'Café Aurora', text: 'Perfeito!', when: 'ontem, 10:05' }],
    history: [{ text: 'Léo Martins agendou para sexta, 12:00', when: 'ontem, 10:20' }, { text: 'Café Aurora aprovou', when: 'ontem, 10:05' }]
  },
  {
    id: 'p4', title: 'Aula experimental grátis', client: 'Studio Pilates Ritmo', writer: 'Léo Martins', status: 'approved', format: 'feed', createdAt: 6,
    slides: [{ headline: 'Primeira aula grátis', tone: 'sky' }, { headline: 'Turmas de manhã', tone: 'sky' }],
    caption: 'Nunca fez pilates? A primeira aula é por nossa conta. Agende pelo link da bio.',
    comments: [
      { author: 'Léo Martins', text: 'Primeira versão pronta. Usei as fotos da sala nova que a Rafa mandou.', when: 'sex, 10:02' },
      { author: 'Agência GAD', text: 'Léo, coloca o horário das turmas na segunda arte, o cliente pediu isso na reunião.', when: 'sex, 10:30' },
      { author: 'Léo Martins', text: 'Feito. Ficou meio apertado, a Rafa pode dar uma olhada?', when: 'sex, 11:15' },
      { author: 'Rafa Lima', text: 'Reorganizei a segunda arte: horários em duas colunas, fonte maior. Subi a nova versão.', when: 'sex, 14:40' },
      { author: 'Studio Pilates Ritmo', text: 'Gostei! Só uma dúvida: dá para trocar "grátis" por "por nossa conta" no título da arte também?', when: 'sex, 16:05' },
      { author: 'Léo Martins', text: 'Dá sim, mas "grátis" chama mais atenção no feed. Sugiro manter na arte e usar "por nossa conta" na legenda, como está.', when: 'sex, 16:20' },
      { author: 'Studio Pilates Ritmo', text: 'Faz sentido, pode manter.', when: 'sex, 16:48' },
      { author: 'Agência GAD', text: 'Ótimo. Léo, confere se o link da bio já está apontando para a página de agendamento.', when: 'sáb, 09:10' },
      { author: 'Léo Martins', text: 'Conferi, está certo. Testei pelo celular e abriu o formulário.', when: 'sáb, 09:45' },
      { author: 'Studio Pilates Ritmo', text: 'Aprovado! Podem publicar na segunda de manhã, por favor.', when: 'seg, 16:44' },
      { author: 'Agência GAD', text: 'Combinado, vamos agendar para segunda às 8h.', when: 'seg, 17:00' }
    ],
    history: [{ text: 'Studio Pilates Ritmo aprovou', when: 'seg, 16:44' }]
  },
  {
    id: 'p5', title: 'Coleção de óculos de sol', client: 'Ótica Lume', writer: 'Bia Souza', status: 'draft', format: 'feed', createdAt: 5,
    slides: [{ headline: 'Verão chegou', tone: 'sky' }, { headline: 'Lentes polarizadas', tone: 'amber' }, { headline: '10x sem juros', tone: 'lime' }],
    caption: 'O verão chegou e a Ótica Lume preparou uma coleção inteira pensada para os dias de sol forte, de praia, de estrada e de cidade. São mais de 40 modelos novos, do clássico aviador ao redondo de acetato, passando pelos esportivos com encaixe firme para quem corre ou pedala.\n\nTodos os modelos da coleção têm lentes polarizadas, que cortam o reflexo da água, do asfalto e dos vidros dos carros. Na prática, isso significa menos esforço para enxergar, menos dor de cabeça no fim do dia e cores mais nítidas. E todas bloqueiam 100% dos raios UVA e UVB, com certificado de proteção entregue junto com o óculos.\n\nUsa óculos de grau? Também dá: a gente monta qualquer modelo da coleção com as suas lentes, polarizadas ou fotossensíveis, em até 7 dias úteis. É só trazer a receita (vale receita de até 1 ano) ou agendar o exame de vista gratuito com a nossa optometrista, de segunda a sábado.\n\nCondições da coleção de verão:\n- 10x sem juros no cartão em qualquer modelo\n- 15% de desconto no Pix\n- Estojo rígido e flanela de microfibra de presente\n- Ajuste e limpeza grátis para sempre, em qualquer loja\n\nAs peças estão nas três lojas (Centro, Shopping Norte e Av. Beira-Mar) e no site, com entrega em até 2 dias para a cidade toda. Corre que alguns modelos vieram em quantidade pequena e costumam acabar nas primeiras semanas.\n\nMarca aqui embaixo quem vai precisar de um óculos novo para as férias.\n\n#oticalume #oculosdesol #verao #polarizado #colecaoverao',
    comments: [],
    history: [{ text: 'Bia Souza criou o post', when: 'seg, 09:00' }]
  },
  {
    id: 'p6', title: 'Cesta da semana', client: 'Horta da Vila', writer: 'Léo Martins', status: 'published', format: 'feed', createdAt: 4,
    slides: [{ headline: 'Cesta da semana', tone: 'lime' }],
    caption: 'Alface, rúcula, tomate cereja e cenoura. Entregamos na sua porta toda terça.',
    comments: [{ author: 'Horta da Vila', text: 'Ficou ótimo, obrigado!', when: 'sex, 08:30' }],
    history: [{ text: 'Publicado no Instagram', when: 'sex, 08:00' }]
  },
  {
    id: 'p7', title: 'Bolo de cenoura com café', client: 'Café Aurora', writer: 'Léo Martins', status: 'published', format: 'feed', createdAt: 3,
    slides: [{ headline: 'Combina com café', tone: 'amber' }],
    caption: 'O bolo de cenoura da casa voltou. Melhor com um coado.',
    comments: [],
    history: [{ text: 'Publicado no Instagram', when: 'qua, 15:00' }]
  },
  {
    id: 'p8', title: 'Horário de feriado', client: 'Studio Pilates Ritmo', writer: 'Bia Souza', status: 'review', format: 'feed', createdAt: 2,
    slides: [{ headline: 'Feriado: abrimos 8h', tone: 'rose' }],
    caption: 'No feriado, o estúdio abre das 8h às 12h. As aulas da tarde voltam no dia seguinte.',
    comments: [],
    history: [{ text: 'Bia Souza enviou para revisão', when: 'hoje, 08:15' }]
  }
]

// O cliente vê só os posts dele (aqui: Café Aurora) e nunca vê rascunhos
const visibleByRole = computed(() => {
  if (role.value === 'client') return posts.filter(p => p.client === 'Café Aurora' && p.status !== 'draft')
  if (role.value === 'writer') return posts.filter(p => ['Bia Souza', 'Léo Martins'].includes(p.writer))
  return posts
})

const statusFilter = ref<string>('all')
const search = ref('')
const sort = ref<'new' | 'old'>('new')

const counts = computed(() => {
  const c: Partial<Record<PostStatus, number>> = {}
  for (const p of visibleByRole.value) c[p.status] = (c[p.status] ?? 0) + 1
  return c
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return visibleByRole.value
    .filter(p => statusFilter.value === 'all' || p.status === statusFilter.value)
    .filter(p => !q || p.title.toLowerCase().includes(q) || p.client.toLowerCase().includes(q))
    .sort((a, b) => (sort.value === 'new' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt))
})

function lastComment(post: MockPost) {
  return post.comments[post.comments.length - 1] ?? null
}

function initials(name: string) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

// Status escrito como frase, do ponto de vista de quem vê, só com cor no texto (sem selo)
const STATUS_COLORS = {
  wait: 'text-amber-700 dark:text-amber-300',
  change: 'text-orange-700 dark:text-orange-300',
  ok: 'text-emerald-700 dark:text-mint-300',
  brand: 'text-brand-700 dark:text-brand-300',
  bad: 'text-red-700 dark:text-red-400',
  muted: 'text-surface-500 dark:text-surface-400'
}
function statusLine(post: MockPost): { text: string; cls: string } {
  const isClient = role.value === 'client'
  switch (post.status) {
    case 'draft': return { text: 'Rascunho', cls: STATUS_COLORS.muted }
    case 'review': return isClient
      ? { text: 'Esperando sua aprovação', cls: STATUS_COLORS.wait }
      : { text: 'Com o cliente para aprovar', cls: STATUS_COLORS.wait }
    case 'changes_requested': return isClient
      ? { text: 'Você pediu alteração', cls: STATUS_COLORS.change }
      : { text: 'Cliente pediu alteração', cls: STATUS_COLORS.change }
    case 'approved': return isClient
      ? { text: 'Aprovado por você', cls: STATUS_COLORS.ok }
      : { text: 'Aprovado, falta publicar', cls: STATUS_COLORS.ok }
    case 'scheduled': return { text: `Sai ${post.scheduledFor ?? 'em breve'}`, cls: STATUS_COLORS.brand }
    case 'published': return { text: 'Publicado no Instagram', cls: STATUS_COLORS.ok }
    case 'denied': return { text: 'Reprovado', cls: STATUS_COLORS.bad }
    default: return { text: post.status, cls: STATUS_COLORS.muted }
  }
}

function statusHint(post: MockPost): string {
  switch (post.status) {
    case 'review': return 'O cliente ainda não decidiu.'
    case 'changes_requested': return role.value === 'client' ? 'A equipe está ajustando este post.' : ''
    case 'approved': return 'A equipe vai publicar ou agendar.'
    case 'scheduled': return 'Agendado no Instagram. Ele sai sozinho no horário.'
    case 'published': return ''
    case 'denied': return ''
    default: return ''
  }
}

// O post aberto fica na URL (?post=), então o "voltar" do navegador volta para a lista
const route = useRoute()
const router = useRouter()
const activeSlide = ref(0)
const openPost = computed(() => {
  const id = route.query.post
  return typeof id === 'string' ? posts.find(p => p.id === id) ?? null : null
})
const related = computed(() => {
  const current = openPost.value
  if (!current) return []
  return visibleByRole.value.filter(p => p.client === current.client && p.id !== current.id).slice(0, 4)
})

function open(id: string) {
  router.push({ query: { ...route.query, post: id } })
}
function close() {
  const { post, ...rest } = route.query
  router.push({ query: rest })
}

watch(openPost, () => {
  activeSlide.value = 0
  document.querySelector('main')?.scrollTo({ top: 0 })
})
watch(role, () => {
  statusFilter.value = 'all'
  if (openPost.value && !visibleByRole.value.some(p => p.id === openPost.value!.id)) close()
})
</script>
