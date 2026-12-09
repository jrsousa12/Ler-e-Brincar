// Regras da brincadeira "Caça-rimas" (EF12LP07): ouve uma palavra e acha, entre as figuras, a que rima com ela.
// Sem tela: testado em testes/t_rimas.js.
// Nível 1: 3 figuras bem diferentes · 2: 3 figuras, as erradas terminam com a mesma letra (quase rimam) · 3: 4 figuras assim.
LB.rimasRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;

  // Grupos de rima: [final que rima, 'PALAVRA emoji', ...]
  const GRUPOS = [
    ['ÃO', 'MÃO ✋', 'PÃO 🍞', 'CÃO 🐶', 'LIMÃO 🍋', 'AVIÃO ✈️', 'BALÃO 🎈', 'LEÃO 🦁', 'CORAÇÃO ❤️', 'CAMINHÃO 🚚'],
    ['ATO', 'GATO 🐱', 'PATO 🦆', 'RATO 🐭', 'SAPATO 👞', 'PRATO 🍽️'],
    ['ELA', 'PANELA 🍳', 'JANELA 🪟', 'VELA 🕯️', 'ESTRELA ⭐'],
    ['OLA', 'BOLA ⚽', 'CEBOLA 🧅', 'ESCOLA 🏫'],
    ['EIJO', 'QUEIJO 🧀', 'BEIJO 💋'],
    ['ADA', 'FADA 🧚', 'ESCADA 🪜', 'SALADA 🥗', 'ESPADA 🗡️'],
    ['UA', 'LUA 🌙', 'RUA 🛣️'],
    ['ELO', 'MARTELO 🔨', 'CAMELO 🐫', 'CABELO 💇', 'CASTELO 🏰'],
    ['OTA', 'BOTA 👢', 'GOTA 💧'],
    ['ETA', 'CANETA 🖊️', 'BICICLETA 🚲', 'BORBOLETA 🦋'],
    ['ETE', 'FOGUETE 🚀', 'SORVETE 🍦', 'PATINETE 🛴', 'CAPACETE ⛑️'],
    ['ANHA', 'ARANHA 🕷️', 'MONTANHA ⛰️'],
    ['INO', 'SINO 🔔', 'MENINO 👦'],
    ['ANGO', 'MORANGO 🍓', 'FRANGO 🍗']
  ];
  const PALAVRAS = GRUPOS.flatMap(([final, ...itens]) => itens.map(t => {
    const [palavra, emoji] = t.split(' ');
    return { palavra, emoji, final };
  }));
  const EMOJI = Object.fromEntries(PALAVRAS.map(p => [p.palavra, p.emoji]));

  // Erradas: de outros grupos; nos níveis 2 e 3, primeiro as que terminam com a mesma letra (quase rimam).
  function erradas(alvo, quantas, parecidas) {
    const outras = embaralhar(PALAVRAS.filter(p => p.final !== alvo.final));
    const fim = alvo.palavra.slice(-1);
    const ordem = parecidas ? [...outras.filter(p => p.palavra.slice(-1) === fim), ...outras.filter(p => p.palavra.slice(-1) !== fim)] : outras;
    const escolhidas = [];
    ordem.forEach(p => { if (escolhidas.length < quantas && !escolhidas.some(e => e.final === p.final)) escolhidas.push(p); });
    return escolhidas.map(p => p.palavra);
  }

  function desafio(alvo, nivel) {
    const par = embaralhar(PALAVRAS.filter(p => p.final === alvo.final && p.palavra !== alvo.palavra))[0];
    return { nivel, alvo: alvo.palavra, enunciado: alvo.palavra, emoji: alvo.emoji, final: alvo.final, certa: par.palavra,
      opcoes: embaralhar([par.palavra, ...erradas(alvo, nivel === 3 ? 3 : 2, nivel > 1)]),
      fala: 'Qual palavra rima com ' + alvo.palavra.toLowerCase() + '?' };
  }

  // Rodada de 5 palavras de grupos diferentes, nos níveis dados (js/nivel.js); sem níveis: 1, 1, 2, 2, 3.
  function sortearRodada(niveis = [1, 1, 2, 2, 3]) {
    const grupos = embaralhar(GRUPOS.map(g => g[0]));
    return niveis.map((n, i) => desafio(embaralhar(PALAVRAS.filter(p => p.final === grupos[i]))[0], n));
  }

  return { sortearRodada, desafio, PALAVRAS, EMOJI, POR_RODADA };
})();
