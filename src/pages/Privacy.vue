<template>
  <LegalLayout
    badge="Em conformidade com a LGPD (Lei 13.709/2018)"
    :badge-icon="ShieldCheck"
    title="Política de Privacidade"
    subtitle="Como o GAD coleta, usa, guarda e protege os seus dados, incluindo os dados recebidos quando você conecta uma conta do Instagram."
    :sections="sections"
  >
    <LegalSection id="quem-somos" :number="1" title="Quem somos" :icon="Building">
      <p>
        O <strong>{{ company.productName }}</strong> ("GAD", "nós"), disponível em <strong>{{ company.domain }}</strong>, é uma plataforma para agências digitais organizarem a criação, a revisão, a aprovação e a publicação de conteúdo com seus clientes, redatores e designers.
      </p>
      <p>
        O responsável pelo tratamento dos seus dados (controlador) é <strong>{{ company.responsible }}</strong>, responsável pelo GAD, com sede em {{ company.city }}. Esta política segue a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong> e o <strong>Marco Civil da Internet (Lei nº 12.965/2014)</strong>.
      </p>
    </LegalSection>

    <LegalSection id="dados-coletados" :number="2" title="Dados que coletamos" :icon="Database">
      <div class="grid sm:grid-cols-2 gap-3">
        <LegalCallout v-for="item in collected" :key="item.title" :title="item.title">
          <p><strong>Dados:</strong> {{ item.data }}</p>
          <p><strong>Para quê:</strong> {{ item.purpose }}</p>
          <p class="text-surface-500 dark:text-surface-400">Base legal: {{ item.basis }}</p>
        </LegalCallout>
      </div>
    </LegalSection>

    <LegalSection id="instagram" :number="3" title="Dados do Instagram" :icon="Camera">
      <p>
        Quando uma conta profissional do Instagram é conectada ao GAD, por meio do login oficial do Instagram (Meta), recebemos <strong>apenas</strong> o que você autoriza na tela de permissões:
      </p>
      <ul>
        <li><strong>Perfil:</strong> identificador da conta, nome de usuário, nome, foto de perfil e tipo de conta (permissão <code>instagram_business_basic</code>);</li>
        <li><strong>Publicação:</strong> autorização para publicar fotos, vídeos e carrosséis no feed (permissão <code>instagram_business_content_publish</code>);</li>
        <li><strong>Métricas:</strong> alcance, curtidas, comentários, salvamentos e dados semelhantes dos posts publicados (permissão <code>instagram_business_manage_insights</code>);</li>
        <li><strong>Token de acesso:</strong> a credencial que a Meta fornece para o GAD agir em nome da conta.</li>
      </ul>
      <LegalCallout variant="mint" title="Como usamos">
        <p>Esses dados servem só para publicar, na conta conectada, os posts <strong>aprovados</strong> no fluxo do GAD e para mostrar o desempenho deles no painel da agência e do cliente.</p>
      </LegalCallout>
      <LegalCallout variant="brand" title="O que não fazemos">
        <ul>
          <li>Não vendemos, alugamos nem cedemos dados do Instagram a terceiros;</li>
          <li>Não usamos esses dados para publicidade, criação de perfis ou treinamento de modelos;</li>
          <li>Não lemos mensagens diretas e não publicamos nada sem aprovação no fluxo.</li>
        </ul>
      </LegalCallout>
      <p>
        O token de acesso fica guardado <strong>apenas no servidor</strong> e nunca é enviado ao navegador. Você pode revogar o acesso a qualquer momento, desconectando a conta no GAD ou, no Instagram, em <strong>Configurações › Apps e sites</strong>. Ao desconectar, o token é apagado. O uso desses dados segue os <a href="https://developers.facebook.com/terms/" target="_blank" rel="noopener">Termos da Plataforma Meta</a>.
      </p>
    </LegalSection>

    <LegalSection id="compartilhamento" :number="4" title="Com quem compartilhamos" :icon="Share2">
      <p>O GAD <strong>não vende nem aluga</strong> dados pessoais. O compartilhamento acontece só no necessário:</p>
      <ul>
        <li><strong>Dentro da agência:</strong> membros vinculados à mesma agência veem o <strong>nome e a foto</strong> uns dos outros. O seu e-mail só é visível para você;</li>
        <li><strong>Provedores de infraestrutura:</strong> hospedagem da aplicação e do banco de dados (Amazon Web Services) e do site (Vercel), que tratam os dados apenas para manter o serviço no ar;</li>
        <li><strong>Meta (Instagram):</strong> quando você conecta uma conta, enviamos à Meta o conteúdo aprovado para publicação;</li>
        <li><strong>Autoridades:</strong> mediante ordem judicial ou requisição legal fundamentada.</li>
      </ul>
    </LegalSection>

    <LegalSection id="retencao" :number="5" title="Retenção e exclusão" :icon="Clock">
      <ul>
        <li><strong>Conta ativa:</strong> os dados ficam guardados enquanto a conta existir;</li>
        <li><strong>Conta desativada:</strong> pode ser restaurada por <strong>30 dias</strong>. Depois disso, os dados cadastrais são excluídos definitivamente;</li>
        <li><strong>Registro histórico:</strong> em posts já publicados e no histórico de atividades da agência, mantemos apenas o <strong>nome</strong> de quem participou, sem e-mail nem foto;</li>
        <li><strong>Registros de acesso:</strong> guardados por 6 meses, como exige o art. 15 do Marco Civil da Internet;</li>
        <li><strong>Instagram:</strong> ao desconectar a conta, o token é apagado na hora. As métricas já exibidas deixam de ser atualizadas.</li>
      </ul>
      <p>O passo a passo para pedir a exclusão está em <router-link to="/data-deletion">Exclusão de dados</router-link>.</p>
    </LegalSection>

    <LegalSection id="seguranca" :number="6" title="Segurança" :icon="Lock">
      <ul>
        <li>Toda a comunicação com a plataforma usa conexão criptografada (HTTPS);</li>
        <li>As senhas são guardadas com hash criptográfico e ninguém, nem os administradores, consegue lê-las;</li>
        <li>Cada perfil (agência, cliente, redator ou designer) acessa apenas o que lhe pertence, com isolamento por agência no banco de dados;</li>
        <li>Tokens de convite expiram e o vínculo é bloqueado temporariamente após tentativas erradas seguidas.</li>
      </ul>
    </LegalSection>

    <LegalSection id="armazenamento-local" :number="7" title="Cookies e armazenamento local" :icon="Cookie">
      <p>
        Usamos o armazenamento local do navegador (<code>localStorage</code>) só para manter a sua sessão. A aba aberta no painel fica registrada no endereço da página. <strong>Não usamos cookies de rastreamento nem de publicidade.</strong>
      </p>
    </LegalSection>

    <LegalSection id="direitos" :number="8" title="Seus direitos" :icon="UserCheck">
      <p>Pelo art. 18 da LGPD, você pode pedir a qualquer momento:</p>
      <ul>
        <li>confirmação de que tratamos seus dados e acesso a eles;</li>
        <li>correção de dados incompletos ou desatualizados (a maioria pode ser editada em <strong>Meu Perfil</strong>);</li>
        <li>anonimização, bloqueio ou exclusão de dados desnecessários;</li>
        <li>portabilidade dos dados;</li>
        <li>revogação de consentimentos, como a conexão com o Instagram.</li>
      </ul>
    </LegalSection>

    <LegalSection id="contato" :number="9" title="Contato" :icon="Mail">
      <LegalCallout variant="brand" title="Encarregado de dados (DPO)">
        <p>{{ company.responsible }}: <a :href="`mailto:${company.email}`">{{ company.email }}</a></p>
        <p>Respondemos em até 15 dias.</p>
      </LegalCallout>
    </LegalSection>

    <LegalSection id="alteracoes" :number="10" title="Alterações desta política" :icon="RefreshCw">
      <p>
        Esta política pode mudar quando houver novas funcionalidades ou mudanças na lei. A data no topo indica a última atualização. Mudanças relevantes serão avisadas na plataforma.
      </p>
    </LegalSection>
  </LegalLayout>
