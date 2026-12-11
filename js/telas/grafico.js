// Brincadeira "Gráfico de barras" (regras em js/graficoregras.js, desenho em js/graficodesenho.js; vai e vem da rodada no kit js/rodada.js).
LB.usarGrafico = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'grafico', habilidade: 'EF02MA22', titulo: 'Gráfico de barras',
    niveis: 4, sortear: niveis => LB.graficoRegras.sortearRodada(niveis),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => 'Quase! ' + d.dica + ' Tente outro!',
      acerto: d => { const t = LB.elogio() + ' ' + d.explicacao; return [t + ' ⭐', t]; }
    }
  });
  return { ...r.exportar('Grafico'), desenharGrafico: LB.graficoDesenho };
};
