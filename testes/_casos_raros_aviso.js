// Parte do t_casos_raros: aviso de erro (js/avisoerro.js) e voz sem o leitor do aparelho (js/voz.js), num "navegador" de mentira.
'use strict';
const path = require('path');
const raiz = path.join(__dirname, '..');
module.exports = function (ok) {
  // Aviso de erro antes de existir a página: não mostra nada
  delete globalThis.document;
  let ouvinte = null;
  globalThis.addEventListener = (tipo, f) => { ouvinte = f; };
  require(path.join(raiz, 'js', 'avisoerro.js'));
  const A = LB.avisoErro;
  ok(A.mostrar('x') === false, 'aviso sem página não mostra');
  ok(A.tratar(null, 'ResizeObserver loop') === false, 'erro sem importância não assusta');
  // Página de mentira: o aviso aparece uma vez só, com o detalhe e o botão Recomeçar
  const els = {}, el = () => ({ style: {}, setAttribute() {}, querySelector: s => (els[s] = els[s] || {}) });
  let caixas = 0, recomecou = false;
  globalThis.document = { body: { appendChild: () => { caixas++; } }, createElement: el };
  globalThis.location = { reload: () => { recomecou = true; } };
  const err = console.error; console.error = () => {};
  ouvinte({});
  ok(caixas === 0, 'evento de erro vazio não mostra aviso');
  ok(A.mostrar() === true && caixas === 1 && els['#aviso-erro-detalhe'].textContent === '', 'aviso sem motivo: detalhe vazio');
  ouvinte({ message: 'falhou' });
  ok(caixas === 1, 'erro só com mensagem, com o aviso já aberto, não abre outro');
  els['#aviso-erro-botao'].onclick();
  ok(recomecou, 'botão Recomeçar recarrega o app');
  ok(A.tratar(new Error('outro')) === false, 'aviso já aberto não abre outro');
  console.error = err;
  // Sem nada: texto vazio
  ok(A.tratar(undefined) === false, 'erro vazio com aviso aberto');

  // Voz: aparelho sem leitor de voz
  delete globalThis.speechSynthesis; delete globalThis.document;
  require(path.join(raiz, 'js', 'voz.js'));
  ok(LB.voz.disponivel === false && LB.voz.vozEscolhida() === null, 'sem leitor de voz: nenhuma voz escolhida');
  ok(LB.voz.nota({ name: 'Voz Natural', lang: 'pt-BR', default: true }) === 121, 'voz natural e padrão do aparelho ganham pontos');
};
