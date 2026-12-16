// MCP stdio minimo para a Estante de Ebooks (catalogo JSON legado vivo).
// Catalogo: env ESTANTE_CATALOGO_JSON ou o padrao do app instalado (perfil jeanc).
// Uso: ESTANTE_EBOOKS_SERVER_PATH=<este arquivo> na configuracao MCP do agente.
'use strict';
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const CATALOGO = process.env.ESTANTE_CATALOGO_JSON
  || 'C:\\Users\\jeanc\\AppData\\Roaming\\Estante de Ebooks\\estante.json';

function ler() { return JSON.parse(fs.readFileSync(CATALOGO, 'utf8')); }
function salvar(dados) {
  try { fs.copyFileSync(CATALOGO, CATALOGO + '.bak'); } catch {}
  const tmp = CATALOGO + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2), 'utf8');
  fs.renameSync(tmp, CATALOGO);
}
function novaCategoriaId(d) { return (d.cats.reduce((m, c) => Math.max(m, c.id || 0), 0) || 0) + 1; }
function novoEbookId(d) { return d.nextId || (d.ebooks.reduce((m, e) => Math.max(m, e.id || 0), 0) + 1); }

function listarCategorias() {
  const d = ler();
  return d.cats.map((c) => ({ ...c, total: d.ebooks.filter((e) => e.cat === c.id).length }));
}
function listarEbooks(args = {}) {
  const d = ler();
  return d.ebooks.filter((e) =>
    (!args.status || e.status === args.status) &&
    (args.categoria == null || e.cat === Number(args.categoria)));
}
function adicionarEbook(a) {
  if (!a.titulo) throw new Error('titulo e obrigatorio');
  const d = ler();
  const cat = a.categoria != null ? Number(a.categoria) : (d.cats[0] && d.ebooks.length ? d.cats[0].id : 1);
  const eb = {
    id: novoEbookId(d), cat, kind: a.tipo || 'Ebook', title: a.titulo,
    description: a.descricao || '', status: a.status || 'rascunho',
    link: a.link_venda || a.link_flipbook || '', progress: 0,
  };
  if (a.arquivo) eb.arquivo = a.arquivo;
  if (a.link_flipbook && a.link_venda) eb.link_flipbook = a.link_flipbook;
  d.ebooks.push(eb); d.nextId = eb.id + 1; salvar(d);
  return eb;
}
function adicionarCategoria(a) {
  if (!a.titulo) throw new Error('titulo e obrigatorio');
  const d = ler();
  const c = { id: novaCategoriaId(d), code: String(novaCategoriaId(d)).padStart(2, '0'),
    title: a.titulo, note: a.descricao || '', theme: 'default' };
  d.cats.push(c); salvar(d); return c;
}
function atualizarEbook(a) {
  const d = ler();
  const eb = d.ebooks.find((e) => e.id === Number(a.id));
  if (!eb) throw new Error('ebook nao encontrado: ' + a.id);
  if (a.titulo) eb.title = a.titulo;
  if (a.tipo) eb.kind = a.tipo;
  if (a.status) eb.status = a.status;
  if (a.descricao != null) eb.description = a.descricao;
  if (a.categoria != null) eb.cat = Number(a.categoria);
  if (a.link_venda || a.link_flipbook) eb.link = a.link_venda || a.link_flipbook;
  if (a.link_flipbook) eb.link_flipbook = a.link_flipbook;
  if (a.arquivo) eb.arquivo = a.arquivo;
  salvar(d); return eb;
}
function importarPasta(a) {
  if (!a.caminho) throw new Error('caminho e obrigatorio');
  const d = ler();
  const cat = a.categoria != null ? Number(a.categoria) : (d.cats[0] || {}).id;
  const conhecidos = new Set(d.ebooks.map((e) => (e.arquivo || '').toLowerCase()));
  const achados = [];
  (function andar(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) { if (a.recursivo !== false) andar(p); }
      else if (/\.(pdf|epub)$/i.test(ent.name) && !conhecidos.has(p.toLowerCase())) achados.push(p);
    }
  })(a.caminho);
  const criados = achados.map((p) => {
    const eb = { id: novoEbookId(d), cat, kind: 'Ebook', title: path.basename(p, path.extname(p)),
      description: 'Importado de pasta (' + a.caminho + '). Revisar antes de publicar.',
      status: 'rascunho', link: '', progress: 0, arquivo: p };
    d.ebooks.push(eb); d.nextId = eb.id + 1; return eb;
  });
  salvar(d); return criados;
}

const TOOLS = [
  { name: 'listar_categorias', description: 'Lista categorias da estante com total de ebooks.', inputSchema: { type: 'object', properties: {} }, fn: () => listarCategorias() },
  { name: 'listar_ebooks', description: 'Lista ebooks; filtra por status e categoria.', inputSchema: { type: 'object', properties: { status: { type: 'string', enum: ['rascunho', 'pronto', 'publicado', 'verificar'] }, categoria: { type: 'integer' } } }, fn: (a) => listarEbooks(a) },
  { name: 'adicionar_ebook', description: 'Cadastra ebook no catalogo.', inputSchema: { type: 'object', required: ['titulo'], properties: { titulo: { type: 'string' }, categoria: { type: 'integer' }, tipo: { type: 'string' }, status: { type: 'string' }, descricao: { type: 'string' }, link_venda: { type: 'string' }, link_flipbook: { type: 'string' }, arquivo: { type: 'string' } } }, fn: adicionarEbook },
  { name: 'adicionar_categoria', description: 'Cria categoria nova.', inputSchema: { type: 'object', required: ['titulo'], properties: { titulo: { type: 'string' }, descricao: { type: 'string' } } }, fn: adicionarCategoria },
  { name: 'atualizar_ebook', description: 'Altera campos de um ebook existente (id obrigatorio).', inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'integer' }, titulo: { type: 'string' }, tipo: { type: 'string' }, status: { type: 'string' }, descricao: { type: 'string' }, categoria: { type: 'integer' }, link_venda: { type: 'string' }, link_flipbook: { type: 'string' }, arquivo: { type: 'string' } } }, fn: atualizarEbook },
  { name: 'importar_pasta', description: 'Cataloga pdf/epub de uma pasta ainda nao presentes, como rascunho.', inputSchema: { type: 'object', required: ['caminho'], properties: { caminho: { type: 'string' }, categoria: { type: 'integer' }, recursivo: { type: 'boolean' } } }, fn: importarPasta },
];

function enviar(obj) { process.stdout.write(JSON.stringify(obj) + '\n'); }
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (linha) => {
  if (!linha.trim()) return;
  let msg; try { msg = JSON.parse(linha); } catch { return; }
  const id = msg.id;
  const responder = (result) => enviar({ jsonrpc: '2.0', id, result });
  const erro = (code, message) => enviar({ jsonrpc: '2.0', id, error: { code, message } });
  try {
    if (msg.method === 'initialize') {
      responder({ protocolVersion: msg.params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} }, serverInfo: { name: 'estante-ebooks', version: '1.0.0' } });
    } else if (msg.method === 'ping') responder({});
    else if (msg.method === 'tools/list') responder({ tools: TOOLS.map(({ fn, ...t }) => t) });
    else if (msg.method === 'tools/call') {
      const tool = TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return erro(-32602, 'tool desconhecida: ' + msg.params?.name);
      const out = tool.fn(msg.params?.arguments || {});
      responder({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] });
    } else if (id != null) erro(-32601, 'metodo nao suportado: ' + msg.method);
  } catch (e) { erro(-32000, String(e && e.message || e)); }
});
