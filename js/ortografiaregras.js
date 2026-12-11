// Regras da brincadeira "Escrever certo" (EF03LP01): figura + palavra com um buraco; escolher a grafia certa
// (R/RR, S/SS, M/N, C/QU, G/GU). Sem tela: testado em testes/t_ortografia.js.
// Nível 1: R ou RR · 2: S ou SS · 3: M ou N · 4: C/QU e G/GU. Palavra: o trecho entre [ ] é o que falta.
LB.ortografiaRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;

  // Cada regra: as opções (a certa está sempre entre elas) e a dica dita depois do acerto ou do erro.
  const REGRAS = {
    r: { opcoes: ['R', 'RR'], dica: 'Entre duas vogais, o som forte é com RR. No começo da palavra, um R só já é forte.' },
    s: { opcoes: ['S', 'SS', 'Z'], dica: 'Entre duas vogais, um S só tem som de Z. Para o som de S, use SS.' },
    m: { opcoes: ['M', 'N'], dica: 'Antes de P e de B, sempre M. Antes das outras letras, N.' },
    c: { opcoes: ['C', 'QU'], dica: 'Antes de E e de I, o som de C se escreve com QU.' },
    g: { opcoes: ['G', 'GU'], dica: 'Antes de E e de I, o som de G de gato se escreve com GU.' }
  };

  // [palavra com o buraco entre colchetes, emoji, regra, nível] (conteudo/listas.js; ampliar com build/listas.js)
  const PALAVRAS = LB.listas.ortografia.map(([molde, emoji, regra, nivel], i) => {
    const [, antes, certa, depois] = molde.match(/^(.*)\[(.+)\](.*)$/);
    return { id: 'or-' + String(i + 1).padStart(3, '0'), palavra: antes + certa + depois, antes, certa, depois, emoji, regra, nivel };
  });

  function desafio(p) {
    const regra = REGRAS[p.regra];
    return { ...p, opcoes: embaralhar(regra.opcoes), dica: regra.dica,
      enunciado: p.antes + '_' + p.depois,
      fala: 'Como se escreve ' + p.palavra.toLowerCase() + '? Escolha o que falta.' };
  }

  // Rodada de 5 palavras sem repetir, nos níveis dados (js/nivel.js); sem níveis: 1, 2, 3, 4, 4.
  function sortearRodada(niveis = [1, 2, 3, 4, 4], escolher) {
    const usadas = new Set(), pega = escolher || (l => embaralhar(l)[0]);
    return niveis.map(n => {
      const p = pega(PALAVRAS.filter(x => x.nivel === n && !usadas.has(x.palavra)));
      usadas.add(p.palavra);
      return desafio(p);
    });
  }

  return { sortearRodada, desafio, PALAVRAS, REGRAS, POR_RODADA };
})();
