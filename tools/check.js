#!/usr/bin/env node
// Confere o site gerado em docs/. Roda depois do build: node tools/check.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs');
const { config, produtos, trilhas = [] } = JSON.parse(fs.readFileSync(path.join(ROOT, 'produtos.json'), 'utf8'));
const { NOMES } = require('./icones.js');
const erros = [];
const avisos = [];

// produtos
const ids = new Set();
for (const p of produtos) {
  if (ids.has(p.id)) erros.push(`produto repetido: ${p.id}`);
  ids.add(p.id);
  if (!/^[0-9A-Z]{10}$/.test(p.asin || '')) erros.push(`${p.id}: ASIN inválido (${p.asin})`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.conferido || '')) erros.push(`${p.id}: sem data de conferência`);
  if (p.preco != null && typeof p.preco !== 'number') erros.push(`${p.id}: preço tem que ser número`);
  if (p.preco == null) avisos.push(`${p.id}: sem preço (aparece "Preço na Amazon")`);
  if (!p.porque) erros.push(`${p.id}: falta o "por que ler"`);
  if (!NOMES[p.genero]) erros.push(`${p.id}: gênero "${p.genero}" não existe (ver tools/icones.js)`);
  // aviso com data (pré-venda, estoque) que já passou
  for (const m of String(p.obs || '').matchAll(/(\d{2})\/(\d{2})(?:\/(\d{4}))?/g)) {
    const ano = m[3] || p.conferido.slice(0, 4), d = new Date(`${ano}-${m[2]}-${m[1]}T12:00:00-03:00`);
    if (/lança/.test(p.obs) && d < Date.now()) avisos.push(`${p.id}: a pré-venda já lançou (${m[0]}), atualizar o obs`);
  }
  if (p.conferido) {
    const dias = (Date.now() - new Date(p.conferido + 'T12:00:00-03:00')) / 864e5;
    if (dias > 30) avisos.push(`${p.id}: preço conferido há ${Math.floor(dias)} dias, conferir de novo`);
  }
}
// ordens de leitura da Biblioteca e guias de cada produto
for (const t of trilhas) for (const id of t.ids) if (!ids.has(id)) erros.push(`ordem de leitura "${t.nome}": produto não existe: ${id}`);
const guiasExistem = new Set(fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3)));
for (const p of produtos) for (const g of p.guias || []) if (!guiasExistem.has(g)) erros.push(`${p.id}: guia não existe: ${g}`);
for (const p of produtos) if (!fs.existsSync(path.join(OUT, 'biblioteca', p.id, 'index.html'))) erros.push(`${p.id}: falta a página na Biblioteca`);
if (!/^[a-z0-9-]+-20$/.test(config.tag)) erros.push(`tag de afiliado estranha: ${config.tag}`);

// páginas
function paginas(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? paginas(p) : e.name.endsWith('.html') ? [p] : [];
  });
}
const lista = paginas(OUT);
if (lista.length < 11) erros.push(`só ${lista.length} páginas geradas`);

for (const arq of lista) {
  const nome = path.relative(OUT, arq);
  const html = fs.readFileSync(arq, 'utf8');
  const dir = path.dirname(arq);

  if (!/<title>[^<]+<\/title>/.test(html)) erros.push(`${nome}: sem <title>`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) erros.push(`${nome}: sem description`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) erros.push(`${nome}: precisa de exatamente um h1`);
  if (!html.includes('Como associado da Amazon')) erros.push(`${nome}: sem aviso de afiliado no rodapé`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) { if (!/ src="https:\/\/(ws-na\.amazon-adsystem\.com|covers\.openlibrary\.org)\//.test(m[0])) erros.push(`${nome}: imagem fora da Amazon\/Open Library: ${m[0].slice(0, 80)}`); if (!/ alt="[^"]+"/.test(m[0])) erros.push(`${nome}: imagem sem alt`); }
  const og = (html.match(/<meta property="og:image" content="[^"]*\/og\/([^"?]+)(?:\?v=[0-9a-f]+)?"/) || [])[1];
  if (!og) erros.push(`${nome}: sem og:image`);
  else if (!fs.existsSync(path.join(OUT, 'og', og))) erros.push(`${nome}: og:image não existe (rode python tools/og.py): ${og}`);
  if (!html.includes('twitter:card')) erros.push(`${nome}: sem twitter:card`);

  // links da Amazon: precisam da tag e de rel sponsored
  for (const m of html.matchAll(/<a [^>]*href="(https:\/\/www\.amazon\.com\.br[^"]*)"[^>]*>/g)) {
    if (!m[1].includes(`tag=${config.tag}`)) erros.push(`${nome}: link da Amazon sem tag: ${m[1]}`);
    if (!/rel="[^"]*sponsored/.test(m[0])) erros.push(`${nome}: link da Amazon sem rel="sponsored"`);
  }
  if (html.includes('href="https://www.amazon.com.br') && !html.includes('links de compra são de afiliado') && !nome.startsWith('afiliados')) {
    erros.push(`${nome}: tem link de afiliado mas não tem o aviso curto`);
  }

  // links internos relativos
  if (nome !== '404.html') {
    for (const m of html.matchAll(/(?:href|src)="([^"#:]+?)(?:#[^"]*)?"/g)) {
      const alvo = m[1];
      if (!alvo || alvo.startsWith('//')) continue;
      let p = path.resolve(dir, alvo);
      if (alvo.endsWith('/') || alvo === '') p = path.join(p, 'index.html');
      if (!fs.existsSync(p)) erros.push(`${nome}: link quebrado ${alvo}`);
    }
  }
  if (Buffer.byteLength(html) > 100 * 1024) erros.push(`${nome}: passou de 100 KB`);
}

for (const f of ['sitemap.xml', 'robots.txt', 'feed.xml', '404.html', '.nojekyll', 'estilo.css', 'site.js']) {
  if (!fs.existsSync(path.join(OUT, f))) erros.push(`falta docs/${f}`);
}

avisos.forEach(a => console.log('aviso: ' + a));
if (erros.length) {
  erros.forEach(e => console.error('ERRO: ' + e));
  process.exit(1);
}
console.log(`ok: ${lista.length} páginas, ${produtos.length} produtos, tag ${config.tag}`);
