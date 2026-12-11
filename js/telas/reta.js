// Brincadeira "Reta numérica" (regras em js/retaregras.js; vai e vem da rodada no kit js/rodada.js).
// Toca no ponto da reta. No acerto, os arcos mostram os pulos do sapo. Nível próprio (3): antes/depois → pulos de 1 → de 10.
LB.usarReta = function (ctx) {
  'use strict';
  const r = LB.rodada(ctx, {
    id: 'reta', habilidade: 'EF02MA05', titulo: 'Reta numérica', opcoesFixas: true,
    niveis: 4, sortear: niveis => LB.retaRegras.sortearRodada(niveis),
    frase: d => d.fala,
    textos: {
      erro: (valor, d) => LB.retaRegras.dica(d, valor),
      acerto: (q, d) => { const t = LB.elogio() + ' ' + d.final; return [t + ' ⭐', t]; }
    }
  });

  // Arcos dos pulos (em % da largura da reta): um por pulo, do início até a chegada.
  function arcosReta(d) {
    const pos = v => (d.marcas.indexOf(v) + 0.5) / d.marcas.length * 100;
    const sinal = d.certa >= d.inicio ? 1 : -1;
    return Array.from({ length: d.pulos }, (_, i) => {
      const de = d.inicio + sinal * i * d.passo, ate = de + sinal * d.passo;
      return { de: pos(de), ate: pos(ate) };
    });
  }
  // Caminho SVG de um arco (a área do desenho vai de 0 a 100 na largura e de 0 a 40 na altura).
  const caminhoArco = a => `M${a.de} 38 Q${(a.de + a.ate) / 2} 4 ${a.ate} 38`;
  const posReta = (d, v) => (d.marcas.indexOf(v) + 0.5) / d.marcas.length * 100;

  return { ...r.exportar('Reta'), arcosReta, caminhoArco, posReta };
};
