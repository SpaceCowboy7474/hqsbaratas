# DESIGN.md — HQs Baratas

Uma linguagem visual só pra todas as páginas. Página nova segue estas regras.

## Ideia
Estante de papel. O site parece uma revista impressa e a coisa que fica na memória é a **estante**: livros viram lombadas tipográficas, de alturas diferentes, apoiadas numa prateleira preta. Todo o resto é quieto.

## Cores (tokens em `src/estilo.css`)
| Token | Hex | Uso |
|---|---|---|
| `--papel` | `#F5EFE3` | fundo |
| `--papel-2` | `#EDE4D3` | fichas, lombada clara |
| `--papel-3` | `#E3D7C1` | lombada clara alternada |
| `--tinta` | `#1C1A17` | texto, prateleira, lombada escura |
| `--cinza` | `#5E574D` | texto fraco (6,3:1 no papel) |
| `--linha` | `#D9CFBD` | fios e bordas |
| `--vermelho` | `#B3261E` | o único acento: links, botão, fio do h1, lombada de destaque (5,9:1 no papel) |

## Tipografia (self-host em `src/fonts/`, licença OFL)
- **Fraunces** (variável, opsz): títulos, wordmark, lombadas. Peso 600–800, entreletra negativa nos grandes.
- **Source Serif 4**: corpo dos guias. 18 px, linha 1,65, coluna de ~68 caracteres (40rem).
- **Inter**: botões, preços, menus, avisos.
- Nada de caixa alta em rótulo, nada de palavra destacada no meio do título (a exceção é o wordmark).

## Componentes
- **Estante (capa):** uma lombada por livro, link pro guia dele, título em pé, preço no pé.
- **Ficha (guias):** lombada escura com fios vermelhos + corpo em papel 2: título, autor/editora, "por que ler", preço com data, obs, botão "Ver na Amazon".
- **Busca na Amazon:** formulário GET pra amazon.com.br/s com a tag; funciona sem JS.
- **Aviso de afiliado:** uma linha no topo de cada guia e no fim da capa; completo em `/afiliados/`; frase de associado no rodapé de toda página.

## Fundo da capa (13/12)
Parede de livraria: na página inicial, cabeçalho, título, busca e estante ficam no `--papel-3` de ponta a ponta, e a faixa termina na prateleira preta. Embaixo, o `--papel` de sempre. Feito com sombra + recorte (`box-shadow` + `clip-path`), sem imagem. Na capa, a lombada `livro--b` usa `--papel` pra não sumir na parede. Textos na faixa passam AA (cinza 5,0:1, vermelho 4,6:1).

## Capas
- Ficha: capa à esquerda, sobre fundo de tinta. Sem capa, volta a lombada escura com os fios vermelhos.
- Capa do site: prateleiras "Por gênero", uma por gênero, com cartões de capa que rolam pro lado.
- Imagem só da Amazon (Associados) ou do Open Library. Nada de capa redesenhada ou gerada.

## Ícones
- Desenhados à mão em `tools/icones.js`: viewBox 32, traço de tinta 1,75 com pontas redondas e **um** detalhe em vermelho.
- Um por guia (na lista da capa e no topo do guia) e um por gênero (na ficha, com o nome do gênero).
- Ícone novo segue o mesmo traço. Nada de biblioteca pronta de ícones.

## Imagem de compartilhar (OG)
- `python tools/og.py` gera `src/og/<guia>.png` (1200×630): papel, título em Fraunces, ícone do guia, lombadas e a prateleira.
- Guia novo: rodar o `og.py` antes do `build.js`. O `check.js` acusa página sem imagem.

## Movimento
- Momento principal: as lombadas sobem pra estante ao abrir a capa (cascata de 45 ms).
- Movimento curto (13/12, skill motion-design), 150–300 ms, tokens `--m-*` em `src/estilo.css`:
  - Hover: lombada sobe 6 px, capa do cartão sobe 5 px (150 ms).
  - Toque: botão e filtro encolhem a 97% (120 ms).
  - Quiz: a pergunta entra pelo lado em que a pessoa anda (220 ms); o resultado sobe 8 px (280 ms).
  - Biblioteca: a lista sobe 8 px quando muda o filtro (280 ms).
- Nada começa invisível (a opacidade parte de 50%) e nada atrasa o clique.
- Com `prefers-reduced-motion` não tem animação.

## Proibido
Gradiente, sombra decorativa, ícone de biblioteca pronta, carrossel, pop-up, imagem gerada por IA, numeração 01/02/03 em coisa que não é sequência, seta "→" em botão.

## Qualidade mínima
Celular 360 px sem rolagem lateral (a estante rola dentro dela), foco visível, alvos de toque ≥ 44 px, página < 100 KB sem fontes.

## Direção "sebo de noite" (13/12, aprovada pelo Lucas) — vale por cima do que está acima
- **Cores:** parede `#1E3A33` (verde), tábua `#B07A46` com frente `#7A4A24`, etiqueta `#F2C230`, tijolo `#C4512B` (detalhe e lombada, sem texto pequeno em cima no papel), tijolo escuro `#A3401F` (links, 5,8:1), azul tinta `#2C4B7C`, oliva `#8C9A4B`. Texto continua tinta `#1D1B18` no papel `#F7F4EE`. Sai o creme + vermelho.
- **Letra:** Bricolage Grotesque (600/800) nos títulos, cara de fanzine. Atkinson Hyperlegible no texto e nos botões (leitura fácil). Saem Fraunces, Source Serif 4 e Inter (arquivos apagados). As imagens de compartilhar (`og.py`) seguem o mesmo visual.
- **Marca:** etiqueta de sebo com furo e duas lombadas (`favicon.svg` e o símbolo no topo). Na parede, etiqueta amarela; no papel, etiqueta verde.
- **Capa:** cabeçalho, título, busca e estante na parede verde com grão de papel (SVG de ruído no CSS, sem imagem). O resto da página no papel (`.papel-baixo`).
- **Estante:** lombadas de larguras e alturas diferentes em 6 cores, folga entre algumas, um livro inclinado, dois de frente com a capa real e uma pilha deitada no começo. Tábua com espessura (borda + frente + sombra).
- **Guias na capa:** o 1º é destaque (bloco verde), o 2º e o 3º são linhas normais, o resto vira pilha de lombadas coloridas.
- **Biblioteca (13/12, 2ª rodada):** a página inteira na parede verde. Cada fileira do acervo é uma tábua; a capa fica em pé na madeira e o nome embaixo. Filtro é palavra sublinhada na parede; o escolhido vira etiqueta amarela com furo (nada de caixa). A cada 7 obras, um destaque de 2 colunas: capa do mesmo tamanho das outras + etiqueta amarela da mesma altura com título, autor e "por que ler". Ordens de leitura num bloco de papel.
- **Pilha de guias (capa):** do 4º guia em diante, livros deitados empilhados em cima de uma tábua, com desalinho de propósito e o rótulo "Mais guias, na pilha".
- **Imagem de compartilhar:** o endereço leva `?v=<hash>` do arquivo (build.js). WhatsApp e X guardam a imagem pelo endereço; com hash novo, imagem nova aparece.
- **Formas:** canto de 2 a 4 px. Nada de pílula.
