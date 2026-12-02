<template>
  <LegalLayout
    title="Exclusão de dados"
    subtitle="Como desconectar o Instagram, desativar a sua conta ou pedir a exclusão dos seus dados do GAD."
    :sections="sections"
  >
    <LegalSection id="instagram" :number="1" title="Desconectar o Instagram">
      <p>Você pode remover o acesso do GAD à sua conta do Instagram de dois jeitos:</p>
      <ol>
        <li><strong>Pelo GAD:</strong> no painel, use a opção de desconectar a conta do Instagram;</li>
        <li><strong>Pelo Instagram:</strong> abra <strong>Configurações › Apps e sites</strong>, selecione <strong>GAD</strong> e toque em <strong>Remover</strong>.</li>
      </ol>
      <LegalCallout variant="mint">
        <p>Nos dois casos, o token de acesso é apagado e o GAD deixa de publicar e de ler métricas da conta na hora. Posts já publicados continuam no Instagram, porque pertencem à sua conta.</p>
      </LegalCallout>
    </LegalSection>

    <LegalSection id="conta" :number="2" title="Desativar a sua conta">
      <p><strong>Cliente, redator ou designer:</strong> entre no painel, abra <strong>Meu Perfil</strong> e clique em <strong>Desativar conta</strong>.</p>
      <ul>
        <li>a conta pode ser restaurada por <strong>30 dias</strong>;</li>
        <li>depois desse prazo, os dados cadastrais são excluídos definitivamente.</li>
      </ul>
      <p><strong>Agência:</strong> a exclusão envolve os dados dos clientes e da equipe, por isso é feita por pedido. Siga o passo 3.</p>
    </LegalSection>

    <LegalSection id="pedido" :number="3" title="Pedir a exclusão por e-mail">
      <p>Se não conseguir acessar a conta, ou se quiser excluir tudo de uma vez, envie um e-mail para <a :href="mailtoHref">{{ company.email }}</a> com:</p>
      <ul>
        <li>assunto <strong>"Exclusão de dados"</strong>;</li>
        <li>o e-mail cadastrado no GAD;</li>
        <li>o nome de usuário do Instagram conectado, se houver.</li>
      </ul>
      <p>
        Vamos confirmar que o pedido veio de você e concluir a exclusão em até <strong>15 dias</strong>, respondendo no mesmo e-mail.
      </p>
      <a :href="mailtoHref" class="inline-block px-5 py-2.5 rounded-lg text-sm font-semibold bg-brand-600 hover:bg-brand-700 !text-white !no-underline transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-500">
        Enviar pedido de exclusão
      </a>
    </LegalSection>

    <LegalSection id="o-que-fica" :number="4" title="O que é apagado e o que fica">
      <div class="grid sm:grid-cols-2 gap-x-8 gap-y-6">
        <LegalCallout variant="brand" title="Apagado">
          <ul>
            <li>e-mail, senha e foto de perfil;</li>
            <li>token e dados de perfil do Instagram;</li>
            <li>vínculos com a agência.</li>
          </ul>
        </LegalCallout>
        <LegalCallout title="Mantido">
          <ul>
            <li>apenas o <strong>nome</strong> em posts já publicados e no histórico de atividades da agência, como registro histórico;</li>
            <li>registros de acesso por 6 meses, como exige o Marco Civil da Internet.</li>
          </ul>
        </LegalCallout>
      </div>
      <p>Mais detalhes na <router-link to="/privacy#retencao">Política de Privacidade</router-link>.</p>
    </LegalSection>
  </LegalLayout>
</template>

<script setup lang="ts">
import LegalLayout from '@/components/legal/LegalLayout.vue'
import LegalSection from '@/components/legal/LegalSection.vue'
import LegalCallout from '@/components/legal/LegalCallout.vue'
import { company } from '@/legal/company'

const mailtoHref = `mailto:${company.email}?subject=${encodeURIComponent('Exclusão de dados')}&body=${encodeURIComponent('E-mail cadastrado no GAD:\nInstagram conectado (se houver):\n')}`

const sections = [
  { id: 'instagram', title: 'Desconectar o Instagram' },
  { id: 'conta', title: 'Desativar a sua conta' },
  { id: 'pedido', title: 'Pedir a exclusão por e-mail' },
  { id: 'o-que-fica', title: 'O que é apagado e o que fica' },
]
</script>
