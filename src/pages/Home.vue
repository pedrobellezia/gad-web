<template>
  <div class="min-h-screen w-full bg-surface-50 text-surface-800 dark:bg-surface-900 dark:text-surface-100 antialiased transition-colors duration-200">
    <Navbar />

    <!-- Hero -->
    <section class="w-full px-6 pt-12 pb-16 md:pt-20 md:pb-24 border-b border-surface-200 dark:border-surface-800">
      <div class="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <div class="lg:col-span-6">
          <h1 class="hero-in font-display text-[2.4rem] leading-[1.02] sm:text-6xl lg:text-[4.1rem] font-extrabold tracking-tight text-surface-900 dark:text-surface-50">
            Seu cliente aprova o post pelo celular. Você publica no Instagram.
          </h1>
          <p class="hero-in [animation-delay:90ms] mt-6 text-lg leading-relaxed text-surface-600 dark:text-surface-300 max-w-[34rem]">
            O GAD junta agência, redator, designer e cliente no mesmo lugar. A arte vira post, o post vai para aprovação e sai publicado ou agendado, sem versão perdida em grupo de WhatsApp.
          </p>
          <div class="hero-in [animation-delay:180ms] mt-9 flex flex-col sm:flex-row gap-3">
            <router-link to="/register" class="cta-solid px-7 py-3.5 rounded-lg text-[15px] font-semibold text-center">
              Criar conta grátis
            </router-link>
            <router-link to="/login" class="cta-ghost px-7 py-3.5 rounded-lg text-[15px] font-semibold text-center">
              Já tenho conta
            </router-link>
          </div>
          <p class="hero-in [animation-delay:240ms] mt-4 text-sm text-surface-500 dark:text-surface-400">
            O plano Starter é grátis, sem cartão.
          </p>
        </div>

        <div class="lg:col-span-6 relative hero-in [animation-delay:120ms]">
          <img
            src="/landing/cliente-celular.jpg"
            width="1400"
            height="788"
            alt="Mulher olhando a tela do celular"
            class="w-full lg:w-[88%] lg:ml-auto aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5] object-cover object-[60%_center] rounded-lg dark:brightness-[0.85]"
          />
          <div class="absolute -bottom-10 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 lg:-left-2 lg:bottom-[-3rem] scale-[0.82] sm:scale-90 lg:scale-100 origin-bottom">
            <PhoneApprovalMock />
          </div>
        </div>
      </div>
    </section>

    <!-- Como um post anda -->
    <section class="w-full px-6 pt-32 pb-20 md:pt-36 md:pb-28">
      <div class="max-w-6xl mx-auto">
        <h2 class="font-display text-3xl sm:text-[2.6rem] leading-tight font-bold tracking-tight text-surface-900 dark:text-surface-50 max-w-2xl">
          Como um post anda no GAD
        </h2>
        <p class="mt-4 text-surface-600 dark:text-surface-300 max-w-xl leading-relaxed">
          Cada pessoa vê só a parte dela. O post muda de status sozinho conforme passa de mão em mão.
        </p>

        <ol class="mt-14 grid gap-10 md:grid-cols-5 md:gap-6 relative">
          <li v-for="(step, i) in steps" :key="step.role" class="relative md:pt-10">
            <span v-if="i < steps.length - 1" class="hidden md:block absolute top-[0.85rem] left-0 right-[-1.5rem] h-px bg-surface-300 dark:bg-surface-700"></span>
            <span class="hidden md:flex absolute top-0 left-0 w-7 h-7 rounded-full bg-surface-50 dark:bg-surface-900 border-2 items-center justify-center text-[11px] font-bold tabular-nums"
              :class="step.final ? 'border-mint-500 text-mint-700 dark:text-mint-300' : 'border-brand-500 text-brand-700 dark:text-brand-300'">
              {{ i + 1 }}
            </span>
            <p class="font-display text-lg font-bold text-surface-900 dark:text-surface-50">
              <span class="md:hidden tabular-nums text-brand-600 dark:text-brand-400 mr-2">{{ i + 1 }}.</span>{{ step.role }}
            </p>
            <p class="mt-2 text-sm leading-relaxed text-surface-600 dark:text-surface-300">{{ step.text }}</p>
            <StatusBadge v-if="step.status" :status="step.status" class="mt-3" />
          </li>
        </ol>
      </div>
    </section>

    <!-- Painel da agência -->
    <section class="w-full px-6 py-20 md:py-28 bg-surface-100 dark:bg-surface-800/40 border-y border-surface-200 dark:border-surface-800">
      <div class="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-5">
          <h2 class="font-display text-3xl sm:text-[2.6rem] leading-tight font-bold tracking-tight text-surface-900 dark:text-surface-50">
            Todos os clientes da agência num painel só
          </h2>
          <dl class="mt-8 space-y-6">
            <div v-for="f in panelFacts" :key="f.title" class="border-l-2 border-brand-500 pl-4">
              <dt class="font-semibold text-surface-900 dark:text-surface-50">{{ f.title }}</dt>
              <dd class="mt-1 text-sm leading-relaxed text-surface-600 dark:text-surface-300">{{ f.text }}</dd>
            </div>
          </dl>
        </div>
        <div class="lg:col-span-7">
          <DashboardMock />
        </div>
      </div>
    </section>

    <!-- Fotos: equipe e cliente -->
    <section class="w-full px-6 py-20 md:py-28">
      <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-10">
        <figure>
          <img src="/landing/equipe-agencia.jpg" width="1400" height="788" loading="lazy"
            alt="Equipe de agência discutindo um layout na frente do computador"
            class="w-full aspect-[3/2] object-cover rounded-lg dark:brightness-[0.85]" />
          <figcaption class="mt-5">
            <p class="font-display text-2xl font-bold text-surface-900 dark:text-surface-50">Para a equipe</p>
            <p class="mt-2 text-surface-600 dark:text-surface-300 leading-relaxed max-w-md">
              O designer sobe as artes na biblioteca da agência, o redator monta o post com elas e vê o comentário do cliente na hora.
            </p>
          </figcaption>
        </figure>
        <figure class="md:mt-24">
          <img src="/landing/cliente-sofa.jpg" width="1400" height="788" loading="lazy"
            alt="Mulher sentada no sofá segurando o celular"
            class="w-full aspect-[3/2] object-cover object-[70%_center] rounded-lg dark:brightness-[0.85]" />
          <figcaption class="mt-5">
            <p class="font-display text-2xl font-bold text-surface-900 dark:text-surface-50">Para o cliente</p>
            <p class="mt-2 text-surface-600 dark:text-surface-300 leading-relaxed max-w-md">
              Abre o post no celular, vê a arte como vai ficar no feed e aprova ou pede ajuste com um comentário. Sem PDF, sem print.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Planos -->
    <section id="planos" class="w-full px-6 py-20 md:py-28 border-t border-surface-200 dark:border-surface-800">
      <div class="max-w-5xl mx-auto">
        <h2 class="font-display text-3xl sm:text-[2.6rem] leading-tight font-bold tracking-tight text-surface-900 dark:text-surface-50">
          Planos
        </h2>
        <p class="mt-4 text-surface-600 dark:text-surface-300">Comece grátis e mude de plano quando a agência crescer.</p>

        <div class="mt-12 grid md:grid-cols-3 border-t border-surface-300 dark:border-surface-700">
          <div
            v-for="plan in plans"
            :key="plan.name"
            :class="[
              'py-8 md:px-8 first:md:pl-0 last:md:pr-0 border-b md:border-b-0 md:border-l first:md:border-l-0 border-surface-300 dark:border-surface-700 flex flex-col',
              plan.highlight ? 'relative' : ''
            ]"
          >
            <span v-if="plan.highlight" class="absolute -top-px left-0 md:left-8 right-0 md:right-8 h-[3px] bg-brand-600"></span>
            <p :class="['font-display text-xl font-bold', plan.highlight ? 'text-brand-600 dark:text-brand-300' : 'text-surface-900 dark:text-surface-50']">
              {{ plan.name }}
            </p>
            <p class="mt-1 text-sm text-surface-500 dark:text-surface-400">{{ plan.desc }}</p>
            <p class="mt-6 font-display text-4xl font-extrabold tabular-nums text-surface-900 dark:text-surface-50">
              {{ plan.price }}<span v-if="plan.period" class="text-base font-sans font-normal text-surface-500 dark:text-surface-400">{{ plan.period }}</span>
            </p>
            <ul class="mt-6 space-y-2.5 text-sm text-surface-700 dark:text-surface-300 flex-1">
              <li v-for="item in plan.items" :key="item" class="flex gap-2.5">
                <Check class="w-4 h-4 mt-0.5 shrink-0 text-mint-600 dark:text-mint-400" />{{ item }}
              </li>
            </ul>
            <router-link
              to="/register"
              :class="['mt-8 py-3 rounded-lg text-sm font-semibold text-center', plan.highlight ? 'cta-solid' : 'cta-ghost']"
            >
              {{ plan.cta }}
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Chamada final -->
    <section class="w-full px-6">
      <div class="max-w-6xl mx-auto mb-20 rounded-xl bg-brand-600 dark:bg-brand-800 text-white overflow-hidden relative px-8 py-14 md:px-14 md:py-16">
        <GadChevron class="absolute -right-10 -bottom-16 w-[340px] text-mint-400/90 dark:text-mint-500/60 hidden sm:block" />
        <div class="relative max-w-xl">
          <h2 class="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Leve o próximo post da arte ao feed pelo GAD.
          </h2>
          <p class="mt-4 text-brand-100 leading-relaxed">
            Crie a agência, gere os tokens e chame a equipe e os clientes. Leva poucos minutos.
          </p>
          <router-link to="/register" class="cta-light mt-8 inline-block px-7 py-3.5 rounded-lg text-[15px] font-semibold">
            Criar conta grátis
          </router-link>
        </div>
      </div>
    </section>

    <Footer />
  </div>
