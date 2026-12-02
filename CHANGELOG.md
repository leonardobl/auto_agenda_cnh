# Changelog

Todas as mudanças relevantes deste projeto são documentadas neste arquivo, organizadas por data (AAAA-MM-DD, da mais recente para a mais antiga), em português (pt-BR).

## 2026-12-02

### Corrigido

- Build da API continuava falhando na Vercel (`helmet()` "não chamável") depois de três tentativas (`esModuleInterop`, ponto de entrada da função serverless em `.js`, importação de namespace do `helmet`) — todas presumiam que o verificador de tipos da Vercel acabaria enxergando o tipo correto de alguma forma; na prática ele segue tratando a importação do `helmet` (pacote com empacotamento dual ESM/CJS, ver helmetjs/helmet#438) como o módulo inteiro em vez do tipo chamável, em qualquer formato de importação. Corrigido de vez sem depender de tipo nenhum: a importação é convertida com `as unknown as` para a assinatura de função que já sabemos ser a real, o que compila independente do que a Vercel inferir — o comportamento em tempo de execução não muda, pois a resolução real do módulo pelo Node continua igual. Sem efeito no desenvolvimento local, que já funcionava.

## 2026-11-15

### Adicionado

- Formulário do Google Forms para a avaliação dos 5 colegas/profissionais, linkado em `docs/07-avaliacoes/README.md` no lugar do processo manual em Markdown.
- Demonstração pública: front-end publicado no GitHub Pages a cada push em `main` (`.github/workflows/deploy-pages.yml`); back-end pronto para rodar como função serverless na Vercel (`apps/api/api/index.ts`, `apps/api/vercel.json`), com o banco hospedado no Supabase. Passo a passo de configuração das contas em "Demonstração pública" no README.
- Aviso na tela de login avisando que é um projeto de testes acadêmico (Cruzeiro do Sul Virtual), com as contas de demonstração dos três perfis.

### Alterado

- `apps/api`: `PORT` virou variável opcional (default `3333`); novo `DATABASE_SSL` habilita TLS para bancos gerenciados acessados pela internet pública (Supabase, Render, Neon, ...).

## 2026-10-03

### Adicionado

- Artefatos de planejamento e qualidade exigidos pelo Projeto Integrador II: diagramas UML (casos de uso, classes, sequência, atividades, estados, componentes), DER e decisões do banco, especificação OpenAPI da API, plano e relatório de testes (execução real contra PostgreSQL), jornadas de UX com capturas de tela reais dos três perfis, manual de uso (`MANUAL_DE_USO.md`), template de avaliação para os 5 avaliadores e roteiro do vídeo demonstrativo.

## 2026-09-28

### Alterado

- Back-end reorganizado no padrão MVC, como pede o enunciado do projeto: `routes/` (Router), `controllers/` (Controller), `models/` (Model — acesso ao banco e regras de negócio) e `views/` (View — formato do JSON de resposta). Nenhuma rota nem resposta da API mudou.
- Documentação atualizada: seção "Arquitetura do back-end (MVC)" no README com o fluxo de uma requisição e a tabela camada → diretório.
- Banco de dados trocado de SQLite para PostgreSQL, como prevê a especificação acadêmica. A API continua respondendo exatamente o mesmo; `created_at`/`updated_at` passam a vir em formato ISO 8601.
- Configuração local: o banco não é mais criado no `yarn install`. Agora é `docker compose -f infra/docker-compose.yml up -d`, `yarn install` e `yarn workspace @auto-agenda-cnh/api db:setup`, com a variável `DATABASE_URL` no lugar de `DB_PATH` (README atualizado).

### Adicionado

- Docker Compose (`infra/docker-compose.yml`) com o PostgreSQL de desenvolvimento e scripts `db:up`/`db:down`.
- Proteção contra reserva duplicada no próprio banco: duas aulas do mesmo aluno, instrutor ou veículo não podem se sobrepor, mesmo com pedidos simultâneos (aulas em sequência continuam permitidas). Testes de concorrência cobrem o caso.
- Testes do back-end (`yarn workspace @auto-agenda-cnh/api test`): suíte que sobe a API sobre um schema temporário do PostgreSQL, chama todos os endpoints e compara as respostas com um snapshot, garantindo que o comportamento HTTP não muda.

## 2026-09-18

### Adicionado

- Página institucional (`/`): site público de divulgação da autoescola fictícia, substituindo a tela de placeholder — cabeçalho com link para login, hero, seção "sobre" (tradição/experiência), serviços (categorias de CNH), galeria ilustrada, chamada para matrícula (WhatsApp) e rodapé com contato/redes sociais. 100% front-end, sem endpoint novo. Navegação por âncora com rolagem suave, sem esconder o título da seção atrás do cabeçalho fixo.

## 2026-09-11

### Adicionado

- Disponibilidade do instrutor: cada instrutor (ou o Admin em seu nome) pode declarar janelas semanais de disponibilidade e bloqueios pontuais (`GET/POST /instructors/:id/availability`, `GET/POST /instructors/:id/blocks`). Tela real em Instrutor > Disponibilidade.
- Os dois instrutores de demonstração já vêm com disponibilidade semanal semeada (segunda a sexta, 08:00–18:00).

### Alterado

- A busca e a reserva de aulas agora respeitam a disponibilidade declarada do instrutor: um instrutor sem nenhuma janela cadastrada nunca é oferecido, e um bloqueio exclui o instrutor no período correspondente — substituindo a simplificação anterior de que todo instrutor ativo estava sempre disponível.

## 2026-09-09

### Adicionado

- Conta de login para aluno: Admin pode conceder acesso a um aluno já cadastrado (`POST /students/:id/create-account`), revertendo a decisão anterior de que aluno não autentica neste projeto.
- Área do Aluno completa: perfil próprio (`GET/PATCH /students/me`, só telefone editável), Minha agenda e Histórico (mesma listagem de aulas, dividida por data), e agendamento self-service (busca de horários e reserva sem escolher aluno ou categoria — ambos resolvidos automaticamente a partir da conta logada).
- Um aluno de demonstração já vem com conta de login própria, documentado no README junto com as demais credenciais de teste.

### Alterado

- `GET /appointments`, `GET /availability/slots` e `POST /appointments` agora também aceitam o perfil Aluno, escopados server-side ao próprio aluno autenticado.

## 2026-09-08

### Adicionado

- Instrutor > Perfil: cada instrutor logado agora vê os próprios dados e pode editar o telefone de contato (`GET/PATCH /instructors/me`). Nome, documento, registro profissional e status continuam sendo alterados apenas pelo Admin.
- Documentação do critério de escopo do projeto: seção "O que é real vs. simulado" no README, explicando quais telas têm endpoint funcional e quais são simuladas apenas na interface.
- Admin > Início: painel com contagens reais de alunos, instrutores, veículos e aulas agendadas, além dos próximos agendamentos — sem endpoint novo, agregando dados já servidos pelas telas existentes.
- Admin > Configurações, Auditoria e Relatórios (esta última nova, com item no menu): últimas telas pendentes do Admin, implementadas como simulações de interface — sem endpoint novo em `apps/api`. Configurações exibe os valores reais do algoritmo de agendamento; Auditoria mostra eventos de exemplo; Relatórios simula uma exportação.

### Corrigido

- Botão "Sair" (Admin, Instrutor e Aluno): estava travado em um aviso de "ainda não disponível" mesmo com o back-end de logout já funcionando; agora encerra a sessão de verdade e volta para a tela de login.

## 2026-08-29

### Adicionado

- Recuperação de senha (`POST /auth/forgot-password`, `POST /auth/reset-password`): as telas "Esqueci minha senha" e "Redefinir senha" agora funcionam de ponta a ponta. Sem provedor de e-mail configurado, o link de redefinição é registrado no console da API em vez de enviado — ver README para como testar.
- Redefinir a senha agora encerra todas as sessões ativas do usuário, exigindo login novamente.

## 2026-08-25

### Adicionado

- Agenda própria do instrutor (`apps/web`, Instrutor > Minha agenda): cada instrutor logado vê somente as próprias aulas agendadas — primeiro fluxo autenticado fora do perfil Administrador.

### Alterado

- `GET /appointments` (`apps/api`) agora aceita também o perfil Instrutor, retornando apenas as aulas do próprio instrutor autenticado; a listagem passou a incluir os nomes de aluno, instrutor e veículo diretamente na resposta.
- Tela de Admin > Agenda simplificada para usar os nomes já vindos da API, removendo buscas extras que só existiam para resolver esses nomes.

## 2026-08-21

### Adicionado

- Agendamento de aulas (`apps/api`): buscar horários disponíveis e reservar uma aula (`GET /availability/slots`, `POST /appointments`, `GET /appointments`), restrito ao perfil Admin, com detecção real de conflito de horário para aluno, instrutor e veículo.
- Uma aula fictícia semeada automaticamente para demonstração.
- Tela real de Admin > Agenda: busca de horários disponíveis (com categoria preenchida automaticamente a partir do aluno selecionado), reserva e listagem das aulas já agendadas.
- Documento `CHECKLIST.md` com a visão geral do que já foi implementado por perfil (Aluno/Instrutor/Administrador) e do que ainda falta.

## 2026-08-11

### Adicionado

- Gestão de instrutores (`apps/api`): cadastrar (cria conta de login e perfil juntos, numa operação atômica), listar (com paginação, busca e filtro por status), consultar e editar instrutores (`/instructors`), restrito ao perfil Admin.
- Dois instrutores fictícios semeados automaticamente para demonstração, cada um com sua própria conta de login.
- Tela real de Admin > Instrutores: listagem (com e-mail vinculado), cadastro e edição em modal.

## 2026-08-05

### Adicionado

- Gestão de veículos (`apps/api`): cadastrar, listar (com paginação, busca e filtro por status), consultar e editar veículos (`/vehicles`), restrito ao perfil Admin. Diferente de alunos, o status (Ativo/Manutenção/Inativo) é alterado diretamente pela edição, sem ação separada de inativação.
- Três veículos fictícios semeados automaticamente para demonstração, um deles em manutenção.
- Tela real de Admin > Veículos: listagem, cadastro e edição em modal.

## 2026-08-04

### Adicionado

- Gestão de alunos (`apps/api`): cadastrar, listar (com paginação, busca e filtro por status), consultar, editar e inativar alunos (`/students`), restrito ao perfil Admin.
- Categorias de CNH (A, B, AB, C, D, E) semeadas automaticamente e consultáveis via `/license-categories`, usadas no cadastro de aluno.
- Cinco alunos fictícios semeados automaticamente para demonstração.
- Tela real de Admin > Alunos: listagem, cadastro e edição em modal, e inativação com confirmação.

## 2026-08-03

### Adicionado

- Back-end inicial (`apps/api`): servidor Express, health checks (liveness/readiness), tratamento de erros centralizado e validação obrigatória de variáveis de ambiente na inicialização.
- TypeScript no back-end (antes era JavaScript puro), por consistência com o front-end.
- Autenticação de verdade (`POST /auth/login`, `POST /auth/logout`, `GET /me`): sessão em token retornado no corpo da resposta, guardado no `sessionStorage` do front-end e enviado via cabeçalho `Authorization`.
- Mecanismo de migrations versionadas do banco de dados (tabelas `user` e `session`) e um usuário de demonstração semeado automaticamente (`admin@autoagenda.local`), documentado no `README.md`.
- Tela de login integrada ao back-end de verdade (antes só exibia um aviso de "em breve"), com redirecionamento para a área do perfil autenticado.

### Alterado

- Banco de dados SQLite migrado de `apps/web` para `apps/api` — o front-end não cria nem acessa mais o banco diretamente.

## 2026-08-02

### Adicionado

- Setup inicial do projeto: Vite + React + TypeScript, TailwindCSS v3, banco SQLite local.
- Reestruturação em monorepo (`apps/web`, `apps/api`, `packages/contracts`) e inclusão da especificação acadêmica (`docs/`).
- Shell da aplicação web: roteamento, providers globais (React Query, toasts) e navegação por perfil (Aluno/Instrutor/Administrador).
- Telas de autenticação: login, esqueci minha senha e redefinir senha, com validação (react-hook-form + zod) e controle de logout nos layouts de perfil.
- Primitivos de formulário reutilizáveis (`Button`, `TextField`).
- Utilitário `mergeClassNames` (clsx + tailwind-merge) para composição segura de classes Tailwind.
- Configuração de testes de componente com Cypress (unitário/integração) e primeiros testes.
- Changelog do projeto.
