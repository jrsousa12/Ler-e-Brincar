// Gradientes e filtros compartilhados para ilustrações em camadas (estilo da capivara): LB.svgDefs.para(corpo).
// Injeta apenas os <defs> realmente referenciados em cada SVG, garantindo funcionamento em qualquer navegador/impressão.
LB.svgDefs = (function () {
  'use strict';
  const lin = (id, a, b, c) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0%" stop-color="' + a + '"/>'
    + '<stop offset="55%" stop-color="' + b + '"/>'
    + '<stop offset="100%" stop-color="' + c + '"/></linearGradient>';
  const rad = (id, a, b, c) => '<radialGradient id="' + id + '" cx="36%" cy="28%" r="72%">'
    + '<stop offset="0%" stop-color="' + a + '"/>'
    + '<stop offset="55%" stop-color="' + b + '"/>'
    + '<stop offset="100%" stop-color="' + c + '"/></radialGradient>';

  const MAPA = {
    'lb-vm': rad('lb-vm', '#FF8A85', '#EF5350', '#C62828'),
    'lb-lr': rad('lb-lr', '#FFC778', '#FF8A3D', '#D9661C'),
    'lb-am': rad('lb-am', '#FFF2A6', '#FFD54F', '#E09600'),
    'lb-vd': rad('lb-vd', '#A5E69C', '#66BB6A', '#2E7D32'),
    'lb-az': rad('lb-az', '#99CDFF', '#3B8BF6', '#1D56B8'),
    'lb-rx': rad('lb-rx', '#E0AEF0', '#AB47BC', '#6A1B9A'),
    'lb-rs': rad('lb-rs', '#FFB8D2', '#EC407A', '#AD1457'),
    'lb-mr': rad('lb-mr', '#D4A584', '#9A6C50', '#5D3D2B'),
    'lb-pl': rad('lb-pl', '#FFE9D6', '#FFD1AC', '#E0A176'),
    'lb-cz': lin('lb-cz', '#FFFFFF', '#CFD8DC', '#78909C'),
    'lb-es': lin('lb-es', '#607D8B', '#37474F', '#1E2D3D'),
    'lb-pp': lin('lb-pp', '#FFFFFF', '#FFF7E8', '#EED8BA'),
    'lb-vd2': lin('lb-vd2', '#FFFFFF', '#E3F2FD', '#90CAF9'),
    'lb-sombra': '<filter id="lb-sombra" x="-15%" y="-15%" width="130%" height="135%">'
      + '<feGaussianBlur in="SourceAlpha" stdDeviation=".7"/>'
      + '<feOffset dy=".7" result="o"/>'
      + '<feComponentTransfer><feFuncA type="linear" slope=".24"/></feComponentTransfer>'
      + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  };

  function para(corpo) {
    const usados = corpo.match(/url\(#(lb-[a-z0-9-]+)\)/g);
    if (!usados) return '';
    const unicos = [...new Set(usados.map(u => u.slice(5, -1)))];
    const defs = unicos.map(id => MAPA[id] || '').join('');
    return defs ? '<defs>' + defs + '</defs>' : '';
  }

  return { para };
})();