</template>

<script setup lang="ts">
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import PhoneApprovalMock from '@/components/landing/PhoneApprovalMock.vue'
import DashboardMock from '@/components/landing/DashboardMock.vue'
import GadChevron from '@/components/landing/GadChevron.vue'
import { Check } from '@lucide/vue'

const steps = [
  { role: 'Agência', text: 'Gera os tokens de vínculo e traz redatores, designers e clientes para dentro da agência.', status: '' },
  { role: 'Designer', text: 'Sobe as artes e vídeos na biblioteca da agência.', status: '' },
  { role: 'Redator', text: 'Monta o post: escreve a legenda, escolhe o formato e as mídias, organiza o carrossel e a capa do reels.', status: 'review' },
  { role: 'Cliente', text: 'Aprova pelo celular ou pede ajuste deixando um comentário no post.', status: 'approved' },
  { role: 'Instagram', text: 'O redator publica o post aprovado na hora ou agenda para o dia e horário certos.', status: 'scheduled', final: true }
]

const panelFacts = [
  { title: 'Status de cada post', text: 'Rascunho, revisão, aprovado, agendado ou publicado. Dá para ver o que está parado e com quem.' },
  { title: 'Carrossel e reels', text: 'Até 20 mídias por carrossel e capa de reels escolhida pelo redator, já no formato do Instagram.' },
  { title: 'Histórico completo', text: 'Quem criou, quem mudou e quem aprovou, com data e hora. Acaba a discussão sobre quem disse sim.' }
]

