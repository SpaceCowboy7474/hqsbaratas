#!/usr/bin/env node
// Gera o site em docs/ a partir de content/*.md + produtos.json + src/.
// Sem dependências: node tools/build.js
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs');
const { config, produtos, trilhas = [] } = JSON.parse(fs.readFileSync(path.join(ROOT, 'produtos.json'), 'utf8'));
const byId = Object.fromEntries(produtos.map(p => [p.id, p]));
const { icone, NOMES } = require('./icones.js');

// ---------- utilidades ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = n => 'R$ ' + n.toFixed(2).replace('.', ',');
const dataBR = iso => iso.split('-').reverse().join('/');
const linkProduto = p => `https://www.amazon.com.br/dp/${p.asin}?tag=${config.tag}`;
const linkBusca = q => `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}&tag=${config.tag}`;
const EXT = 'rel="sponsored nofollow noopener" target="_blank"';
// capas: 1º a capa da Amazon pelo código (m.media-amazon.com, mesma edição do link), 2º Open Library pelo ISBN, 3º a lombada tipográfica (site.js troca na hora).
// O widget de imagem do Associados (ws-na.amazon-adsystem.com, formato SiteStripe) saiu: a Amazon desligou os links de imagem do SiteStripe e ele não entrega capa.
const capaAmz = p => p.capa || `https://m.media-amazon.com/images/P/${p.asin}.01._SCRMZZZZZZ_SX500_.jpg`;
const capaOL = p => (p.capa ? [`https://m.media-amazon.com/images/P/${p.asin}.01._SCRMZZZZZZ_SX500_.jpg`] : [])
  .concat(/^[0-9]{9}[0-9X]$/.test(p.asin) ? [`https://covers.openlibrary.org/b/isbn/${p.asin}-M.jpg?default=false`] : []).join(' '); // planos B: Amazon pelo código (se a capa foi fixada à mão) e Open Library
const capaImg = (p, cls = 'capa-img') => `<img class="${cls}" src="${esc(capaAmz(p))}" data-alt="${esc(capaOL(p))}" alt="Capa de ${esc(p.titulo)}" loading="lazy" decoding="async" width="160" height="240">`;
const tituloCurto = p => p.titulo.replace(/,? vol\. 1$/, '');
const P = config.mostrarPreco; // textos que falam de preço mudam com isso
// imagem de compartilhar com ?v=<hash>: WhatsApp, X e Facebook guardam a imagem pelo endereço, então imagem nova precisa de endereço novo
const ogUrl = nome => { const f = path.join(ROOT, 'src', 'og', `${nome}.png`); const v = fs.existsSync(f) ? require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8) : ''; return `${config.url}/og/${nome}.png${v ? `?v=${v}` : ''}`; };
const fichaObra = (p, rel) => `${rel}biblioteca/${p.id}/`; // página da obra na Biblioteca

