// Regras da brincadeira "Par ou ímpar" (EF03MA01): formar pares e ver se sobra um. Sem tela: testado em testes/t_parimpar.js.
// Nível 1: até 10 objetos, ela mesma forma os pares tocando de dois em dois.
// Nível 2: 7 a 20 objetos já arrumados em duplas; olhar se sobrou um.
// Nível 3: só o número (11 a 99); a dica é olhar o último algarismo (0, 2, 4, 6, 8 = par).
// Nível 4 (10/12): só o número, com 3 algarismos (100 a 999); a mesma dica do último algarismo.
LB.parimparRegras = (function () {
  'use strict';
  const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const um = lista => lista[Math.floor(Math.random() * lista.length)];
  const POR_RODADA = 5;
  const OPCOES = ['par', 'ímpar'];
  // [emoji, nome, 'dois' ou 'duas']
  const OBJETOS = [['🧦', 'meias', 'duas'], ['👟', 'tênis', 'dois'], ['🧤', 'luvas', 'duas'], ['🍒', 'cerejas', 'duas'], ['🐟', 'peixinhos', 'dois'], ['⭐', 'estrelas', 'duas'], ['🎈', 'balões', 'dois'], ['🐞', 'joaninhas', 'duas']];
  const FAIXA = { 1: [3, 10], 2: [7, 20], 3: [11, 99], 4: [100, 999] };

  const tipo = n => (n % 2 === 0 ? 'par' : 'ímpar');

  // Explicação dita no acerto (e usada na dica do erro).
  function porque(n, nivel) {
    const pares = Math.floor(n / 2);
    if (nivel >= 3) {
      const ult = n % 10;
      return n + ' termina em ' + ult + ', então é ' + tipo(n) + '.';
    }
    return n % 2 === 0
      ? n + ' é par: deu ' + pares + (pares === 1 ? ' par' : ' pares') + ' e não sobrou nenhum.'
      : n + ' é ímpar: deu ' + pares + (pares === 1 ? ' par' : ' pares') + ' e sobrou 1.';
  }

  function desafio(nivel, n) {
    const [emoji, nome, dois] = um(OBJETOS);
    const base = { nivel, numero: n, emoji, nome, certa: tipo(n), opcoes: [...OPCOES], final: 'Isso! ' + porque(n, nivel) };
    if (nivel === 1) return { ...base, montar: true,
      enunciado: 'Toque em ' + dois + ' ' + nome + ' para formar um par.', fala: 'Forme pares com ' + (dois === 'duas' ? 'as ' : 'os ') + nome + '. Toque em ' + dois + ' de cada vez.' };
    if (nivel === 2) return { ...base, montar: false,
      enunciado: (dois === 'duas' ? 'As ' : 'Os ') + nome + ' estão em pares. ' + n + ' é par ou ímpar?', fala: (dois === 'duas' ? 'As ' : 'Os ') + nome + ' estão em pares. Sobrou algum sozinho? ' + n + ' é par ou ímpar?' };
    return { ...base, montar: false, enunciado: 'O número ' + n + ' é par ou ímpar?', fala: 'O número ' + n + ' é par ou ímpar?' };
  }

  // Dica do erro.
  function dica(d) {
    if (d.nivel >= 3) return 'Olhe o último algarismo: se termina em 0, 2, 4, 6 ou 8, é par. Tente de novo!';
    return d.certa === 'par' ? 'Olhe bem: todos ficaram com par, ninguém sobrou sozinho.' : 'Olhe bem: sobrou um sozinho, sem par.';
  }

  // Rodada de 5 sem repetir o número; sem níveis: 1, 1, 2, 2, 3. Mistura pares e ímpares (nunca todos iguais).
  function sortearRodada(niveis = [1, 1, 2, 2, 3]) {
    for (let t = 0; t < 50; t++) {
      const usados = new Set();
      const r = niveis.map(nivel => {
        let n;
        do { n = sorte(...FAIXA[nivel]); } while (usados.has(n));
        usados.add(n);
        return desafio(nivel, n);
      });
      if (new Set(r.map(d => d.certa)).size === 2) return r;
    }
    return niveis.map((nivel, i) => desafio(nivel, FAIXA[nivel][0] + i));
  }

  return { sortearRodada, desafio, dica, porque, tipo, FAIXA, OPCOES, POR_RODADA };
})();
