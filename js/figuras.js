// Registro central das ilustrações em SVG em camadas (24x24 ou 64x64): LB.figuras.svg(emoji, tam), tem(emoji) e texto(str, tam).
// Os pacotes temáticos registram suas figuras via LB.figuras.registrar(mapa, viewBox).
LB.figuras = (function () {
  'use strict';
  const D = {};
  const norm = e => String(e || '').replace(/\uFE0F/g, '');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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

  function texto(str, tam) {
    const limpo = norm(str);
    if (!limpo) return '';
    if (D[limpo]) return svg(limpo, tam);
    const partes = limpo.match(/[\s\S](?:\u200D[\s\S])*/gu) || [];
    return partes.map(p => (D[p] ? svg(p, tam) : (p === ' ' ? '<span style="display:inline-block;width:.4em"></span>' : esc(p)))).join('');
  }

  function tem(emoji) {
    return !!D[norm(emoji)];
  }

  return { registrar, svg, texto, tem };
})();
