// Desenho da brincadeira "Metade e terço": pizza (círculo em fatias) ou chocolate (barra em pedaços), em SVG.
// figura = { forma: 'pizza'|'chocolate', cortes: [0, ..., 1] (onde corta, de 0 a 1), pintada: nº da parte pintada ou -1 }.
// Cores fixas (comida): ficam iguais no claro e no escuro. Teste: testes/t_metade.js
LB.metadeDesenho = (function () {
  'use strict';
  const COR = { pizza: ['#F6C453', '#C9772B'], chocolate: ['#8B5A2B', '#5A3515'], pintada: '#EE5A9E', linha: '#3A2410' };

  // Ponto na borda da pizza (0 = topo, gira no sentido do relógio).
  function ponto(f) {
    const a = 2 * Math.PI * f - Math.PI / 2;
    return [(50 + 44 * Math.cos(a)).toFixed(2), (50 + 44 * Math.sin(a)).toFixed(2)];
  }

  function fatia(de, ate, cor) {
    const [x1, y1] = ponto(de), [x2, y2] = ponto(ate);
    const grande = ate - de > 0.5 ? 1 : 0;
    return `<path d="M50 50 L${x1} ${y1} A44 44 0 ${grande} 1 ${x2} ${y2} Z" fill="${cor}" stroke="${COR.linha}" stroke-width="2"/>`;
  }

  function pizza(fig) {
    const partes = fig.cortes.slice(1).map((ate, i) => fatia(fig.cortes[i], ate, i === fig.pintada ? COR.pintada : COR.pizza[0]));
    return `<circle cx="50" cy="50" r="47" fill="${COR.pizza[1]}"/>` + partes.join('');
  }

  function chocolate(fig) {
    return fig.cortes.slice(1).map((ate, i) => {
      const x = 6 + 88 * fig.cortes[i], w = 88 * (ate - fig.cortes[i]);
      const cor = i === fig.pintada ? COR.pintada : COR.chocolate[0];
      return `<rect x="${x.toFixed(2)}" y="22" width="${w.toFixed(2)}" height="56" rx="3" fill="${cor}" stroke="${COR.linha}" stroke-width="2"/>`;
    }).join('') + `<rect x="6" y="22" width="88" height="56" rx="4" fill="none" stroke="${COR.chocolate[1]}" stroke-width="3"/>`;
  }

  function desenhar(fig) {
    if (!fig) return '';
    const corpo = fig.forma === 'pizza' ? pizza(fig) : chocolate(fig);
    return `<svg viewBox="0 0 100 100" class="svg-metade" role="img" aria-hidden="true">${corpo}</svg>`;
  }

  return { desenhar };
})();
