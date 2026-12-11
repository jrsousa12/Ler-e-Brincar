// Desenho do gráfico de barras com ícones vetoriais (SVG + HTML): LB.graficoDesenho({ titulo, barras: [{ e, nome, valor, cor }] }).
// Cada figura da barra vale 1; as barras ficam alinhadas por baixo, com uma régua de números ao lado.
LB.graficoDesenho = (function () {
  'use strict';
  const FIG = {
    '🍎': '<path d="M12 6c-3-1-6 1-6 5 0 4 2.5 8 6 8s6-4 6-8c0-4-3-6-6-5z" fill="#EF5350" stroke="#B71C1C" stroke-width="1.3"/><path d="M12 6c0-2 1.5-3.5 3-3.5" fill="none" stroke="#5D4037" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="15" cy="4.5" rx="2.5" ry="1.3" fill="#66BB6A" transform="rotate(-20 15 4.5)"/>',
    '🍌': '<path d="M5 16c4 2 11-1 13-9 .4-1.5 1.4-2 2-1.5.5 5-3 12-10 13.5-2.5.5-4.5-.5-5-3z" fill="#FDD835" stroke="#F57F17" stroke-width="1.3" stroke-linejoin="round"/>',
    '🍇': '<g fill="#8E24AA" stroke="#4A148C" stroke-width="1"><circle cx="10" cy="10" r="2.6"/><circle cx="14" cy="10" r="2.6"/><circle cx="12" cy="13.5" r="2.6"/><circle cx="9.5" cy="14.5" r="2.3"/><circle cx="14.5" cy="14.5" r="2.3"/><circle cx="12" cy="17.5" r="2.3"/></g><path d="M12 7V4" stroke="#5D4037" stroke-width="1.6" stroke-linecap="round"/>',
    '🍓': '<path d="M12 7c-4 0-6 2.5-5 6.5 1 3.5 3 6.5 5 6.5s4-3 5-6.5c1-4-1-6.5-5-6.5z" fill="#EC407A" stroke="#880E4F" stroke-width="1.3"/><path d="M8.5 7.5L12 5l3.5 2.5-3.5 1.5z" fill="#66BB6A" stroke="#2E7D32" stroke-width="1"/>',
    '🐶': '<ellipse cx="7" cy="12" rx="2.5" ry="5" fill="#8D6E63" stroke="#4E342E" stroke-width="1.2"/><ellipse cx="17" cy="12" rx="2.5" ry="5" fill="#8D6E63" stroke="#4E342E" stroke-width="1.2"/><circle cx="12" cy="12" r="5.5" fill="#D7CCC8" stroke="#4E342E" stroke-width="1.3"/><circle cx="10" cy="11" r="1" fill="#3E2723"/><circle cx="14" cy="11" r="1" fill="#3E2723"/><ellipse cx="12" cy="13.5" rx="1.6" ry="1.1" fill="#3E2723"/>',
    '🐱': '<polygon points="7,10 8,4 11,8" fill="#FFA726" stroke="#E65100" stroke-width="1.2"/><polygon points="17,10 16,4 13,8" fill="#FFA726" stroke="#E65100" stroke-width="1.2"/><circle cx="12" cy="13" r="5.5" fill="#FFB74D" stroke="#E65100" stroke-width="1.3"/><circle cx="10" cy="12" r="1" fill="#3E2723"/><circle cx="14" cy="12" r="1" fill="#3E2723"/><polygon points="11,14 13,14 12,15.2" fill="#EC407A"/>',
    '🐰': '<ellipse cx="9.5" cy="7" rx="1.8" ry="4.5" fill="#F5F5F5" stroke="#757575" stroke-width="1.2"/><ellipse cx="14.5" cy="7" rx="1.8" ry="4.5" fill="#F5F5F5" stroke="#757575" stroke-width="1.2"/><circle cx="12" cy="14" r="5.2" fill="#FFFFFF" stroke="#757575" stroke-width="1.3"/><circle cx="10.2" cy="13" r=".9" fill="#37474F"/><circle cx="13.8" cy="13" r=".9" fill="#37474F"/><circle cx="12" cy="14.8" r="1" fill="#F48FB1"/>',
    '🐟': '<polygon points="16,12 21,8 21,16" fill="#29B6F6" stroke="#0277BD" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="10.5" cy="12" rx="6.5" ry="4.5" fill="#4FC3F7" stroke="#0277BD" stroke-width="1.3"/><circle cx="7.5" cy="11" r="1.1" fill="#1E2D3D"/>',
    '⚽': '<circle cx="12" cy="12" r="7.5" fill="#FFFFFF" stroke="#263238" stroke-width="1.4"/><polygon points="12,8.5 15,10.8 13.8,14.3 10.2,14.3 9,10.8" fill="#263238"/>',
    '🧸': '<circle cx="7.5" cy="8" r="2.4" fill="#A1887F" stroke="#5D4037" stroke-width="1.2"/><circle cx="16.5" cy="8" r="2.4" fill="#A1887F" stroke="#5D4037" stroke-width="1.2"/><circle cx="12" cy="13" r="5.5" fill="#BCAAA4" stroke="#5D4037" stroke-width="1.3"/><ellipse cx="12" cy="14.5" rx="2.5" ry="1.8" fill="#EFEBE9"/><circle cx="12" cy="14" r="1" fill="#3E2723"/>',
    '🚗': '<path d="M5 13l2-4.5h10l2 4.5z" fill="#EF5350" stroke="#B71C1C" stroke-width="1.2" stroke-linejoin="round"/><rect x="4" y="12" width="16" height="4.5" rx="2" fill="#E53935" stroke="#B71C1C" stroke-width="1.2"/><circle cx="8" cy="17" r="2" fill="#37474F"/><circle cx="16" cy="17" r="2" fill="#37474F"/>',
    '🪁': '<polygon points="12,3 19,10 12,17 5,10" fill="#AB47BC" stroke="#6A1B9A" stroke-width="1.3" stroke-linejoin="round"/><line x1="12" y1="3" x2="12" y2="17" stroke="#FFF" stroke-width="1.1"/><line x1="5" y1="10" x2="19" y2="10" stroke="#FFF" stroke-width="1.1"/><path d="M12 17c1 2-1 3 1 4" fill="none" stroke="#FFCA28" stroke-width="1.4" stroke-linecap="round"/>',
    '🌹': '<circle cx="12" cy="9.5" r="4.8" fill="#E53935" stroke="#8E0000" stroke-width="1.2"/><path d="M10 9c1-1.5 3-1.5 4 0" fill="none" stroke="#FFCDD2" stroke-width="1.2" stroke-linecap="round"/><line x1="12" y1="14.5" x2="12" y2="20" stroke="#43A047" stroke-width="1.8" stroke-linecap="round"/>',
    '🌻': '<circle cx="12" cy="10" r="6" fill="#FFD54F" stroke="#F57F17" stroke-width="1.2" stroke-dasharray="2.5 1.5"/><circle cx="12" cy="10" r="3.2" fill="#6D4C41"/><line x1="12" y1="16" x2="12" y2="20" stroke="#43A047" stroke-width="1.8" stroke-linecap="round"/>',
    '🌷': '<path d="M7.5 8c0 4 2 6.5 4.5 6.5S16.5 12 16.5 8l-2.5 2-2-3-2 3z" fill="#EC407A" stroke="#AD1457" stroke-width="1.2" stroke-linejoin="round"/><line x1="12" y1="14.5" x2="12" y2="20" stroke="#43A047" stroke-width="1.8" stroke-linecap="round"/>',
    '🌼': '<circle cx="12" cy="10" r="5.5" fill="#FFF" stroke="#90A4AE" stroke-width="1.2" stroke-dasharray="2.5 1.5"/><circle cx="12" cy="10" r="2.6" fill="#FFB300"/><line x1="12" y1="15.5" x2="12" y2="20" stroke="#43A047" stroke-width="1.8" stroke-linecap="round"/>'
  };
  const svg = (e, tam) => FIG[e]
    ? '<svg class="gr-svg" viewBox="0 0 24 24" width="' + tam + '" height="' + tam + '" aria-hidden="true">' + FIG[e] + '</svg>'
    : e;

  return function (g) {
    const topo = Math.max(8, ...g.barras.map(b => b.valor));
    const regua = Array.from({ length: topo }, (_, i) => topo - i).map(n => '<span class="gr-num">' + n + '</span>').join('');
    const barra = b => '<div class="gr-coluna" role="img" aria-label="' + b.nome + ': ' + b.valor + '">'
      + '<div class="gr-barra" style="--cor-barra:' + b.cor + '">'
      + Array.from({ length: b.valor }, () => '<span class="gr-figura">' + svg(b.e, 20) + '</span>').join('')
      + '</div></div>';
    return '<div class="gr-grafico" style="--gr-linhas:' + topo + '"><p class="gr-titulo">' + g.titulo + '</p>'
      + '<div class="gr-corpo"><div class="gr-regua" aria-hidden="true">' + regua + '</div>'
      + '<div class="gr-lado"><div class="gr-barras">' + g.barras.map(barra).join('') + '</div>'
      + '<div class="gr-rotulos">' + g.barras.map(b => '<span class="gr-rotulo">' + svg(b.e, 28) + '</span>').join('') + '</div></div></div></div>';
  };
})();
