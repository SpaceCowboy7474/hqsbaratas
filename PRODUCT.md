# Product

<!-- impeccable:product-schema 1 -->

Respostas do init dadas pelo Lucas no chat em 12/12/2026 (sem rodada extra de perguntas, a pedido dele). O resto vem do repositório (`CLAUDE.md`, `DESIGN.md`, `brand-kit/`). O `DESIGN.md` continua sendo a regra do visual; este arquivo não substitui nada dele.

## Platform

web

## Users

Leitor brasileiro que quer começar a ler ou montar coleção de quadrinho, mangá e livro gastando pouco. Chega querendo saber o que vale a pena comprar, por quanto e onde.

## Product Purpose

Guia pra comprar quadrinho, mangá e livro barato, com links de afiliado da Amazon. Dá certo quando o leitor encontra uma leitura que combina com ele, entende por que ler e clica no link pra comprar.

## Positioning

Escolha curada e explicada, com preço conferido e datado, em vez de lista genérica de ofertas. Inspirado nos canais Quadrinhos na Sarjeta, Ilha Kaijuu e Central Pandora, com "por que ler" escrito do zero.

## Operating Context

- Leitor chega por busca ou compartilhamento num guia específico, ou pela capa (estante por gênero) e pelo quiz.
- Compra acontece na Amazon pelo link com a tag; busca na Amazon funciona sem JS.
- Mudanças sempre por branch `claude/<assunto>` + PR; o agente `revisor-pr` confere, o Lucas aprova.

## Capabilities and Constraints

- Site estático: `tools/build.js` lê `content/`, `produtos.json` e `src/` e gera `docs/` (GitHub Pages, hqsbaratas.com.br).
- Guias em `content/*.md` com `[[produtos:...]]` e `[[busca:...]]`. Hoje: 5 guias, 17 produtos, páginas Sobre, Afiliados e Privacidade.
- Quiz por `tags` de cada produto; produto novo precisa de tags.
- Só afiliado da Amazon, links com a tag e `rel="sponsored"`, aviso de afiliado em toda página.
- Capa de livro só da Amazon (Associados) ou do Open Library, nunca salva no repositório; sem capa, lombada tipográfica.
- `config.mostrarPreco` hoje está `false` (mostra "Preço na Amazon").

## Brand Commitments

- Nome: HQs Baratas, wordmark tipográfico (ver `brand-kit/README.md`).
- Personalidade: editorial, papel quente, tinta, um vermelho de HQ. Detalhes visuais ficam no `DESIGN.md`.
- Texto: concreto, neutro, sem gíria e sem a voz do Lucas; nenhum adjetivo sem prova.
- Evitar: cara de IA, preço inventado, imagem gerada por IA.

## Evidence on Hand

- `produtos.json`: produtos reais com ASIN e data de conferência (`dataConferencia`).
- Não inventar: preço, desconto, avaliação, depoimento ou número de leitores. Preço só com data de conferência.

## Product Principles

1. Preço só com data. Sem dado conferido, não publica.
2. Cada recomendação diz por que ler, com motivo concreto.
3. O link de afiliado é honesto: sempre marcado e avisado.
4. Barato de verdade: o guia ajuda a gastar menos, não a comprar mais.

## Accessibility & Inclusion

- Celular 360 px sem rolagem lateral, foco visível, alvos de toque de 44 px ou mais, página abaixo de 100 KB sem fontes (do `DESIGN.md`).
- Respeita `prefers-reduced-motion`.