function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const l of m[1].split('\n')) {
    const i = l.indexOf(':');
    if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

// ---------- componentes ----------
function preco(p) {
  if (!config.mostrarPreco || p.preco == null) return `<p class="ficha-preco ficha-preco--sem">Preço na Amazon</p>`;
  const de = p.precoDe ? ` <s>${brl(p.precoDe)}</s>` : '';
  return `<p class="ficha-preco"><strong>${brl(p.preco)}</strong>${de} <span>em ${dataBR(p.conferido)}</span></p>`;
}

function ficha(p, rel) {
  const ed = [p.editora, p.edicao].filter(Boolean).join(', ');
  return `<article class="ficha">
  <div class="ficha-capa">${capaImg(p)}<div class="lombada" aria-hidden="true"><span>${esc(p.titulo)}</span></div></div>
  <div class="ficha-corpo">
    ${p.genero ? `<p class="ficha-genero">${icone(p.genero, 'icone icone--p')}${esc(NOMES[p.genero])}</p>` : ''}
    <h3>${esc(p.titulo)}</h3>
    <p class="ficha-autor">${esc(p.autor)}. ${esc(ed)}</p>
    <p class="ficha-porque">${esc(p.porque)}</p>
    ${preco(p)}
    ${p.obs ? `<p class="ficha-obs">${esc(p.obs)}</p>` : ''}
    <a class="botao" href="${linkProduto(p)}" ${EXT}>Ver na Amazon</a>
    ${rel != null ? `<p class="ficha-guia"><a href="${fichaObra(p, rel)}">Ficha completa na Biblioteca</a></p>` : ''}
  </div>
</article>`;
}

function estante(ids, rel) {
  // estante da capa (DESIGN.md, "sebo de noite"): lombadas de alturas e larguras diferentes, cada uma leva à ficha;
  // dois livros de frente com a capa real, um inclinado com folga, e uma pilha deitada no fim
  const alturas = [92, 78, 86, 100, 72, 94, 82, 88, 76, 98, 84, 90, 80];
  const larguras = [3.1, 2.6, 3.6, 2.9, 3.3, 2.5, 3.8, 2.8, 3.2, 3.5, 2.7, 3.4, 3];
  const tons = ['a', 'b', 'c', 'd', 'e', 'f', 'b', 'a', 'd', 'c', 'f', 'e', 'a'];
  const deFrente = new Set([0, 7]);
  const inclinado = new Set([4, 11]);
  const pilha = ids.slice(-3);
  const pe = ids.slice(0, -3);
  return `<div class="estante">` + `<span class="pilha">` + pilha.map((id, k) => {
    const p = byId[id];
    return `<a class="deitado deitado--${k}" href="${fichaObra(p, rel)}"><span>${esc(tituloCurto(p))}</span></a>`;
  }).join('') + `</span>` + pe.map((id, i) => {
    const p = byId[id];
    const pr = config.mostrarPreco && p.preco != null ? brl(p.preco) : '';
    if (deFrente.has(i)) return `<a class="livro livro--frente" style="--i:${i}" href="${fichaObra(p, rel)}" aria-label="${esc(p.titulo)}">
      <span class="cc-capa">${capaImg(p)}<span class="cc-lomb" aria-hidden="true">${esc(tituloCurto(p))}</span></span>
    </a>`;
    return `<a class="livro livro--${tons[i % tons.length]}${inclinado.has(i) ? ' livro--inclinado' : ''}" style="--h:${alturas[i % alturas.length]}%;--w:${larguras[i % larguras.length]}rem;--i:${i}" href="${fichaObra(p, rel)}">
      <span class="livro-titulo">${esc(p.titulo.replace(/,? vol\. 1$/, ''))}</span>
      ${pr ? `<span class="livro-preco">${pr}</span>` : ''}
    </a>`;
  }).join('') + `</div>`;
}

function cartaoCapa(p, rel) {
  return `<li><a class="cc" href="${fichaObra(p, rel)}">
    <span class="cc-capa">${capaImg(p)}<span class="cc-lomb" aria-hidden="true">${esc(tituloCurto(p))}</span></span>
    <span class="cc-tit">${esc(tituloCurto(p))}</span><span class="cc-aut">${esc(p.autor.split(',')[0])}</span></a></li>`;
}

function buscaAmazon(id) {
  return `<form class="busca" action="https://www.amazon.com.br/s" method="get" target="_blank" rel="sponsored">
  <label for="${id}">Procurar qualquer livro na Amazon</label>
  <div class="busca-linha">
    <input id="${id}" name="k" type="search" placeholder="Ex.: Berserk, Watchmen, Freud" autocomplete="off" required>
    <input type="hidden" name="tag" value="${config.tag}">
    <button type="submit">Pesquisar</button>
  </div>
</form>`;
}

// ---------- markdown mínimo ----------
function inline(s, rel) {
  s = esc(s);
  s = s.replace(/\[\[busca:([^|\]]+)\|([^\]]+)\]\]/g, (_, q, t) => `<a href="${linkBusca(q)}" ${EXT}>${t}</a>`);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => {
    if (u.startsWith('/')) return `<a href="${rel}${u.slice(1)}">${t}</a>`;
    return `<a href="${u}" rel="noopener" target="_blank">${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return s;
}

function markdown(body, rel) {
  const out = [];
  let lista = null;
  const fecha = () => { if (lista) { out.push('<ul>' + lista.join('') + '</ul>'); lista = null; } };
  for (const bloco of body.trim().split(/\n\s*\n/)) {
    const t = bloco.trim();
    let m;
    if ((m = t.match(/^\[\[produtos:([^\]]+)\]\]$/))) {
      fecha();
      out.push(`<div class="fichas">${m[1].split(',').map(id => {
        if (!byId[id.trim()]) throw new Error('produto não existe: ' + id);
        return ficha(byId[id.trim()], rel);
      }).join('')}</div>`);
    } else if ((m = t.match(/^## (.+)$/))) {
      fecha();
      const slug = m[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h2 id="${slug}">${inline(m[1], rel)}</h2>`);
    } else if (t.split('\n').every(l => l.startsWith('- '))) {
      fecha();
      out.push('<ul>' + t.split('\n').map(l => `<li>${inline(l.slice(2), rel)}</li>`).join('') + '</ul>');
    } else {
      fecha();
      out.push(`<p>${inline(t.replace(/\n/g, ' '), rel)}</p>`);
    }
  }
  fecha();
  return out.join('\n');
}

