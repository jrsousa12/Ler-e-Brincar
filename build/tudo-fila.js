// Fila do tudo.js (17/12): roda as etapas ao mesmo tempo (uma por vaga), as mais demoradas primeiro,
// e mostra cada resultado na ordem da ficha, assim que as anteriores terminam. A "última" (cobertura)
// só começa depois de todas as outras.
// fila(nomes, rodar, { vagas, ultima, prioridade, mostrar }) → resultados na ordem de "nomes"
'use strict';

async function fila(nomes, rodar, { vagas = 1, ultima = null, prioridade = () => 0, mostrar = () => {} } = {}) {
  const res = new Array(nomes.length);
  let impresso = 0;
  // Mostra o que já pode sair na ordem da ficha
  const soltar = () => { while (impresso < nomes.length && res[impresso]) mostrar(nomes[impresso], res[impresso++]); };
  const umaEtapa = async (i) => {
    const t = Date.now();
    const r = await rodar(nomes[i]);
    res[i] = { ...r, segundos: (Date.now() - t) / 1000 };
    soltar();
  };
  const idx = nomes.map((_, i) => i).filter((i) => nomes[i] !== ultima);
  const espera = idx.sort((a, b) => prioridade(nomes[b]) - prioridade(nomes[a]) || a - b);
  const trabalhador = async () => { while (espera.length) await umaEtapa(espera.shift()); };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(vagas, espera.length)) }, trabalhador));
  const iu = nomes.indexOf(ultima);
  if (iu >= 0) await umaEtapa(iu);
  return res;
}

module.exports = { fila };
