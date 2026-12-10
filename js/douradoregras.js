// Regras da brincadeira "Material dourado" (EF02MA04): montar o número com placas (100), barras (10) e cubinhos (1),
// ou ler o número que os blocos mostram. Sem tela: testado em testes/t_dourado.js.
// Nível 1: montar 11 a 49 (sem placas) · 2: montar 100 a 399 (sem zero) · 3: números com zero, montar e ler.
// Nível 4 (10/12): números de 400 a 999 (com ou sem zero), montar e ler.
LB.douradoRegras = (function () {
  'use strict';
  const embaralhar = lista => LB.rodada.embaralhar(lista);
  const POR_RODADA = 5;
  const sorte = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  // Peças, da maior para a menor (nome no singular e no plural, valor).
  const PECAS = [
    { chave: 'c', nome: 'placa', plural: 'placas', ordem: 'centena', ordens: 'centenas', valor: 100 },
    { chave: 'd', nome: 'barra', plural: 'barras', ordem: 'dezena', ordens: 'dezenas', valor: 10 },
    { chave: 'u', nome: 'cubinho', plural: 'cubinhos', ordem: 'unidade', ordens: 'unidades', valor: 1 }
  ];

  const separar = n => ({ c: Math.floor(n / 100), d: Math.floor(n / 10) % 10, u: n % 10 });
  const valor = m => m.c * 100 + m.d * 10 + m.u;
  const contar = (q, p) => q + ' ' + (q === 1 ? p.nome : p.plural);

  // Troca: 10 cubinhos viram 1 barra; 10 barras viram 1 placa. Devolve a mesa nova e o que trocou.
  function juntar(m) {
    const nova = { ...m };
    const trocas = [];
    if (nova.u >= 10) { nova.u -= 10; nova.d += 1; trocas.push('10 cubinhos viraram 1 barra'); }
    if (nova.d >= 10) { nova.d -= 10; nova.c += 1; trocas.push('10 barras viraram 1 placa'); }
    return { mesa: nova, trocas };
  }

  // Dica do erro: a primeira coluna que não bate (da maior para a menor).
  function dica(montado, alvo) {
    const a = separar(alvo);
    const p = PECAS.find(x => montado[x.chave] !== a[x.chave]);
    if (!p) return '';
    const q = a[p.chave];
    if (!q) return 'O ' + alvo + ' não tem ' + p.ordens + ': tire ' + (p.chave === 'u' ? 'os cubinhos' : 'as ' + p.plural) + '.';
    return 'O ' + alvo + ' tem ' + q + ' ' + (q === 1 ? p.ordem : p.ordens) + ': ' + contar(q, p) + '.';
  }

  // Como se monta: "2 placas, 3 barras e 4 cubinhos" (só o que tem).
  function decompor(n) {
    const m = separar(n);
    const partes = PECAS.filter(p => m[p.chave]).map(p => contar(m[p.chave], p));
    return partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1] : partes[0];
  }

  // Números com um zero no meio ou no fim (nível 3): 305, 240, 107...
  function comZero() {
    const c = sorte(1, 9);
    return Math.random() < 0.5 ? c * 100 + sorte(1, 9) : c * 100 + sorte(1, 9) * 10;
  }

  // Opções do "ler": o certo e trocas de ordem ou de zero (205 → 250, 25, 502).
  function opcoesLer(n) {
    const s = String(n);
    const m = separar(n);
    const candidatos = [Number(s[0] + s[2] + s[1]), Number(s.replace('0', '')), m.c * 10 + m.d + m.u,
      Number(s[2] + s[1] + s[0]), n + 10, n - 10, n + 100];
    const erradas = [...new Set(candidatos)].filter(x => x !== n && x > 0 && x < 1000);
    return embaralhar([n, ...embaralhar(erradas).slice(0, 2)]);
  }

  function desafio(n, nivel, tipo) {
    const placas = n >= 100;
    if (tipo === 'ler') {
      return { numero: n, nivel, tipo, placas, mesa: separar(n), certa: n, opcoes: opcoesLer(n),
        enunciado: 'Que número os blocos mostram?', fala: 'Que número os blocos mostram?' };
    }
    return { numero: n, nivel, tipo: 'montar', placas, certa: n,
      enunciado: 'Monte o número ' + n, fala: 'Monte o número ' + n + ' com os blocos.' };
  }

  function sortearNumero(nivel, usados) {
    for (let i = 0; i < 50; i++) {
      const n = nivel === 1 ? sorte(11, 49) : nivel === 2 ? sorte(1, 3) * 100 + sorte(1, 9) * 10 + sorte(1, 9) : nivel === 4 ? sorte(400, 999) : comZero();
      if (!usados.has(n)) return n;
    }
    return null;
  }

  // Rodada de 5 números sem repetir; sem níveis: 1, 1, 2, 2, 3. Nos níveis 3 e 4, alterna montar e ler.
  function sortearRodada(niveis = [1, 1, 2, 2, 3]) {
    const usados = new Set();
    let vez3 = Math.random() < 0.5 ? 0 : 1;
    return niveis.map(nivel => {
      const n = sortearNumero(nivel, usados);
      usados.add(n);
      const tipo = nivel >= 3 && (vez3++ % 2) ? 'ler' : 'montar';
      return desafio(n, nivel, tipo);
    });
  }

  return { sortearRodada, desafio, juntar, dica, decompor, separar, valor, PECAS, POR_RODADA };
})();
