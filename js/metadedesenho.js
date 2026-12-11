// Desenho da brincadeira "Metade e terço": pizza (círculo em fatias) ou chocolate (barra em pedaços), em SVG.
// figura = { forma: 'pizza'|'chocolate', cortes: [0, ..., 1], pintada: nº da parte pintada ou -1 }.
// Cores fixas (comida): ficam iguais no claro e no escuro. Teste: testes/t_metade.js
LB.metadeDesenho = (function () {
  'use strict';
  const COR = { pizza: ['#F7CA5C', '#C9772B'], chocolate: ['#8B5A2B', '#5A3515'], pintada: '#EE5A9E', linha: '#3A2410' };

  function ponto(f, r) {
    const a = 2 * Math.PI * f - Math.PI / 2;
    return [(50 + r * Math.cos(a)).toFixed(2), (50 + r * Math.sin(a)).toFixed(2)];
  }

  function fatia(de, ate, cor) {
    const [x1, y1] = ponto(de, 41), [x2, y2] = ponto(ate, 41);
    const grande = ate - de > 0.5 ? 1 : 0;
    return `<path d="M50 50 L${x1} ${y1} A41 41 0 ${grande} 1 ${x2} ${y2} Z" fill="${cor}" stroke="${COR.linha}" stroke-width="2" stroke-linejoin="round"/>`;
  }

  function pizza(fig) {
    const partes = fig.cortes.slice(1).map((ate, i) => fatia(fig.cortes[i], ate, i === fig.pintada ? COR.pintada : COR.pizza[0]));
    const recheio = fig.cortes.slice(1).map((ate, i) => {
      const meio = (fig.cortes[i] + ate) / 2;
      const [cx, cy] = ponto(meio, 24);
      const [bx, by] = ponto(meio + 0.03, 14);
      return `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#D84315" opacity=".75"/>`
        + `<circle cx="${bx}" cy="${by}" r="2.2" fill="#FFF8E1" opacity=".7"/>`;
    }).join('');
    return `<circle cx="50" cy="50" r="47.5" fill="#A65A1A"/>`
      + `<circle cx="50" cy="50" r="45.5" fill="${COR.pizza[1]}"/>`
      + `<circle cx="50" cy="50" r="42" fill="#E6A141"/>`
      + partes.join('') + recheio;
  }

  function chocolate(fig) {
    const gomos = fig.cortes.slice(1).map((ate, i) => {
      const x = 6 + 88 * fig.cortes[i], w = 88 * (ate - fig.cortes[i]);
      const cor = i === fig.pintada ? COR.pintada : COR.chocolate[0];
      const pad = Math.min(4.5, w * 0.14);
      return `<rect x="${x.toFixed(2)}" y="22" width="${w.toFixed(2)}" height="56" rx="4" fill="${cor}" stroke="${COR.linha}" stroke-width="2"/>`
        + `<polygon points="${(x + pad).toFixed(1)},26 ${(x + w - pad).toFixed(1)},26 ${(x + w - pad - 2).toFixed(1)},30 ${(x + pad + 2).toFixed(1)},30" fill="#FFF" opacity=".2"/>`
        + `<line x1="${(x + pad).toFixed(1)}" y1="73" x2="${(x + w - pad).toFixed(1)}" y2="73" stroke="#2D1908" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
    }).join('');
    return `<polygon points="6,81 94,81 92,84 8,84" fill="#3A2410" opacity=".25"/>` + gomos
      + `<rect x="6" y="22" width="88" height="56" rx="5" fill="none" stroke="${COR.chocolate[1]}" stroke-width="3"/>`;
  }

  function desenhar(fig) {
    if (!fig) return '';
    const corpo = fig.forma === 'pizza' ? pizza(fig) : chocolate(fig);
    return `<svg viewBox="0 0 100 100" class="svg-metade" role="img" aria-hidden="true">${corpo}</svg>`;
  }

  return { desenhar };
})();
