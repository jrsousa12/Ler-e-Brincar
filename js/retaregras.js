// Regras da brincadeira "Reta numérica" (EF02MA05): antes e depois, e pulos para frente (somar) e para trás (subtrair).
// A resposta é tocar no ponto certo da reta (9 marcas). Sem tela: testado em testes/t_reta.js.
// Nível 1: logo antes / logo depois · 2: pulos de 1 (2 a 4 pulos) · 3: pulos de 10 (2 a 4 pulos) · 4: pulos de 100 (10/12).
// O Trem dos números já faz sequências de 2, 5 e 10; aqui o foco é andar na reta (ver js/tremregras.js).
LB.retaRegras = (function () {
  'use strict';
  const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const POR_RODADA = 5;
  const MARCAS = 9;

  // Marcas da reta: 9 números de passo em passo, com o início e a chegada dentro (e nunca abaixo de 0).
  function marcas(inicio, certa, passo) {
    const menor = Math.min(inicio, certa), maior = Math.max(inicio, certa);
    const folga = MARCAS - 1 - (maior - menor) / passo;
    let primeiro = menor - sorte(0, folga) * passo;
    while (primeiro < 0) primeiro += passo;
    return Array.from({ length: MARCAS }, (_, i) => primeiro + i * passo);
  }

  function antesDepois(nivel) {
    const tipo = Math.random() < 0.5 ? 'antes' : 'depois';
    const inicio = sorte(1, 60), certa = tipo === 'antes' ? inicio - 1 : inicio + 1;
    const onde = tipo === 'antes' ? 'logo antes do' : 'logo depois do';
    return { nivel, tipo, inicio, certa, passo: 1, pulos: 1, marcas: marcas(inicio, certa, 1),
      enunciado: 'Toque no número que vem ' + onde + ' ' + inicio + '.',
      fala: 'Que número vem ' + onde + ' ' + inicio + '? Toque nele na reta.',
      final: 'Isso! ' + certa + ' vem ' + onde + ' ' + inicio + '.' };
  }

  function pulos(nivel) {
    const passo = { 2: 1, 3: 10, 4: 100 }[nivel];
    const n = sorte(2, 4), frente = Math.random() < 0.5;
    // Faixa do início por passo: [menor indo para frente, maior indo para frente, maior indo para trás]
    const [a, b, c] = { 1: [5, 80, 90], 10: [3, 140, 180], 100: [100, 500, 900] }[passo];
    const inicio = frente ? sorte(a, b) : sorte(Math.max(n * passo + 1, passo === 100 ? n * passo + 100 : 0), c);
    const certa = frente ? inicio + n * passo : inicio - n * passo;
    const pulo = 'pulos de ' + passo;
    const sentido = frente ? 'para frente' : 'para trás';
    const conta = inicio + (frente ? ' + ' : ' − ') + n * passo + ' = ' + certa;
    return { nivel, tipo: frente ? 'frente' : 'tras', inicio, certa, passo, pulos: n, marcas: marcas(inicio, certa, passo), conta,
      enunciado: 'O sapo está no ' + inicio + '. Ele dá ' + n + ' ' + pulo + ' ' + sentido + '. Onde ele para?',
      fala: 'O sapo está no ' + inicio + '. Ele dá ' + n + ' ' + pulo + ' ' + sentido + '. Toque onde ele para.',
      final: 'Isso! ' + conta + '.' };
  }

  // Dica do erro: quantos pulos dá do início até onde ela tocou.
  function dica(d, tocado) {
    if (d.tipo === 'antes' || d.tipo === 'depois') {
      return 'Não é ' + tocado + '. ' + (d.tipo === 'antes' ? 'Logo antes é o vizinho da esquerda' : 'Logo depois é o vizinho da direita') + ' do ' + d.inicio + '.';
    }
    const dados = Math.abs(tocado - d.inicio) / d.passo;
    if (tocado === d.inicio) return 'Esse é o lugar onde o sapo está. Conte ' + d.pulos + ' pulos ' + (d.tipo === 'frente' ? 'para frente' : 'para trás') + '.';
    const lado = (tocado > d.inicio) === (d.tipo === 'frente');
    if (!lado) return 'Para esse lado o sapo vai ' + (d.tipo === 'frente' ? 'para trás' : 'para frente') + '. Ele pula ' + (d.tipo === 'frente' ? 'para frente' : 'para trás') + '!';
    return 'Do ' + d.inicio + ' até o ' + tocado + ' são ' + dados + (dados === 1 ? ' pulo' : ' pulos') + '. O sapo dá ' + d.pulos + '.';
  }

  // Rodada de 5 sem repetir o início; sem níveis: 1, 1, 2, 2, 3.
  function sortearRodada(niveis = [1, 1, 2, 2, 3]) {
    const usados = new Set();
    return niveis.map(nivel => {
      let d;
      for (let i = 0; i < 30; i++) { d = nivel === 1 ? antesDepois(nivel) : pulos(nivel); if (!usados.has(d.inicio)) break; }
      usados.add(d.inicio);
      return { ...d, opcoes: d.marcas };
    });
  }

  return { sortearRodada, antesDepois, pulos, dica, marcas, MARCAS, POR_RODADA };
})();
