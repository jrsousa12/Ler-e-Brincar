// Pacote de ícones vetoriais duotone e figuras de brincadeiras em SVG: LB.icones.svg(nome, tam) e LB.icones.figura(emoji, tam).
LB.icones = (function () {
  'use strict';
  const I = {
    inicio: '<path d="M4 11.5L12 4.5l8 7V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-5.5h-4v5.5H5.5A1.5 1.5 0 0 1 4 20z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M2.5 12L12 3.5 21.5 12" fill="none" stroke="#FF8A3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    brincar: '<rect x="3" y="7" width="18" height="11" rx="5.5" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.8"/><path d="M8.5 10.5v4M6.5 12.5h4" stroke="#D9661C" stroke-width="1.9" stroke-linecap="round"/><circle cx="15.5" cy="11.2" r="1.1" fill="#3B8BF6"/><circle cx="17.5" cy="13.5" r="1.1" fill="#22B35E"/>',
    premios: '<path d="M7 5h10v5a5 5 0 0 1-10 0V5z" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 7H4.5a2 2 0 0 0 0 4H7M17 7h2.5a2 2 0 0 1 0 4H17" fill="none" stroke="#D48E00" stroke-width="1.7" stroke-linecap="round"/><path d="M12 15v4M8.5 19.5h7" stroke="#D48E00" stroke-width="2" stroke-linecap="round"/>',
    ajustes: '<circle cx="12" cy="12" r="3.2" fill="#E3EFFF" stroke="#5A6F87" stroke-width="1.8"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18" stroke="#5A6F87" stroke-width="2" stroke-linecap="round"/>',
    portugues: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v15.5H6.5A2.5 2.5 0 0 0 4 21z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v15.5h5.5A2.5 2.5 0 0 1 20 21z" fill="#FFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 8.5h2.5M7 12h2.5M14.5 8.5H17M14.5 12H17" stroke="#3B8BF6" stroke-width="1.6" stroke-linecap="round"/>',
    matematica: '<rect x="4" y="4" width="7" height="7" rx="2" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.7"/><rect x="13" y="4" width="7" height="7" rx="2" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.7"/><rect x="4" y="13" width="7" height="7" rx="2" fill="#E3F9EC" stroke="#168A47" stroke-width="1.7"/><rect x="13" y="13" width="7" height="7" rx="2" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.7"/><path d="M7.5 6v3M6 7.5h3M15 7.5h3M6.3 15.3l2.4 2.4M8.7 15.3l-2.4 2.4M15 16.5h3" stroke="#1E2D3D" stroke-width="1.5" stroke-linecap="round"/>',
    missao: '<circle cx="12" cy="12" r="8.5" fill="#FFF" stroke="#D9661C" stroke-width="1.8"/><circle cx="12" cy="12" r="5" fill="#FFEBDB" stroke="#FF8A3D" stroke-width="1.6"/><circle cx="12" cy="12" r="2" fill="#D9661C"/>',
    medalha: '<path d="M8 3.5l2 5h4l2-5" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="14.5" r="5.5" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.8"/><path d="M12 11.8l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="#FFB927"/>',
    fogo: '<path d="M12.5 3.5c.5 3-2.5 4.5-2.5 7 0 1.4 1 2.5 2.2 2.5 1.5 0 2.3-1.3 2.3-3 2 1.5 3.5 4 3.5 6.5a6 6 0 1 1-12 0c0-3.5 2.5-7 6.5-13z" fill="#FF8A3D" stroke="#C2410C" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 13.5c-1.2 1-1.8 2.2-1.8 3.3a2.3 2.3 0 0 0 4.6 0c0-1.3-1-2.3-2.8-3.3z" fill="#FDE047"/>',
    caderno: '<rect x="5" y="4" width="14" height="16.5" rx="2.5" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.8"/><path d="M8.5 4v16.5M11.5 9h5M11.5 12.5h5" stroke="#B45309" stroke-width="1.6" stroke-linecap="round"/>',
    revisao: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.2L19 8.5M19.5 12a7.5 7.5 0 0 1-13 5.2L5 15.5" fill="none" stroke="#2563C9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="19,4.5 19,8.5 15,8.5" fill="none" stroke="#2563C9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="5,19.5 5,15.5 9,15.5" fill="none" stroke="#2563C9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    historias: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v15.5H6.5A2.5 2.5 0 0 0 4 21z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v15.5h5.5A2.5 2.5 0 0 1 20 21z" fill="#FFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 9h2.5M14.5 9H17M14.5 12.5H17" stroke="#3B8BF6" stroke-width="1.6" stroke-linecap="round"/>',
    questoes: '<rect x="5" y="4.5" width="14" height="15.5" rx="2.5" fill="#FFF" stroke="#2563C9" stroke-width="1.8"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="#3B8BF6" stroke-width="1.7" stroke-linecap="round"/>',
    ordem: '<rect x="4" y="13" width="5" height="7" rx="1.5" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.6"/><rect x="9.5" y="9" width="5" height="11" rx="1.5" fill="#FFE4F0" stroke="#C23B7A" stroke-width="1.6"/><rect x="15" y="5" width="5" height="15" rx="1.5" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.6"/>',
    silabas: '<path d="M5 7h4a1.8 1.8 0 1 1 3.5 0H17v4.5a1.8 1.8 0 1 1 0 3.5V19H5V7z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/>',
    som: '<path d="M5 10h3.5l4.5-4v12l-4.5-4H5z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="#3B8BF6" stroke-width="1.8" stroke-linecap="round"/>',
    letras: '<rect x="4" y="6" width="16" height="12" rx="3" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8"/><path d="M8.5 15L10.5 9l2 6M9 13.2h3M14.5 10.5h2.3a1.2 1.2 0 0 1 0 2.4h-2.3v2.1h2.5a1.2 1.2 0 0 0 0-2.1" fill="none" stroke="#2563C9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    rimas: '<path d="M9 17.5V7l9-2v10.5" fill="none" stroke="#2563C9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2.5" fill="#FFE4F0" stroke="#C23B7A" stroke-width="1.7"/><circle cx="16" cy="15.5" r="2.5" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.7"/>',
    memoria: '<rect x="4" y="6" width="10" height="13" rx="2" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.7"/><rect x="10" y="4" width="10" height="13" rx="2" fill="#FFF" stroke="#2563C9" stroke-width="1.7"/><path d="M15 8.5l.8 1.5 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3z" fill="#FFB927"/>',
    ditado: '<path d="M5 19l1-4 9.5-9.5a2 2 0 0 1 2.8 2.8L8.8 17.8z" fill="#FFF3D1" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 7l3 3" stroke="#2563C9" stroke-width="1.7"/>',
    ortografia: '<path d="M4.5 13l4 4L19 6.5" fill="none" stroke="#22B35E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19.5h14" stroke="#2563C9" stroke-width="1.8" stroke-linecap="round"/>',
    frase: '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H10l-4 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5z" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 9h7M8.5 12h4.5" stroke="#3B8BF6" stroke-width="1.6" stroke-linecap="round"/>',
    pontuacao: '<path d="M8.5 8.5a3 3 0 0 1 5.6 1.3c0 1.8-2.6 2.2-2.6 4" fill="none" stroke="#2563C9" stroke-width="2.2" stroke-linecap="round"/><circle cx="11.5" cy="17.5" r="1.2" fill="#2563C9"/><path d="M17.5 6v7.5" stroke="#C23B7A" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="17.5" r="1.2" fill="#C23B7A"/>',
    trem: '<rect x="4" y="8" width="15" height="9" rx="2.5" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.8"/><path d="M7 8V5.5h3V8M14 8V5h3v3" stroke="#D9661C" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="18.5" r="2" fill="#1E2D3D"/><circle cx="16" cy="18.5" r="2" fill="#1E2D3D"/>',
    reta: '<path d="M3 16h18" stroke="#1E2D3D" stroke-width="2" stroke-linecap="round"/><path d="M6 14v4M12 14v4M18 14v4" stroke="#1E2D3D" stroke-width="1.8" stroke-linecap="round"/><path d="M6 13c2-6 4-6 6 0M12 13c2-6 4-6 6 0" fill="none" stroke="#22B35E" stroke-width="2" stroke-linecap="round"/>',
    parimpar: '<circle cx="8" cy="12" r="4" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.8"/><circle cx="16" cy="12" r="4" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8"/>',
    impar: '<circle cx="12" cy="12" r="4.5" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.8"/><path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2" stroke="#D9661C" stroke-width="1.8" stroke-linecap="round"/>',
    dourado: '<rect x="4" y="13" width="6" height="6" rx="1.2" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.6"/><rect x="10" y="13" width="6" height="6" rx="1.2" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.6"/><rect x="7" y="7" width="6" height="6" rx="1.2" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.6"/><rect x="15" y="7" width="5" height="12" rx="1.2" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.6"/>',
    contas: '<path d="M7.5 6v6M4.5 9h6M14 15h6" stroke="#D9661C" stroke-width="2.2" stroke-linecap="round"/><path d="M14 7.5l5 3M19 7.5l-5 3" stroke="#2563C9" stroke-width="1.8" stroke-linecap="round"/>',
    pacote: '<rect x="4" y="8" width="16" height="12" rx="2.5" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.8"/><path d="M3.5 8h17M12 8v12M8.5 5.5c1.5 0 3.5 1 3.5 2.5H8.5a1.3 1.3 0 0 1 0-2.5zM15.5 5.5c-1.5 0-3.5 1-3.5 2.5h3.5a1.3 1.3 0 0 0 0-2.5z" fill="none" stroke="#D9661C" stroke-width="1.7" stroke-linejoin="round"/>',
    metade: '<circle cx="12" cy="12" r="8" fill="#FFF3D1" stroke="#C9772B" stroke-width="1.8"/><path d="M12 12V4a8 8 0 0 1 8 8z" fill="#EE5A9E" stroke="#3A2410" stroke-width="1.4"/>',
    mercado: '<path d="M4 6h2.5l2 9h9l2-6.5H7.2" fill="none" stroke="#D9661C" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="18.5" r="1.6" fill="#1E2D3D"/><circle cx="16.5" cy="18.5" r="1.6" fill="#1E2D3D"/>',
    relogio: '<circle cx="12" cy="12" r="8.5" fill="#FFF" stroke="#2563C9" stroke-width="1.8"/><path d="M12 7.5V12l3.2 2" fill="none" stroke="#D9661C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    regua: '<rect x="3.5" y="8" width="17" height="8" rx="2" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.8"/><path d="M7 8v3.5M10.5 8v2.5M14 8v3.5M17.5 8v2.5" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>',
    formas: '<polygon points="12,4 17.5,13 6.5,13" fill="#FFE4F0" stroke="#C23B7A" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="16.5" r="3.5" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.7"/><rect x="13" y="13.5" width="6.5" height="6.5" rx="1.5" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.7"/>',
    grafico: '<path d="M4 19.5h16" stroke="#1E2D3D" stroke-width="1.8" stroke-linecap="round"/><rect x="5.5" y="12" width="3.5" height="7" rx="1" fill="#3B8BF6"/><rect x="10.2" y="7" width="3.5" height="12" rx="1" fill="#22B35E"/><rect x="15" y="10" width="3.5" height="9" rx="1" fill="#FF8A3D"/>',
    selos: '<circle cx="12" cy="10" r="6" fill="#FFF3D1" stroke="#D48E00" stroke-width="1.8"/><path d="M9 15l-1.5 5.5L12 18l4.5 2.5L15 15" fill="#E3EFFF" stroke="#2563C9" stroke-width="1.6" stroke-linejoin="round"/>',
    jornada: '<path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z" fill="#E3F9EC" stroke="#168A47" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4.5v13M15 6.5v13" stroke="#168A47" stroke-width="1.5"/>',
    album: '<rect x="5" y="4" width="14" height="16" rx="2.5" fill="#FFEBDB" stroke="#D9661C" stroke-width="1.8"/><path d="M12 8.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#FFB927"/>',
    cuidar: '<path d="M12 19.5s-6.5-4.3-6.5-9.2a3.8 3.8 0 0 1 6.5-2.6 3.8 3.8 0 0 1 6.5 2.6c0 4.9-6.5 9.2-6.5 9.2z" fill="#FFE4F0" stroke="#C23B7A" stroke-width="1.8" stroke-linejoin="round"/>',
    colorir: '<path d="M12 4a8 8 0 1 0 0 16h1.5a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6H18a3 3 0 0 0 2-5.2A8 8 0 0 0 12 4z" fill="#FFE4F0" stroke="#C23B7A" stroke-width="1.8"/><circle cx="8.5" cy="10" r="1.2" fill="#3B8BF6"/><circle cx="12" cy="8" r="1.2" fill="#FFB927"/><circle cx="15.5" cy="10" r="1.2" fill="#22B35E"/>'
  };

  const F = {
    // Frutas e comidas (Mercadinho, Metade)
    '🍎': '<path d="M12 6c-3-1-6 1-6 5 0 4 2.5 8 6 8s6-4 6-8c0-4-3-6-6-5z" fill="#EF5350" stroke="#B71C1C" stroke-width="1.3"/><path d="M12 6c0-2 1.5-3.5 3-3.5" fill="none" stroke="#5D4037" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="15" cy="4.5" rx="2.5" ry="1.3" fill="#66BB6A" transform="rotate(-20 15 4.5)"/>',
    '🍌': '<path d="M5 16c4 2 11-1 13-9 .4-1.5 1.4-2 2-1.5.5 5-3 12-10 13.5-2.5.5-4.5-.5-5-3z" fill="#FDD835" stroke="#F57F17" stroke-width="1.3" stroke-linejoin="round"/>',
    '🍇': '<g fill="#8E24AA" stroke="#4A148C" stroke-width="1"><circle cx="10" cy="10" r="2.6"/><circle cx="14" cy="10" r="2.6"/><circle cx="12" cy="13.5" r="2.6"/><circle cx="9.5" cy="14.5" r="2.3"/><circle cx="14.5" cy="14.5" r="2.3"/><circle cx="12" cy="17.5" r="2.3"/></g><path d="M12 7V4" stroke="#5D4037" stroke-width="1.6" stroke-linecap="round"/>',
    '🍓': '<path d="M12 7c-4 0-6 2.5-5 6.5 1 3.5 3 6.5 5 6.5s4-3 5-6.5c1-4-1-6.5-5-6.5z" fill="#EC407A" stroke="#880E4F" stroke-width="1.3"/><path d="M8.5 7.5L12 5l3.5 2.5-3.5 1.5z" fill="#66BB6A" stroke="#2E7D32" stroke-width="1"/>',
    '🍉': '<path d="M4 13a8 8 0 0 0 16 0z" fill="#43A047" stroke="#1B5E20" stroke-width="1.3"/><path d="M5.6 13a6.4 6.4 0 0 0 12.8 0z" fill="#EF5350"/><circle cx="9.5" cy="15" r=".8" fill="#1E2D3D"/><circle cx="12" cy="16.5" r=".8" fill="#1E2D3D"/><circle cx="14.5" cy="15" r=".8" fill="#1E2D3D"/>',
    '🥕': '<path d="M16 8l-9 11a1.5 1.5 0 0 1-2.2-2.2l11-9z" fill="#FB8C00" stroke="#E65100" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 8c0-2.5 2-4 3.5-3.5M16 8c2.5 0 4-2 3.5-3.5" fill="none" stroke="#43A047" stroke-width="1.6" stroke-linecap="round"/>',
    '🍞': '<path d="M5 11.5c0-3 3-5.5 7-5.5s7 2.5 7 5.5v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#F4C27A" stroke="#8D5524" stroke-width="1.4"/><path d="M8.5 9.5l1.5 2M12 9l1.5 2.5M15.5 9.5l1 2" stroke="#B46E2E" stroke-width="1.4" stroke-linecap="round"/>',
    '🥛': '<path d="M7.5 7h9l-1 12.5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5z" fill="#E3F2FD" stroke="#1976D2" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 11h8l-.7 8.5h-6.6z" fill="#FFFFFF"/>',
    '🧃': '<rect x="7" y="7" width="10" height="13" rx="2" fill="#FFE082" stroke="#E65100" stroke-width="1.3"/><path d="M13 7V4l3-1" fill="none" stroke="#EF5350" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="2.5" fill="#FB8C00"/>',
    '🍪': '<circle cx="12" cy="12" r="7.5" fill="#D7A86E" stroke="#795548" stroke-width="1.4"/><circle cx="9.5" cy="9.5" r="1.2" fill="#4E342E"/><circle cx="14.5" cy="10.5" r="1.1" fill="#4E342E"/><circle cx="11.5" cy="14.5" r="1.3" fill="#4E342E"/>',
    '🍫': '<rect x="6" y="4.5" width="12" height="15" rx="2" fill="#6D4C41" stroke="#3E2723" stroke-width="1.4"/><path d="M6 10h12M6 14.5h12M12 4.5v15" stroke="#4E342E" stroke-width="1.3"/>',
    '🍦': '<polygon points="9,12 15,12 12,20.5" fill="#F4C27A" stroke="#8D5524" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="9" r="4" fill="#F48FB1" stroke="#AD1457" stroke-width="1.3"/>',
    '🧁': '<polygon points="7.5,12.5 16.5,12.5 15,19.5 9,19.5" fill="#FFCC80" stroke="#E65100" stroke-width="1.3" stroke-linejoin="round"/><path d="M6.5 12.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5z" fill="#F48FB1" stroke="#AD1457" stroke-width="1.3"/><circle cx="12" cy="5.5" r="1.5" fill="#E53935"/>',
    '🍬': '<ellipse cx="12" cy="12" rx="5" ry="4" fill="#EC407A" stroke="#880E4F" stroke-width="1.3"/><polygon points="7,12 3.5,9 3.5,15" fill="#F48FB1" stroke="#880E4F" stroke-width="1.2" stroke-linejoin="round"/><polygon points="17,12 20.5,9 20.5,15" fill="#F48FB1" stroke="#880E4F" stroke-width="1.2" stroke-linejoin="round"/>',

    // Escola e brinquedos (Mercadinho)
    '✏️': I.ditado,
    '📒': I.caderno,
    '⚽': '<circle cx="12" cy="12" r="7.5" fill="#FFFFFF" stroke="#263238" stroke-width="1.4"/><polygon points="12,8.5 15,10.8 13.8,14.3 10.2,14.3 9,10.8" fill="#263238"/>',
    '🧸': '<circle cx="7.5" cy="8" r="2.4" fill="#A1887F" stroke="#5D4037" stroke-width="1.2"/><circle cx="16.5" cy="8" r="2.4" fill="#A1887F" stroke="#5D4037" stroke-width="1.2"/><circle cx="12" cy="13" r="5.5" fill="#BCAAA4" stroke="#5D4037" stroke-width="1.3"/><ellipse cx="12" cy="14.5" rx="2.5" ry="1.8" fill="#EFEBE9"/><circle cx="12" cy="14" r="1" fill="#3E2723"/>',

    // Par ou ímpar e Metade (objetos e amigo)
    '🧦': '<path d="M8 4h5v8.5l3.5 2.5a2.3 2.3 0 0 1-2.6 3.8l-5.2-3.5A2 2 0 0 1 8 13.7z" fill="#64B5F6" stroke="#1565C0" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 7h5" stroke="#FFF" stroke-width="1.5"/>',
    '👟': '<path d="M4.5 15.5h15v2a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z" fill="#FFF" stroke="#263238" stroke-width="1.3"/><path d="M5 15.5l1.5-6 3.5 1.5 3-3 5.5 5v2.5z" fill="#EF5350" stroke="#B71C1C" stroke-width="1.3" stroke-linejoin="round"/>',
    '🧤': '<path d="M7.5 18.5v-7a3.5 3.5 0 0 1 7 0v1.5l1.5-1a1.5 1.5 0 0 1 2 2.2l-3.5 4.3z" fill="#FFB74D" stroke="#E65100" stroke-width="1.4" stroke-linejoin="round"/><rect x="7" y="17.5" width="8" height="2.5" rx="1" fill="#FFE0B2" stroke="#E65100" stroke-width="1.2"/>',
    '🍒': '<path d="M8 14c1-4 3.5-7 5.5-9M15 15c0-4-.5-7-1.5-10" fill="none" stroke="#43A047" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="16" r="3.2" fill="#E53935" stroke="#8E0000" stroke-width="1.3"/><circle cx="15" cy="16.5" r="3.2" fill="#E53935" stroke="#8E0000" stroke-width="1.3"/>',
    '🐟': '<polygon points="16,12 21,8 21,16" fill="#29B6F6" stroke="#0277BD" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="10.5" cy="12" rx="6.5" ry="4.5" fill="#4FC3F7" stroke="#0277BD" stroke-width="1.3"/><circle cx="7.5" cy="11" r="1.1" fill="#1E2D3D"/>',
    '⭐': '<path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" fill="#FFD54F" stroke="#F57F17" stroke-width="1.4" stroke-linejoin="round"/>',
    '🎈': '<ellipse cx="12" cy="9.5" rx="5.5" ry="6.5" fill="#EF5350" stroke="#B71C1C" stroke-width="1.3"/><path d="M12 16c-1 2 1 3.5 0 5" fill="none" stroke="#78909C" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="10" cy="7.5" rx="1.2" ry="2" fill="#FFF" opacity=".4" transform="rotate(-20 10 7.5)"/>',
    '🐞': '<ellipse cx="12" cy="13" rx="5.5" ry="6" fill="#EF5350" stroke="#263238" stroke-width="1.3"/><path d="M12 7v12M8.5 7.5a3.5 3.5 0 0 1 7 0z" fill="#263238" stroke="#263238" stroke-width="1.2"/><circle cx="9.8" cy="11.5" r="1" fill="#263238"/><circle cx="14.2" cy="11.5" r="1" fill="#263238"/><circle cx="10" cy="15.5" r="1" fill="#263238"/><circle cx="14" cy="15.5" r="1" fill="#263238"/>',
    '🧒': '<circle cx="12" cy="12.5" r="6.5" fill="#FFD8B4" stroke="#8D5524" stroke-width="1.4"/><path d="M5.5 11.5c.5-4 3-6 6.5-6s6 2 6.5 6c-2-1.5-4.5-2-6.5-2s-4.5.5-6.5 2z" fill="#5D4037"/><circle cx="9.8" cy="12.5" r="1" fill="#1E2D3D"/><circle cx="14.2" cy="12.5" r="1" fill="#1E2D3D"/><path d="M10 15.2q2 1.8 4 0" fill="none" stroke="#8D5524" stroke-width="1.4" stroke-linecap="round"/>',

    // Missão
    '📖': I.historias,
    '📝': I.portugues,
    '🧮': I.matematica,
    '🎨': I.colorir,
    '🔁': I.revisao
  };

  const render = (corpo, tam) => {
    const s = tam || 28;
    return '<svg class="lb-icone" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + corpo + '</svg>';
  };

  return {
    svg(nome, tam) {
      return render(I[nome] || I.missao, tam);
    },
    figura(emoji, tam) {
      if (LB.figuras && LB.figuras.tem(emoji)) return LB.figuras.svg(emoji, tam);
      return F[emoji] ? render(F[emoji], tam) : emoji;
    }
  };
})();
