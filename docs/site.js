// HQs Baratas: quiz. (A classe .js que liga a animação da estante é posta no <head>.)

(function quiz() {
  var form = document.getElementById('quiz');
  var dadosEl = document.getElementById('quiz-dados');
  if (!form || !dadosEl) return;
  var dados = JSON.parse(dadosEl.textContent);
  var porId = {};
  dados.produtos.forEach(function (p) { porId[p.id] = p; });
  var saida = document.getElementById('quiz-resultado');

  // tipo + tamanho + orçamento -> produto
  function escolhe(tipo, tamanho, orc) {
    if (tipo === 'heroi') return orc === '40' ? 'batman-ano-um' : (tamanho === 'longa' ? 'batman-ano-um' : 'batman-cavaleiro-das-trevas');
    if (tipo === 'manga') {
      if (tamanho === 'curta') return 'death-note-black-1';
      return orc === '40' ? 'haikyu-big-1' : 'one-piece-3em1-1';
    }
    if (tipo === 'real') return (orc === '40' || tamanho === 'curta') ? 'maus' : 'persepolis';
    return 'turma-da-monica-lacos';
  }

  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form);
    var p = porId[escolhe(f.get('tipo'), f.get('tamanho'), f.get('orcamento'))];
    saida.innerHTML =
      '<h2>Comece por ' + esc(p.titulo) + '</h2>' +
      '<div class="fichas"><article class="ficha"><div class="lombada" aria-hidden="true"><span>' + esc(p.titulo) + '</span></div>' +
      '<div class="ficha-corpo"><p class="ficha-porque">' + esc(p.porque) + '</p>' +
      (p.preco ? '<p class="ficha-preco"><strong>' + esc(p.preco.split(' em ')[0]) + '</strong> <span>em ' + esc(p.preco.split(' em ')[1]) + '</span></p>' : '<p class="ficha-preco ficha-preco--sem">Preço na Amazon</p>') +
      '<a class="botao" href="' + p.link + '" rel="sponsored nofollow noopener" target="_blank">Ver na Amazon</a></div></article></div>' +
      '<p>Esse livro está no guia <a href="' + dados.rel + 'guias/' + p.guia + '/">' + esc(p.guiaTitulo) + '</a>, com outras opções.</p>';
    saida.focus();
  });
})();
