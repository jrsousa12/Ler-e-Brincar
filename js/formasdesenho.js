// Desenho de uma forma em camadas (SVG feito pelo código): LB.formasDesenho({ forma, cor, tam, giro }).
// forma: 'círculo' | 'quadrado' | 'retângulo' | 'triângulo'; tam = escala (0.6 a 1); giro = graus.
LB.formasDesenho = function (f) {
  'use strict';
  const DEFS = '<defs>'
    + '<radialGradient id="fd-luz" cx="32%" cy="26%" r="72%">'
    + '<stop offset="0%" stop-color="#FFF" stop-opacity=".42"/>'
    + '<stop offset="55%" stop-color="#FFF" stop-opacity="0"/>'
    + '<stop offset="100%" stop-color="#1E2D3D" stop-opacity=".24"/></radialGradient>'
    + '<filter id="fd-sombra" x="-15%" y="-15%" width="130%" height="135%">'
    + '<feGaussianBlur in="SourceAlpha" stdDeviation="2.2"/>'
    + '<feOffset dy="3" result="o"/>'
    + '<feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer>'
    + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>';

  const FORMAS = {
    'círculo': '<circle r="38" fill="' + f.cor + '" stroke="rgba(30,45,61,.28)" stroke-width="2.5"/>'
      + '<circle r="38" fill="url(#fd-luz)"/>'
      + '<ellipse cx="-12" cy="-15" rx="12" ry="6.5" fill="#FFF" opacity=".4" transform="rotate(-25 -12 -15)"/>'
      + '<circle cx="-21" cy="-6" r="2.2" fill="#FFF" opacity=".35"/>',
    'quadrado': '<rect x="-34" y="-34" width="68" height="68" rx="9" fill="' + f.cor + '" stroke="rgba(30,45,61,.28)" stroke-width="2.5"/>'
      + '<rect x="-34" y="-34" width="68" height="68" rx="9" fill="url(#fd-luz)"/>'
      + '<path d="M-24,-25 H18" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".45"/>'
      + '<path d="M-25,27 H23" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>',
    'retângulo': '<rect x="-46" y="-26" width="92" height="52" rx="9" fill="' + f.cor + '" stroke="rgba(30,45,61,.28)" stroke-width="2.5"/>'
      + '<rect x="-46" y="-26" width="92" height="52" rx="9" fill="url(#fd-luz)"/>'
      + '<path d="M-36,-17 H26" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".45"/>'
      + '<path d="M-36,19 H34" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>',
    'triângulo': '<polygon points="0,-40 44,34 -44,34" fill="' + f.cor + '" stroke="rgba(30,45,61,.28)" stroke-width="2.5" stroke-linejoin="round"/>'
      + '<polygon points="0,-40 44,34 -44,34" fill="url(#fd-luz)"/>'
      + '<line x1="-18" y1="6" x2="-3" y2="-22" stroke="#FFF" stroke-width="3.8" stroke-linecap="round" opacity=".45"/>'
      + '<line x1="-32" y1="29" x2="32" y2="29" stroke="#1E2D3D" stroke-width="2.5" stroke-linecap="round" opacity=".16"/>'
  };

  return '<svg class="forma-svg" viewBox="0 0 100 100" role="img" aria-label="' + f.forma + '">'
    + (LB.svgDefs && LB.svgDefs.montarGlobais() ? '' : DEFS)
    + '<g class="forma-corpo" filter="url(#fd-sombra)" transform="translate(50 50) rotate(' + (f.giro || 0) + ') scale(' + (f.tam || 1) + ')">'
    + FORMAS[f.forma] + '</g></svg>';
};
