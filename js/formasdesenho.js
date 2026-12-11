// Desenho de uma forma (SVG feito pelo código): LB.formasDesenho({ forma, cor, tam, giro }).
// forma: 'círculo' | 'quadrado' | 'retângulo' | 'triângulo'; tam = escala (0.6 a 1); giro = graus.
LB.formasDesenho = function (f) {
  'use strict';
  const FORMAS = {
    'círculo': '<circle r="38" stroke="rgba(30,45,61,.22)" stroke-width="2.5"/><ellipse cx="-11" cy="-14" rx="12" ry="7" fill="#fff" opacity=".32" transform="rotate(-25 -11 -14)"/>',
    'quadrado': '<rect x="-34" y="-34" width="68" height="68" rx="9" stroke="rgba(30,45,61,.22)" stroke-width="2.5"/><path d="M-24,-24 H18" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".38"/>',
    'retângulo': '<rect x="-46" y="-26" width="92" height="52" rx="9" stroke="rgba(30,45,61,.22)" stroke-width="2.5"/><path d="M-36,-16 H26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".38"/>',
    'triângulo': '<polygon points="0,-40 44,34 -44,34" stroke="rgba(30,45,61,.22)" stroke-width="2.5" stroke-linejoin="round"/><line x1="-18" y1="6" x2="-3" y2="-22" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".38"/>'
  };
  return '<svg class="forma-svg" viewBox="0 0 100 100" role="img" aria-label="' + f.forma + '">'
    + '<g class="forma-corpo" fill="' + f.cor + '" transform="translate(50 50) rotate(' + (f.giro || 0) + ') scale(' + (f.tam || 1) + ')">'
    + FORMAS[f.forma] + '</g></svg>';
};
