// Figuras em camadas (animais em 64×64 no padrão da capivara) registradas em LB.figuras.
(function () {
  'use strict';
  const M = LB.figurasMoldes;
  const V = '<path d="', Z = ' Z"/>';
  const cor = (d, fill, borda) => V + d + '" fill="' + fill + '" stroke="' + (borda || '#6E4632') + '" stroke-width="1.8" stroke-linejoin="round"/>'
    + V + d + '" fill="url(#lb-vol)"/>' + V + d + '" fill="url(#lb-luz)"/>';

  LB.figuras.registrar({
    '🐶': M.bichoRedondo({ cor: 'url(#lb-pl)', borda: '#7A4632', orelhas: 'caida', orelhaCor: 'url(#lb-mr)', orelhaFrente: true, mancha: '<ellipse cx="22" cy="28" rx="7.5" ry="6.5" fill="url(#lb-mr)" opacity=".75"/>', focinho: 'sino', focinhoCor: 'url(#lb-cr)', nariz: 'oval', boca: 'gato', olhoDx: 9.5 }),
    '🐕': M.sombra(32, 56, 20, 3.5) + '<path d="M13,34 C7,30 7,24 11,22" fill="none" stroke="#8D5524" stroke-width="4" stroke-linecap="round"/><path d="M21,42 V54 M27,42 V54 M38,42 V54 M44,42 V54" stroke="#8D5524" stroke-width="4.4" stroke-linecap="round"/>'
      + cor('M14,33 C14,25 22,22 33,22 C43,22 48,27 48,35 C48,43 41,45 31,45 C20,45 14,41 14,33 Z', 'url(#lb-mr)')
      + cor('M36,15 C42,10 51,12 53,20 C54,26 49,31 42,31 C36,31 33,23 36,15 Z', 'url(#lb-mr)')
      + '<ellipse cx="38" cy="20" rx="3.2" ry="6" transform="rotate(14 38 20)" fill="#6D4C41" stroke="#4E342E" stroke-width="1.3"/>'
      + M.olho(46, 19, 2.7) + '<circle cx="52.5" cy="21" r="2.2" fill="#3E1E17"/>',
    '🐱': M.bichoRedondo({ cor: 'url(#lb-lr)', borda: '#A84314', orelhas: 'gato', orelhaDentro: '#FFB8D2', mancha: '<path d="M29,13 V19 M25,14 L27,19 M39,14 L37,19" stroke="#B84B12" stroke-width="1.8" stroke-linecap="round"/>', focinho: 'oval', focinhoCor: 'url(#lb-cr)', nariz: 'triangulo', narizCor: '#EC407A', boca: 'bigode' }),
    '🐰': M.bichoRedondo({ cor: 'url(#lb-cr)', borda: '#8C7B70', orelhas: 'coelho', orelhaDentro: '#F8BBD0', focinho: 'oval', focinhoCor: '#FFF', nariz: 'triangulo', narizCor: '#F48FB1', boca: 'bigode', bochechaCor: '#F8BBD0' }),
    '🐭': M.bichoRedondo({ cor: 'url(#lb-cz)', borda: '#546E7A', orelhas: 'rato', orelhaDentro: '#F8BBD0', focinho: 'oval', focinhoCor: '#FFF', nariz: 'oval', narizCor: '#EC407A', boca: 'bigode', bochechaCor: '#F8BBD0' }),
    '🐸': M.bichoRedondo({ cor: 'url(#lb-vd)', borda: '#1B5E20', formaCabeca: 'sapo', orelhas: 'sapo', olhoY: 18, olhoDx: 12, olhoR: 4.5, iris: '#388E3C', bochechaY: 36, bochechaDx: 15, focinho: 'nenhum', nariz: 'porco', narizY: 31, boca: 'sorriso', mancha: '<ellipse cx="32" cy="44" rx="14" ry="7" fill="#DCEDC8" opacity=".8"/>' }),
    '🐻': M.bichoRedondo({ cor: 'url(#lb-mr)', borda: '#5D3A29', orelhas: 'redonda', orelhaDentro: '#E8B89A', focinho: 'sino', focinhoCor: 'url(#lb-pl)', nariz: 'oval', boca: 'gato' }),
    '🦁': M.bichoRedondo({ cor: 'url(#lb-am)', borda: '#8D5524', juba: '<circle cx="32" cy="32" r="26" fill="url(#lb-lr)" stroke="#8D5524" stroke-width="1.8" stroke-dasharray="6.5 2.5"/>', orelhas: 'redonda', orelhaCor: 'url(#lb-am)', orelhaDentro: '#E8B89A', focinho: 'sino', focinhoCor: 'url(#lb-cr)', nariz: 'triangulo', narizCor: '#5D3A29', boca: 'gato' }),
    '🐒': M.bichoRedondo({ cor: 'url(#lb-mr)', borda: '#5D3A29', orelhas: 'redonda', orelhaCor: 'url(#lb-pl)', orelhaDentro: '#E09F73', mancha: '<path d="M18,27 C18,19 25,18 32,22 C39,18 46,19 46,27 C47,38 41,49 32,49 C23,49 17,38 18,27 Z" fill="url(#lb-pl)"/>', focinho: 'oval', focinhoCor: 'url(#lb-pl)', nariz: 'porco', narizY: 36, boca: 'sorriso' }),
    '🐺': M.bichoRedondo({ cor: 'url(#lb-cz)', borda: '#37474F', orelhas: 'gato', orelhaDentro: '#CFD8DC', mancha: '<path d="M14,34 C19,31 27,32 32,37 C37,32 45,31 50,34 C47,46 39,51 32,52 C25,51 17,46 14,34 Z" fill="#FFF" opacity=".85"/>', focinho: 'oval', focinhoCor: '#FFF', nariz: 'triangulo', boca: 'gato', iris: '#546E7A' }),
    '🦊': M.bichoRedondo({ cor: 'url(#lb-lr)', borda: '#A84314', formaCabeca: 'raposa', orelhas: 'gato', orelhaDentro: '#FFE0B2', mancha: '<path d="M11,33 C17,31 26,33 32,40 C38,33 47,31 53,33 C50,43 40,51 32,53 C24,51 14,43 11,33 Z" fill="#FFF"/>', focinho: 'nenhum', nariz: 'oval', narizY: 43, boca: 'gato' }),
    '🐄': M.bichoRedondo({ cor: 'url(#lb-cr)', borda: '#455A64', orelhas: 'chifre', orelhaCor: '#FFF', mancha: '<ellipse cx="21" cy="22" rx="6" ry="5" fill="#455A64" opacity=".85"/><circle cx="44" cy="27" r="4.5" fill="#455A64" opacity=".8"/>', focinho: 'largo', focinhoCor: '#F8BBD0', focinhoY: 41, nariz: 'porco', narizY: 40, boca: 'sorriso', olhoY: 28 }),
    '🐐': M.bichoRedondo({ cor: 'url(#lb-cr)', borda: '#6D4C41', orelhas: 'chifre', orelhaCor: 'url(#lb-cr)', focinho: 'oval', focinhoCor: '#FFF', nariz: 'porco', boca: 'sorriso', extra: '<path d="M29,51 L32,57 L35,51 Z" fill="url(#lb-cr)" stroke="#6D4C41" stroke-width="1.3"/>' }),
    '🐑': M.bichoRedondo({ cor: 'url(#lb-mr)', borda: '#5D4037', juba: '<circle cx="32" cy="31" r="24" fill="url(#lb-cr)" stroke="#90A4AE" stroke-width="2" stroke-dasharray="6 2.5"/>', orelhas: 'caida', orelhaCor: '#5D4037', orelhaFrente: true, focinho: 'nenhum', nariz: 'triangulo', narizCor: '#F48FB1', narizY: 37, boca: 'gato', olhoY: 28 }),
    '🐗': M.bichoRedondo({ cor: 'url(#lb-mr)', borda: '#4E342E', orelhas: 'gato', orelhaDentro: '#A1887F', focinho: 'largo', focinhoCor: 'url(#lb-pl)', focinhoY: 40, nariz: 'porco', narizY: 39, boca: 'nenhuma', extra: '<path d="M20,42 C16,38 16,33 19,31 C20,35 21,38 23,40 Z M44,42 C48,38 48,33 45,31 C44,35 43,38 41,40 Z" fill="#FFFDF5" stroke="#6D4C41" stroke-width="1.3"/>' }),
    '🐔': M.ave({ cor: 'url(#lb-cr)', borda: '#78909C', atras: '<path d="M24,14 C24,7 30,6 32,10 C34,6 40,7 40,14 Z" fill="url(#lb-vm)" stroke="#B71C1C" stroke-width="1.5"/>', asaCor: '#ECEFF1', frente: '<ellipse cx="32" cy="39" rx="3" ry="4" fill="url(#lb-vm)"/>' }),
    '🐦': M.ave({ cor: 'url(#lb-az)', borda: '#1565C0', barriga: 'url(#lb-vd2)', asaCor: '#64B5F6', atras: '<path d="M27,13 C29,7 34,7 35,13" fill="url(#lb-az)" stroke="#1565C0" stroke-width="1.4"/>' }),
    '🦆': M.ave({ cor: 'url(#lb-mr)', borda: '#4E342E', atras: '<circle cx="32" cy="21" r="11" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.6"/>', barriga: 'url(#lb-pl)', asaCor: '#8D6E63', bico: '<ellipse cx="32" cy="31" rx="6.5" ry="3.2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.3"/>' }),
    '🦢': M.ave({ cor: 'url(#lb-pp)', borda: '#78909C', asaCor: '#FFF', bico: '<polygon points="28,28 36,28 32,34" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.2"/>', frente: '<path d="M25,29 C28,26 36,26 39,29" fill="none" stroke="#263238" stroke-width="1.8" stroke-linecap="round"/>' }),
    '🦅': M.ave({ cor: 'url(#lb-mr)', borda: '#4E342E', asaCor: '#6D4C41', frente: '<path d="M20,24 C20,14 44,14 44,24 C38,26 26,26 20,24 Z" fill="#FFF" stroke="#4E342E" stroke-width="1.4"/>' + M.olhos(8, 22, 3.3, '#C67C00') + '<path d="M29,26 L35,26 L32,33 Z" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.2"/>', olhos: ' ', bico: ' ' }),
    '🦉': M.ave({ cor: 'url(#lb-mr)', borda: '#4E342E', barriga: 'url(#lb-pl)', asaCor: '#795548', olhos: '<circle cx="24" cy="25" r="7" fill="#FFF" stroke="#4E342E" stroke-width="1.5"/><circle cx="40" cy="25" r="7" fill="#FFF" stroke="#4E342E" stroke-width="1.5"/>' + M.olhos(8, 25, 4, '#C67C00'), bico: '<polygon points="29.5,29 34.5,29 32,34" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.2"/>' }),
    '🐧': M.ave({ cor: 'url(#lb-es)', borda: '#1E2D3D', barriga: '#FFF', asaCor: '#37474F', bico: '<polygon points="28.5,29 35.5,29 32,34.5" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.2"/>', frente: M.bochechas(10, 31, '#F48FB1') }),
    '🦜': M.ave({ cor: 'url(#lb-vm)', borda: '#B71C1C', asaCor: 'url(#lb-az)', barriga: 'url(#lb-vd)', bico: '<path d="M28,28 C33,26 37,29 35,35 C32,34 29,33 28,28 Z" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.3"/>' }),
    '🦚': M.ave({ cor: 'url(#lb-az)', borda: '#0D47A1', atras: '<circle cx="32" cy="28" r="24" fill="url(#lb-vd)" stroke="#00695C" stroke-width="1.8" stroke-dasharray="5 2.5"/>', asaCor: 'url(#lb-vr)' }),
    '🦩': M.ave({ cor: 'url(#lb-rs)', borda: '#AD1457', asaCor: '#F48FB1', bico: '<path d="M29,28 L36,28 L34,35 L29,32 Z" fill="#37474F" stroke="#1E2D3D" stroke-width="1.2"/>' }),
    '🐟': M.sombra(32, 54, 18, 3.5) + '<path d="M43,32 L57,21 L54,32 L57,43 Z" fill="url(#lb-az)" stroke="#0277BD" stroke-width="1.6" stroke-linejoin="round"/>'
      + cor('M10,32 C10,21 21,16 32,17 C41,18 47,25 47,32 C47,39 41,46 32,47 C21,48 10,43 10,32 Z', 'url(#lb-az)', '#0277BD')
      + '<path d="M29,25 C34,27 34,37 29,39" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity=".55"/>' + M.olho(20, 29, 3.6, '#1565C0') + M.brilho(27, 22, 5, 2, -10),
    '🐠': M.sombra(32, 54, 18, 3.5) + '<path d="M43,32 L56,21 L53,32 L56,43 Z" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/>'
      + cor('M10,32 C10,21 21,16 32,17 C41,18 47,25 47,32 C47,39 41,46 32,47 C21,48 10,43 10,32 Z', 'url(#lb-lr)', '#C2410C')
      + '<path d="M26,18 V46 M36,19 V45" stroke="#FFF" stroke-width="3.6" opacity=".85"/>' + M.olho(19, 29, 3.5, '#D84315'),
    '🐬': M.sombra(32, 55, 20, 3.5) + cor('M10,42 C13,22 28,13 44,18 C51,21 55,28 54,35 C49,33 45,32 40,34 C32,37 24,45 14,48 Z', 'url(#lb-az)', '#0277BD')
      + '<path d="M26,18 L31,9 L36,17 Z" fill="url(#lb-az)" stroke="#0277BD" stroke-width="1.5" stroke-linejoin="round"/>' + M.olho(43, 25, 2.8, '#0277BD'),
    '🐋': M.sombra(32, 55, 21, 3.5) + '<path d="M47,36 L57,26 L55,36 L57,44 Z" fill="url(#lb-az)" stroke="#1565C0" stroke-width="1.6" stroke-linejoin="round"/>'
      + cor('M9,35 C9,22 19,16 32,16 C43,16 50,24 50,35 L50,43 C50,46 47,48 42,48 L15,48 C11,48 9,44 9,35 Z', 'url(#lb-az)', '#1565C0')
      + '<path d="M12,42 Q30,38 48,43 L48,46 C48,48 44,48 16,48 Z" fill="url(#lb-vd2)"/>' + M.olho(20, 32, 3.2, '#1565C0')
      + '<path d="M26,15 C26,9 21,8 19,11 M28,15 C28,9 33,8 35,11" fill="none" stroke="#64B5F6" stroke-width="2" stroke-linecap="round"/>',
    '🦈': M.sombra(32, 55, 20, 3.5) + '<path d="M26,26 L32,11 L39,26 Z" fill="url(#lb-cz)" stroke="#37474F" stroke-width="1.6" stroke-linejoin="round"/>'
      + cor('M8,36 C16,24 31,22 47,29 L56,22 L54,35 L56,46 L46,40 C33,45 19,44 8,36 Z', 'url(#lb-cz)', '#37474F')
      + '<path d="M12,38 Q28,36 42,39" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"/>' + M.olho(20, 32, 2.7, '#37474F'),
    '🦭': M.sombra(32, 55, 20, 3.5) + cor('M12,41 C12,31 21,28 34,29 C46,30 53,36 53,43 C53,48 44,50 32,50 C19,50 12,47 12,41 Z', 'url(#lb-cz)', '#455A64')
      + cor('M21,17 C29,17 34,23 34,31 C34,37 28,40 21,40 C14,40 10,36 10,29 C10,22 14,17 21,17 Z', 'url(#lb-cz)', '#455A64')
      + M.olho(18, 26, 3, '#37474F') + '<ellipse cx="23" cy="31" rx="2.5" ry="1.8" fill="#37474F"/>',
    '🐢': M.sombra(32, 54, 21, 3.5) + '<path d="M16,42 L15,51 M39,42 L40,51" stroke="#2E7D32" stroke-width="5.5" stroke-linecap="round"/>'
      + cor('M44,33 C49,30 55,32 56,37 C56,41 51,44 45,42 Z', 'url(#lb-vd)', '#1B5E20')
      + cor('M10,41 C10,24 21,17 31,17 C41,17 48,25 48,41 Z', 'url(#lb-vd)', '#1B5E20')
      + '<path d="M16,35 Q29,23 42,35" fill="none" stroke="#1B5E20" stroke-width="1.6" opacity=".45"/>' + M.olho(51, 35, 2.2, '#1B5E20'),
    '🐊': M.sombra(32, 52, 22, 3.5) + cor('M8,33 C8,27 16,25 28,25 L48,25 C54,25 57,29 57,34 C57,39 53,42 46,42 L14,42 C10,42 8,38 8,33 Z', 'url(#lb-vd)', '#1B5E20')
      + '<circle cx="42" cy="23" r="4.5" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.5"/>' + M.olho(42, 23, 2.4, '#1B5E20') + '<path d="M12,35 H38" stroke="#FFF" stroke-width="2.5" stroke-dasharray="3 3"/>',
    '🦕': M.sombra(32, 56, 20, 3.5) + cor('M11,45 C11,34 21,29 33,29 L36,29 L36,15 C36,10 43,9 46,12 C49,15 47,20 42,20 L42,31 C49,33 52,39 52,45 L46,45 L46,52 L40,52 L40,45 L24,45 L24,52 L18,52 L18,45 Z', 'url(#lb-vd)', '#2E7D32') + M.olho(43, 14, 2.2, '#1B5E20'),
    '🐍': M.sombra(32, 54, 18, 3.5) + '<path d="M14,48 C14,36 48,40 48,28 C48,18 24,22 24,14" fill="none" stroke="#2E7D32" stroke-width="10" stroke-linecap="round"/><path d="M14,48 C14,36 48,40 48,28 C48,18 24,22 24,14" fill="none" stroke="url(#lb-vd)" stroke-width="7" stroke-linecap="round"/>'
      + '<circle cx="24" cy="14" r="6" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.5"/>' + M.olho(22, 13, 2.1, '#1B5E20') + '<path d="M17,15 L12,17" stroke="#EF5350" stroke-width="1.5" stroke-linecap="round"/>',
    '🐌': M.sombra(32, 53, 20, 3.5) + '<path d="M11,46 H49 C52,46 53,42 50,40 L16,40 C12,40 10,43 11,46 Z" fill="url(#lb-pl)" stroke="#8D6E63" stroke-width="1.5"/>'
      + '<circle cx="35" cy="29" r="14" fill="url(#lb-lr)" stroke="#8D5524" stroke-width="1.8"/><path d="M35,29 A5,5 0 1 1 40,24" fill="none" stroke="#8D5524" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M15,40 L12,31 M19,40 L18,31" stroke="#8D6E63" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="30" r="2" fill="#3E1E17"/><circle cx="18" cy="30" r="2" fill="#3E1E17"/>',
    '🐴': M.sombra(32, 56, 17, 3.5) + cor('M18,50 V24 C18,14 27,10 38,13 L48,25 C50,28 47,33 42,33 L37,32 V50 Z', 'url(#lb-mr)') + '<path d="M18,22 L14,34 L18,38" fill="#4E342E"/>' + M.olho(35, 20, 2.8),
    '🐘': M.sombra(32, 55, 20, 3.5) + cor('M12,24 C12,15 22,12 33,12 C44,12 50,18 50,28 L50,46 L42,46 L42,39 L26,39 L26,46 L18,46 L18,34 C14,32 12,28 12,24 Z', 'url(#lb-cz)', '#546E7A')
      + '<path d="M48,29 C55,29 57,38 52,45" fill="none" stroke="#90A4AE" stroke-width="6.5" stroke-linecap="round"/><ellipse cx="24" cy="26" rx="7.5" ry="10.5" fill="url(#lb-cz)" stroke="#546E7A" stroke-width="1.5"/>' + M.olho(38, 22, 2.7, '#455A64'),
    '🦒': M.sombra(32, 57, 13, 3) + '<rect x="27" y="18" width="10" height="36" rx="5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.6"/>'
      + '<ellipse cx="32" cy="17" rx="8.5" ry="6.5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.6"/><path d="M28,11 L26,6 M36,11 L38,6" stroke="#8D5524" stroke-width="2" stroke-linecap="round"/>'
      + '<circle cx="31" cy="31" r="2.5" fill="#8D5524"/><circle cx="33" cy="43" r="2.5" fill="#8D5524"/>' + M.olhos(4, 16, 2.2, '#5D4037'),
    '🦓': M.bichoRedondo({ cor: '#FFF', borda: '#263238', orelhas: 'gato', orelhaDentro: '#CFD8DC', mancha: '<path d="M22,15 L27,26 M32,12 V24 M42,15 L37,26" stroke="#263238" stroke-width="3" stroke-linecap="round"/>', focinho: 'largo', focinhoCor: '#455A64', focinhoY: 41, nariz: 'porco', narizY: 40, boca: 'sorriso' }),
    '🦙': M.bichoRedondo({ cor: 'url(#lb-cr)', borda: '#8D6E63', orelhas: 'coelho', orelhaDentro: '#F8BBD0', focinho: 'sino', focinhoCor: '#FFF', nariz: 'triangulo', narizCor: '#EC407A', boca: 'gato' }),
    '🦔': M.sombra(32, 53, 21, 3.5) + '<path d="M10,43 C10,23 22,16 34,16 C46,16 53,25 53,43 Z" fill="url(#lb-mr)" stroke="#4E342E" stroke-width="1.8" stroke-dasharray="5 2.2"/>'
      + '<ellipse cx="44" cy="39" rx="10" ry="7.5" fill="url(#lb-pl)" stroke="#6D4C41" stroke-width="1.5"/>' + M.olho(45, 36, 2.5) + '<circle cx="53" cy="39" r="2" fill="#3E1E17"/>',
    '🐿': M.sombra(32, 55, 19, 3.5) + cor('M36,48 C50,48 56,31 48,18 C42,16 37,22 36,34 Z', 'url(#lb-lr)', '#A84314')
      + cor('M14,34 C14,22 22,17 30,17 C37,17 41,24 41,34 C41,44 35,49 27,49 C19,49 14,43 14,34 Z', 'url(#lb-mr)') + M.olho(23, 27, 2.8) + M.bochechas(8, 34),
    '🐪': M.sombra(32, 56, 21, 3.5) + cor('M11,43 C13,29 21,21 28,27 C34,21 43,27 44,41 L44,52 L38,52 L38,44 L20,44 L20,52 L13,52 Z', 'url(#lb-lr)', '#8D5524')
      + '<path d="M43,32 L51,18 H56" fill="none" stroke="#C26A25" stroke-width="5.5" stroke-linecap="round"/>' + M.olho(52, 18, 2),
    '🐫': M.sombra(32, 56, 21, 3.5) + cor('M10,43 C11,28 19,20 24,28 C29,19 37,20 42,29 L44,43 L44,52 L38,52 L38,44 L20,44 L20,52 L13,52 Z', 'url(#lb-lr)', '#8D5524')
      + '<path d="M43,32 L51,18 H56" fill="none" stroke="#C26A25" stroke-width="5.5" stroke-linecap="round"/>' + M.olho(52, 18, 2),
    '🐙': M.sombra(32, 56, 18, 3.5) + '<path d="M16,38 C12,45 14,52 18,54 M25,40 V55 M39,40 V55 M48,38 C52,45 50,52 46,54" fill="none" stroke="#EC407A" stroke-width="5" stroke-linecap="round"/>'
      + cor('M32,12 C43,12 50,20 50,30 C50,39 42,43 32,43 C22,43 14,39 14,30 C14,20 21,12 32,12 Z', 'url(#lb-rs)', '#AD1457') + M.olhos(7.5, 28, 3.8, '#AD1457') + M.bochechas(12, 34, '#FF80AB'),
    '🦀': M.sombra(32, 54, 20, 3.5) + '<path d="M18,28 L10,18 M46,28 L54,18 M17,41 L10,48 M47,41 L54,48" stroke="#C62828" stroke-width="3.5" stroke-linecap="round"/>'
      + cor('M14,36 C14,25 22,22 32,22 C42,22 50,25 50,36 C50,44 42,47 32,47 C22,47 14,44 14,36 Z', 'url(#lb-vm)', '#B71C1C') + M.olhos(8, 25, 3.3, '#B71C1C'),
    '🦐': '<path d="M16,34 C16,20 30,14 44,20 C52,24 54,34 48,42 C41,49 28,46 24,38" fill="none" stroke="#FF7043" stroke-width="9" stroke-linecap="round"/>' + M.olho(22, 26, 2.5, '#C2410C'),
    '🐚': M.sombra(32, 53, 18, 3.5) + cor('M12,44 C12,24 22,15 32,15 C42,15 52,24 52,44 L32,51 Z', 'url(#lb-pp)', '#C26A25') + '<path d="M32,16 V50 M22,20 L27,48 M42,20 L37,48" stroke="#D9661C" stroke-width="1.6" opacity=".55"/>',
    '🐜': M.sombra(32, 53, 19, 3.5) + '<path d="M24,39 L16,50 M32,37 V51 M40,35 L48,48" stroke="#263238" stroke-width="2.6" stroke-linecap="round"/>'
      + '<circle cx="19" cy="39" r="7" fill="url(#lb-es)"/><circle cx="32" cy="34" r="6" fill="url(#lb-es)"/><circle cx="44" cy="26" r="7.5" fill="url(#lb-es)"/>' + M.olho(46, 24, 2.5, '#37474F'),
    '🐝': M.sombra(32, 53, 18, 3.5) + '<ellipse cx="26" cy="19" rx="7" ry="4.5" fill="url(#lb-vd2)" stroke="#78909C" stroke-width="1.4"/><ellipse cx="38" cy="19" rx="7" ry="4.5" fill="url(#lb-vd2)" stroke="#78909C" stroke-width="1.4"/>'
      + cor('M14,35 C14,25 22,22 32,22 C42,22 50,25 50,35 C50,43 42,46 32,46 C22,46 14,43 14,35 Z', 'url(#lb-am)', '#4E342E')
      + '<path d="M26,23 V45 M36,23 V45" stroke="#3E2723" stroke-width="4.5"/>' + M.olho(19, 32, 3),
    '🐞': M.sombra(32, 54, 18, 3.5) + cor('M15,36 C15,23 22,17 32,17 C42,17 49,23 49,36 C49,47 41,51 32,51 C23,51 15,47 15,36 Z', 'url(#lb-vm)', '#263238')
      + '<path d="M21,21 C24,14 40,14 43,21 Z" fill="#263238"/><line x1="32" y1="21" x2="32" y2="51" stroke="#263238" stroke-width="2.2"/>'
      + '<circle cx="24" cy="31" r="2.8" fill="#263238"/><circle cx="40" cy="31" r="2.8" fill="#263238"/><circle cx="25" cy="42" r="2.6" fill="#263238"/><circle cx="39" cy="42" r="2.6" fill="#263238"/>',
    '🦋': M.sombra(32, 54, 17, 3) + '<ellipse cx="20" cy="24" rx="12" ry="10" fill="url(#lb-az)" stroke="#1565C0" stroke-width="1.6"/><ellipse cx="44" cy="24" rx="12" ry="10" fill="url(#lb-az)" stroke="#1565C0" stroke-width="1.6"/>'
      + '<ellipse cx="21" cy="41" rx="9" ry="7.5" fill="url(#lb-vd2)" stroke="#1565C0" stroke-width="1.5"/><ellipse cx="43" cy="41" rx="9" ry="7.5" fill="url(#lb-vd2)" stroke="#1565C0" stroke-width="1.5"/>'
      + '<rect x="29.5" y="18" width="5" height="30" rx="2.5" fill="#37474F"/>',
    '🕷': M.sombra(32, 53, 18, 3) + '<path d="M22,28 L9,19 M21,34 H8 M22,40 L10,49 M42,28 L55,19 M43,34 H56 M42,40 L54,49" stroke="#263238" stroke-width="2.8" stroke-linecap="round"/>'
      + '<circle cx="32" cy="35" r="10.5" fill="url(#lb-es)" stroke="#1E2D3D" stroke-width="1.6"/>' + M.olhos(4, 33, 2.4, '#37474F'),
    '🦂': M.sombra(32, 54, 18, 3) + '<path d="M16,42 H38 C46,42 51,34 48,25 C46,19 39,18 36,22" fill="none" stroke="#8D5524" stroke-width="6.5" stroke-linecap="round"/>'
      + '<path d="M18,38 L10,28 M18,45 L11,51" stroke="#8D5524" stroke-width="3.5" stroke-linecap="round"/>',
    '🦗': M.sombra(32, 52, 19, 3) + '<path d="M36,33 L49,17 L55,36" fill="none" stroke="#2E7D32" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<ellipse cx="30" cy="36" rx="16" ry="7" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.6"/>' + M.olho(19, 34, 2.3, '#1B5E20'),
    '🦟': '<ellipse cx="29" cy="23" rx="8" ry="3.5" fill="url(#lb-cz)" stroke="#78909C" stroke-width="1.3"/><ellipse cx="32" cy="35" rx="12" ry="5" fill="url(#lb-es)"/>'
      + '<path d="M20,35 L10,38 M26,39 L20,51 M38,39 L44,51" stroke="#37474F" stroke-width="2.2" stroke-linecap="round"/>',
    '🪱': M.sombra(32, 51, 20, 3) + '<path d="M12,42 C18,30 27,44 33,34 C39,24 47,36 53,26" fill="none" stroke="#AD1457" stroke-width="10" stroke-linecap="round"/><path d="M12,42 C18,30 27,44 33,34 C39,24 47,36 53,26" fill="none" stroke="url(#lb-rs)" stroke-width="7.5" stroke-linecap="round"/>',
    '🐾': M.sombra(32, 53, 16, 3) + '<ellipse cx="32" cy="41" rx="10.5" ry="8.5" fill="url(#lb-mr)" stroke="#5D3A29" stroke-width="1.6"/>'
      + '<circle cx="19" cy="25" r="4.5" fill="url(#lb-mr)" stroke="#5D3A29" stroke-width="1.4"/><circle cx="32" cy="20" r="4.5" fill="url(#lb-mr)" stroke="#5D3A29" stroke-width="1.4"/><circle cx="45" cy="25" r="4.5" fill="url(#lb-mr)" stroke="#5D3A29" stroke-width="1.4"/>'
  }, '0 0 64 64');
})();
