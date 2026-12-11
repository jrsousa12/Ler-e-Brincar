// Brincadeira "Escrever certo" (regras em js/ortografiaregras.js; vai e vem da rodada no kit js/rodada.js).
// Nível próprio (4): R/RR → S/SS → M/N → C/QU e G/GU. Depois do erro e do acerto, a dica da regra.
LB.usarOrtografia = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'ortografia', habilidade: 'EF03LP01', titulo: 'Escrever certo',
    niveis: 4, banco: () => LB.ortografiaRegras.PALAVRAS.length, chave: d => d.id,
    sortear: niveis => LB.ortografiaRegras.sortearRodada(niveis, l => LB.metaJogo.escolher(ctx, 'ortografia', l)),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => 'Não é com ' + valor + '. Dica: ' + d.dica,
      acerto: d => [LB.elogio() + ' ' + d.palavra + ' é com ' + d.certa + '! ⭐ ' + d.dica, LB.elogio() + ' ' + d.dica]
    }
  });
  return { ...r.exportar('Ortografia') };
};
