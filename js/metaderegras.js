// Regras da brincadeira "Metade e terço" (EF03MA09): partes iguais, metade, terça e quarta parte. Sem tela: testado em testes/t_metade.js.
// Três tipos de desafio:
//   'iguais'  → qual pizza/chocolate foi repartido em N partes IGUAIS? (opções: figuras f0, f1, f2)
//   'dividir' → repartir N objetos entre 2, 3 ou 4 amigos: quanto cada um ganha? (a metade de 8 é 4)
//   'parte'   → que parte está pintada? metade, um terço ou um quarto
// Nível 1: metade · 2: terço (e metade) · 3: quarto (e os outros) · 4 (10/12): repartir quantidades maiores (cada um ganha 5 a 8).
LB.metadeRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const um = lista => lista[Math.floor(Math.random() * lista.length)];
  const POR_RODADA = 5;

  // Nome da parte para cada divisor (o feminino combina com "parte").
  const PARTES = {
    2: { nome: 'metade', parte: 'a metade', amigos: '2 amigos' },
    3: { nome: 'um terço', parte: 'a terça parte', amigos: '3 amigos' },
    4: { nome: 'um quarto', parte: 'a quarta parte', amigos: '4 amigos' }
  };
  // Cortes desiguais (de 0 a 1), bem visíveis, para cada número de partes.
  const DESIGUAIS = { 2: [[0, 0.3, 1], [0, 0.68, 1]], 3: [[0, 0.25, 0.5, 1], [0, 0.18, 0.6, 1]], 4: [[0, 0.1, 0.3, 0.6, 1], [0, 0.25, 0.4, 0.55, 1]] };
  const OBJETOS = [['🍓', 'morangos'], ['🍪', 'biscoitos'], ['🍬', 'balas'], ['🍎', 'maçãs'], ['🧁', 'bolinhos'], ['🍌', 'bananas']];
  const NIVEIS = {
    1: { divisores: [2], tipos: ['iguais', 'dividir'] },
    2: { divisores: [3, 2], tipos: ['iguais', 'dividir', 'parte'] },
    3: { divisores: [4, 3, 2], tipos: ['iguais', 'dividir', 'parte'] },
    4: { divisores: [4, 3, 2], tipos: ['dividir', 'parte', 'dividir'], grande: true }
  };

  const iguais = n => Array.from({ length: n + 1 }, (_, i) => i / n);
  const figura = (forma, cortes, pintada = -1) => ({ forma, cortes, pintada });
  const ehIgual = cortes => cortes.slice(1).every((c, i) => Math.abs(c - cortes[i] - 1 / (cortes.length - 1)) < 1e-9);

  // Qual foi repartida em n partes iguais? A certa, uma desigual com n partes e uma igual com outro número de partes.
  function desafioIguais(nivel, n) {
    const forma = um(['pizza', 'chocolate']);
    const outro = um([2, 3, 4].filter(x => x !== n));
    const figs = embaralhar([{ ok: true, cortes: iguais(n) }, { cortes: um(DESIGUAIS[n]) }, { cortes: iguais(outro) }]);
    const figuras = {}, explica = {};
    let certa;
    figs.forEach((f, i) => {
      const id = 'f' + i;
      figuras[id] = figura(forma, f.cortes);
      if (f.ok) certa = id;
      explica[id] = f.ok ? '' : ehIgual(f.cortes)
        ? 'Essa tem ' + (f.cortes.length - 1) + ' partes, e não ' + n + '.'
        : 'Essa tem ' + n + ' partes, mas elas não são iguais: umas são maiores que as outras.';
    });
    const coisa = forma === 'pizza' ? 'pizza' : 'barra de chocolate';
    return { nivel, tipo: 'iguais', divisor: n, forma, figuras, explica, certa, opcoes: Object.keys(figuras),
      enunciado: 'Qual ' + coisa + ' foi repartida em ' + n + ' partes iguais?',
      fala: 'Qual ' + coisa + ' foi repartida em ' + n + ' partes iguais? Cada um ganha ' + PARTES[n].nome + '.',
      final: 'Isso! ' + n + ' partes iguais: cada parte é ' + PARTES[n].nome + '.' };
  }

  // Repartir objetos: a metade de 8 é 4.
  function desafioDividir(nivel, n) {
    const cada = NIVEIS[nivel].grande ? sorte(5, 8) : sorte(2, n === 2 ? 6 : n === 3 ? 5 : 4), total = cada * n;
    const [emoji, nome] = um(OBJETOS);
    const erradas = [cada + 1, cada - 1, total, total - n, cada + 2].filter(v => v > 0 && v !== cada);
    const opcoes = embaralhar([cada, ...[...new Set(erradas)].slice(0, 2)]);
    return { nivel, tipo: 'dividir', divisor: n, total, cada, emoji, nome, certa: cada, opcoes,
      enunciado: 'Repartir ' + total + ' ' + nome + ' entre ' + PARTES[n].amigos + '. Quantos cada um ganha?',
      fala: 'Vamos repartir ' + total + ' ' + nome + ' entre ' + PARTES[n].amigos + ', em partes iguais. Quantos cada um ganha?',
      final: 'Isso! ' + PARTES[n].parte.replace(/^a/, 'A') + ' de ' + total + ' é ' + cada + '.' };
  }

  // Que parte está pintada? (as opções são os nomes das partes que o nível já conhece)
  function desafioParte(nivel, n) {
    const forma = um(['pizza', 'chocolate']);
    const opcoes = embaralhar(NIVEIS[nivel].divisores.map(d => PARTES[d].nome));
    return { nivel, tipo: 'parte', divisor: n, forma, figura: figura(forma, iguais(n), sorte(0, n - 1)), certa: PARTES[n].nome, opcoes,
      enunciado: 'Que parte está pintada?',
      fala: 'A ' + (forma === 'pizza' ? 'pizza' : 'barra de chocolate') + ' foi repartida em partes iguais. Que parte está pintada?',
      final: 'Isso! Repartida em ' + n + ' partes iguais, cada parte é ' + PARTES[n].nome + '.' };
  }

  const FAZER = { iguais: desafioIguais, dividir: desafioDividir, parte: desafioParte };

  // Rodada de 5; sem níveis: 1, 1, 2, 2, 3. Os tipos se revezam; o divisor novo do nível aparece mais.
  function sortearRodada(niveis = [1, 1, 2, 2, 3]) {
    let vez = sorte(0, 2);
    return niveis.map(nivel => {
      const cfg = NIVEIS[nivel];
      const tipos = cfg.tipos.filter(t => t !== 'parte' || cfg.divisores.length > 1);
      const tipo = tipos[vez++ % tipos.length];
      const n = Math.random() < 0.6 ? cfg.divisores[0] : um(cfg.divisores);
      return FAZER[tipo](nivel, n);
    });
  }

  return { sortearRodada, desafioIguais, desafioDividir, desafioParte, PARTES, NIVEIS, POR_RODADA, ehIgual };
})();
