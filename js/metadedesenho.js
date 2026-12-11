// Desenho em camadas da brincadeira "Metade e terço": pizza (círculo em fatias) ou chocolate (barra em pedaços), em SVG.
// figura = { forma: 'pizza'|'chocolate', cortes: [0, ..., 1], pintada: nº da parte pintada ou -1 }.
// Cores fixas (comida): ficam iguais no claro e no escuro. Teste: testes/t_metade.js
LB.metadeDesenho = (function () {
  'use strict';
  const DEFS = '<defs>'
    + '<radialGradient id="mt-borda" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#E69A45"/><stop offset="65%" stop-color="#C9772B"/><stop offset="100%" stop-color="#8F4B14"/></radialGradient>'
    + '<radialGradient id="mt-queijo" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#FFE68C"/><stop offset="65%" stop-color="#F7CA5C"/><stop offset="100%" stop-color="#DBA032"/></radialGradient>'
    + '<radialGradient id="mt-pintada" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#FF8EC2"/><stop offset="60%" stop-color="#EE5A9E"/><stop offset="100%" stop-color="#B8296B"/></radialGradient>'
    + '<linearGradient id="mt-choc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A8703D"/><stop offset="55%" stop-color="#8B5A2B"/><stop offset="100%" stop-color="#5A3515"/></linearGradient>'
    + '<filter id="mt-sombra" x="-12%" y="-12%" width="124%" height="128%">'
    + '<feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dy="2.5" result="o"/>'
    + '<feComponentTransfer><feFuncA type="linear" slope=".24"/></feComponentTransfer>'
    + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>';
  const LINHA = '#3A2410';

  function ponto(f, r) {
    const a = 2 * Math.PI * f - Math.PI / 2;
    return [(50 + r * Math.cos(a)).toFixed(2), (50 + r * Math.sin(a)).toFixed(2)];
  }

  function fatia(de, ate, cor) {
    const [x1, y1] = ponto(de, 41), [x2, y2] = ponto(ate, 41);
    const grande = ate - de > 0.5 ? 1 : 0;
    return `<path d="M50 50 L${x1} ${y1} A41 41 0 ${grande} 1 ${x2} ${y2} Z" fill="${cor}" stroke="${LINHA}" stroke-width="2" stroke-linejoin="round"/>`;
  }

  function pizza(fig) {
    const partes = fig.cortes.slice(1).map((ate, i) => fatia(fig.cortes[i], ate, i === fig.pintada ? 'url(#mt-pintada)' : 'url(#mt-queijo)'));
    const recheio = fig.cortes.slice(1).map((ate, i) => {
      const meio = (fig.cortes[i] + ate) / 2;
      const [cx, cy] = ponto(meio, 24);
      const [bx, by] = ponto(meio + 0.03, 14);
      return `<circle cx="${cx}" cy="${cy}" r="4.3" fill="#D84315" stroke="#8E2408" stroke-width=".7" opacity=".85"/>`
        + `<circle cx="${(cx - 1.1).toFixed(2)}" cy="${(cy - 1.1).toFixed(2)}" r="1.2" fill="#FFAB91" opacity=".7"/>`
        + `<circle cx="${bx}" cy="${by}" r="2.3" fill="#FFF8E1" opacity=".8"/>`;
    }).join('');
    return `<g filter="url(#mt-sombra)">`
      + `<circle cx="50" cy="50" r="47.5" fill="url(#mt-borda)" stroke="#70380B" stroke-width="1.2"/>`
      + `<circle cx="50" cy="50" r="43.5" fill="none" stroke="#FFE0A3" stroke-width="1.4" opacity=".4"/>`
      + `<circle cx="50" cy="50" r="41.5" fill="#E6A141"/>`
      + partes.join('') + recheio + `</g>`;
  }

  function chocolate(fig) {
    const gomos = fig.cortes.slice(1).map((ate, i) => {
      const x = 6 + 88 * fig.cortes[i], w = 88 * (ate - fig.cortes[i]);
      const cor = i === fig.pintada ? 'url(#mt-pintada)' : 'url(#mt-choc)';
      const pad = Math.min(4.5, w * 0.14);
      return `<rect x="${x.toFixed(2)}" y="22" width="${w.toFixed(2)}" height="56" rx="4" fill="${cor}" stroke="${LINHA}" stroke-width="2"/>`
        + `<rect x="${(x + pad).toFixed(1)}" y="27" width="${Math.max(2, w - 2 * pad).toFixed(1)}" height="46" rx="2.5" fill="none" stroke="#FFF" stroke-width="1" opacity=".18"/>`
        + `<polygon points="${(x + pad).toFixed(1)},26 ${(x + w - pad).toFixed(1)},26 ${(x + w - pad - 2).toFixed(1)},30 ${(x + pad + 2).toFixed(1)},30" fill="#FFF" opacity=".26"/>`
        + `<line x1="${(x + pad).toFixed(1)}" y1="73" x2="${(x + w - pad).toFixed(1)}" y2="73" stroke="#2D1908" stroke-width="2" stroke-linecap="round" opacity=".4"/>`;
    }).join('');
    return `<g filter="url(#mt-sombra)">` + gomos
      + `<rect x="6" y="22" width="88" height="56" rx="5" fill="none" stroke="#42240C" stroke-width="3"/></g>`;
  }

  function desenhar(fig) {
    if (!fig) return '';
    const corpo = fig.forma === 'pizza' ? pizza(fig) : chocolate(fig);
    return `<svg viewBox="0 0 100 100" class="svg-metade" role="img" aria-hidden="true">${DEFS}${corpo}</svg>`;
  }

  return { desenhar };
})();
