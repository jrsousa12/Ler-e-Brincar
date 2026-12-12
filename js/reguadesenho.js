// Desenho em camadas da régua com objetos ilustrados (SVG feito pelo código): LB.reguaDesenho(objetos, regua, guias).
// objetos: [{ nome, inicio, fim, cor }] em cm; regua = tamanho em cm; guias = linha pontilhada nas pontas.
LB.reguaDesenho = function (objetos, regua, guias) {
  'use strict';
  const U = 24, M = 14, LINHA = 36;
  const x = cm => M + cm * U;
  const topo = objetos.length * LINHA + 10, largura = regua * U + 2 * M, altura = topo + 52;
  const DEFS = '<defs>'
    + '<linearGradient id="rg-madeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF3E0"/><stop offset="100%" stop-color="#E6C3A5"/></linearGradient>'
    + '<linearGradient id="rg-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="50%" stop-color="#CFD8DC"/><stop offset="100%" stop-color="#78909C"/></linearGradient>'
    + '<linearGradient id="rg-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF" stop-opacity=".35"/><stop offset="55%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#1E2D3D" stop-opacity=".22"/></linearGradient>'
    + '<filter id="rg-sombra" x="-8%" y="-15%" width="116%" height="145%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.4"/><feOffset dy="1.8" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".2"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>';

  function desenharObjeto(o, y) {
    const x0 = x(o.inicio), x1 = x(o.fim), w = Math.max(18, x1 - x0), yc = y + 13;
    const hit = '<rect class="reg-objeto" x="' + x0 + '" y="' + y + '" width="' + w + '" height="26" rx="6" fill="none"/>';
    let arte = '';
    if (o.nome === 'lápis') {
      const ponta = Math.min(14, w * 0.28), borr = Math.min(10, w * 0.18), corpo = Math.max(4, w - ponta - borr);
      arte = '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + (borr + 3) + '" height="16" rx="4" fill="#F48FB1" stroke="#5D4037" stroke-width="1.3"/>'
        + '<rect x="' + (x0 + borr - 2) + '" y="' + (y + 5) + '" width="6" height="16" fill="url(#rg-metal)" stroke="#5D4037" stroke-width="1.1"/>'
        + '<line x1="' + (x0 + borr) + '" y1="' + (y + 6) + '" x2="' + (x0 + borr) + '" y2="' + (y + 20) + '" stroke="#78909C" stroke-width=".9"/>'
        + '<line x1="' + (x0 + borr + 2) + '" y1="' + (y + 6) + '" x2="' + (x0 + borr + 2) + '" y2="' + (y + 20) + '" stroke="#78909C" stroke-width=".9"/>'
        + '<rect x="' + (x0 + borr + 2) + '" y="' + (y + 5) + '" width="' + corpo + '" height="16" fill="' + o.cor + '" stroke="#5D4037" stroke-width="1.3"/>'
        + '<rect x="' + (x0 + borr + 2) + '" y="' + (y + 5) + '" width="' + corpo + '" height="16" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + borr + 3) + '" y1="' + (y + 9) + '" x2="' + (x0 + borr + corpo) + '" y2="' + (y + 9) + '" stroke="#FFF" stroke-width="2" opacity=".5"/>'
        + '<polygon points="' + (x1 - ponta) + ',' + (y + 5) + ' ' + x1 + ',' + yc + ' ' + (x1 - ponta) + ',' + (y + 21) + '" fill="url(#rg-madeira)" stroke="#5D4037" stroke-width="1.3" stroke-linejoin="round"/>'
        + '<polygon points="' + (x1 - ponta * 0.38) + ',' + (yc - 3) + ' ' + x1 + ',' + yc + ' ' + (x1 - ponta * 0.38) + ',' + (yc + 3) + '" fill="#37474F"/>';
    } else if (o.nome === 'borracha') {
      const div = w * 0.62;
      arte = '<rect x="' + x0 + '" y="' + (y + 4) + '" width="' + w + '" height="18" rx="5" fill="' + o.cor + '" stroke="#5D4037" stroke-width="1.4"/>'
        + '<path d="M' + (x0 + div) + ',' + (y + 4) + ' H' + (x1 - 5) + ' Q' + x1 + ',' + (y + 4) + ' ' + x1 + ',' + (y + 9) + ' V' + (y + 17) + ' Q' + x1 + ',' + (y + 22) + ' ' + (x1 - 5) + ',' + (y + 22) + ' H' + (x0 + div) + ' Z" fill="#64B5F6" stroke="#5D4037" stroke-width="1.3"/>'
        + '<rect x="' + x0 + '" y="' + (y + 4) + '" width="' + w + '" height="18" rx="5" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + 5) + '" y1="' + (y + 8) + '" x2="' + (x0 + div - 4) + '" y2="' + (y + 8) + '" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
    } else if (o.nome === 'clipe') {
      const r = 7;
      arte = '<path d="M' + (x0 + r) + ',' + (yc - 2) + ' H' + (x1 - r) + ' A' + r + ',' + r + ' 0 0 1 ' + (x1 - r) + ',' + (yc + 8) + ' H' + (x0 + r + 3) + ' A5,5 0 0 1 ' + (x0 + r + 3) + ',' + (yc - 2) + ' H' + (x1 - r - 4) + '" fill="none" stroke="#455A64" stroke-width="4.4" stroke-linecap="round"/>'
        + '<path d="M' + (x0 + r) + ',' + (yc - 2) + ' H' + (x1 - r) + ' A' + r + ',' + r + ' 0 0 1 ' + (x1 - r) + ',' + (yc + 8) + ' H' + (x0 + r + 3) + ' A5,5 0 0 1 ' + (x0 + r + 3) + ',' + (yc - 2) + ' H' + (x1 - r - 4) + '" fill="none" stroke="url(#rg-metal)" stroke-width="2.2" stroke-linecap="round"/>';
    } else if (o.nome === 'canetinha') {
      const tampa = Math.min(18, w * 0.3);
      arte = '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + (w - 5) + '" height="16" rx="5" fill="#ECEFF1" stroke="#455A64" stroke-width="1.3"/>'
        + '<rect x="' + (x0 + 4) + '" y="' + (y + 5) + '" width="' + Math.max(4, w - tampa - 6) + '" height="16" rx="3" fill="' + o.cor + '" stroke="#455A64" stroke-width="1.2"/>'
        + '<rect x="' + (x1 - tampa) + '" y="' + (y + 4) + '" width="' + tampa + '" height="18" rx="4" fill="' + o.cor + '" stroke="#455A64" stroke-width="1.4"/>'
        + '<line x1="' + (x1 - tampa) + '" y1="' + (y + 5) + '" x2="' + (x1 - tampa) + '" y2="' + (y + 21) + '" stroke="#FFF" stroke-width="1.5" opacity=".7"/>'
        + '<rect x="' + x0 + '" y="' + (y + 4) + '" width="' + w + '" height="18" rx="4" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + 6) + '" y1="' + (y + 9) + '" x2="' + (x1 - 5) + '" y2="' + (y + 9) + '" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
    } else if (o.nome === 'palito') {
      arte = '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + w + '" height="16" rx="8" fill="' + o.cor + '" stroke="#8D6E63" stroke-width="1.4"/>'
        + '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + w + '" height="16" rx="8" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + 9) + '" y1="' + (y + 10) + '" x2="' + (x1 - 9) + '" y2="' + (y + 10) + '" stroke="#FFE0B2" stroke-width="2" stroke-linecap="round"/>'
        + '<line x1="' + (x0 + 12) + '" y1="' + (y + 16) + '" x2="' + (x1 - 12) + '" y2="' + (y + 16) + '" stroke="#8D6E63" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>';
    } else if (o.nome === 'giz') {
      arte = '<rect x="' + x0 + '" y="' + (y + 6) + '" width="' + Math.max(8, w - 4) + '" height="14" rx="3" fill="' + o.cor + '" stroke="#6A1B9A" stroke-width="1.2"/>'
        + '<polygon points="' + (x1 - 5) + ',' + (y + 6) + ' ' + x1 + ',' + (y + 9) + ' ' + x1 + ',' + (y + 17) + ' ' + (x1 - 5) + ',' + (y + 20) + '" fill="' + o.cor + '" stroke="#6A1B9A" stroke-width="1.2" stroke-linejoin="round"/>'
        + '<rect x="' + x0 + '" y="' + (y + 6) + '" width="' + w + '" height="14" rx="3" fill="url(#rg-luz)"/>'
        + '<rect x="' + (x0 + 5) + '" y="' + (y + 6) + '" width="' + Math.max(4, w - 14) + '" height="14" fill="#FFF" fill-opacity=".25" stroke="#4A148C" stroke-width=".8" stroke-opacity=".35"/>'
        + '<line x1="' + (x0 + 4) + '" y1="' + (y + 10) + '" x2="' + (x1 - 6) + '" y2="' + (y + 10) + '" stroke="#FFF" stroke-width="2" opacity=".55"/>';
    } else if (o.nome === 'folha') {
      arte = '<path d="M' + x0 + ',' + yc + ' Q' + (x0 + w * 0.45) + ',' + (y + 1) + ' ' + x1 + ',' + yc + ' Q' + (x0 + w * 0.45) + ',' + (y + 25) + ' ' + x0 + ',' + yc + ' Z" fill="' + o.cor + '" stroke="#558B2F" stroke-width="1.4" stroke-linejoin="round"/>'
        + '<path d="M' + x0 + ',' + yc + ' Q' + (x0 + w * 0.45) + ',' + (y + 1) + ' ' + x1 + ',' + yc + ' Q' + (x0 + w * 0.45) + ',' + (y + 25) + ' ' + x0 + ',' + yc + ' Z" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + 4) + '" y1="' + yc + '" x2="' + (x1 - 4) + '" y2="' + yc + '" stroke="#558B2F" stroke-width="1.4" stroke-linecap="round"/>'
        + '<path d="M' + (x0 + w * 0.32) + ',' + yc + ' l4,-5 m4,5 l4,5 m6,-5 l4,-4" fill="none" stroke="#558B2F" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>';
    } else {
      arte = '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + w + '" height="16" rx="4" fill="' + o.cor + '" stroke="#2E7D32" stroke-width="1.3"/>'
        + '<rect x="' + x0 + '" y="' + (y + 5) + '" width="' + w + '" height="16" rx="4" fill="url(#rg-luz)"/>'
        + '<line x1="' + (x0 + 4) + '" y1="' + yc + '" x2="' + (x1 - 4) + '" y2="' + yc + '" stroke="#FFF" stroke-width="1.8" stroke-dasharray="6 4" opacity=".6"/>';
    }
    const rotulo = '<text class="reg-nome" x="' + (x0 + w / 2) + '" y="' + (y - 2) + '" text-anchor="middle">' + o.nome + '</text>';
    return hit + '<g filter="url(#rg-sombra)">' + arte + '</g>' + (w >= 26 ? rotulo : '');
  }

  let s = DEFS;
  objetos.forEach((o, i) => {
    const y = 12 + i * LINHA;
    if (guias) {
      if (o.inicio > 0) s += '<line class="reg-guia" x1="' + x(o.inicio) + '" y1="' + (y + 13) + '" x2="' + x(o.inicio) + '" y2="' + topo + '"/>';
      s += '<line class="reg-guia" x1="' + x(o.fim) + '" y1="' + (y + 13) + '" x2="' + x(o.fim) + '" y2="' + topo + '"/>';
    }
    s += desenharObjeto(o, y);
  });

  s += '<rect class="reg-regua-sombra" x="' + (M - 8) + '" y="' + (topo + 3) + '" width="' + (regua * U + 16) + '" height="40" rx="8"/>';
  s += '<rect class="reg-regua" x="' + (M - 8) + '" y="' + topo + '" width="' + (regua * U + 16) + '" height="40" rx="8"/>';
  s += '<line class="reg-brilho" x1="' + (M - 4) + '" y1="' + (topo + 3) + '" x2="' + (M + regua * U + 4) + '" y2="' + (topo + 3) + '"/>';
  s += '<circle cx="' + (M + regua * U + 3) + '" cy="' + (topo + 28) + '" r="3" fill="#FFF" fill-opacity=".75" stroke="#B45309" stroke-width="1"/>';
  for (let n = 0; n <= regua; n++) {
    s += '<line class="reg-risco" x1="' + x(n) + '" y1="' + topo + '" x2="' + x(n) + '" y2="' + (topo + 14) + '"/>'
      + '<text class="reg-num" x="' + x(n) + '" y="' + (topo + 29) + '" text-anchor="middle">' + n + '</text>';
    if (n < regua) {
      s += '<line class="reg-risco-meio" x1="' + x(n + 0.5) + '" y1="' + topo + '" x2="' + x(n + 0.5) + '" y2="' + (topo + 9) + '"/>';
      for (let mm = 1; mm < 10; mm++) {
        if (mm === 5) continue;
        s += '<line class="reg-risco-mm" x1="' + x(n + mm / 10) + '" y1="' + topo + '" x2="' + x(n + mm / 10) + '" y2="' + (topo + 5) + '"/>';
      }
    }
  }
  return '<svg class="regua-svg" viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="Régua com objetos">' + s + '</svg>';
};