const plans = [
  {
    name: 'Starter',
    desc: 'Para testar o fluxo e começar',
    price: 'Grátis',
    period: '',
    items: ['1 agência', '5 vínculos por tipo', '5 GB de armazenamento'],
    cta: 'Começar no Starter',
    highlight: false
  },
  {
    name: 'Pro',
    desc: 'Para agências em crescimento',
    price: 'R$ 89',
    period: '/mês',
    items: ['Vínculos ilimitados', '20 GB de armazenamento', 'Relatórios automatizados com IA'],
    cta: 'Assinar o Pro',
    highlight: true
  },
  {
    name: 'Enterprise',
    desc: 'Para operações sob medida',
    price: 'Sob consulta',
    period: '',
    items: ['Tudo do plano Pro', 'SLA de atendimento dedicado', 'Suporte prioritário 24/7'],
    cta: 'Falar com a gente',
    highlight: false
  }
]
</script>

<style scoped>
.hero-in {
  animation: heroIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes heroIn {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-in {
    animation: none;
  }
}

.cta-solid {
  background: #7124e2;
  color: #fff;
  transition: background-color 0.15s ease;
}
.cta-solid:hover {
  background: #5e19c4;
}

.cta-ghost {
  border: 1px solid #c3cedd;
  color: #1e2433;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.cta-ghost:hover {
  border-color: #94a3b8;
  background: #eaeef4;
}

.cta-light {
  background: #fff;
  color: #4e169f;
  transition: background-color 0.15s ease;
}
.cta-light:hover {
  background: #f5f0ff;
}

.cta-solid:focus-visible,
.cta-ghost:focus-visible,
.cta-light:focus-visible {
  outline: 2px solid #00c896;
  outline-offset: 3px;
}
</style>

<!-- Modo escuro dos botões fora do scoped: no scoped, ":global(.dark) .cta-ghost" vira só ".dark" -->
<style>
.dark .cta-ghost {
  border-color: #334155;
  color: #eaeef4;
}
.dark .cta-ghost:hover {
  border-color: #475569;
  background: #1e2433;
}
</style>
