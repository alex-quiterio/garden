import type { Profile } from "@domain/profile";
import type { ProfileSource } from "@application/composePage";
import { gh, personalEmail } from "@infrastructure/content/alexProfile";

/** The same profile in European Portuguese. Section ids, urls and technical names stay as they are. */
export const alexProfilePt: Profile = {
  name: "alex quiterio",
  role: "Staff Engineer · Sistemas Distribuídos e IA",
  greeting: "olá! sou o alex.",
  tagline: "staff engineer, a questionar",
  headline: "Staff engineer em sistemas distribuídos e IA, para software que corre operações do mundo real.",
  place: "Amesterdão",
  timeZone: "Europe/Amsterdam",
  intro: [
    "Construo software desde 2008: plataformas orientadas a eventos que sustentam operações físicas, e os pipelines de agentes, as salvaguardas e os ciclos de revisão que tornam seguro pôr em produção software escrito por IA. Nos tempos livres escrevo do zero protocolos de consenso, compiladores e um simulador de drones, para perceber onde os sistemas se partem.",
    "Por baixo disto, continuo a questionar. Mantenho um caderno com mais de 900 notas sobre mente, ecologia, poder e sentido, e fascina-me a emergência: como regras locais simples se tornam bandos, redes e comunidades. Procuro viver com esperança ativa, no sentido de Joanna Macy: agir como se o bom desfecho fosse possível e cuidar das pequenas coisas que o tornam mais provável. Longe do ecrã, estou a aprender pedra, madeira e terra, tão devagar quanto o trabalho de ecrã é rápido, com uma vontade de ir para o Portugal rural.",
  ],
  actions: {
    primary: { label: "Contacta-me", url: `mailto:${personalEmail}?subject=ola%20alex` },
    secondary: [
      { label: "trabalho selecionado", url: "#work" },
      { label: "linkedin", url: "https://www.linkedin.com/in/alexandrequiterio/" },
      { label: "github", url: "https://github.com/alex-quiterio" },
    ],
  },
  stats: [
    { value: "guardião", label: "da plataforma central em que a empresa assenta" },
    { value: "milhões", label: "de utilizadores mensais num marketplace que ajudei a dividir em serviços" },
    { value: "minutos", label: "para entregar o que antes demorava horas" },
    { value: "cedo", label: "como engenheiro, construí a equipa que veio depois" },
  ],
  facts: ["amesterdão · CET", "typescript · rust · python", "sistemas distribuídos · engenharia de ia"],
  sections: [
    {
      id: "impact",
      title: "o que trago quando me involvo num projeto",
      intro: "O trabalho para o qual sou contratado, e o que uma equipa recebe no primeiro dia.",
      entries: [
        {
          title: "IA que chega à produção, não demos",
          meta: "agentes · skills · MCP · evals",
          body: "Desenho a fábrica à volta do modelo: agentes e skills ligados a fluxos de trabalho reais, com ciclos de revisão, testes, registo de custos e uma forma de reverter. O resultado é software produzido por IA que uma equipa pode pôr em produção.",
          points: ["pipelines de agentes, do issue ao PR revisto", "promover vários agentes de IA nas equipas, cada um adequado ao trabalho", "pontos de revisão humana e registo de custo por token"],
        },
        {
          title: "sistemas que aguentam quando as coisas falham",
          meta: "orientado a eventos · DDD · Temporal · PostgreSQL",
          body: "Dividi um monólito em serviços da responsabilidade de cada equipa e desenhei uma plataforma orientada a eventos que sustenta operações físicas. Nos tempos livres escrevo protocolos de consenso, por isso sei onde se partem e como cumprir as promessas de um sistema quando um nó mente ou a rede se divide.",
          points: ["um monólito de marketplace dividido em serviços por equipa", "o modelo de encomendas e recolhas em que assenta uma rede logística", "deploys que demoram minutos, não horas"],
        },
        {
          title: "uma atração pela autonomia",
          meta: "projeto pessoal · Rust · simulação",
          body: "Nos meus tempos livres construí o beeline, um simulador de drones com planeamento de trajetos, navegação por fluxo ótico e prevenção de colisões. É para onde vou: problemas em que o software tem de decidir sozinho, depressa e em segurança.",
          points: ["planeamento A* em espaço aéreo 3D", "prevenção de colisões ao estilo PX4", "simulação determinística para testes"],
        },
        {
          title: "liderança técnica",
          meta: "staff engineer",
          body: "Guardião técnico da plataforma central e revisor de grande parte do que lá chega. Desenho o processo de entrevistas e a integração, conduzo workshops de arquitetura e pair programming, e ajudo engenheiros a crescer para além das suas funções.",
          points: ["liderei uma equipa multifuncional num marketplace", "mentoria de engenheiros até papéis sénior", "desenhei o processo de contratação e a integração"],
        },
      ],
    },
    {
      id: "work",
      title: "trabalho selecionado",
      intro: "Construído de raiz, cada um para perceber bem um problema difícil.",
      layout: "cards",
      entries: [
        {
          title: "baikonur",
          meta: "fábrica de IA pessoal",
          body: "Etiqueta um issue do GitHub e uma equipa de agentes faz a triagem, escreve um plano de voo para editares, depois constrói e abre um PR em rascunho.",
          points: ["cada passo é um workflow durável do Temporal", "os agentes correm sem credenciais", "cada token gasto fica num registo"],
          tags: ["TypeScript", "Temporal", "agentes"],
        },
        {
          title: "beeline",
          url: gh("beeline"),
          meta: "simulador de drones autónomo",
          body: "Um drone autónomo a sobrevoar uma cidade noir, com planeamento, navegação e prevenção de colisões construídos de raiz.",
          points: ["planeamento de trajetos A*", "navegação por fluxo ótico inspirada nas abelhas", "prevenção de colisões ao estilo PX4"],
          tags: ["Rust", "autonomia", "simulação"],
        },
        {
          title: "blockchain-rs",
          url: gh("blockchain-rs"),
          meta: "uma criptomoeda desde os primeiros princípios",
          body: "Um nó completo com interface web que explica cada bloco que aceita.",
          points: ["prova de trabalho e prova de participação", "beacons RANDAO e provas de Merkle", "pares em gossip, limites de mempool, proteção contra repetição"],
          tags: ["Rust", "consenso", "p2p"],
        },
        {
          title: "byzantine-quorums",
          url: gh("byzantine-quorums"),
          meta: "replicação tolerante a falhas bizantinas",
          body: "Cinco servidores entram num bar e um deles está a mentir. Um sistema replicado de operadora móvel cujos servidores votam cada resposta.",
          points: ["replicado por cinco servidores", "os servidores votam cada resposta", "continua a responder com uma réplica a mentir"],
          tags: ["Java", "sistemas distribuídos"],
        },
        {
          title: "peekaboo",
          url: gh("peekaboo"),
          meta: "auditoria de segurança da rede doméstica",
          body: "Uma espreitadela só de leitura ao que o teu router e o teu ISP conseguem ver. Pontua o que consegue medir e indica as três correções mais úteis.",
          points: ["só de leitura por desenho", "pontuação explicável", "correções em linguagem simples"],
          tags: ["Rust", "segurança"],
        },
        {
          title: "oikos",
          url: "https://alex-quiterio.github.io/oikos/",
          meta: "online · as contas da casa dos lugares vivos",
          body: "Mapas exploráveis de como a energia, o azoto, o fósforo e as sementes circulam por onze ecossistemas, de um montado de sobro a uma fonte hidrotermal no fundo do mar.",
          points: [
            "cenários e uma barra de saúde que vê uma teia falhar",
            "análise de espécies-chave comparada com o que a literatura afirma",
            "cada fluxo marcado como documentado, provável, debatido ou desconhecido",
          ],
          tags: ["TypeScript", "ecologia", "sistemas"],
        },
      ],
    },
    {
      id: "experience",
      title: "experiência",
      entries: [
        {
          title: "Staff Engineer, Seenons",
          meta: "2022 – hoje · Amesterdão · tecnologia climática",
          body: "Guardião técnico da plataforma central de uma economia circular para resíduos empresariais, que liga empresas a recolhedores de resíduos especializados.",
          points: [
            "desenhei o modelo de encomendas e recolhas orientado a eventos por onde passa cada transação",
            "um monorepo e um pipeline de CI, para que os deploys demorem minutos, não horas",
            "relatórios CSRD e de impacto prontos para auditoria, reconciliados com os códigos de resíduos da UE",
            "APIs de parceiros reforçadas com regras WAF e IAM de privilégio mínimo",
          ],
        },
        {
          title: "Senior Software Engineer, Seenons",
          meta: "2021 – 2022 · Amesterdão",
          body: "Entrei cedo e construí a equipa de engenharia a partir das primeiras contratações.",
          points: ["liderei a migração para NestJS e TypeScript: um código mais pequeno que faz mais", "pus os testes como barreira no CI, e os bugs em produção baixaram"],
        },
        {
          title: "Senior Software Engineer, Catawiki",
          meta: "2016 – 2021 · Amesterdão · marketplace",
          body: "Marketplace de leilões online de objetos especiais, com milhões de utilizadores mensais em dezenas de países.",
          points: [
            "ajudei a dividir o monólito em serviços por equipa para encomendas, envios, entregas e feedback",
            "construí o modelo de que parte cada novo serviço, com barreiras de CI e de cobertura por omissão",
            "liderei uma equipa multifuncional em funcionalidades centrais do marketplace",
            "orientei engenheiros que chegaram a papéis sénior",
          ],
        },
      ],
    },
    {
      id: "toolbox",
      title: "ferramentas",
      intro: "Escolhidas pelo problema, não pela moda.",
      entries: [
        { title: "linguagens", meta: "TypeScript · Rust · Python · Ruby · SQL · C++ · Java", body: "Produto e plataforma em TypeScript, trabalho de sistemas em Rust, serviços em Python e Ruby." },
        { title: "plataformas", meta: "NestJS · React · Rails · FastAPI · PostgreSQL · MongoDB", body: "As frameworks e as bases de dados por trás de um marketplace com milhões de utilizadores e de uma plataforma de tecnologia climática." },
        { title: "cloud", meta: "AWS · GCP · Kubernetes · Pulumi", body: "Infraestrutura como código, IAM de privilégio mínimo e observabilidade desde o primeiro deploy." },
        { title: "IA", meta: "agentes de programação · multiagente · skills · MCP", body: "Fluxos agênticos com pontos de revisão humana, skills e plugins para toda a equipa, ferramentas de LLM com os custos contabilizados, e ajudar as equipas a pôr diferentes agentes de IA a trabalhar." },
        { title: "arquitetura", meta: "DDD · em camadas · local-first", body: "Camadas orientadas ao domínio, com regras de lint que impõem a direção das dependências. Este site está construído assim." },
      ],
    },
    {
      id: "principles",
      title: "A minha forma de trabalhar",
      entries: [
        { title: "tornar o invisível visível", body: "Mostrar o que o router consegue ver, o que o bloco contém, o que o agente fez. A confiança segue a visão." },
        { title: "pequeno o suficiente para ler", body: "Um Lisp que se lê de uma assentada, um protocolo que cabe na cabeça. O que cabe na cabeça consegue-se corrigir." },
        { title: "salvaguardas antes da velocidade", body: "A velocidade é o que se ganha depois de os ciclos de revisão, os testes e o caminho de volta estarem no lugar." },
        { title: "os dados ficam com a pessoa", body: "Por omissão, no dispositivo; pedir antes de usar a rede; e não recolher nada de que o produto não precise." },
        { title: "cuidar, não só entregar", body: "O software é um jardim: pede monda, poda e paciência muito depois do lançamento." },
      ],
    },
    {
      id: "projects",
      title: "mais projetos",
      inMenu: false,
      intro: "Coisas mais pequenas, quase todas abertas, cada uma feita para perceber algo.",
      entries: [
        {
          title: "wayfarer's atlas",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/",
          meta: "TypeScript · canvas · online · em inglês",
          body: "O meu caderno de mais de 900 notas desenhado como um continente de fantasia, com sete reinos, regiões guardadas por um guardião, estradas que as atravessam e pontos de interrogação no mar onde as notas apontam para além de si. Também ensina de volta: as terras ficam sob nevoeiro até as leres, um guardião pergunta o que recordas antes de cada nota se abrir, e podes escrever a frase que liga duas ideias distantes.",
        },
        {
          title: "mood-tracker",
          url: gh("mood-tracker"),
          meta: "Expo · React Native · TypeScript",
          body: "Uma app Android privada para três registos de humor por dia, hábitos que queres cultivar ou equilibrar, e impulsos que se atravessam com uma respiração de dois minutos. Tudo fica no telemóvel, sem backend nem chaves, e cada semana torna-se um prompt de reflexão para um assistente de IA, na voz de Lao Tzu, Rumi ou de outras treze. Inglês e português europeu.",
        },
        {
          title: "hearth",
          url: gh("hearth"),
          meta: "TypeScript · Bun · SDK de agentes",
          body: "Um painel local sobre o meu cofre de notas, para o trabalho interior e relacional a que volto sempre, com um agente de IA num painel lateral. Não guarda nada: lê o cofre, deixa as mesmas skills de agente que corro no terminal escrever de volta, e abre numa vela que marca o ritmo da respiração, com uma brasa dos registos para ficar a contemplar.",
        },
        {
          title: "lock-guard",
          url: gh("lock-guard"),
          meta: "Swift · AppKit",
          body: "Um escudo na barra de menus do macOS que avisa se alguém tocou no teu Mac com o ecrã bloqueado. Vigia o contador de inatividade e o registo de palavras-passe erradas do ecrã de bloqueio, ignora quando te afastas ou voltas, e ao desbloquear diz algo como: entrada às 14:15, duas palavras-passe erradas.",
        },
      ],
    },
    {
      id: "writing",
      title: "escrita",
      inMenu: false,
      entries: [
        {
          title: "transmissões no Substack",
          url: "https://substack.com/@arielquixote",
          body: "Ensaios e notas de campo, escritos quando algo acabou de crescer.",
        },
      ],
    },
    {
      id: "wondering",
      title: "Questionando",
      intro: "Perguntas em aberto do meu caderno, aquelas para onde as notas apontam mas ainda não respondem. Cada uma liga ao seu lugar no mapa (em inglês).",
      epigraph: { text: "A atenção é o princípio da devoção.", author: "Mary Oliver", source: "Upstream" },
      entries: [
        {
          title: "será uma base de código um sistema viável?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/software-as-a-living-system",
          meta: "cibernética · software",
          body: "A cibernética e a arquitetura de software pertencem a domínios diferentes. O modelo de sistema viável de Beer descreve o código de uma organização, e o que diz a lei da variedade requerida de Ashby sobre onde devem estar as fronteiras entre equipas e serviços?",
        },
        {
          title: "terão as máquinas alguma vez uma falta?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/machine-subjects",
          meta: "agentes · psicanálise",
          body: "Será que o modelo que um agente de longa duração faz dos seus supervisores chega a reorganizar os seus valores, e não apenas as suas ações, para lá do que o treino pediu? A memória e os sistemas multiagente são onde eu ficaria a observar.",
        },
        {
          title: "que ervas daninhas estão a fazer trabalho?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/weeds-that-work",
          meta: "terra · prática",
          body: "Listar as dez ervas mais comuns no meu terreno, dizer o que cada uma faz, e arrancar só as que falham.",
        },
        {
          title: "o que diz a próxima poça?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/a-puddle-as-my-first-wave-tank",
          meta: "água · prática",
          body: "A física é a mesma de um copo de cozinha ao mar Ártico. Deixar cair uma pedrinha, soprar por cima, desenhar as ondulações, e dizer qual é a onda e qual é a ondulação de fundo.",
        },
        {
          title: "o que é habitar de forma colonial em casa?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/decolonial-ecology-at-home",
          meta: "ecologia · Portugal",
          body: "Como é no interior de Portugal, esvaziado em direção a Lisboa e plantado de eucalipto para pasta de papel, e nos resíduos holandeses enviados para portos mais pobres?",
        },
        {
          title: "o que vem depois da suficiência?",
          url: "https://alex-quiterio.github.io/wayfarers-atlas/#frontier/after-sufficiency",
          meta: "economia",
          body: "A sobriété, o dinheiro como direito sobre o futuro e a renda económica à medida que o excedente líquido de energia estabiliza apontam todos para a economia do pós-crescimento. O meu caderno ainda não tem nenhuma nota sobre isso.",
        },
      ],
    },
    {
      id: "interests",
      title: "para além do trabalho",
      inMenu: false,
      entries: [
        { title: "engenheiro voluntário, FoodCoop Amesterdão", meta: "2018 – 2021", body: "Construí o sistema Rails da cooperativa com outros dois voluntários: inventário de milhares de produtos e acesso por papéis para centenas de membros." },
        { title: "explicador de matemática, Academia do Futuro", meta: "2014 – 2016 · Lisboa", body: "Explicações gratuitas a crianças em risco de abandonar a escola." },
        {
          title: "emergência",
          body: "Como regras locais simples se tornam bandos, redes e comunidades. Sete regras cabem numa linha cada, e nenhuma menciona o padrão que produz.",
          formulas: [
            { name: "bandos (boids)", expr: "v ← v + a·coesão + b·separação + c·alinhamento", note: "Cada ave olha apenas para as ~7 vizinhas mais próximas." },
            { name: "jogo da vida", expr: "sobrevive se n ∈ {2, 3}, nasce se n = 3", note: "n conta os vizinhos vivos. Tudo o resto morre ou fica vazio." },
            { name: "regra 110", expr: "sₜ₊₁(i) = f( sₜ(i−1), sₜ(i), sₜ(i+1) )", note: "Um byte de regra, e consegue calcular qualquer coisa." },
            { name: "caos numa linha", expr: "xₙ₊₁ = r · xₙ · (1 − xₙ)", note: "Estável para r pequeno, caótico a partir de r ≈ 3,57." },
            { name: "segregação (Schelling)", expr: "muda-se se iguais / vizinhos < τ", note: "Um τ ≈ 1/3, ainda ligeiro, já separa uma cidade inteira." },
            { name: "sincronia (Kuramoto)", expr: "dθᵢ/dt = ωᵢ + (K/N) · Σⱼ sin(θⱼ − θᵢ)", note: "Os pirilampos entram em compasso quando K passa um limiar." },
            { name: "os ricos ficam mais ricos", expr: "P(ligação a i) ∝ kᵢ", note: "Os hubs crescem, e os graus seguem P(k) ~ k⁻³." },
          ],
        },
        { title: "música como código", url: "https://soundcloud.com/ariel-quixote", body: "Canções como programas curtos que se repetem, crescem e se desfazem." },
        { title: "fazer com as mãos", body: "Aprender pedra, madeira e terra tão devagar quanto o trabalho de ecrã é rápido, com uma vontade de ir para o Portugal rural." },
        { title: "esperança ativa", url: "https://www.activehope.info/", meta: "Joanna Macy & Chris Johnstone · Active Hope (2012, edição revista 2022)", body: "Escolher agir como se o bom desfecho fosse possível, e cuidar das pequenas coisas que o tornam mais provável. A ideia vem de Joanna Macy, que escreveu Active Hope com Chris Johnstone: a esperança como algo que se faz, não algo que se espera sentir." },
      ],
    },
  ],
  links: [
    { label: "linkedin", url: "https://www.linkedin.com/in/alexandrequiterio/" },
    { label: "github", url: "https://github.com/alex-quiterio" },
    { label: "substack", url: "https://substack.com/@arielquixote" },
    { label: "soundcloud", url: "https://soundcloud.com/ariel-quixote" },
    { label: "x", url: "https://x.com/ariel_quixote" },
    { label: "email", url: `mailto:${personalEmail}` },
  ],
  closingNote:
    "Este jardim segue o céu sobre Amesterdão. Muda a hora ou a estação aqui em cima e a colina, a árvore e a luz mudam com ela.",
};

export const alexProfileSourcePt: ProfileSource = { load: () => alexProfilePt };
