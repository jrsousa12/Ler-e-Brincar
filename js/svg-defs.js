// Gradientes e filtros compartilhados para ilustrações em camadas (estilo da capivara): LB.svgDefs.para(corpo).
// Injeta apenas os <defs> realmente referenciados em cada SVG, garantindo funcionamento em qualquer navegador/impressão.
LB.svgDefs = (function () {
  'use strict';
  const lin = (id, a, b, c) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0%" stop-color="' + a + '"/>'
    + '<stop offset="55%" stop-color="' + b + '"/>'
    + '<stop offset="100%" stop-color="' + c + '"/></linearGradient>';
  const rad = (id, a, b, c) => '<radialGradient id="' + id + '" cx="38%" cy="28%" r="72%">'
    + '<stop offset="0%" stop-color="' + a + '"/>'
    + '<stop offset="55%" stop-color="' + b + '"/>'
    + '<stop offset="100%" stop-color="' + c + '"/></radialGradient>';

  const MAPA = {
    'lb-vm': rad('lb-vm', '#FF8E88', '#EF5350', '#BD2828'),
    'lb-lr': rad('lb-lr', '#FFCC80', '#FF8A3D', '#D15B16'),
    'lb-am': rad('lb-am', '#FFF3AC', '#FFD54F', '#DC9200'),
    'lb-vd': rad('lb-vd', '#A9E89F', '#66BB6A', '#2B7A31'),
    'lb-az': rad('lb-az', '#9FD1FF', '#3B8BF6', '#1C53B5'),
    'lb-rx': rad('lb-rx', '#E3B2F2', '#AB47BC', '#6A1B9A'),
    'lb-rs': rad('lb-rs', '#FFBCD6', '#EC407A', '#AB1756'),
    'lb-mr': rad('lb-mr', '#DDA880', '#B37854', '#7B4B33'),
    'lb-pl': rad('lb-pl', '#FFECD9', '#FFD1AC', '#DE9F73'),
    'lb-cr': rad('lb-cr', '#FFFDF8', '#F6E8D5', '#DFC6A6'),
    'lb-dt': rad('lb-dt', '#FFE58F', '#F4B942', '#C58316'),
    'lb-vr': rad('lb-vr', '#9BE7DD', '#26A69A', '#00695C'),
    'lb-cz': lin('lb-cz', '#FFFFFF', '#CFD8DC', '#78909C'),
    'lb-es': lin('lb-es', '#607D8B', '#37474F', '#1E2D3D'),
    'lb-pp': lin('lb-pp', '#FFFFFF', '#FFF7E8', '#EED8BA'),
    'lb-vd2': lin('lb-vd2', '#FFFFFF', '#E3F2FD', '#90CAF9'),
    'lb-vol': '<radialGradient id="lb-vol" cx="50%" cy="38%" r="64%">'
      + '<stop offset="0%" stop-color="#4A2518" stop-opacity="0"/>'
      + '<stop offset="68%" stop-color="#4A2518" stop-opacity="0"/>'
      + '<stop offset="100%" stop-color="#4A2518" stop-opacity=".28"/></radialGradient>',
    'lb-luz': '<radialGradient id="lb-luz" cx="32%" cy="24%" r="58%">'
      + '<stop offset="0%" stop-color="#FFFFFF" stop-opacity=".42"/>'
      + '<stop offset="65%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>',
    'lb-suave': '<filter id="lb-suave" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8"/></filter>',
    'lb-macio': '<filter id="lb-macio" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".85"/></filter>',
    'lb-sombra': '<filter id="lb-sombra" x="-15%" y="-15%" width="130%" height="135%">'
      + '<feGaussianBlur in="SourceAlpha" stdDeviation=".9"/><feOffset dy="1" result="o"/>'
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
