// Brincadeira "Pontuação" (regras em js/pontuacaoregras.js; vai e vem da rodada no kit js/rodada.js).
// A voz lê a frase com a entonação certa; ela escolhe o sinal do fim. Nível próprio (3): . ou ? → . ou ! → os três.
LB.usarPontuacao = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'pontuacao', habilidade: 'EF02LP09', titulo: 'Pontuação',
    niveis: 3, banco: () => LB.pontuacaoRegras.FRASES.length, chave: d => d.id,
    sortear: niveis => LB.pontuacaoRegras.sortearRodada(niveis, l => LB.metaJogo.escolher(ctx, 'pontuacao', l)),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => 'Não é ' + LB.pontuacaoRegras.SINAIS[valor].nome + '. Escute a frase de novo e tente outro!',
      acerto: d => [LB.elogio() + ' É ' + d.nome + '! ⭐ ' + d.serve, LB.elogio() + ' ' + d.serve]
    }
  });
  const nomeSinal = s => LB.pontuacaoRegras.SINAIS[s].nome;
  return { ...r.exportar('Pontuacao'), nomeSinal };
};
