// Registro central das ilustrações em SVG em camadas (24x24 ou 64x64): LB.figuras.svg(emoji, tam) e LB.figuras.tem(emoji).
// Os pacotes temáticos registram suas figuras via LB.figuras.registrar(mapa, viewBox).
LB.figuras = (function () {
  'use strict';
  const D = {};
  const norm = e => String(e || '').replace(/\uFE0F/g, '');

  function registrar(mapa, vb) {
    const viewBox = vb || '0 0 24 24';
    for (const k in mapa) D[norm(k)] = { vb: viewBox, c: mapa[k] };
  }

  function svg(emoji, tam) {
    const item = D[norm(emoji)];
    if (!item) return emoji;
    const s = tam || 28;
    const defs = LB.svgDefs ? LB.svgDefs.para(item.c) : '';
    return '<svg class="lb-icone" viewBox="' + item.vb + '" width="' + s + '" height="' + s + '" aria-hidden="true">' + defs + item.c + '</svg>';
  }

  function tem(emoji) {
    return !!D[norm(emoji)];
  }

  return { registrar, svg, tem };
})();
