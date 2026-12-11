// Brincadeira "Metade e terço" (regras em js/metaderegras.js, desenho em js/metadedesenho.js; rodada no kit js/rodada.js).
// Partes iguais, repartir objetos entre amigos e nome da parte pintada. Nível próprio (3): metade → terço → quarto.
LB.usarMetade = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'metade', habilidade: 'EF03MA09', titulo: 'Metade e terço',
    niveis: 4, sortear: niveis => LB.metadeRegras.sortearRodada(niveis),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => {
        if (d.tipo === 'iguais') return d.explica[valor] + ' Tente outra!';
        if (d.tipo === 'parte') return 'Não é ' + valor + '. Conte em quantas partes iguais foi repartida.';
        return 'Não é ' + valor + '. Faça grupos: dê um para cada amigo, até acabar.';
      },
      acerto: (q, d) => { const t = LB.elogio() + ' ' + d.final; return [t + ' ⭐', t]; }
    }
  });
  const desenharMetade = fig => LB.metadeDesenho.desenhar(fig);
  // Grupos de cada amigo (aparecem depois do acerto no "dividir").
  const gruposMetade = d => Array.from({ length: d.divisor }, () => Array(d.cada).fill(d.emoji));
  return { ...r.exportar('Metade'), desenharMetade, gruposMetade };
};
