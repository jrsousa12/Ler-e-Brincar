// Regras da brincadeira "Monte a frase" (EF02LP08): palavras soltas e embaralhadas; tocar na ordem certa para formar
// a frase da figura (com letra maiúscula no começo e ponto no fim). Sem tela: testado em testes/t_frase.js.
// Nível 1: 3 palavras · 2: 4 palavras · 3: 5 ou 6 palavras.
LB.fraseRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;

  // [frase, emoji] (conteudo/listas.js; ampliar com build/listas.js); o nível sai do número de palavras.
  const FRASES = LB.listas.frases.map(([frase, emoji], i) => {
    const palavras = frase.split(' ');
    return { id: 'fr-' + String(i + 1).padStart(3, '0'), frase, emoji, palavras, nivel: palavras.length <= 3 ? 1 : palavras.length === 4 ? 2 : 3 };
  });

  // Peças embaralhadas, nunca já na ordem certa.
  function pecas(palavras) {
    const lista = palavras.map((texto, i) => ({ id: 'p' + i + '-' + texto, texto }));
    let mistura = embaralhar(lista);
    for (let t = 0; t < 10 && mistura.every((p, i) => p.texto === palavras[i]); t++) mistura = embaralhar(lista);
    return mistura;
  }

  function desafio(f) {
    return { ...f, pecas: pecas(f.palavras), fala: 'Monte a frase: ' + f.frase };
  }

  // Rodada de 5 frases sem repetir, nos níveis dados (js/nivel.js); sem níveis: 1, 1, 2, 3, 3.
  function sortearRodada(niveis = [1, 1, 2, 3, 3], escolher) {
    const usadas = new Set(), pega = escolher || (l => embaralhar(l)[0]);
    return niveis.map(n => {
      const f = pega(FRASES.filter(x => x.nivel === n && !usadas.has(x.frase)));
      usadas.add(f.frase);
      return desafio(f);
    });
  }

  return { sortearRodada, desafio, pecas, FRASES, POR_RODADA };
})();
