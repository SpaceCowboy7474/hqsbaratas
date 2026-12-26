# CLAUDE.md — HQs Baratas

Site estático de guias pra ler quadrinho, mangá e livro gastando pouco. Meta: clique no link de afiliado da Amazon.

## Como rodar
- Imagens de compartilhar (guia novo): `python tools/og.py` (gera `src/og/`)
- Gerar: `node tools/build.js` (lê `content/`, `produtos.json` e `src/`, escreve em `docs/`)
- Conferir: `node tools/check.js` (tem que dar ok antes do PR)
- Ver: `cd docs && python3 -m http.server` e abrir http://localhost:8000 (abrir o arquivo direto bloqueia as fontes)
- GitHub Pages publica a pasta `docs/` da `main`.

## Onde mexer
- Preço, ASIN, tag, URL do site: `produtos.json` (tag e URL em `config`). Trocar pra `hqsbaratas-20` = 1 linha.
- `config.mostrarPreco: false` esconde todos os preços (mostra "Preço na Amazon").
- Gênero de cada produto: campo `genero` no `produtos.json` (lista e ícones em `tools/icones.js`).
- Guias: `content/*.md`. `[[produtos:id1,id2]]` sozinho num parágrafo vira fichas; `[[busca:termo|texto]]` vira link de busca com a tag.
- Visual: `DESIGN.md` + `src/estilo.css`.

## Regras
- Todo preço tem data de conferência. Não publicar preço sem conferir.
- Texto neutro, sem voz do Lucas, sem gíria. "Por que ler" escrito do zero, nada copiado de canal.
- Links da Amazon sempre com a tag e `rel="sponsored"`. Aviso de afiliado em toda página.
- Sem imagem gerada por IA. Capa de livro só da Amazon (a capa pelo código em `m.media-amazon.com/images/P/`; o widget de imagem do Associados/SiteStripe foi desligado pela Amazon e não entrega nada) ou do Open Library, nunca salva no repositório. Se nada carregar, o site mostra a lombada tipográfica (src/site.js). Campo `capa` no produtos.json fixa uma capa à mão.
- Quiz: cada produto tem `tags` (curta/longa, pesado/aventura/emocionante/leve, hq/texto, iniciante/experiente, ficcao) que somam pontos no quiz (src/site.js). Produto novo precisa de tags.
- Nunca push direto na `main`: branch `claude/<assunto>` + PR. O agente `revisor-pr` confere, Lucas aprova.

## Skills do projeto (`.claude/settings.json`)
- **web-quality-skills** (addyosmani): auditoria de SEO, performance, acessibilidade e boas práticas antes de PR.
- **impeccable** (pbakaus): design e revisão contra cara de IA (`/impeccable audit`, `critique`, `polish`). Roda um script automático no começo da sessão e depois de cada edição (aprovado pelo Lucas em 11/12). O `/impeccable init` já rodou (12/12): contexto de produto no `PRODUCT.md`; o `DESIGN.md` daqui continua valendo.
- **motion-design** (LottieFiles): tempo, easing e coreografia de animação. Instalada com `npx skills add LottieFiles/motion-design-skill` (em `.claude/skills/`, versão no `skills-lock.json`). Regras de movimento do site no `DESIGN.md`.
