// Brincadeira "Caça-rimas" (regras em js/rimasregras.js; vai e vem da rodada no kit js/rodada.js).
// Nível próprio (3): figuras bem diferentes → erradas que quase rimam → 4 figuras.
LB.usarRimas = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'rimas', habilidade: 'EF12LP07', titulo: 'Caça-rimas',
    niveis: 3, banco: () => LB.rimasRegras.PALAVRAS.length, chave: d => d.id,
    sortear: niveis => LB.rimasRegras.sortearRodada(niveis, l => LB.metaJogo.escolher(ctx, 'rimas', l)),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => valor + ' não rima com ' + d.alvo + '. Escute o final: ' + d.alvo.toLowerCase() + '... Tente outra!',
      acerto: d => [LB.elogio() + ' ' + d.alvo + ' rima com ' + d.certa + ': os dois terminam com ' + d.final + '! ⭐',
        LB.elogio() + ' ' + d.alvo.toLowerCase() + ' rima com ' + d.certa.toLowerCase() + '!']
    }
  });
  const emojiRima = palavra => LB.rimasRegras.EMOJI[palavra] || '';
  return { ...r.exportar('Rimas'), emojiRima };
};
