// Peça comum da cobertura: transforma os intervalos do V8 em trechos de texto que rodaram.
'use strict';

// funcoes: [{ ranges: [{ startOffset, endOffset, count }] }] (formato do V8, de Node e do Chromium).
// Devolve [[ini, fim], ...] dos trechos que rodaram pelo menos uma vez.
function cobertas(tamanho, funcoes) {
  const marca = new Uint8Array(tamanho);
  const todas = funcoes.flatMap(f => f.ranges);
  // de fora para dentro: o trecho interno (função nunca chamada) desfaz o externo
  todas.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for (const r of todas) marca.fill(r.count > 0 ? 1 : 0, r.startOffset, Math.min(r.endOffset, tamanho));
  const saida = [];
  for (let i = 0; i < tamanho; i++) {
    if (!marca[i]) continue;
    let j = i;
    while (j < tamanho && marca[j]) j++;
    saida.push([i, j]);
    i = j;
  }
  return saida;
}

// Junta trechos de várias execuções (união).
function unir(listas) {
  const todos = listas.flat().sort((a, b) => a[0] - b[0]);
  const saida = [];
  for (const [i, f] of todos) {
    const ult = saida[saida.length - 1];
    if (ult && i <= ult[1]) ult[1] = Math.max(ult[1], f); else saida.push([i, f]);
  }
  return saida;
}

module.exports = { cobertas, unir };
