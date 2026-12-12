// Ícones do HQs Baratas: desenhados à mão em SVG, traço de tinta com um detalhe em vermelho (DESIGN.md).
// Sem biblioteca de ícones e sem imagem gerada. viewBox 32x32, traço 1.75, pontas redondas.
// Uso: icone('manga') devolve o <svg> pronto (decorativo, aria-hidden).
'use strict';

const T = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const R = 'fill="none" stroke="var(--vermelho, #B3261E)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const RF = 'fill="var(--vermelho, #B3261E)"';

const DESENHOS = {
  // ---------- guias ----------
  // etiqueta de preço com o furo e o barbante
  'onde-comprar-manga-e-hq-barato': `<path ${T} d="M5 15.5 15.5 5H26v10.5L15.5 26z"/><circle ${R} cx="21" cy="10" r="2"/><path ${T} d="M11.5 16.5l4 4M14 14l4 4"/>`,
  // três lombadas de alturas diferentes na prateleira
  'como-montar-colecao-gastando-pouco': `<path ${T} d="M4 27h24"/><rect ${T} x="6" y="9" width="5" height="18"/><rect ${T} x="11" y="5" width="5" height="22"/><path ${R} d="M17.5 12.5l4.6-1.3 4.2 15.6-4.6 1.2z"/><path ${T} d="M6 12h5M11 8.5h5"/>`,
  // caixa aberta com dois volumes saindo
  'box-barato-que-vale-a-pena': `<path ${T} d="M5 14h22v13H5z"/><path ${T} d="M5 14l3-5h16l3 5"/><rect ${R} x="10" y="4.5" width="5" height="9.5"/><rect ${T} x="16" y="6.5" width="5" height="7.5"/><path ${T} d="M13 20h6"/>`,
  // livro aberto com fita marcadora
  'ordem-de-leitura-dos-classicos': `<path ${T} d="M16 9c-3-2-7-2.5-11-1.5V25c4-1 8-.5 11 1.5 3-2 7-2.5 11-1.5V7.5C23 6.5 19 7 16 9z"/><path ${T} d="M16 9v17.5"/><path ${R} d="M21 7.2V15l1.8-1.5L24.6 15V7"/>`,
  // cabeça de perfil com uma espiral no lugar do pensamento
  'livro-de-psicologia-barato-pra-estudante': `<path ${T} d="M11 27v-4.5C7.5 20.6 6 17.6 6 14c0-5.5 4.5-9.5 10-9.5S26 8.6 26 13.5c0 1.6.6 2.6 1.5 4l-2 1v3.5c0 1.2-1 2-2.2 2H20V27"/><path ${R} d="M16.5 13.5a1.2 1.2 0 1 1 1.2 1.2 2.6 2.6 0 0 1-2.6-2.6 4 4 0 0 1 4-4"/>`,

  // ---------- gêneros ----------
  // máscara de herói
  heroi: `<path ${T} d="M3.5 13.5c3.5-2 8-2.2 12.5-.2 4.5-2 9-1.8 12.5.2-.4 4.5-3 7.5-6.5 7.5-2.6 0-4.4-1.4-6-3.6-1.6 2.2-3.4 3.6-6 3.6-3.5 0-6.1-3-6.5-7.5z"/><path ${R} d="M8.5 15.5c1.2-.8 2.8-.8 4 0M19.5 15.5c1.2-.8 2.8-.8 4 0"/>`,
  // balão de fala com linhas de ação
  manga: `<path ${T} d="M16 6c6.6 0 11 3.6 11 8s-4.4 8-11 8c-1.4 0-2.7-.2-3.9-.5L6 25l1.6-5C5.9 18.5 5 16.4 5 14c0-4.4 4.4-8 11-8z"/><path ${R} d="M12.5 11.5l2 2.5M17 10.5v3.2M21.5 11.5l-2 2.5"/>`,
  // página de quadrinho com três requadros
  graphic: `<rect ${T} x="6" y="4.5" width="20" height="23"/><path ${T} d="M6 15h20M15 4.5V15"/><path ${R} d="M10 22h12"/>`,
  // pipa no vento (leve, pra qualquer idade)
  leve: `<path ${T} d="M17 4l8 8-8 8-8-8z"/><path ${T} d="M17 4v16M9 12h16"/><path ${R} d="M17 20c-1 2.5-3.2 3-4.8 2.2-1.7-.8-3.6-.2-4.4 1.6-.6 1.4-2 2-3.3 1.6"/>`,
  // cabeça com espiral (mesmo desenho do guia de psicologia)
  psicologia: null,
  // caveira de chifre curto (terror, pra Fase 2)
  terror: `<path ${T} d="M9 21.5V24h3v2.5h8V24h3v-2.5c2.4-1.6 4-4.4 4-7.5 0-5.5-4.9-9.5-11-9.5S5 8.5 5 14c0 3.1 1.6 5.9 4 7.5z"/><circle ${R} cx="12" cy="15" r="2.2"/><circle ${R} cx="20" cy="15" r="2.2"/><path ${T} d="M16 18.5v2"/>`,
  // planeta com anel (ficção científica, pra Fase 2)
  'ficcao-cientifica': `<circle ${T} cx="16" cy="16" r="7"/><path ${R} d="M9.6 19.3C5.4 21.6 3 23.6 3.6 24.7c.9 1.6 7.4-.6 14.5-4.8S29.4 10.9 28.5 9.3c-.6-1-3.6-.4-7.6 1.3"/><circle ${RF} cx="25" cy="5" r="1"/>`,
};
DESENHOS.psicologia = DESENHOS['livro-de-psicologia-barato-pra-estudante'];

const NOMES = { heroi: 'Herói', manga: 'Mangá', graphic: 'Graphic novel', leve: 'Pra qualquer idade', psicologia: 'Psicologia', terror: 'Terror', 'ficcao-cientifica': 'Ficção científica' };

function icone(nome, classe = 'icone') {
  const d = DESENHOS[nome];
  if (!d) throw new Error('ícone não existe: ' + nome);
  return `<svg class="${classe}" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">${d}</svg>`;
}

module.exports = { icone, NOMES, DESENHOS };
