<template>
  <LegalLayout
    badge="Termos de Uso e de Serviço"
    :badge-icon="FileText"
    title="Termos de Uso"
    subtitle="As regras para usar o GAD, incluindo a publicação de conteúdo no Instagram em seu nome."
    :sections="sections"
  >
    <LegalSection id="aceitacao" :number="1" title="Aceitação" :icon="Check">
      <p>
        Ao se cadastrar ou usar o <strong>{{ company.productName }}</strong> ("Plataforma"), disponível em <strong>{{ company.domain }}</strong>, você ("Usuário") declara que leu e concorda com estes Termos e com a <router-link to="/privacy">Política de Privacidade</router-link>. Se não concordar, não use a Plataforma.
      </p>
    </LegalSection>

    <LegalSection id="servico" :number="2" title="O serviço" :icon="Layers">
      <p>O GAD é uma plataforma (SaaS) para agências digitais, seus clientes, redatores e designers. Ela oferece:</p>
      <ul>
        <li>criação de posts, redação de legendas e envio de mídias;</li>
        <li>fluxo de revisão, aprovação e reprovação pelo cliente, com comentários;</li>
        <li>publicação do conteúdo aprovado em contas do Instagram conectadas e acompanhamento das métricas;</li>
        <li>histórico de atividades e auditoria;</li>
        <li>tokens de convite para vincular membros à agência.</li>
      </ul>
    </LegalSection>

    <LegalSection id="conta" :number="3" title="Conta e segurança" :icon="Key">
      <p>
        Você deve informar dados verdadeiros e manter a senha em sigilo. Você é responsável pelo que for feito com a sua conta. Se suspeitar de acesso indevido, troque a senha imediatamente pelo painel.
      </p>
      <p>
        O GAD não responde por acessos causados por senha compartilhada, perda de dispositivo ou descuido do Usuário.
      </p>
    </LegalSection>

    <LegalSection id="instagram" :number="4" title="Integração com o Instagram" :icon="Camera">
      <p>Ao conectar uma conta profissional do Instagram ao GAD, você:</p>
      <ul>
        <li>declara ser o titular da conta ou ter autorização dele para conectá-la;</li>
        <li>autoriza o GAD a <strong>publicar em nome da conta</strong> os posts aprovados no fluxo da Plataforma e a <strong>ler o perfil e as métricas</strong> desses posts;</li>
        <li>concorda em cumprir os <a href="https://help.instagram.com/581066165581870" target="_blank" rel="noopener">Termos de Uso do Instagram</a> e as regras da Meta sobre conteúdo.</li>
      </ul>
      <LegalCallout variant="brand" title="Publicação só com aprovação">
        <p>O GAD só publica um post depois que ele é aprovado no fluxo. Nenhum conteúdo é publicado sem essa etapa.</p>
      </LegalCallout>
      <p>
        A publicação depende dos serviços da Meta. O GAD não responde por recusas, atrasos, remoções ou instabilidades do Instagram, nem por mudanças nas regras da Meta. Você pode revogar a autorização a qualquer momento, desconectando a conta no GAD ou no Instagram, em <strong>Configurações › Apps e sites</strong>.
      </p>
    </LegalSection>

    <LegalSection id="conteudo" :number="5" title="Conteúdo e propriedade intelectual" :icon="PenLine">
      <p>
        <strong>Da Plataforma:</strong> o software, as interfaces, a marca e o código do GAD são protegidos pelas Leis nº 9.609/1998 e nº 9.610/1998.
      </p>
      <p>
        <strong>Dos Usuários:</strong> textos, imagens, vídeos e marcas enviados pertencem aos respectivos autores, agências ou clientes. Você concede ao GAD apenas a licença necessária para armazenar, exibir aos membros da agência e publicar esse conteúdo conforme o fluxo.
      </p>
      <LegalCallout title="Responsabilidade pelo conteúdo">
        <p>O GAD é uma ferramenta de gestão e não faz controle editorial. A responsabilidade por plágio, violação de marca, difamação ou qualquer ilícito no conteúdo é do Usuário e da agência que o produziu ou aprovou.</p>
      </LegalCallout>
    </LegalSection>

    <LegalSection id="vinculos" :number="6" title="Tokens e vínculos com a agência" :icon="Users">
      <p>
        A agência gera tokens de convite para vincular clientes, redatores e designers. Ela é responsável por decidir quem recebe acesso e por desvincular quem não deve mais tê-lo. Os tokens expiram e podem ser bloqueados após tentativas erradas.
      </p>
    </LegalSection>

    <LegalSection id="proibido" :number="7" title="O que é proibido" :icon="Ban">
      <ul>
        <li>tentar violar a segurança, a autenticação ou o banco de dados do GAD;</li>
        <li>fazer engenharia reversa ou copiar a Plataforma;</li>
        <li>enviar vírus, códigos maliciosos ou arquivos corrompidos;</li>
        <li>publicar conteúdo ilícito, enganoso ou que viole direitos de terceiros;</li>
        <li>contornar as permissões de cada perfil ou explorar falhas.</li>
      </ul>
    </LegalSection>

    <LegalSection id="disponibilidade" :number="8" title="Disponibilidade" :icon="Server">
      <p>
        Buscamos manter a Plataforma sempre no ar, mas ela depende de provedores de nuvem, de internet e da Meta. Podem ocorrer instabilidades, manutenções e casos de força maior. O GAD não responde por prazos de postagem perdidos por indisponibilidade temporária.
      </p>
    </LegalSection>

    <LegalSection id="encerramento" :number="9" title="Suspensão e encerramento" :icon="UserX">
      <p>
        Você pode desativar a sua conta a qualquer momento (veja <router-link to="/data-deletion">Exclusão de dados</router-link>). O GAD pode suspender ou encerrar contas que violem estes Termos ou a lei, ou que coloquem a Plataforma em risco.
      </p>
    </LegalSection>

    <LegalSection id="alteracoes" :number="10" title="Alterações" :icon="RefreshCw">
      <p>
        Estes Termos podem ser atualizados. A data no topo indica a versão vigente, e mudanças relevantes serão avisadas na Plataforma. Continuar usando o GAD depois da atualização significa concordar com a nova versão.
      </p>
    </LegalSection>

    <LegalSection id="foro" :number="11" title="Lei aplicável e foro" :icon="Scale">
      <p>
        Estes Termos seguem as leis brasileiras, em especial o Marco Civil da Internet (Lei nº 12.965/2014), a LGPD (Lei nº 13.709/2018) e o Código de Defesa do Consumidor, quando aplicável. Fica eleito o foro da <strong>Comarca de {{ city }}</strong>, ressalvado o direito do consumidor de propor ação no seu domicílio.
      </p>
    </LegalSection>
  </LegalLayout>
</template>

<script setup lang="ts">
import { Ban, Camera, Check, FileText, Key, Layers, PenLine, RefreshCw, Scale, Server, Users, UserX } from '@lucide/vue'
import LegalLayout from '@/components/legal/LegalLayout.vue'
import LegalSection from '@/components/legal/LegalSection.vue'
import LegalCallout from '@/components/legal/LegalCallout.vue'
import { company } from '@/legal/company'

const city = company.city.replace('/', ' – ')

const sections = [
  { id: 'aceitacao', title: 'Aceitação' },
  { id: 'servico', title: 'O serviço' },
  { id: 'conta', title: 'Conta e segurança' },
  { id: 'instagram', title: 'Integração com o Instagram' },
  { id: 'conteudo', title: 'Conteúdo e propriedade intelectual' },
  { id: 'vinculos', title: 'Tokens e vínculos' },
  { id: 'proibido', title: 'O que é proibido' },
  { id: 'disponibilidade', title: 'Disponibilidade' },
  { id: 'encerramento', title: 'Suspensão e encerramento' },
  { id: 'alteracoes', title: 'Alterações' },
  { id: 'foro', title: 'Lei aplicável e foro' },
]
</script>
