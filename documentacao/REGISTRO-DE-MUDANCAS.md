# Registro de mudanças

## 07/12/2026 — Cadastro de "TDAH Descomplicado" no catálogo

- Incluído no seed do EstanteApp (`app/main/db/seed.ts`) o item **TDAH Descomplicado** na categoria `01_TDAH`, status `rascunho`, apontando para `01_TDAH/TDAH-Descomplicado_ebook.html` (arquivo ainda pendente).
- Origem do cadastro: produto descrito na landing do repo `tdah-descomplicado` (kit de 3 módulos + guia de áudio de resgate, checkout Cakto).
- Nenhum arquivo foi movido para `conteudo/`; a entrada de conteúdo continua aguardando produção, revisão e aprovação explícita do usuário, conforme o fluxo editorial.
- Inventário atualizado com o item como candidato (sem autorizar publicação).

## 01/08/2026 — Organização editorial inicial

- Criado o inventário de materiais em `INVENTARIO-DE-MATERIAIS.md`.
- Documentado o fluxo obrigatório: revisão → aprovação explícita → entrada em `conteudo/`.
- Mantidos todos os ebooks, cópias e caminhos existentes sem movimentação, exclusão ou renomeação.

## 01/08/2026 — Instruções para Claude Code

- Criado `Agentes/CLAUDE.md` com regras operacionais e de segurança para o Claude Code, no mesmo espírito de `AGENTS.md`.
- Atualizado `Agentes/README.md` para referenciar os dois arquivos de instrução.

## 01/08/2026 — Integração do EstanteApp

- Integrado em `app/` o código atualizado do aplicativo Electron/React.
- Incluídos a administração de ebooks e categorias, leitores de PDF/HTML/Markdown, serviços compartilháveis e o modo móvel PWA para rede local.
- Mantidos fora do repositório dados locais, segredos, dependências instaladas, builds, instaladores e materiais editoriais ainda não aprovados.

## 26/11/2026 — Design de telas: avisos educativos e leitor paginado

- Avisos educativos com os textos do design em Login, Dashboard, Categoria e rodapé do leitor (`app/renderer/routes/`).
- Leitor paginado para todos os formatos, com virada de página 3D de 0,8 s e numeração no pé da folha:
  - PDF: cada página do documento é uma folha (`PdfReader.tsx`).
  - HTML e Markdown: o texto flui em colunas CSS da largura da folha e quebra linha a linha, sem páginas vazias.
  - Controles e progresso compartilhados em `components/reader/PagedReader.tsx`; animações em `tailwind.config.ts`.
- Removido `components/reader/ScrollReader.tsx`, que não tinha mais uso depois da paginação em colunas.
- Não implementados nesta etapa: ganchos de 6 segundos e as duas pausas ativas (mini-teste e playground). Dependem de decisão sobre onde esse conteúdo entra nos ebooks.
- Validado com `npm run typecheck` e `npm run build`, e no navegador com um `window.api` simulado (paginação, virada, PDF e layout de celular).

## 2026-12-16 — Revisão de segurança do repositório

