// Brincadeira "Régua" (regras em js/reguaregras.js, desenho em js/reguadesenho.js; vai e vem da rodada no kit js/rodada.js).
LB.usarRegua = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'regua', habilidade: 'EF02MA16', titulo: 'Régua',
    niveis: 4, sortear: niveis => LB.reguaRegras.sortearRodada(niveis),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => 'Não foi ' + valor + '. ' + d.dica + ' Tente outro!',
      acerto: d => { const t = LB.elogio() + ' ' + d.explicacao; return [t + ' ⭐', t]; }
    }
  });
  return { ...r.exportar('Regua'), desenharRegua: LB.reguaDesenho };
};
