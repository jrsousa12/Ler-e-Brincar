// Brincadeira "Que horas são?" (regras em js/relogioregras.js, desenho em js/relogiodesenho.js; vai e vem da rodada no kit js/rodada.js).
LB.usarRelogio = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'relogio', habilidade: 'EF02MA19', titulo: 'Que horas são?',
    niveis: 4, sortear: niveis => LB.relogioRegras.sortearRodada(niveis),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => (d.modo === 'relogio' ? 'Esse relógio não é o certo.' : 'Não foi ' + valor + '.') + ' ' + d.dica + ' Tente outro!',
      acerto: d => { const t = LB.elogio() + ' ' + d.explicacao; return [t + ' ⭐', t]; }
    }
  });
  return { ...r.exportar('Relogio'), desenharRelogio: LB.relogioDesenho, horaDoBotao: v => { const [h, m] = v.split(':'); return { h: +h, m: +m }; } };
};
