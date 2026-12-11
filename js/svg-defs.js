// Gradientes e filtros compartilhados para ilustrações em camadas (estilo da capivara): LB.svgDefs.para(corpo).
// Monta um único <svg id="lb-defs-globais"> oculto no body para evitar colisão de IDs no DOM (com fallback fora do DOM).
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
    'lb-vidro': lin('lb-vidro', '#FFFFFF', '#D8EEFF', '#81D4FA'),
    'lb-iris': '<radialGradient id="lb-iris" cx="50%" cy="78%" r="70%">'
      + '<stop offset="0%" stop-color="#B8684B"/><stop offset="55%" stop-color="#7E3B2C"/>'
      + '<stop offset="100%" stop-color="#4A2018"/></radialGradient>',
    'lb-vol': '<radialGradient id="lb-vol" cx="50%" cy="38%" r="64%">'
      + '<stop offset="0%" stop-color="#4A2518" stop-opacity="0"/>'
      + '<stop offset="68%" stop-color="#4A2518" stop-opacity="0"/>'
      + '<stop offset="100%" stop-color="#4A2518" stop-opacity=".28"/></radialGradient>',
    'lb-luz': '<radialGradient id="lb-luz" cx="32%" cy="24%" r="58%">'
      + '<stop offset="0%" stop-color="#FFFFFF" stop-opacity=".42"/>'
      + '<stop offset="65%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>',
    'lb-suave': '<filter id="lb-suave" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8"/></filter>',
    'lb-macio': '<filter id="lb-macio" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".85"/></filter>',
    'lb-contorno': '<filter id="lb-contorno" x="-8%" y="-8%" width="116%" height="116%">'
      + '<feMorphology in="SourceAlpha" operator="dilate" radius=".85" result="d"/>'
      + '<feFlood flood-color="#7A4632" flood-opacity=".42"/><feComposite in2="d" operator="in"/>'
      + '<feGaussianBlur stdDeviation=".35" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    'lb-contorno-24': '<filter id="lb-contorno-24" x="-10%" y="-10%" width="120%" height="120%">'
      + '<feMorphology in="SourceAlpha" operator="dilate" radius=".35" result="d"/>'
      + '<feFlood flood-color="#7A4632" flood-opacity=".35"/><feComposite in2="d" operator="in"/>'
      + '<feGaussianBlur stdDeviation=".18" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
        'rl-vidro': '<radialGradient id="rl-vidro" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFF" stop-opacity=".38"/><stop offset="60%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#1E2D3D" stop-opacity=".12"/></radialGradient>',
    'rl-sombra': '<filter id="rl-sombra" x="-15%" y="-15%" width="130%" height="135%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.4"/><feOffset dy="1.8" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    'fd-luz': '<radialGradient id="fd-luz" cx="32%" cy="26%" r="72%"><stop offset="0%" stop-color="#FFF" stop-opacity=".42"/><stop offset="55%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#1E2D3D" stop-opacity=".24"/></radialGradient>',
    'fd-sombra': '<filter id="fd-sombra" x="-15%" y="-15%" width="130%" height="135%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.2"/><feOffset dy="3" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    'mt-borda': '<radialGradient id="mt-borda" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#E69A45"/><stop offset="65%" stop-color="#C9772B"/><stop offset="100%" stop-color="#8F4B14"/></radialGradient>',
    'mt-queijo': '<radialGradient id="mt-queijo" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#FFE68C"/><stop offset="65%" stop-color="#F7CA5C"/><stop offset="100%" stop-color="#DBA032"/></radialGradient>',
    'mt-pintada': '<radialGradient id="mt-pintada" cx="35%" cy="30%" r="72%"><stop offset="0%" stop-color="#FF8EC2"/><stop offset="60%" stop-color="#EE5A9E"/><stop offset="100%" stop-color="#B8296B"/></radialGradient>',
    'mt-choc': '<linearGradient id="mt-choc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A8703D"/><stop offset="55%" stop-color="#8B5A2B"/><stop offset="100%" stop-color="#5A3515"/></linearGradient>',
    'mt-sombra': '<filter id="mt-sombra" x="-12%" y="-12%" width="124%" height="128%"><feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feOffset dy="2.5" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".24"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    'rg-madeira': '<linearGradient id="rg-madeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF3E0"/><stop offset="100%" stop-color="#E6C3A5"/></linearGradient>',
    'rg-metal': '<linearGradient id="rg-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="50%" stop-color="#CFD8DC"/><stop offset="100%" stop-color="#78909C"/></linearGradient>',
    'rg-luz': '<linearGradient id="rg-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF" stop-opacity=".35"/><stop offset="55%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#1E2D3D" stop-opacity=".22"/></linearGradient>',
    'rg-sombra': '<filter id="rg-sombra" x="-8%" y="-15%" width="116%" height="145%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.4"/><feOffset dy="1.8" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".2"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
    'lb-sombra': '<filter id="lb-sombra" x="-15%" y="-15%" width="130%" height="135%">'
      + '<feGaussianBlur in="SourceAlpha" stdDeviation=".9"/><feOffset dy="1" result="o"/>'
      + '<feComponentTransfer><feFuncA type="linear" slope=".24"/></feComponentTransfer>'
      + '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  };

  function montarGlobais() {
    if (typeof document === 'undefined' || !document.body) return false;
    if (document.getElementById('lb-defs-globais')) return true;
    const ns = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(ns, 'svg');
    el.setAttribute('id', 'lb-defs-globais');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('width', '0');
    el.setAttribute('height', '0');
    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    el.innerHTML = '<defs>' + Object.values(MAPA).join('') + '</defs>';
    document.body.appendChild(el);
    return true;
  }

  function para(corpo) {
    if (montarGlobais()) return '';
    const usados = corpo.match(/url\(#((?:lb|rl|fd|mt|rg)-[a-z0-9-]+)\)/g);
    if (!usados) return '';
    const unicos = [...new Set(usados.map(u => u.slice(5, -1)))];
    const defs = unicos.map(id => MAPA[id] || '').join('');
    return defs ? '<defs>' + defs + '</defs>' : '';
  }

  return { para, montarGlobais };
})();
