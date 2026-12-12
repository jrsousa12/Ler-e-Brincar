// Desenho de uma forma em camadas (SVG estilo adesivo/capivara): LB.formasDesenho({ forma, cor, tam, giro }).
// forma: 'círculo' | 'quadrado' | 'retângulo' | 'triângulo'; tam = escala (0.6 a 1); giro = graus.
LB.formasDesenho = function (f) {
  'use strict';
  const DEFS = '<defs>'
    + '<radialGradient id="fd-luz" cx="32%" cy="24%" r="74%">'
    + '<stop offset="0%" stop-color="#FFF" stop-opacity=".5"/>'
    + '<stop offset="52%" stop-color="#FFF" stop-opacity="0"/>'
    + '<stop offset="100%" stop-color="#1E2D3D" stop-opacity=".26"/></radialGradient>'
    + '<filter id="fd-sombra" x="-18%" y="-18%" width="136%" height="140%">'
    + '<feGaussianBlur in="SourceAlpha" stdDeviation="2.4"/>'
    + '<feOffset dy="3.2" result="o"/>'
    + '<feComponentTransfer><feFuncA type="linear" slope=".24"/></feComponentTransfer>'
    + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>';

  const FORMAS = {
    'círculo': '<circle r="38" fill="none" stroke="#FFF" stroke-width="7"/>'
      + '<circle r="38" fill="' + f.cor + '" stroke="#2D3A4A" stroke-width="2.6"/>'
      + '<circle r="38" fill="url(#fd-luz)"/>'
      + '<ellipse cx="-12" cy="-16" rx="13" ry="6.5" fill="#FFF" opacity=".46" transform="rotate(-25 -12 -16)"/>'
      + '<circle cx="-22" cy="-6" r="2.5" fill="#FFF" opacity=".4"/>',
    'quadrado': '<rect x="-34" y="-34" width="68" height="68" rx="10" fill="none" stroke="#FFF" stroke-width="7" stroke-linejoin="round"/>'
      + '<rect x="-34" y="-34" width="68" height="68" rx="10" fill="' + f.cor + '" stroke="#2D3A4A" stroke-width="2.6"/>'
      + '<rect x="-34" y="-34" width="68" height="68" rx="10" fill="url(#fd-luz)"/>'
      + '<path d="M-24,-25 H18" stroke="#FFF" stroke-width="4.2" stroke-linecap="round" opacity=".55"/>'
      + '<circle cx="24" cy="-25" r="2.2" fill="#FFF" opacity=".5"/>'
      + '<path d="M-25,27 H23" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".18"/>',
    'retângulo': '<rect x="-46" y="-26" width="92" height="52" rx="10" fill="none" stroke="#FFF" stroke-width="7" stroke-linejoin="round"/>'
      + '<rect x="-46" y="-26" width="92" height="52" rx="10" fill="' + f.cor + '" stroke="#2D3A4A" stroke-width="2.6"/>'
      + '<rect x="-46" y="-26" width="92" height="52" rx="10" fill="url(#fd-luz)"/>'
      + '<path d="M-36,-17 H26" stroke="#FFF" stroke-width="4.2" stroke-linecap="round" opacity=".55"/>'
      + '<circle cx="33" cy="-17" r="2.2" fill="#FFF" opacity=".5"/>'
      + '<path d="M-36,19 H34" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".18"/>',
    'triângulo': '<polygon points="0,-40 44,34 -44,34" fill="none" stroke="#FFF" stroke-width="7" stroke-linejoin="round"/>'
      + '<polygon points="0,-40 44,34 -44,34" fill="' + f.cor + '" stroke="#2D3A4A" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<polygon points="0,-40 44,34 -44,34" fill="url(#fd-luz)"/>'
      + '<line x1="-18" y1="6" x2="-3" y2="-22" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".55"/>'
      + '<circle cx="-21" cy="13" r="2.2" fill="#FFF" opacity=".5"/>'
      + '<line x1="-32" y1="29" x2="32" y2="29" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".18"/>'
  };

  return '<svg class="forma-svg" viewBox="0 0 100 100" role="img" aria-label="' + f.forma + '">'
    + DEFS
    + '<g class="forma-corpo" filter="url(#fd-sombra)" transform="translate(50 50) rotate(' + (f.giro || 0) + ') scale(' + (f.tam || 1) + ')">'
    + FORMAS[f.forma] + '</g></svg>';
};
