// movimento curto: reinicia a animação de entrada (o CSS só anima sem prefers-reduced-motion)
function entra(el, cls) {
  if (!el) return;
  el.classList.remove('entra-dir', 'entra-esq', 'entra-sobe');
  void el.offsetWidth;
  el.classList.add(cls);
}

// HQs Baratas: capas com plano B e quiz. (A classe .js que liga a animação da estante é posta no <head>.)

// ---------- capas: Amazon pelo código → Open Library → lombada tipográfica ----------
(function capas() {
  function falhou(img) {
    // data-alt guarda as próximas tentativas, separadas por espaço
    var fila = (img.getAttribute('data-alt') || '').split(' ').filter(Boolean);
    if (fila.length) { img.setAttribute('data-alt', fila.slice(1).join(' ')); img.src = fila[0]; return; }
    var box = img.parentNode;
    if (box) box.classList.add('sem-capa');
    img.remove();
  }
  function confere(img) {
    // a Amazon devolve um pixel de 1x1 quando não tem capa pro código
    if (img.complete && img.naturalWidth > 0 && img.naturalWidth < 20) falhou(img);
  }
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && (t.classList.contains('capa-img') || t.closest('.cc-capa,.ficha-capa'))) falhou(t);
  }, true);
  document.addEventListener('load', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') confere(t);
  }, true);
  document.querySelectorAll('.ficha-capa img, .cc-capa img').forEach(function (img) {
    if (img.complete) { if (img.naturalWidth === 0) falhou(img); else confere(img); }
  });
})();

