// Figuras em camadas (pessoas, expressões e partes do corpo em 64×64 no padrão da capivara) registradas em LB.figuras.
(function () {
  'use strict';
  const M = LB.figurasMoldes;
  const g = s => '<g filter="url(#lb-contorno)">' + s + '</g>';

  LB.figuras.registrar({
    '🧍': M.sombra(32, 57, 10, 2.8) + g('<circle cx="32" cy="15" r="5.5" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.4"/><path d="M25,23 H39 L41,38 H36 V54 H28 V38 H23 Z" fill="url(#lb-az)" stroke="#1565C0" stroke-width="1.5" stroke-linejoin="round"/>'),
    '🙋': M.sombra(32, 57, 10, 2.8) + g('<circle cx="32" cy="18" r="5.5" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.4"/><path d="M25,26 H39 V54 H25 Z" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.4"/><path d="M39,29 L48,13" stroke="url(#lb-pl)" stroke-width="4.5" stroke-linecap="round"/>'),
    '🚣': g('<path d="M10,43 C20,51 44,51 54,43 Z" fill="url(#lb-mr)" stroke="#4E342E" stroke-width="1.5"/><circle cx="32" cy="24" r="5" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.3"/><line x1="20" y1="31" x2="45" y2="52" stroke="#8D5524" stroke-width="3" stroke-linecap="round"/>'),
    '🚴': g('<circle cx="17" cy="43" r="8" fill="none" stroke="#37474F" stroke-width="3.2"/><circle cx="47" cy="43" r="8" fill="none" stroke="#37474F" stroke-width="3.2"/><circle cx="33" cy="17" r="4.5" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.3"/><path d="M17,43 L29,29 H41 L47,43 M33,22 L28,33" fill="none" stroke="#2563C9" stroke-width="3.2" stroke-linecap="round"/>'),
    '🏊': g('<path d="M8,43 Q16,39 24,43 Q32,47 40,43 Q48,39 56,43" fill="none" stroke="url(#lb-az)" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="26" r="5.5" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.3"/><path d="M18,35 L30,27 L41,35" fill="none" stroke="#D9661C" stroke-width="4" stroke-linecap="round"/>'),
    '👄': M.forma('M13,32 C19,24 27,24 32,29 C37,24 45,24 51,32 C45,43 37,46 32,46 C27,46 19,43 13,32 Z', 'url(#lb-vm)', '#B71C1C', 1.7),
    '💋': M.forma('M14,32 C20,23 28,24 32,29 C36,24 44,23 50,32 C44,43 36,46 32,46 C28,46 20,43 14,32 Z', 'url(#lb-rs)', '#AD1457', 1.5),
    '💪': M.forma('M19,45 C19,35 27,27 37,27 C43,27 45,31 43,35 C37,35 35,37 35,41 C40,41 45,45 45,51 H19 Z', 'url(#lb-pl)', '#8D5524', 1.7),
    '👏': g('<path d="M19,37 L29,21 L37,27 L29,43 Z" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.6" stroke-linejoin="round"/><path d="M32,40 L43,24 L51,29 L43,45 Z" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.6" stroke-linejoin="round"/>'),
    '🖐': M.sombra(32, 56, 15, 3) + M.forma('M18,34 V21 A2.5,2.5 0 0 1 23,21 V30 V15 A2.5,2.5 0 0 1 28,15 V29 V13 A2.5,2.5 0 0 1 33,13 V29 V16 A2.5,2.5 0 0 1 38,16 V34 L43,29 A2.5,2.5 0 0 1 47,33 L39,47 C36,52 24,53 20,46 C18,42 18,38 18,34 Z', 'url(#lb-pl)', '#8D5524', 1.6),
    '✋': M.sombra(32, 56, 15, 3) + M.forma('M18,34 V21 A2.5,2.5 0 0 1 23,21 V30 V15 A2.5,2.5 0 0 1 28,15 V29 V13 A2.5,2.5 0 0 1 33,13 V29 V16 A2.5,2.5 0 0 1 38,16 V34 L43,29 A2.5,2.5 0 0 1 47,33 L39,47 C36,52 24,53 20,46 C18,42 18,38 18,34 Z', 'url(#lb-pl)', '#8D5524', 1.6),
    '👊': M.sombra(32, 52, 16, 3) + M.forma('M17,28 A7,7 0 0 1 24,21 H42 A7,7 0 0 1 49,28 V39 A9,9 0 0 1 40,48 H24 A7,7 0 0 1 17,41 Z', 'url(#lb-pl)', '#8D5524', 1.6),
    '🤙': M.forma('M18,30 L12,24 A2.5,2.5 0 0 1 16,20 L24,26 H38 V44 L48,48 A2.5,2.5 0 0 1 46,53 L34,49 H22 Z', 'url(#lb-pl)', '#8D5524', 1.5),
    '💅': M.forma('M20,52 V24 A6,6 0 0 1 32,24 V52 Z', 'url(#lb-pl)', '#8D5524', 1.5) + '<rect x="22" y="19" width="8" height="9" rx="3" fill="url(#lb-rs)"/>',
    '🦶': M.sombra(32, 55, 16, 3) + M.forma('M22,16 C22,12 27,12 29,15 L36,34 C39,41 37,51 29,51 C22,51 19,44 21,36 Z', 'url(#lb-pl)', '#8D5524', 1.6) + '<circle cx="24" cy="14" r="2.2" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.2"/><circle cx="30" cy="15" r="2" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.2"/>',
    '🦵': M.forma('M24,11 H37 L35,44 L47,49 A4,4 0 0 1 44,55 L26,52 Z', 'url(#lb-pl)', '#8D5524', 1.6),
    '👂': M.forma('M24,20 C24,12 40,12 42,24 C44,34 36,38 35,44 C34,50 26,52 24,46', 'url(#lb-pl)', '#8D5524', 1.8),
    '👁': g('<path d="M10,32 C17,20 47,20 54,32 C47,44 17,44 10,32 Z" fill="#FFF" stroke="#37474F" stroke-width="1.8"/>') + M.olho(32, 32, 8.5),
    '🏃': g('<circle cx="35" cy="16" r="5.5" fill="url(#lb-az)"/><path d="M32,24 L24,37 L32,43 L29,54 M32,24 L43,29 L48,24 M32,37 L43,48" fill="none" stroke="#2563C9" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'),
  }, '0 0 64 64');
})();