// ---------- página ----------
const avisoCurto = rel => `<p class="aviso">Os links de compra são de afiliado: se você comprar por eles, o site ganha uma comissão e você não paga nada a mais. <a href="${rel}afiliados/">Como funciona</a>.</p>`;

function pagina({ caminho, titulo, descricao, corpo, rel, classe = '', og = 'padrao', tipo = 'website', ld = null }) {
  const url = config.url + '/' + caminho;
  const tituloDoc = caminho === '' ? `${config.site}: guias pra ler quadrinho, mangá e livro gastando pouco` : `${titulo} | ${config.site}`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tituloDoc)}</title>
<meta name="description" content="${esc(descricao)}">
${caminho === '404.html' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${config.site}">
<meta property="og:image" content="${ogUrl(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(titulo)}">
<meta name="twitter:card" content="summary_large_image">${ld ? `
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<meta name="theme-color" content="#1E3A33">
<link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${config.site}" href="${rel}feed.xml">
<link rel="preload" href="${rel}fonts/bricolage-grotesque-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}estilo.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${classe}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <a class="marca" href="${rel}" aria-label="${config.site}, início"><svg class="marca-simbolo" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M6 6h18l10 10v18H6z" fill="#F2C230"/><circle cx="25" cy="13" r="2.6" fill="#1E3A33"/><path d="M12 14v16M17 18v12" stroke="#1E3A33" stroke-width="3" stroke-linecap="round"/></svg><span>hqs baratas</span></a>
  <nav aria-label="Principal">
    <a href="${rel}#guias">Guias</a>
    <a href="${rel}biblioteca/">Biblioteca</a>
    <a href="${rel}quiz/">Qual ler primeiro?</a>
  </nav>
</header>
<main id="conteudo">
${corpo}
</main>
<footer class="rodape">
  <p class="marca marca--rodape"><svg class="marca-simbolo" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M6 6h18l10 10v18H6z" fill="#F2C230"/><circle cx="25" cy="13" r="2.6" fill="#1E3A33"/><path d="M12 14v16M17 18v12" stroke="#1E3A33" stroke-width="3" stroke-linecap="round"/></svg><span>hqs baratas</span></p>
  <p>Guias pra ler quadrinho, mangá e livro gastando pouco.${P ? ' Preços conferidos à mão, sempre com data.' : ' O preço que vale é sempre o da loja na hora da compra.'}</p>
  <nav aria-label="Rodapé">
    <a href="${rel}sobre/">Sobre</a>
    <a href="${rel}afiliados/">Aviso de afiliados</a>
    <a href="${rel}privacidade/">Privacidade</a>
  </nav>
  <p class="rodape-legal">Como associado da Amazon, o HQs Baratas recebe por compras qualificadas.</p>
</footer>
<script src="${rel}site.js" defer></script>
</body>
</html>
`;
}

function grava(caminho, html) {
  const dir = path.join(OUT, caminho);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---------- montagem ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// arquivos estáticos
for (const f of fs.readdirSync(path.join(ROOT, 'src'))) {
  const s = path.join(ROOT, 'src', f);
  if (fs.statSync(s).isDirectory()) fs.cpSync(s, path.join(OUT, f), { recursive: true });
  else fs.copyFileSync(s, path.join(OUT, f));
}

// guias
const guias = fs.readdirSync(path.join(ROOT, 'content')).filter(f => f.endsWith('.md')).map(f => {
  const { meta, body } = frontmatter(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
  return { slug: f.replace(/\.md$/, ''), meta, body };
}).sort((a, b) => a.meta.ordem - b.meta.ordem);

for (const g of guias) {
  const rel = '../../';
  const outros = guias.filter(o => o !== g).map(o => `<li><a href="${rel}guias/${o.slug}/">${esc(o.meta.titulo)}</a></li>`).join('');
  const corpo = `<article class="guia">
  <header class="guia-cabeca">
    <p class="guia-volta"><a href="${rel}#guias">Todos os guias</a></p>
    ${icone(g.slug, 'icone icone--g')}
    <h1>${esc(g.meta.titulo)}</h1>
    <p class="guia-linha-fina">${esc(g.meta.descricao)}</p>
    ${P ? `<p class="guia-data">Preços conferidos em ${dataBR(config.dataConferencia)}</p>` : `<p class="guia-data">Atualizado em ${dataBR(config.dataConferencia)}</p>`}
    ${avisoCurto(rel)}
  </header>
  <div class="texto">
${markdown(g.body, rel)}
  </div>
  <aside class="guia-fim">
    <h2>Não achou o que queria?</h2>
    ${buscaAmazon('busca-guia')}
    <h2>Outros guias</h2>
    <ul class="outros">${outros}</ul>
  </aside>
</article>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: g.meta.titulo, description: g.meta.descricao, inLanguage: 'pt-BR',
    dateModified: config.dataConferencia, image: ogUrl(g.slug), mainEntityOfPage: `${config.url}/guias/${g.slug}/`,
    publisher: { '@type': 'Organization', name: config.site, url: config.url } };
  grava(`guias/${g.slug}`, pagina({ caminho: `guias/${g.slug}/`, titulo: g.meta.titulo, descricao: g.meta.descricao, corpo, rel, classe: 'p-guia', og: g.slug, tipo: 'article', ld }));
}

// páginas fixas
for (const f of fs.readdirSync(path.join(ROOT, 'content', 'paginas'))) {
  const slug = f.replace(/\.md$/, '');
  const { meta, body } = frontmatter(fs.readFileSync(path.join(ROOT, 'content', 'paginas', f), 'utf8'));
  const rel = '../';
  const corpo = `<article class="guia guia--fixa">
  <header class="guia-cabeca"><h1>${esc(meta.titulo)}</h1></header>
  <div class="texto">${markdown(body, rel)}</div>
</article>`;
  grava(slug, pagina({ caminho: `${slug}/`, titulo: meta.titulo, descricao: meta.descricao, corpo, rel }));
}

// Biblioteca: uma página com todas as obras (filtro em site.js) e uma página por obra
{
  const rel = '../';
  const nivel = p => (p.tags || []).includes('iniciante') ? 'comecar' : 'aprofundar';
  const generosUsados = Object.keys(NOMES).filter(g => produtos.some(p => p.genero === g));
  const cartao = p => `<li data-genero="${p.genero}" data-nivel="${nivel(p)}"><a class="cc" href="${p.id}/">
    <span class="cc-capa">${capaImg(p)}<span class="cc-lomb" aria-hidden="true">${esc(tituloCurto(p))}</span></span>
    <span class="cc-tit">${esc(tituloCurto(p))}</span><span class="cc-aut">${esc(p.autor.split(',')[0])}</span>${p.porque ? `<span class="cc-porque">${esc(p.porque)}</span>` : ''}</a></li>`;
  const trilhaHtml = (t, atual, relObra) => `<ol class="trilha">${t.ids.map(id => { const o = byId[id];
    return id === atual ? `<li aria-current="true"><strong>${esc(tituloCurto(o))}</strong></li>` : `<li><a href="${relObra}${id}/">${esc(tituloCurto(o))}</a></li>`; }).join('')}</ol>`;
  const corpo = `<article class="guia biblioteca">
  <header class="guia-cabeca">
    ${icone('graphic', 'icone icone--g')}
    <h1>Biblioteca</h1>
    <p class="guia-linha-fina">${produtos.length} obras pra ler gastando pouco: quadrinho, mangá e livro. Cada uma tem ficha com edição e ordem de leitura.</p>
    ${avisoCurto(rel)}
  </header>
  <div class="filtros" id="filtros" hidden>
    <p class="filtros-rot" id="f-gen">Gênero</p>
    <div class="filtros-linha" role="group" aria-labelledby="f-gen">
      <button type="button" class="filtro" data-f="genero" data-v="" aria-pressed="true">Todos</button>
      ${generosUsados.map(g => `<button type="button" class="filtro" data-f="genero" data-v="${g}" aria-pressed="false">${esc(NOMES[g])}</button>`).join('')}
    </div>
    <p class="filtros-rot" id="f-niv">Pra quem</p>
    <div class="filtros-linha" role="group" aria-labelledby="f-niv">
      <button type="button" class="filtro" data-f="nivel" data-v="" aria-pressed="true">Tanto faz</button>
      <button type="button" class="filtro" data-f="nivel" data-v="comecar" aria-pressed="false">Pra começar</button>
      <button type="button" class="filtro" data-f="nivel" data-v="aprofundar" aria-pressed="false">Pra aprofundar</button>
    </div>
    <p class="filtros-conta" id="filtros-conta" aria-live="polite"></p>
  </div>
  <ul class="capas capas--grade" id="acervo">${produtos.map(cartao).join('')}</ul>
  <section class="trilhas" aria-labelledby="t-trilhas">
    <h2 id="t-trilhas">Ordens de leitura</h2>
    ${trilhas.map(t => `<h3>${esc(t.nome)}</h3>${trilhaHtml(t, null, '')}`).join('')}
  </section>
</article>`;
  grava('biblioteca', pagina({ caminho: 'biblioteca/', titulo: 'Biblioteca', descricao: `As ${produtos.length} obras do HQs Baratas: quadrinho, mangá e livro com edição, ordem de leitura e link pra Amazon.`, corpo, rel, classe: 'p-biblioteca', og: 'biblioteca' }));

  for (const p of produtos) {
    const r = '../../';
    const ed = [p.editora, p.edicao].filter(Boolean).join(', ');
    const minhas = trilhas.filter(t => t.ids.includes(p.id));
    const nosGuias = (p.guias || []).map(g => guias.find(x => x.slug === g)).filter(Boolean);
    const corpo = `<article class="guia obra">
  <header class="guia-cabeca">
    <p class="guia-volta"><a href="${r}biblioteca/">Biblioteca</a></p>
    <p class="ficha-genero">${icone(p.genero, 'icone icone--p')}${esc(NOMES[p.genero])}</p>
    <h1>${esc(tituloCurto(p))}</h1>
    <p class="guia-linha-fina">${esc(p.autor)}</p>
    ${avisoCurto(r)}
  </header>
  <div class="obra-topo">
    <div class="ficha-capa">${capaImg(p)}<div class="lombada" aria-hidden="true"><span>${esc(p.titulo)}</span></div></div>
    <div class="obra-compra">
      <p class="obra-ed"><span>Melhor edição</span> ${esc(ed)}</p>
      ${preco(p)}
      ${p.obs ? `<p class="ficha-obs">${esc(p.obs)}</p>` : ''}
      <a class="botao" href="${linkProduto(p)}" ${EXT}>Ver na Amazon</a>
    </div>
  </div>
  <div class="texto">
    <h2>Por que ler</h2>
    <p>${esc(p.porque)}</p>
    ${p.leitura ? `<h2>Como ler</h2><p>${esc(p.leitura)}</p>` : ''}
    ${minhas.map(t => `<h2>Ordem de leitura: ${esc(t.nome.toLowerCase())}</h2>${trilhaHtml(t, p.id, r + 'biblioteca/')}`).join('')}
    ${nosGuias.length ? `<h2>Nos guias</h2><ul>${nosGuias.map(g => `<li><a href="${r}guias/${g.slug}/">${esc(g.meta.titulo)}</a></li>`).join('')}</ul>` : ''}
  </div>
  <aside class="guia-fim">
    ${(() => { const mais = produtos.filter(o => o.genero === p.genero && o !== p); return mais.length ? `<h2>Mais obras: ${esc(NOMES[p.genero])}</h2>
    <ul class="capas">${mais.map(o => cartaoCapa(o, r)).join('')}</ul>` : ''; })()}
    <p><a href="${r}biblioteca/">Ver todas as obras</a></p>
  </aside>
</article>`;
    const desc = `${tituloCurto(p)}, de ${p.autor}: por que ler, ${p.leitura || minhas.length ? 'ordem de leitura, ' : ''}melhor edição e link pra Amazon.`;
    const ld = { '@context': 'https://schema.org', '@type': 'Book', name: tituloCurto(p), author: p.autor, inLanguage: 'pt-BR',
      publisher: p.editora, ...(/^[0-9]{9}[0-9X]$/.test(p.asin) ? { isbn: p.asin } : {}), url: `${config.url}/biblioteca/${p.id}/` };
    grava(`biblioteca/${p.id}`, pagina({ caminho: `biblioteca/${p.id}/`, titulo: `${tituloCurto(p)}: por que ler e qual edição`, descricao: desc, corpo, rel: r, classe: 'p-obra', og: 'biblioteca', ld }));
  }
}

// quiz: 6 perguntas, uma por vez; cada resposta dá pontos pros livros que combinam (site.js)
{
  const rel = '../';
  const dados = produtos.map(p => ({ id: p.id, titulo: p.titulo, autor: p.autor, porque: p.porque, link: linkProduto(p), obra: `biblioteca/${p.id}/`,
    guia: p.guias[0] || null, guiaTitulo: p.guias[0] ? guias.find(g => g.slug === p.guias[0]).meta.titulo : null, genero: p.genero, generoNome: NOMES[p.genero], tags: p.tags || [],
    faixa: p.preco == null ? null : p.preco <= 40 ? 40 : p.preco <= 80 ? 80 : 999, capa: capaAmz(p), capaAlt: capaOL(p) }));
  const PERG = [
    ['genero', 'Que tipo de história você quer?', [['heroi', 'Herói e ação'], ['manga', 'Mangá'], ['graphic', 'História real, contada em quadrinho'], ['terror', 'Terror'], ['ficcao', 'Ficção científica'], ['psicologia', 'Psicologia e comportamento'], ['leve', 'Algo leve, pra qualquer idade']]],
    ['clima', 'E o clima?', [['pesado', 'Pesado, de ficar pensando depois'], ['aventura', 'Aventura e ritmo rápido'], ['emocionante', 'Emocionante, que mexe com a gente'], ['leve', 'Leve e divertido']]],
    ['tamanho', 'Curta ou longa?', [['curta', 'Curta, que acaba num livro ou em poucos'], ['longa', 'Uma série pra acompanhar por meses'], ['tanto', 'Tanto faz']]],
    ['formato', 'Quadrinho ou livro de texto?', [['hq', 'Quadrinho ou mangá'], ['texto', 'Livro de texto'], ['tanto', 'Tanto faz']]],
    ['nivel', 'Você já lê muito disso?', [['iniciante', 'Tô começando agora'], ['meio', 'Leio de vez em quando'], ['experiente', 'Leio bastante, quero algo mais denso']]],
    ['orcamento', 'Quanto quer gastar agora?', [['40', 'Até uns R$ 40'], ['80', 'Até uns R$ 80'], ['livre', 'Tanto faz, quero acertar na escolha']]],
  ];
  const pergunta = ([nome, legenda, opcoes], n) => `<fieldset class="pergunta" data-n="${n}">
    <legend><span class="pergunta-n">${n} de ${PERG.length}</span> ${legenda}</legend>
    ${opcoes.map(([v, t]) => `<label class="opcao"><input type="radio" name="${nome}" value="${v}" required> <span>${t}</span></label>`).join('')}
  </fieldset>`;
  const corpo = `<article class="guia quiz-pagina">
  <header class="guia-cabeca">
    ${icone('manga', 'icone icone--g')}
    <h1>Qual HQ ler primeiro?</h1>
    <p class="guia-linha-fina">Seis perguntas rápidas. No fim vem uma indicação principal e mais duas opções, com capa e o guia de cada uma.</p>
    ${avisoCurto(rel)}
  </header>
  <form class="quiz" id="quiz">
    <div class="quiz-progresso" aria-hidden="true"><span id="quiz-barra"></span></div>
    ${PERG.map((p, i) => pergunta(p, i + 1)).join('')}
    <div class="quiz-nav">
      <button class="botao botao--sec" type="button" id="quiz-volta" hidden>Voltar</button>
      <button class="botao" type="submit" id="quiz-vai">Ver indicação</button>
    </div>
  </form>
  <div class="quiz-resultado" id="quiz-resultado" aria-live="polite" tabindex="-1"></div>
  <noscript><p>O quiz precisa de JavaScript. Os <a href="${rel}#guias">guias</a> têm as mesmas indicações.</p></noscript>
  <script type="application/json" id="quiz-dados">${JSON.stringify({ produtos: dados, rel }).replace(/</g, '\\u003c')}</script>
</article>`;
  grava('quiz', pagina({ caminho: 'quiz/', titulo: 'Qual HQ ler primeiro?', descricao: 'Seis perguntas pra escolher a primeira HQ, mangá, graphic novel ou livro, com capa e o guia de cada indicação.', corpo, rel, og: 'quiz' }));
}

// início
{
  const rel = '';
  const lista = guias.map(g => `<li><a class="guia-item" href="guias/${g.slug}/">
      ${icone(g.slug, 'icone guia-item-icone')}
      <span class="guia-item-titulo">${esc(g.meta.titulo)}</span>
      <span class="guia-item-resumo">${esc(g.meta.resumo)}</span>
    </a></li>`).join('');
  const ordemEstante = ['maus', 'batman-ano-um', 'death-note-black-1', 'watchmen', 'persepolis', 'haikyu-big-1', 'uzumaki', 'mal-estar-na-civilizacao', 'one-piece-3em1-1', 'turma-da-monica-lacos', 'pluto-1', 'batman-cavaleiro-das-trevas', 'em-busca-de-sentido', 'retalhos', 'jojolion-1', 'pedagogia-do-oprimido', 'tornar-se-pessoa'];
  const corpo = `<div class="parede">
<section class="capa">
  <h1>${P ? 'Quadrinho, mangá e livro pelo menor preço, com data.' : 'Quadrinho, mangá e livro sem gastar muito.'}</h1>
  <p class="capa-linha-fina">${P ? 'Guias pra escolher o que ler e onde sai mais barato. Cada preço foi conferido à mão e mostra o dia em que foi visto.' : 'Guias pra escolher o que ler, por onde começar e qual edição costuma sair mais em conta.'}</p>
  ${buscaAmazon('busca-capa')}
</section>
<section class="prateleira" aria-labelledby="t-estante">
  <h2 id="t-estante" class="visualmente-oculto">Livros dos guias</h2>
  ${estante(ordemEstante, rel)}
  <p class="prateleira-legenda">${P ? `Os livros dos guias, com o preço de ${dataBR(config.dataConferencia)}.` : 'Os livros dos guias.'} Toque num deles pra ver a ficha.</p>
</section>
</div>
<div class="papel-baixo">
<section class="guias" id="guias" aria-labelledby="t-guias">
  <h2 id="t-guias">Guias</h2>
  <ol class="guias-lista">${lista}</ol>
</section>
<section class="generos" aria-labelledby="t-generos">
  <h2 id="t-generos">Por gênero</h2>
  ${['heroi', 'manga', 'graphic', 'terror', 'ficcao-cientifica', 'psicologia', 'leve'].map(g => { const ps = produtos.filter(p => p.genero === g); return ps.length ? `<div class="genero">
    <h3>${icone(g, 'icone icone--p')}${esc(NOMES[g])} <span>${ps.length} ${ps.length > 1 ? 'livros' : 'livro'}</span></h3>
    <ul class="capas">${ps.map(p => cartaoCapa(p, rel)).join('')}</ul>
  </div>` : ''; }).join('')}
</section>
${(() => { const ps = produtos.filter(p => p.preco != null && p.preco <= 50).sort((a, b) => a.preco - b.preco); return ps.length ? `<section class="generos baratos" aria-labelledby="t-baratos">
  <h2 id="t-baratos">Pra começar gastando pouco</h2>
  <p class="generos-linha">${P ? 'Os livros mais em conta dos guias na última conferência, do mais barato pro mais caro. O preço muda, então confira na Amazon.' : 'Os livros que estavam mais em conta na última conferência. O preço muda, então confira na Amazon.'}</p>
  <ul class="capas">${ps.map(p => cartaoCapa(p, rel)).join('')}</ul>
</section>` : ''; })()}
<section class="chamada-quiz">
  <h2>Biblioteca</h2>
  <p>As ${produtos.length} obras do site numa página só, com filtro por gênero e ordem de leitura.</p>
  <a class="botao" href="biblioteca/">Abrir a Biblioteca</a>
</section>
<section class="chamada-quiz">
  <h2>Não sabe por onde começar?</h2>
  <p>Seis perguntas e o quiz indica uma primeira leitura, com mais duas opções e a capa de cada uma.</p>
  <a class="botao" href="quiz/">Fazer o quiz</a>
</section>
${avisoCurto(rel)}
</div>`;
  grava('', pagina({ caminho: '', titulo: config.site, descricao: 'Guias pra ler quadrinho, mangá e livro gastando pouco: onde comprar, por onde começar e qual edição sai mais em conta.', corpo, rel, classe: 'p-inicio', og: 'capa',
    ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: config.site, url: config.url + '/', inLanguage: 'pt-BR' } }));
}

// 404 (caminhos absolutos a partir da raiz do site)
{
  const base = new URL(config.url).pathname.replace(/\/?$/, '/');
  const corpo = `<article class="guia guia--fixa"><header class="guia-cabeca"><h1>Página não encontrada</h1></header>
  <div class="texto"><p>Esse endereço não existe ou mudou de lugar. Os <a href="${base}#guias">guias</a> estão todos na página inicial.</p></div></article>`;
  fs.writeFileSync(path.join(OUT, '404.html'), pagina({ caminho: '404.html', titulo: 'Página não encontrada', descricao: 'Página não encontrada.', corpo, rel: base }));
}

// sitemap, robots, feed
const urls = ['', 'quiz/', 'biblioteca/', 'sobre/', 'afiliados/', 'privacidade/', ...guias.map(g => `guias/${g.slug}/`), ...produtos.map(p => `biblioteca/${p.id}/`)];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${config.url}/${u}</loc><lastmod>${config.dataConferencia}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${config.url}/sitemap.xml\n`);
const rfc = d => new Date(d + 'T12:00:00-03:00').toUTCString();
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${config.site}</title><link>${config.url}/</link><language>pt-BR</language>
<description>Guias pra ler quadrinho, mangá e livro gastando pouco.</description>
${guias.map(g => `<item><title>${esc(g.meta.titulo)}</title><link>${config.url}/guias/${g.slug}/</link><guid>${config.url}/guias/${g.slug}/</guid><pubDate>${rfc(config.dataConferencia)}</pubDate><description>${esc(g.meta.descricao)}</description></item>`).join('\n')}
</channel></rss>
`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`ok: ${urls.length} páginas + 404 em docs/`);
