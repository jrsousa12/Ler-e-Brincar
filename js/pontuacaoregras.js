// Regras da brincadeira "Pontuação" (EF02LP09): frase sem o sinal do fim; ouvir (a voz lê com a entonação) e escolher . ? ou !
// Sem tela: testado em testes/t_pontuacao.js.
// Nível 1: ponto ou interrogação · 2: ponto ou exclamação · 3: os três sinais.
LB.pontuacaoRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;

  // Nome e para que serve cada sinal (dito depois do acerto e do erro).
  const SINAIS = {
    '.': { nome: 'ponto final', serve: 'O ponto final termina a frase que conta alguma coisa.' },
    '?': { nome: 'ponto de interrogação', serve: 'O ponto de interrogação é para fazer uma pergunta.' },
    '!': { nome: 'ponto de exclamação', serve: 'O ponto de exclamação mostra emoção: alegria, susto, surpresa ou um aviso.' }
  };

  // [frase com o sinal, emoji] (conteudo/listas.js; ampliar com build/listas.js)
  const FRASES = LB.listas.pontuacao.map(([frase, emoji], i) => ({ id: 'pt-' + String(i + 1).padStart(3, '0'), frase, emoji, texto: frase.slice(0, -1), certa: frase.slice(-1) }));

  const OPCOES = { 1: ['.', '?'], 2: ['.', '!'], 3: ['.', '?', '!'] };

  function desafio(f, nivel) {
    return { ...f, nivel, enunciado: f.texto, opcoes: [...OPCOES[nivel]], nome: SINAIS[f.certa].nome, serve: SINAIS[f.certa].serve,
      fala: f.frase };
  }

  // Rodada de 5 frases sem repetir, nos níveis dados (js/nivel.js); sem níveis: 1, 2, 3, 3, 3.
  // Cada nível só sorteia frases cujo sinal está entre as opções; o nível 3 mistura os três.
  function sortearRodada(niveis = [1, 2, 3, 3, 3], escolher) {
    const usadas = new Set(), pega = escolher || (l => embaralhar(l)[0]);
    return niveis.map(n => {
      const f = pega(FRASES.filter(x => OPCOES[n].includes(x.certa) && !usadas.has(x.frase)));
      usadas.add(f.frase);
      return desafio(f, n);
    });
  }

  return { sortearRodada, desafio, FRASES, SINAIS, OPCOES, POR_RODADA };
})();
