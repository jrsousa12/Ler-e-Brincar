// Pacote de ícones vetoriais em camadas (estilo da capivara): LB.icones.svg(nome, tam) e LB.icones.figura(emoji, tam).
LB.icones = (function () {
  'use strict';
  const I = {
    inicio: '<path d="M4 11.5L12 4.5l8 7V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-5.5h-4v5.5H5.5A1.5 1.5 0 0 1 4 20z" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><rect x="10" y="16" width="4" height="5.5" rx=".8" fill="url(#lb-lr)"/><path d="M2.5 12L12 3.5 21.5 12" fill="none" stroke="url(#lb-lr)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    brincar: '<rect x="3" y="7" width="18" height="11" rx="5.5" fill="url(#lb-pp)" stroke="#D9661C" stroke-width="1.7"/><path d="M8.5 10.5v4M6.5 12.5h4" stroke="#D9661C" stroke-width="1.9" stroke-linecap="round"/><circle cx="15.3" cy="11.2" r="1.3" fill="url(#lb-az)"/><circle cx="17.6" cy="13.5" r="1.3" fill="url(#lb-vd)"/>',
    premios: '<path d="M7 5h10v5a5 5 0 0 1-10 0V5z" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 7H4.5a2 2 0 0 0 0 4H7M17 7h2.5a2 2 0 0 1 0 4H17" fill="none" stroke="#D48E00" stroke-width="1.7" stroke-linecap="round"/><path d="M12 15v4M8.5 19.5h7" stroke="#C67C00" stroke-width="2" stroke-linecap="round"/><ellipse cx="10.2" cy="8.2" rx="1.1" ry="2.2" fill="#FFF" opacity=".45"/>',
    ajustes: '<path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18" stroke="#5A6F87" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="url(#lb-cz)" stroke="#455A64" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="url(#lb-vd2)"/>',
    portugues: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v15.5H6.5A2.5 2.5 0 0 0 4 21z" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v15.5h5.5A2.5 2.5 0 0 1 20 21z" fill="url(#lb-pp)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 8.5h2.5M7 12h2.5M14.5 8.5H17M14.5 12H17" stroke="#3B8BF6" stroke-width="1.6" stroke-linecap="round"/>',
    matematica: '<rect x="4" y="4" width="7" height="7" rx="2" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.5"/><rect x="13" y="4" width="7" height="7" rx="2" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.5"/><rect x="4" y="13" width="7" height="7" rx="2" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.5"/><rect x="13" y="13" width="7" height="7" rx="2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.5"/><path d="M7.5 6v3M6 7.5h3M15 7.5h3M6.3 15.3l2.4 2.4M8.7 15.3l-2.4 2.4M15 16.5h3" stroke="#FFF" stroke-width="1.6" stroke-linecap="round"/>',
    missao: '<circle cx="12" cy="12" r="8.5" fill="url(#lb-pp)" stroke="#D9661C" stroke-width="1.7"/><circle cx="12" cy="12" r="5" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.3"/><circle cx="12" cy="12" r="2" fill="#FFF"/>',
    medalha: '<path d="M8 3.5l2 5h4l2-5" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="14.5" r="5.5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.7"/><path d="M12 11.8l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="#FFF" opacity=".85"/>',
    fogo: '<path d="M12.5 3.5c.5 3-2.5 4.5-2.5 7 0 1.4 1 2.5 2.2 2.5 1.5 0 2.3-1.3 2.3-3 2 1.5 3.5 4 3.5 6.5a6 6 0 1 1-12 0c0-3.5 2.5-7 6.5-13z" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 13.5c-1.2 1-1.8 2.2-1.8 3.3a2.3 2.3 0 0 0 4.6 0c0-1.3-1-2.3-2.8-3.3z" fill="url(#lb-am)"/>',
    caderno: '<rect x="5" y="4" width="14" height="16.5" rx="2.5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.7"/><path d="M8.5 4v16.5" stroke="#B45309" stroke-width="1.6"/><path d="M11.5 9h5M11.5 12.5h5" stroke="#FFF" stroke-width="1.7" stroke-linecap="round"/>',
    revisao: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.2L19 8.5M19.5 12a7.5 7.5 0 0 1-13 5.2L5 15.5" fill="none" stroke="url(#lb-az)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><polyline points="19,4.5 19,8.5 15,8.5" fill="none" stroke="#1D56B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="5,19.5 5,15.5 9,15.5" fill="none" stroke="#1D56B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    historias: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v15.5H6.5A2.5 2.5 0 0 0 4 21z" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M20 6.5A2.5 2.5 0 0 0 17.5 4H12v15.5h5.5A2.5 2.5 0 0 1 20 21z" fill="url(#lb-pp)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M7 9h2.5M14.5 9H17M14.5 12.5H17" stroke="#3B8BF6" stroke-width="1.6" stroke-linecap="round"/>',
    questoes: '<rect x="5" y="4.5" width="14" height="15.5" rx="2.5" fill="url(#lb-pp)" stroke="#2563C9" stroke-width="1.7"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke="#3B8BF6" stroke-width="1.7" stroke-linecap="round"/>',
    ordem: '<rect x="4" y="13" width="5" height="7" rx="1.5" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.4"/><rect x="9.5" y="9" width="5" height="11" rx="1.5" fill="url(#lb-rs)" stroke="#AD1457" stroke-width="1.4"/><rect x="15" y="5" width="5" height="15" rx="1.5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.4"/>',
    silabas: '<path d="M5 7h4a1.8 1.8 0 1 1 3.5 0H17v4.5a1.8 1.8 0 1 1 0 3.5V19H5V7z" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="9" cy="10.5" rx="1.5" ry=".8" fill="#FFF" opacity=".6"/>',
    som: '<path d="M5 10h3.5l4.5-4v12l-4.5-4H5z" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="#3B8BF6" stroke-width="1.8" stroke-linecap="round"/>',
    letras: '<rect x="4" y="6" width="16" height="12" rx="3" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7"/><path d="M8.5 15L10.5 9l2 6M9 13.2h3M14.5 10.5h2.3a1.2 1.2 0 0 1 0 2.4h-2.3v2.1h2.5a1.2 1.2 0 0 0 0-2.1" fill="none" stroke="#1D56B8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    rimas: '<path d="M9 17.5V7l9-2v10.5" fill="none" stroke="#2563C9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2.6" fill="url(#lb-rs)" stroke="#AD1457" stroke-width="1.5"/><circle cx="16" cy="15.5" r="2.6" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.5"/>',
    memoria: '<rect x="4" y="6" width="10" height="13" rx="2" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.6"/><rect x="10" y="4" width="10" height="13" rx="2" fill="url(#lb-pp)" stroke="#2563C9" stroke-width="1.6"/><path d="M15 8.5l.8 1.5 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3z" fill="url(#lb-am)"/>',
    ditado: '<path d="M5 19l1-4 9.5-9.5a2 2 0 0 1 2.8 2.8L8.8 17.8z" fill="url(#lb-am)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 7l3 3" stroke="#2563C9" stroke-width="1.7"/>',
    ortografia: '<path d="M4.5 13l4 4L19 6.5" fill="none" stroke="#22B35E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19.5h14" stroke="#2563C9" stroke-width="1.8" stroke-linecap="round"/>',
    frase: '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H10l-4 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5z" fill="url(#lb-vd2)" stroke="#2563C9" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.5 9h7M8.5 12h4.5" stroke="#2563C9" stroke-width="1.6" stroke-linecap="round"/>',
    pontuacao: '<path d="M8.5 8.5a3 3 0 0 1 5.6 1.3c0 1.8-2.6 2.2-2.6 4" fill="none" stroke="#2563C9" stroke-width="2.3" stroke-linecap="round"/><circle cx="11.5" cy="17.5" r="1.3" fill="url(#lb-az)"/><path d="M17.5 6v7.5" stroke="#C23B7A" stroke-width="2.3" stroke-linecap="round"/><circle cx="17.5" cy="17.5" r="1.3" fill="url(#lb-rs)"/>',
    trem: '<rect x="4" y="8" width="15" height="9" rx="2.5" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.6"/><path d="M7 8V5.5h3V8M14 8V5h3v3" stroke="#1D56B8" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="18.5" r="2.1" fill="url(#lb-es)"/><circle cx="16" cy="18.5" r="2.1" fill="url(#lb-es)"/>',
    reta: '<path d="M3 16h18" stroke="#1E2D3D" stroke-width="2" stroke-linecap="round"/><path d="M6 14v4M12 14v4M18 14v4" stroke="#1E2D3D" stroke-width="1.8" stroke-linecap="round"/><path d="M6 13c2-6 4-6 6 0M12 13c2-6 4-6 6 0" fill="none" stroke="#22B35E" stroke-width="2.1" stroke-linecap="round"/>',
    parimpar: '<circle cx="8" cy="12" r="4.2" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.6"/><circle cx="16" cy="12" r="4.2" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.6"/>',
    impar: '<circle cx="12" cy="12" r="4.6" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.6"/><path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2" stroke="#D9661C" stroke-width="1.8" stroke-linecap="round"/>',
    dourado: '<rect x="4" y="13" width="6" height="6" rx="1.2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.5"/><rect x="10" y="13" width="6" height="6" rx="1.2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.5"/><rect x="7" y="7" width="6" height="6" rx="1.2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.5"/><rect x="15" y="7" width="5" height="12" rx="1.2" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.5"/>',
    contas: '<path d="M7.5 6v6M4.5 9h6M14 15h6" stroke="#D9661C" stroke-width="2.2" stroke-linecap="round"/><path d="M14 7.5l5 3M19 7.5l-5 3" stroke="#2563C9" stroke-width="1.9" stroke-linecap="round"/>',
    pacote: '<rect x="4" y="8" width="16" height="12" rx="2.5" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.6"/><path d="M3.5 8h17M12 8v12M8.5 5.5c1.5 0 3.5 1 3.5 2.5H8.5a1.3 1.3 0 0 1 0-2.5zM15.5 5.5c-1.5 0-3.5 1-3.5 2.5h3.5a1.3 1.3 0 0 0 0-2.5z" fill="none" stroke="#FFF" stroke-width="1.5" stroke-linejoin="round"/>',
    metade: '<circle cx="12" cy="12" r="8" fill="url(#lb-am)" stroke="#C9772B" stroke-width="1.7"/><path d="M12 12V4a8 8 0 0 1 8 8z" fill="url(#lb-rs)" stroke="#3A2410" stroke-width="1.4"/>',
    mercado: '<path d="M4 6h2.5l2 9h9l2-6.5H7.2" fill="none" stroke="#D9661C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="18.5" r="1.7" fill="url(#lb-es)"/><circle cx="16.5" cy="18.5" r="1.7" fill="url(#lb-es)"/>',
    relogio: '<circle cx="12" cy="12" r="8.5" fill="url(#lb-pp)" stroke="#2563C9" stroke-width="1.8"/><path d="M12 7.5V12l3.2 2" fill="none" stroke="#D9661C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    regua: '<rect x="3.5" y="8" width="17" height="8" rx="2" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.7"/><path d="M7 8v3.5M10.5 8v2.5M14 8v3.5M17.5 8v2.5" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>',
    formas: '<polygon points="12,4 17.5,13 6.5,13" fill="url(#lb-rs)" stroke="#AD1457" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8" cy="16.5" r="3.5" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.5"/><rect x="13" y="13.5" width="6.5" height="6.5" rx="1.5" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.5"/>',
    grafico: '<path d="M4 19.5h16" stroke="#1E2D3D" stroke-width="1.8" stroke-linecap="round"/><rect x="5.5" y="12" width="3.5" height="7" rx="1" fill="url(#lb-az)"/><rect x="10.2" y="7" width="3.5" height="12" rx="1" fill="url(#lb-vd)"/><rect x="15" y="10" width="3.5" height="9" rx="1" fill="url(#lb-lr)"/>',
    selos: '<path d="M9 15l-1.5 5.5L12 18l4.5 2.5L15 15" fill="url(#lb-az)" stroke="#1D56B8" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="10" r="6" fill="url(#lb-am)" stroke="#C67C00" stroke-width="1.7"/>',
    jornada: '<path d="M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z" fill="url(#lb-vd)" stroke="#1B5E20" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 4.5v13M15 6.5v13" stroke="#FFF" stroke-width="1.4" opacity=".6"/>',
    album: '<rect x="5" y="4" width="14" height="16" rx="2.5" fill="url(#lb-lr)" stroke="#C2410C" stroke-width="1.7"/><path d="M12 8.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="url(#lb-am)"/>',
    cuidar: '<path d="M12 19.5s-6.5-4.3-6.5-9.2a3.8 3.8 0 0 1 6.5-2.6 3.8 3.8 0 0 1 6.5 2.6c0 4.9-6.5 9.2-6.5 9.2z" fill="url(#lb-rs)" stroke="#AD1457" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="9" cy="9.5" rx="1.1" ry=".7" fill="#FFF" opacity=".55"/>',
    colorir: '<path d="M12 4a8 8 0 1 0 0 16h1.5a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6H18a3 3 0 0 0 2-5.2A8 8 0 0 0 12 4z" fill="url(#lb-pp)" stroke="#C23B7A" stroke-width="1.7"/><circle cx="8.5" cy="10" r="1.4" fill="url(#lb-az)"/><circle cx="12" cy="8" r="1.4" fill="url(#lb-am)"/><circle cx="15.5" cy="10" r="1.4" fill="url(#lb-vd)"/>'
  };

  const F = {
    '📖': I.historias,
    '📝': I.portugues,
    '🧮': I.matematica,
    '🎨': I.colorir,
    '🔁': I.revisao,
    '✏️': I.ditado,
    '📒': I.caderno
  };

  const render = (corpo, tam) => {
    const s = tam || 28;
    const envolvido = '<g filter="url(#lb-contorno-24)">' + corpo + '</g>';
    const defs = LB.svgDefs ? LB.svgDefs.para(envolvido) : '';
    return '<svg class="lb-icone" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + defs + envolvido + '</svg>';
  };

  const WEBP = {
    '🍎': 'icones/figuras/maca.svg', '🍌': 'icones/figuras/banana.svg', '🍇': 'icones/figuras/uva.svg', '🍉': 'icones/figuras/melancia.svg',
    '🍓': 'icones/figuras/morango.svg', '🍍': 'icones/figuras/abacaxi.svg', '🍒': 'icones/figuras/cereja.svg', '🥕': 'icones/figuras/cenoura.svg',
    '🍞': 'icones/figuras/pao.svg', '🍦': 'icones/figuras/sorvete.svg', '🍪': 'icones/figuras/biscoito.svg', '🍫': 'icones/figuras/chocolate.svg',
    '🍬': 'icones/figuras/bala.svg', '🥛': 'icones/figuras/leite.svg', '🧁': 'icones/figuras/bolinho.svg', '🧃': 'icones/figuras/suco.svg',
    '🧢': 'icones/figuras/bone.svg', '🎀': 'icones/figuras/gravatinha.svg', '🕶': 'icones/figuras/oculos-escuros.svg', '👒': 'icones/figuras/chapeu-palha.svg',
    '🧣': 'icones/figuras/cachecol.svg', '👓': 'icones/figuras/oculos-redondos.svg', '🧦': 'icones/figuras/meia.svg', '👟': 'icones/figuras/tenis.svg',
    '🧤': 'icones/figuras/luva.svg', '⚽': 'icones/figuras/bola.svg', '🧸': 'icones/figuras/ursinho.svg', '🚗': 'icones/figuras/carrinho.svg',
    '🪁': 'icones/figuras/pipa.svg', '🎈': 'icones/figuras/balao.svg', '🌸': 'icones/figuras/flor-rosa.svg', '🌷': 'icones/figuras/tulipa.svg',
    '🌹': 'icones/figuras/rosa.svg', '🌻': 'icones/figuras/girassol.svg', '🌼': 'icones/figuras/margarida.svg', '🐞': 'icones/figuras/joaninha.svg',
    '🐟': 'icones/figuras/peixe.svg', '🐰': 'icones/figuras/coelho-bicho.svg', '🐱': 'icones/figuras/gato.svg', '🐶': 'icones/figuras/cachorro.svg',
    '🧒': 'icones/figuras/crianca.svg', '✏': 'icones/ui/ditado.svg', '📒': 'icones/ui/caderno.svg', '👑': 'icones/ui/coroa.svg', '🏅': 'icones/ui/medalha.svg',
    '☁': 'icones/figuras/nuvem.svg', '⛰': 'icones/figuras/montanha.svg', '⛱': 'icones/figuras/guarda-sol.svg', '❄': 'icones/figuras/floco.svg',
    '🌲': 'icones/figuras/pinheiro.svg', '🌳': 'icones/figuras/arvore.svg', '🌴': 'icones/figuras/palmeira.svg', '🌽': 'icones/figuras/milho.svg',
    '🍄': 'icones/figuras/cogumelo.svg', '🏖': 'icones/figuras/praia.svg', '🏞': 'icones/figuras/rio.svg', '🐄': 'icones/figuras/vaca.svg',
    '🐔': 'icones/figuras/galinha.svg', '🐚': 'icones/figuras/concha.svg', '🐸': 'icones/figuras/sapo.svg', '🦀': 'icones/figuras/caranguejo.svg',
    '🦅': 'icones/figuras/aguia.svg', '🦆': 'icones/figuras/pato.svg', '🦋': 'icones/figuras/borboleta.svg', '🪷': 'icones/figuras/lotus.svg',
    '⚖': 'icones/figuras/balanca.svg', '✂': 'icones/figuras/tesoura.svg', '✖': 'icones/figuras/multiplicacao.svg', '➗': 'icones/figuras/divisao.svg',
    '🎩': 'icones/figuras/cartola.svg', '🎲': 'icones/figuras/dado.svg', '🏃': 'icones/figuras/corredor.svg', '🐾': 'icones/figuras/patinhas.svg',
    '👏': 'icones/figuras/palmas.svg', '💯': 'icones/figuras/cem.svg', '🕵': 'icones/figuras/detetive.svg', '🥧': 'icones/figuras/torta.svg',
    '🦊': 'icones/figuras/raposa.svg', '🦙': 'icones/figuras/lhama.svg', '🪙': 'icones/figuras/moeda.svg', '〰': 'icones/figuras/onda.svg',
    '📢': 'icones/figuras/megafone.svg', '🌠': 'icones/figuras/estrela-cadente.svg',
    '🌈': 'icones/ui/arcoiris.svg', '🎁': 'icones/ui/presente.svg', '⭐': 'icones/ui/estrela.svg', '🧩': 'icones/ui/silabas.svg',
    '📖': 'icones/ui/historias.svg', '📚': 'icones/ui/historias.svg', '📝': 'icones/ui/questoes.svg', '❗': 'icones/ui/pontuacao.svg',
    '🔁': 'icones/ui/caderno.svg', '🎵': 'icones/ui/rimas.svg', '💡': 'icones/ui/dica.svg', '💬': 'icones/ui/frase.svg',
    '🔤': 'icones/ui/letrafalta.svg', '🍕': 'icones/ui/metade.svg', '➕': 'icones/ui/contas.svg', '🛒': 'icones/ui/mercado.svg',
    '🔍': 'icones/ui/lupa.svg', '🔈': 'icones/ui/som.svg', '📅': 'icones/ui/calendario.svg', '🧱': 'icones/ui/dourado.svg', '🧮': 'icones/ui/matematica.svg',
    '☕': 'icones/figuras/cafe.svg', '♻': 'icones/figuras/reciclagem.svg', '⛅': 'icones/figuras/nuvem-sol.svg', '🌤': 'icones/figuras/sol-nuvem.svg',
    '🌧': 'icones/figuras/chuva.svg', '🌊': 'icones/figuras/mar.svg', '🌾': 'icones/figuras/trigo.svg', '🌿': 'icones/figuras/folha.svg',
    '🍀': 'icones/figuras/trevo.svg', '🪐': 'icones/figuras/planeta.svg', '🪴': 'icones/figuras/vaso-planta.svg', '🍊': 'icones/figuras/laranja.svg',
    '🍯': 'icones/figuras/mel.svg', '🎂': 'icones/figuras/bolo.svg', '🥖': 'icones/figuras/pao-baguete.svg', '🥬': 'icones/figuras/alface.svg',
    '✉': 'icones/figuras/carta.svg', '❤': 'icones/figuras/coracao.svg', '🎒': 'icones/figuras/mochila.svg', '🎪': 'icones/figuras/circo.svg',
    '🎭': 'icones/figuras/teatro.svg', '🎯': 'icones/figuras/alvo.svg', '🎸': 'icones/figuras/violao.svg', '🏠': 'icones/figuras/casa.svg',
    '🏡': 'icones/figuras/casinha-jardim.svg', '🏰': 'icones/figuras/castelo.svg', '🕯': 'icones/figuras/vela.svg', '🫖': 'icones/figuras/bule.svg',
    '🧺': 'icones/figuras/cesta.svg', '🪄': 'icones/figuras/varinha.svg', '📓': 'icones/figuras/caderno-preto.svg', '💵': 'icones/figuras/dinheiro.svg',
    '🔧': 'icones/figuras/chave-inglesa.svg', '🔬': 'icones/figuras/microscopio.svg', '⛵': 'icones/figuras/barco.svg', '🚂': 'icones/figuras/trem-locomotiva.svg',
    '🚒': 'icones/figuras/caminhao-bombeiro.svg', '🚜': 'icones/figuras/trator.svg', '🚲': 'icones/figuras/bicicleta.svg', '🛴': 'icones/figuras/patinete.svg',
    '🤖': 'icones/figuras/robo.svg', '👻': 'icones/figuras/fantasma.svg', '☠': 'icones/figuras/caveira.svg', '🏴': 'icones/figuras/bandeira-pirata.svg',
    '🚩': 'icones/figuras/bandeira-triangulo.svg', '🌟': 'icones/figuras/estrela-brilhante.svg', '🐉': 'icones/figuras/dragao.svg', '🦕': 'icones/figuras/dinossauro.svg',
    '🦖': 'icones/figuras/trex.svg', '🐒': 'icones/figuras/macaco.svg', '🐘': 'icones/figuras/elefante.svg', '🐙': 'icones/figuras/polvo.svg',
    '🐛': 'icones/figuras/lagarta.svg', '🐜': 'icones/figuras/formiga.svg', '🐝': 'icones/figuras/abelha.svg', '🐠': 'icones/figuras/peixe-tropical.svg',
    '🐢': 'icones/figuras/tartaruga-bicho.svg', '🐦': 'icones/figuras/passaro.svg', '🐧': 'icones/figuras/pinguim.svg', '🐬': 'icones/figuras/golfinho.svg',
    '🐳': 'icones/figuras/baleia.svg', '🐷': 'icones/figuras/porco.svg', '🐺': 'icones/figuras/lobo.svg', '🐻': 'icones/figuras/urso.svg',
    '🐼': 'icones/figuras/panda.svg', '🐿': 'icones/figuras/esquilo.svg', '🦁': 'icones/figuras/leao.svg', '🦒': 'icones/figuras/girafa.svg',
    '🦔': 'icones/figuras/ourico.svg', '🦢': 'icones/figuras/cisne.svg', '🦥': 'icones/figuras/preguica.svg', '🦩': 'icones/figuras/flamingo.svg',
    '🙈': 'icones/figuras/macaco-olhos.svg',
    '☀': 'icones/ui/sol.svg', '🌙': 'icones/ui/lua.svg', '🚀': 'icones/ui/foguete.svg', '🛰': 'icones/ui/satelite.svg',
    '🦉': 'icones/ui/coruja.svg', '✨': 'icones/ui/brilho.svg', '🌱': 'icones/ui/broto.svg',
  };
  const renderWebp = (arq, tam) => '<img class="ui-icone" src="' + arq + '" width="' + (tam || 28) + '" height="' + (tam || 28) + '" alt="">';

  return {
    svg(nome, tam) {
      return render(I[nome] || I.missao, tam);
    },
    figura(emoji, tam) {
      const norm = String(emoji || '').replace(/\uFE0F/g, '');
      const arq = WEBP[emoji] || WEBP[norm];
      if (arq) return renderWebp(arq, tam);
      if (LB.figuras && LB.figuras.tem(emoji)) return LB.figuras.svg(emoji, tam);
      const corpo = F[emoji] || F[norm];
      return corpo ? render(corpo, tam) : emoji;
    },
    texto(str, tam) {
      const limpo = String(str || '').replace(/\uFE0F/g, '');
      if (WEBP[limpo]) return renderWebp(WEBP[limpo], tam);
      const partes = limpo.match(/[\s\S](?:\u200D[\s\S])*/gu) || [];
      if (partes.some(x => WEBP[x])) {
        return partes.map(x => WEBP[x] ? renderWebp(WEBP[x], tam) : (LB.figuras && LB.figuras.texto ? LB.figuras.texto(x, tam) : x)).join('');
      }
      return LB.figuras && LB.figuras.texto ? LB.figuras.texto(str, tam) : String(str || '');
    }
  };
})();
