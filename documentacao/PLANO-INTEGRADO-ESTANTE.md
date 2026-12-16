# Plano integrado — Estante de Ebooks + Ebook-Factory + TDAH Descomplicado

Atualizado em 16/12/2026 a partir de verificação em disco (C: e D:), no checkout vivo da Cakto e nos arquivos citados. Este documento substitui o "Plano de vendas" avulso: ele funde esse plano, o prompt de revisão do e-book, o inventário de discos (`D:\Analise-Discos-2026-12-16\`) e o catálogo vivo da Estante.

## 0. Decisões que travam tudo (tomar antes do P0)

1. **Marca:** "TDAH Descomplicado" é o nome do Instituto TDAH Descomplicado (Yuri Maia), desde 2015, com livro e site homônimos (levantamento em `concorrentes-tdah.xlsx`, aba Resumo). Antes de escalar anúncios/afiliados: busca no INPI e decisão de manter ou renomear o produto de R$ 47.
2. **Posicionamento:** material sobre TDAH (exige revisão técnica, disclaimer no PDF e na landing, nada de alegação de melhora de sintoma) **ou** produtividade geral sem "TDAH" no título. A landing atual mistura os dois.
3. **Escada única de preço** (ver §3). Hoje coexistem três escadas: 14,90/29,90 (plano novo), 47+17 (landing/checkout vivo) e 37/47+17+97 (estratégia antiga).

## 1. Mapa das peças (verificado)

| Peça | Onde está | Papel no fluxo único | Status verificado |
|---|---|---|---|
| Obsidian (vault `Jean`) | `D:\Jean` (2.613 .md, aberto no app) | Cérebro editorial: notas, pendências, mapa do livro | `Ebooks\Rotina Leve\Rotina Leve.md` (status "em revisão", aviso de saúde na abertura) e `Rotina Leve - Pendências.md` com 8 pendências abertas. Entidade `tdah_descomplicado.md` propõe monorepo único — ainda não executado |
| Estante de Ebooks (app instalado) | `D:\Jean\Estante de Ebooks\Estante de Ebooks.exe`; dados em `C:\Users\jeanc\AppData\Roaming\Estante de Ebooks\estante.json` | Catálogo + leitor interno (não é loja) | 17 ebooks, 6 categorias (após integração §4). Nenhum link de venda nos registros legados |
| Estante de Ebooks (código-fonte) | `C:\Users\Jean\Projetos\apps\Estante-de-Ebooks\app\` (Electron + SQLite) | Versão nova do app | Nunca executada: nenhum `estante.db` no disco; `conteudo/` só tem README (vazia). Seed com categorias 01 TDAH / 02 Saúde Feminina / 03 Farmacologia / 05 Pesquisas — taxonomia diferente da do JSON vivo |
| MCP da Estante | `C:\Users\Jean\Projetos\apps\Estante-de-Ebooks\mcp\server.js` (criado 16/12) | Ponte agente↔catálogo | Antes o registro apontava para `C:\Users\jeanc\Projetos\estante-de-ebooks\mcp\server.js` (inexistente). Servidor novo testado: `tools/list` + `listar_categorias`/`listar_ebooks` respondendo do JSON vivo. Falta só apontar a config do agente para o caminho novo (env `ESTANTE_EBOOKS_SERVER_PATH`) |
| Ebook-Factory | `C:\Users\Jean\Copilot\Code\Ebooks\` (`gerar.mjs`, `livros\`, `saida\`, `vendas\`, `metricas.mjs`) | Produção: Markdown → PDF A4 (Edge) | Único livro completo: `mounjaro-sem-mitos` (24 arquivos md → `saida\mounjaro-sem-mitos.pdf`, 2,76 MB). `vendas\mounjaro-sem-mitos.html` é página de vendas em rascunho (5,6 KB) |
| Rotina Leve (conteúdo+landing) | `C:\Users\Jean\Projetos\rotina-leve-playbook\` | Produto/bump: 31 capítulos (20.113 palavras) + Parte 2 prática | Landing vende TDAH Descomplicado R$ 47 + Rotina Leve +R$ 17. Sem pixel/analytics (nenhum `fbq`/`gtag` no HTML). Domínio `rotinaleve.com.br` não resolve DNS. `export_pdf.py` lê `content\playbook.md` (precisa rodar `compile.py` antes) |
| PDF do Rotina Leve | `D:\Jean\Ebooks\Rotina Leve\Rotina Leve - Ebook.pdf` (1,17 MB) | Arquivo final do playbook | Gerado com design novo; pendente revisão dos 31 caps + regenerar (Pendências.md). Há duas variantes de 0,43 MB na pasta única com hashes diferentes entre si — reconciliar qual é a canônica |
| Concorrentes (Excel) | `C:\Users\jeanc\Documents\GitHub\extração mestre\concorrentes-tdah.xlsx` | Inteligência de preço/posicionamento | 30 produtos (24 Hotmart, 2 Eduzz, 4 Amazon). Hotmart ebook: mediana ~R$ 40, metade entre R$ 26–50, mín R$ 14,90, máx R$ 149,90. Nenhum checkout concorrente tinha order bump visível. 5 prometem melhora de sintoma, 8 insinuam |
| Cakto | Web (sem app local) | Venda/entrega | Checkout vivo verificado: "PlayBook – TDAH Descomplicado" R$ 47,00 + taxa R$ 0,99 (HTTP 200 em 16/12/2026). Não há "app Cakto" no disco |
| MetricaaS (métricas) | `Code\Ebooks\metricas.mjs` | Receita 6 meses (`one-off/gross/net-revenue`) | Script correto, somente leitura; exige env `METRICAAS_API_KEY` (metrics:read). Não executado (sem chave verificada). Não existe "lista de vendas" de compradores no disco |
| Gemini / NotebookLM | Vault `COFRE REMOTO` (OneDrive) `04 - Gemini e NotebookLM Studio\` + PDFs em `Copilot Notebook Uploads\` | Pesquisa/resumo de fontes | Guias existem por nome, mas são arquivos somente-nuvem do OneDrive: não foram legíveis nesta sessão. Status: não verificado em conteúdo |
| Pasta única de ebooks | `D:\Ebooks-Todos\` (01-TDAH, 02-Rotina-Leve, 03-Saude, 04-Outros) | Acervo consolidado p/ catalogar | 17 arquivos copiados (67,4 MB), 3 duplicatas por hash ignoradas, **64 falhas só-nuvem** (lista em `00-manifest.csv`). Originais intactos (cópia, não movimento) |

## 2. Ebook de saúde — qual é

Três candidatos, todos com status `verificar` na Estante (revisão técnica/clínica obrigatória antes de vender qualquer um):

- **Mounjaro Sem Mitos** — o mais avançado: 24 capítulos-fonte no Ebook-Factory, PDF gerado, grafo Canvas no Obsidian (`D:\Jean\Ebooks\Mounjaro sem Mitos\`), página de vendas em rascunho.
- **Venvanse no Corpo Humano** — DOCX revisado (4,84 MB) já na pasta única.
- **Corpo em Sintonia** — só na nuvem do OneDrive no momento da coleta; baixar antes de avaliar.

## 3. Escada de produto reconciliada (recomendação)

Evidência: a R$ 47 o produto está no topo da faixa comum de ebook Hotmart (mediana ~R$ 40), não fora dela. O plano de R$ 14,90/R$ 29,90 não tem lastro além de hipótese e colidiria com o checkout vivo.

**Escada proposta (uma só):**

1. **Isca grátis/orgânica** — extrato de 5–8 páginas do cap. 26 ("Recuperar de dias ruins") + Checklist Primeiros 5 Minutos. Papel: captura para WhatsApp/email, sem checkout.
2. **Modo Dia Difícil — R$ 14,90** (teste): microguia montado por extração dos capítulos/bônus existentes (não produção do zero). Papel: porta de entrada paga barata e/ou order bump visual na Cakto (bump barato é o diferencial que nenhum dos 30 concorrentes usa).
3. **Sistema Atrito Zero — R$ 47**: renomear/reaproveitar o produto vivo (já existe PDF `sistema-atrito-zero.pdf` no catálogo, id 7) em vez de lançar um segundo principal de R$ 29,90. Resolve a colisão de marca do item 13 do catálogo.
4. **Rotina Leve completa — +R$ 17 (bump já configurado)**: manter como bump do principal, com checkout próprio só se virar produto independente (pendência já anotada em `Rotina Leve - Pendências.md`).

Se a decisão de marca for manter "TDAH Descomplicado", a escada 3–4 já está de pé na Cakto e o item 2 vira o único produto novo.

## 4. Catálogo da Estante após a integração

Backup pré-integração em `08-plano-integrado-estante\estante.json.bak-antes-integracao-2026-12-16`. Nova categoria 06 "Saúde e Bem-estar". Registros agora: 17 ebooks / 6 categorias. Mapeamento completo em `catalogo-estante-mapeado.csv`.

Pendências de catálogo (não apagadas automaticamente):

- **Rotina Leve duplicado**: id 9 (rascunho, importado) × id 14 (pronto, registro canônico proposto). Manter um, migrar o `arquivo` do outro.
- **Sistema Atrito Zero (id 7)** já existia com PDF em `C:\Users\jeanc\worktmp\tdah-descomplicado\content\` — conferir se é o mesmo conteúdo do Rotina Leve antes de promovê-lo a principal.
- Taxonomia dupla: legado (Fundamentos/Rotina e Foco/Crianças/Adultos/Famílias) × seed do app novo (TDAH/Saúde Feminina/Farmacologia/Pesquisas). Decidir a canônica quando o app SQLite for instalado; o mapeamento está no CSV.

## 5. Fluxo operacional único

```
Obsidian (nota/mapa) → Ebook-Factory ou repo do produto (Markdown)
→ PDF/EPUB aprovado → D:\Ebooks-Todos\<categoria>\  (arquivo-fonte único)
→ registro na Estante via MCP (server.js) com status rascunho→pronto→verificar→publicado
→ conteudo/ oficial do projeto Estante (só após aprovação explícita, regra do INVENTARIO-DE-MATERIAIS)
→ Cakto (checkout + entrega por e-mail) → landing (com pixel) → MetricaaS (metricas.mjs)
NotebookLM/Gemini: pesquisa de fontes → volta como nota no Obsidian (nunca direto p/ texto final)
```

## 6. P0 / P1 / P2 integrados

### P0 — destravar a primeira venda (sem novo produto)

- [ ] Decidir marca (INPI) e posicionamento (§0) — sem isso, nada de anúncio.
- [ ] Compra-teste autorizada na Cakto: confirmar arquivo entregue, e-mail, reembolso de 7 dias (CDC art. 49) e bump +R$ 17.
- [ ] Testar `suporte@rotinaleve.com` (enviar/receber) e resolver o domínio (DNS falhou em 16/12).
- [ ] Instalar Meta Pixel na landing (PageView, ViewContent, InitiateCheckout) + evento Purchase/CAPI da Cakto; hoje: zero.
- [ ] Quarentena dos criativos neon (`REFERENCIAS\criativos-neon\`): remover alegações "94%", "hiperfoco sob demanda", depoimentos sem fonte e contadores antes de qualquer uso.
- [ ] Aviso de saúde no início do PDF (hoje só está no Obsidian e no rodapé da landing) + política de privacidade/termos publicados.
- [ ] Hidratar os 64 arquivos só-nuvem pelo Explorer/OneDrive e reexecutar `scripts\juntar-ebooks-v2.ps1`.

### P1 — lançamento controlado

- [ ] Produzir o Modo Dia Difícil por extração (cap. 26 + bônus) e registrar na Estante (id 12 já criado, rascunho).
- [ ] Configurar UTMs só depois do pixel; medir por canal no MetricaaS + painel Cakto.
- [ ] Tráfego só orgânico/afiliado aprovado manualmente (regra escrita: proibido prometer cura/melhora de sintoma); sem gasto pago sem orçamento aprovado.
- [ ] Critério de parada antes de começar: definir nº mínimo de cliques de checkout e taxa-alvo; registrar resultado real.

### P2 — expansão

- [ ] Linha de saúde (Mounjaro primeiro) só após revisão técnica/clínica documentada.
- [ ] Deduplicar os 30 concorrentes da planilha por título/autor/link (a base de "77 registros" não foi localizada no disco).
- [ ] Decidir o destino do app SQLite da Estante: migrar o JSON vivo (17 itens) ou aposentar o legado.
- [ ] Reconciliar duplicidades da pasta única (2 variantes de `rotina-leve-playbook.pdf` com hashes distintos).

## 7. Critérios de conclusão da primeira venda

Produto entregue e conferido em compra-teste; suporte respondendo; garantia/reembolso operando; marca decidida; pixel registrando InitiateCheckout e Purchase; nenhum criativo com alegação de saúde no ar; catálogo da Estante refletindo exatamente o que a Cakto entrega.