Feito a partir da revisão do repositório público no GitHub (após merge do PR #6):

- **Senha padrão removida do código**: `seed.ts` não fixa mais senha no fonte. A senha inicial do
  ADMIN agora vem de `ESTANTE_ADMIN_PASSWORD` ou é gerada aleatoriamente e impressa uma única vez
  no console. `ESTANTE_RESET_ADMIN=1` segue funcionando, também com a mesma lógica.
- **Backdoor de debug restrito a desenvolvimento**: `ESTANTE_DEBUG_OPEN` (login automático como
  ADMIN) agora exige `NODE_ENV=development`; em build de produção não faz nada.
- **Hardening do servidor mobile**: `serveStatic` valida com `path.resolve` que o caminho pedid
  fica dentro de `PUBLIC`, bloqueando `../`; comentário documenta que o token via `?t=` é
  exclusivo dos endpoints de arquivo (iframe/img do leitor).
- **Skill órfã removida**: `app/.agents/skills/supabase-server/` e `skills-lock.json` zerados —
  a dependência `@supabase/server` já foi removida do projeto.
- **LICENSE (MIT)** adicionada na raiz, coerente com `"license": "MIT"` do `package.json`.
- **CI**: `.github/workflows/ci.yml` — `npm ci` (sem binário do Electron) + `typecheck` + `build`
  em cada PR e push em `main`, rodando em `windows-latest`.
- Documentação atualizada (`AGENTS.md`, `README.md` do app, `copilot-instructions.md`) para refletir
  a nova geração de senha.
- Validado com `npm run typecheck` e `npm run build`.

## 2026-12-16 — Troca obrigatória da senha inicial e leitor do iPhone

- **Senha inicial visível**: o app abre sem console (`electron.exe`), então a senha aleatória do
  primeiro boot (e do `ESTANTE_RESET_ADMIN=1`) passa a aparecer numa janela, uma única vez. Não é
  gravada em disco nem impressa no console.
- **Troca obrigatória no primeiro login**: nova coluna `users.must_change_password` (com migração
  para bancos antigos). Enquanto estiver ligada, o backend só aceita a troca de senha e o app
  redireciona para Configurações; o servidor do iPhone recusa o login. A nova senha precisa ser
  diferente da atual. O reset do ADMIN também encerra as sessões antigas dele.
- **Leitor do iPhone**: o HTML/Markdown do ebook passa pelo DOMPurify (mesma configuração do
  `HtmlReader.tsx`) e o quadro do leitor perde `allow-same-origin` e `allow-scripts`, então um
  ebook não roda código nem lê o token salvo no aparelho. O DOMPurify é servido de
  `node_modules` em `/vendor/purify.min.js`; sem ele, o texto aparece como texto puro.
  Cache do service worker vai para `estante-mobile-v3`.

## 2026-12-16 — Senha via .env local + gerência de logins

- **Suporte a `.env` local** em `config.ts` (`loadLocalEnv`): lê `<userData>/.env` e `<cwd>/.env`
  (não versionados), sem sobrescrever env já definida. Com isso é possível fixar
  `ESTANTE_ADMIN_PASSWORD` na máquina do usuário sem comitar segredo nenhum.
- O seed do ADMIN passa a respeitar esse `.env` automaticamente (`initDatabase → getDbPath →
  getConfig → loadLocalEnv` roda antes de `seedIfEmpty`).
- **Aba "Usuários" na Administração** (`UsersPanel.tsx`): cria logins (usuário/email/senha/perfil),
  lista os existentes e remove (com confirmação; o próprio usuário é bloqueado). Usa os IPC
  `users:*` já existentes — faltava apenas a interface.
- Documentação (README do app, AGENTS.md) atualizada.
- Arquivos `.env` locais criados na máquina do usuário com a senha escolhida — fora do repositório.
- Validado com `npm run typecheck` e `npm run build`.

## 2026-12-16 — Leitores multi-formato: EPUB, TXT (PDF, HTML, MD já existentes)

- **EPUB nativo** (`epubjs@0.3.93`): novo `EpubReader.tsx` com folha de papel, slide de
  virada (0,43), temas claro/sépia/noite, zoom de fonte, teclado, bordas clicáveis,
  swipe de trackpad e progresso por `locations` (restaura a posição salva).
  O conteúdo do EPUB nunca executa scripts (iframe sandboxed).
- **TXT**: novo `TxtReader.tsx` — texto escapa para <p> e vai ao `PagedReader`
  (herda colunas CSS + virada de folha em 3D de graça).
- Backend: `ALLOWED_EXTENSIONS` + `detectFormat` + `openEbookContent` entregam
  EPUB como bytes e TXT como texto.
- Uploads (admin): aceita também `.epub` e `.txt` (dropzone e label da categoria).
- Rotações de página do app: `animate-route-in` (slide+fade) na troca de telas.
- Teste real: "TDAH Depois dos 40 — Nova Edição" (EPUB do acervo) no banco da máquina.
