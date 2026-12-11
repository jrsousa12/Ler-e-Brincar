// Desenho em camadas do relógio de ponteiros (SVG feito pelo código): LB.relogioDesenho(h, m, tamanho).
// Ponteiro pequeno (laranja) = hora; ponteiro grande (azul) = minutos. Cores no css/telas/relogio.css.
LB.relogioDesenho = function (h, m, tamanho) {
  'use strict';
  const DEFS = '<defs>'
    + '<radialGradient id="rl-vidro" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFF" stop-opacity=".38"/><stop offset="60%" stop-color="#FFF" stop-opacity="0"/><stop offset="100%" stop-color="#1E2D3D" stop-opacity=".12"/></radialGradient>'
    + '<filter id="rl-sombra" x="-15%" y="-15%" width="130%" height="135%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.4"/><feOffset dy="1.8" result="o"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    + '</defs>';

  const ponto = (graus, raio) => {
    const a = (graus - 90) * Math.PI / 180;
    return [(60 + raio * Math.cos(a)).toFixed(1), (60 + raio * Math.sin(a)).toFixed(1)];
  };
  const haste = (graus, raio, classe) => {
    const [x, y] = ponto(graus, raio);
    return '<line class="' + classe + '" x1="60" y1="60" x2="' + x + '" y2="' + y + '"/>';
  };
  let marcas = '';
  for (let i = 0; i < 60; i++) {
    const grande = i % 5 === 0;
    const [x1, y1] = ponto(i * 6, grande ? 48 : 50);
    const [x2, y2] = ponto(i * 6, 52.5);
    marcas += '<line class="' + (grande ? 'rel-marca-hora' : 'rel-marca-min') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
  }
  let numeros = '';
  for (let n = 1; n <= 12; n++) {
    const [x, y] = ponto(n * 30, 39.5);
    numeros += '<text x="' + x + '" y="' + y + '" class="rel-num" text-anchor="middle" dominant-baseline="central">' + n + '</text>';
  }
  const grausHora = ((h % 12) * 30) + m * 0.5, grausMin = m * 6;
  return '<svg class="relogio-svg" viewBox="0 0 120 120" width="' + tamanho + '" height="' + tamanho + '" role="img" aria-label="Relógio de ponteiros">'
    + (LB.svgDefs && LB.svgDefs.montarGlobais() ? '' : DEFS)
    + '<circle class="rel-aro" cx="60" cy="60" r="57"/>'
    + '<circle class="rel-face" cx="60" cy="60" r="53"/>'
    + '<circle cx="60" cy="60" r="53" fill="url(#rl-vidro)" pointer-events="none"/>'
    + '<path d="M24 36a42 42 0 0 1 56-14" fill="none" stroke="#FFF" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>'
    + marcas + numeros
    + '<g filter="url(#rl-sombra)">'
    + haste(grausHora, 26, 'rel-hora') + haste(grausMin, 39, 'rel-minuto')
    + '<circle class="rel-centro" cx="60" cy="60" r="5"/>'
    + '<circle class="rel-pino" cx="60" cy="60" r="2.2"/>'
    + '</g></svg>';
};