// ---------- quiz: uma pergunta por vez, pontos por resposta ----------
(function quiz() {
  var form = document.getElementById('quiz');
  var dadosEl = document.getElementById('quiz-dados');
  if (!form || !dadosEl) return;
  var dados = JSON.parse(dadosEl.textContent);
  var saida = document.getElementById('quiz-resultado');
  var passos = Array.prototype.slice.call(form.querySelectorAll('.pergunta'));
  var volta = document.getElementById('quiz-volta');
  var vai = document.getElementById('quiz-vai');
  var barra = document.getElementById('quiz-barra');
  var atual = 0;

  function mostra(i) {
    var avanca = i >= atual;
    atual = i;
    passos.forEach(function (p, k) { p.hidden = k !== i; });
    entra(passos[i], avanca ? 'entra-dir' : 'entra-esq');
    volta.hidden = i === 0;
    vai.textContent = i === passos.length - 1 ? 'Ver indicação' : 'Próxima';
    barra.style.width = Math.round(((i + 1) / passos.length) * 100) + '%';
    var marcado = passos[i].querySelector('input:checked') || passos[i].querySelector('input');
    if (marcado && document.activeElement && form.contains(document.activeElement)) marcado.focus();
  }

  // desempate estável por resposta: sem isso, empate caía sempre na ordem alfabética e livro do fim da lista sumia
  function sorteio(id, r) {
    var h = 7, k = id + r.genero + r.clima + r.tamanho + r.formato + r.nivel + r.orcamento;
    for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 1000003;
    return h;
  }

  // pontos: gênero pesa mais, depois clima e formato; orçamento tira pontos de quem passa do valor
  function pontua(r) {
    return dados.produtos.map(function (p) {
      var t = p.tags, s = 0;
      if (r.genero === p.genero || (r.genero === 'ficcao' && t.indexOf('ficcao') >= 0)) s += 9;
      if (t.indexOf(r.clima) >= 0) s += 3;
      if (r.tamanho !== 'tanto' && t.indexOf(r.tamanho) >= 0) s += 2;
      if (r.formato !== 'tanto' && t.indexOf(r.formato) >= 0) s += 3;
      if (r.formato !== 'tanto' && t.indexOf(r.formato) < 0) s -= 2;
      if (r.nivel === 'iniciante' && t.indexOf('iniciante') >= 0) s += 2;
      if (r.nivel === 'experiente' && t.indexOf('experiente') >= 0) s += 2;
      if (r.nivel === 'meio') s += 1;
      // sem preço conferido perde pouco, e a ficha avisa pra olhar o valor; quem sabidamente passa perde mais
      if (r.orcamento !== 'livre') s += p.faixa == null ? -1 : p.faixa <= +r.orcamento ? 2 : -3;
      return { p: p, s: s };
    }).sort(function (a, b) { return b.s - a.s || sorteio(a.p.titulo, r) - sorteio(b.p.titulo, r); });
  }

  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function capa(p) {
    return '<div class="ficha-capa"><img class="capa-img" src="' + esc(p.capa) + '" data-alt="' + esc(p.capaAlt) + '" alt="Capa de ' + esc(p.titulo) + '" width="160" height="240">' +
      '<div class="lombada" aria-hidden="true"><span>' + esc(p.titulo) + '</span></div></div>';
  }
  function ficha(p, principal, r) {
    return '<article class="ficha' + (principal ? ' ficha--top' : '') + '">' + capa(p) +
      '<div class="ficha-corpo"><p class="ficha-genero">' + esc(p.generoNome) + '</p><h3>' + esc(p.titulo) + '</h3>' +
      '<p class="ficha-autor">' + esc(p.autor) + '</p><p class="ficha-porque">' + esc(p.porque) + '</p>' +
      '<p class="ficha-preco ficha-preco--sem">' + (r.orcamento === 'livre' || (p.faixa != null && p.faixa <= +r.orcamento) ? 'Preço na Amazon' : p.faixa == null ? 'Confira o preço na Amazon: pode passar do seu orçamento' : 'Passa do orçamento que você marcou') + '</p>' +
      '<a class="botao" href="' + p.link + '" rel="sponsored nofollow noopener" target="_blank">Ver na Amazon</a>' +
      '<p class="ficha-guia"><a href="' + dados.rel + p.obra + '">Ficha completa na Biblioteca</a>' +
      (p.guia ? '. Está no guia <a href="' + dados.rel + 'guias/' + p.guia + '/">' + esc(p.guiaTitulo) + '</a>.' : '') + '</p></div></article>';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var escolha = passos[atual].querySelector('input:checked');
    if (!escolha) { passos[atual].querySelector('input').focus(); passos[atual].classList.add('falta'); return; }
    passos[atual].classList.remove('falta');
    if (atual < passos.length - 1) { mostra(atual + 1); return; }
    var f = new FormData(form), r = {};
    ['genero', 'clima', 'tamanho', 'formato', 'nivel', 'orcamento'].forEach(function (k) { r[k] = f.get(k); });
    var lista = pontua(r);
    barra.style.width = '100%';
    form.hidden = true;
    entra(saida, 'entra-sobe');
    saida.innerHTML =
      '<h2>Comece por ' + esc(lista[0].p.titulo) + '</h2>' +
      '<div class="fichas fichas--um">' + ficha(lista[0].p, true, r) + '</div>' +
      '<h2 class="quiz-mais">Também combinam com você</h2>' +
      '<div class="fichas">' + ficha(lista[1].p, false, r) + ficha(lista[2].p, false, r) + '</div>' +
      '<p><button class="botao botao--sec" type="button" id="quiz-refaz">Refazer o quiz</button></p>';
    saida.focus();
  });

  volta.addEventListener('click', function () { if (atual > 0) mostra(atual - 1); });
  form.addEventListener('change', function () { passos[atual].classList.remove('falta'); });
  saida.addEventListener('click', function (e) {
    if (!e.target.closest('#quiz-refaz')) return;
    form.reset(); form.hidden = false; saida.innerHTML = ''; mostra(0);
    form.scrollIntoView();
  });

  form.noValidate = true; // o passo a passo confere cada pergunta; o navegador travaria nas escondidas
  form.classList.add('quiz--passos');
  mostra(0);
})();

// ---------- biblioteca: filtro por gênero e por nível ----------
(function () {
  var caixa = document.getElementById('filtros'), acervo = document.getElementById('acervo');
  if (!caixa || !acervo) return;
  var itens = acervo.querySelectorAll('li'), conta = document.getElementById('filtros-conta'), f = { genero: '', nivel: '' };
  caixa.hidden = false;
  function aplica() {
    var n = 0;
    itens.forEach(function (li) {
      var ok = (!f.genero || li.dataset.genero === f.genero) && (!f.nivel || li.dataset.nivel === f.nivel);
      li.hidden = !ok; if (ok) n++;
    });
    entra(acervo, 'entra-sobe');
    conta.textContent = n === itens.length ? '' : n === 0 ? 'Nenhuma obra com esses filtros.' : n + (n > 1 ? ' obras' : ' obra');
  }
  caixa.addEventListener('click', function (e) {
    var b = e.target.closest('.filtro'); if (!b) return;
    f[b.dataset.f] = b.dataset.v;
    caixa.querySelectorAll('.filtro[data-f="' + b.dataset.f + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    aplica();
  });
})();
