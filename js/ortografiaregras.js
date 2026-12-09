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

  // [palavra com o buraco entre colchetes, emoji, regra, nível]
  const PALAVRAS = [
    ['CA[RR]O', '🚗', 'r', 1], ['BU[RR]O', '🫏', 'r', 1], ['GA[RR]AFA', '🍾', 'r', 1], ['CACHO[RR]O', '🐶', 'r', 1],
    ['TE[RR]A', '🌍', 'r', 1], ['TO[RR]E', '🗼', 'r', 1], ['A[RR]OZ', '🍚', 'r', 1], ['SE[RR]OTE', '🪚', 'r', 1],
    ['PE[R]A', '🍐', 'r', 1], ['A[R]ARA', '🦜', 'r', 1], ['CENOU[R]A', '🥕', 'r', 1], ['GI[R]AFA', '🦒', 'r', 1],
    ['[R]ATO', '🐭', 'r', 1], ['[R]ELÓGIO', '⌚', 'r', 1], ['CAMA[R]ÃO', '🦐', 'r', 1], ['PI[R]ULITO', '🍭', 'r', 1],
    ['LA[R]ANJA', '🍊', 'r', 1], ['BO[R]BOLETA', '🦋', 'r', 1],
    ['CA[S]A', '🏠', 's', 2], ['RO[S]A', '🌹', 's', 2], ['BLU[S]A', '👚', 's', 2], ['CAMI[S]A', '👕', 's', 2],
    ['MÚ[S]ICA', '🎵', 's', 2], ['PRE[S]ENTE', '🎁', 's', 2], ['[S]APO', '🐸', 's', 2], ['[S]OL', '☀️', 's', 2],
    ['PÁ[SS]ARO', '🐦', 's', 2], ['O[SS]O', '🦴', 's', 2], ['MA[SS]A', '🍝', 's', 2], ['PÊ[SS]EGO', '🍑', 's', 2],
    ['TO[SS]E', '🤧', 's', 2], ['GIRA[SS]OL', '🌻', 's', 2], ['A[SS]ENTO', '💺', 's', 2], ['BÚ[SS]OLA', '🧭', 's', 2],
    ['TA[M]BOR', '🥁', 'm', 3], ['PO[M]BA', '🕊️', 'm', 3], ['LÂ[M]PADA', '💡', 'm', 3], ['E[M]PADA', '🥟', 'm', 3],
    ['CA[M]PAINHA', '🔔', 'm', 3], ['XA[M]PU', '🧴', 'm', 3], ['TRO[M]PETE', '🎺', 'm', 3], ['BO[M]BEIRO', '🧑‍🚒', 'm', 3],
    ['PI[N]TO', '🐤', 'm', 3], ['BA[N]DEIRA', '🚩', 'm', 3], ['PA[N]DA', '🐼', 'm', 3], ['SA[N]DÁLIA', '🩴', 'm', 3],
    ['DE[N]TE', '🦷', 'm', 3], ['ELEFA[N]TE', '🐘', 'm', 3], ['PLA[N]TA', '🌱', 'm', 3], ['MO[N]TANHA', '⛰️', 'm', 3],
    ['[QU]EIJO', '🧀', 'c', 4], ['MOS[QU]ITO', '🦟', 'c', 4], ['ES[QU]ILO', '🐿️', 'c', 4], ['[C]OCO', '🥥', 'c', 4],
    ['[C]AMELO', '🐫', 'c', 4], ['PA[C]OTE', '📦', 'c', 4], ['FO[GU]ETE', '🚀', 'g', 4], ['FO[GU]EIRA', '🔥', 'g', 4],
    ['[GU]INDASTE', '🏗️', 'g', 4], ['[GU]ITARRA', '🎸', 'g', 4], ['[G]ATO', '🐱', 'g', 4], ['[G]OTA', '💧', 'g', 4],
    ['FORMI[G]A', '🐜', 'g', 4], ['[G]ALO', '🐓', 'g', 4]
  ].map(([molde, emoji, regra, nivel]) => {
    const [, antes, certa, depois] = molde.match(/^(.*)\[(.+)\](.*)$/);
    return { palavra: antes + certa + depois, antes, certa, depois, emoji, regra, nivel };
  });

  function desafio(p) {
    const regra = REGRAS[p.regra];
    return { ...p, opcoes: embaralhar(regra.opcoes), dica: regra.dica,
      enunciado: p.antes + '_' + p.depois,
      fala: 'Como se escreve ' + p.palavra.toLowerCase() + '? Escolha o que falta.' };
  }

  // Rodada de 5 palavras sem repetir, nos níveis dados (js/nivel.js); sem níveis: 1, 2, 3, 4, 4.
  function sortearRodada(niveis = [1, 2, 3, 4, 4]) {
    const usadas = new Set();
    return niveis.map(n => {
      const p = embaralhar(PALAVRAS.filter(x => x.nivel === n && !usadas.has(x.palavra)))[0];
      usadas.add(p.palavra);
      return desafio(p);
    });
  }

  return { sortearRodada, desafio, PALAVRAS, REGRAS, POR_RODADA };
})();