</template>

<script setup lang="ts">
import {
  Building, Clock, Cookie, Database, Camera, Lock, Mail, RefreshCw, Share2, ShieldCheck, UserCheck,
} from '@lucide/vue'
import LegalLayout from '@/components/legal/LegalLayout.vue'
import LegalSection from '@/components/legal/LegalSection.vue'
import LegalCallout from '@/components/legal/LegalCallout.vue'
import { company } from '@/legal/company'

const sections = [
  { id: 'quem-somos', title: 'Quem somos' },
  { id: 'dados-coletados', title: 'Dados que coletamos' },
  { id: 'instagram', title: 'Dados do Instagram' },
  { id: 'compartilhamento', title: 'Com quem compartilhamos' },
  { id: 'retencao', title: 'Retenção e exclusão' },
  { id: 'seguranca', title: 'Segurança' },
  { id: 'armazenamento-local', title: 'Cookies e armazenamento local' },
  { id: 'direitos', title: 'Seus direitos' },
  { id: 'contato', title: 'Contato' },
  { id: 'alteracoes', title: 'Alterações desta política' },
]

const collected = [
  {
    title: 'Cadastro e perfil',
    data: 'nome, e-mail, senha (com hash), tipo de usuário e foto de perfil.',
    purpose: 'criar a conta, autenticar e controlar o que cada perfil pode acessar.',
    basis: 'execução de contrato (art. 7º, V).',
  },
  {
    title: 'Acesso e auditoria',
    data: 'IP, data e hora de acesso, navegador e histórico de ações (criação, edição, aprovação e exclusão de posts).',
    purpose: 'segurança, prevenção de fraude e guarda legal de registros.',
    basis: 'obrigação legal (art. 7º, II, e art. 15 do MCI) e legítimo interesse (art. 7º, IX).',
  },
  {
    title: 'Conteúdo e mídias',
    data: 'textos, legendas, imagens, vídeos, miniaturas geradas e comentários.',
    purpose: 'prestar o serviço de criação, revisão, aprovação e publicação.',
    basis: 'execução de contrato (art. 7º, V).',
  },
  {
    title: 'Integração com o Instagram',
    data: 'perfil da conta conectada, token de acesso e métricas dos posts publicados.',
    purpose: 'publicar o conteúdo aprovado e mostrar o desempenho. Detalhes na seção 3.',
    basis: 'consentimento (art. 7º, I) e execução de contrato (art. 7º, V).',
  },
]
</script>
