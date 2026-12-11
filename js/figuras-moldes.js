// Moldes paramétricos em 64×64 no padrão da capivara (curvas orgânicas, volume, brilho, olhos com duplo reflexo e sombra).
LB.figurasMoldes = (function () {
  'use strict';
  const n1 = v => Math.round(v * 10) / 10;
  const sombra = (cx, cy, rx, ry) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#5E3426" opacity=".2" filter="url(#lb-suave)"/>';
  const bochechas = (dx, y, cor) => '<g filter="url(#lb-suave)" fill="' + (cor || '#F39A98') + '" opacity=".55"><ellipse cx="' + (32 - dx) + '" cy="' + y + '" rx="5.2" ry="3.2"/><ellipse cx="' + (32 + dx) + '" cy="' + y + '" rx="5.2" ry="3.2"/></g>';
  const brilho = (cx, cy, rx, ry, ang) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#FFF" opacity=".45"' + (ang ? ' transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')"' : '') + '/>';

  function olho(cx, cy, r, iris) {
    const ri = n1(r * 0.8), rp = n1(r * 0.44);
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#3E1E17"/>'
      + '<circle cx="' + cx + '" cy="' + n1(cy + r * 0.06) + '" r="' + ri + '" fill="' + (iris || '#7E3B2C') + '"/>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + rp + '" fill="#24100B"/>'
      + '<circle cx="' + n1(cx + r * 0.36) + '" cy="' + n1(cy - r * 0.36) + '" r="' + n1(r * 0.34) + '" fill="#FFF"/>'
      + '<circle cx="' + n1(cx - r * 0.35) + '" cy="' + n1(cy + r * 0.35) + '" r="' + n1(r * 0.16) + '" fill="#FFF" opacity=".9"/>';
  }
  const olhos = (dx, y, r, iris) => olho(32 - dx, y, r, iris) + olho(32 + dx, y, r, iris);

  const CABECAS = {
    redonda: 'M32,12 C45,12 53,19 54,30 C55,42 46,52 32,52 C18,52 9,42 10,30 C11,19 19,12 32,12 Z',
    raposa: 'M32,14 C44,14 52,21 54,31 C55,39 43,51 32,53 C21,51 9,39 10,31 C12,21 20,14 32,14 Z',
    sapo: 'M32,19 C46,19 55,26 55,36 C55,46 45,53 32,53 C19,53 9,46 9,36 C9,26 18,19 32,19 Z'
  };

  function orelhas(tipo, cor, dentro, borda) {
    if (!tipo || tipo === 'nenhuma') return '';
    const d = dentro || '#F4B6C2', s = borda || '#7A4632';
    if (tipo === 'redonda') {
      return '<circle cx="15" cy="17" r="7.5" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<circle cx="49" cy="17" r="7.5" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<circle cx="15.5" cy="17.5" r="4.2" fill="' + d + '" filter="url(#lb-macio)"/>'
        + '<circle cx="48.5" cy="17.5" r="4.2" fill="' + d + '" filter="url(#lb-macio)"/>';
    }
    if (tipo === 'gato') {
      return '<path d="M12,28 L13,10 C13,8 16,8 18,10 L26,18 Z" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6" stroke-linejoin="round"/>'
        + '<path d="M52,28 L51,10 C51,8 48,8 46,10 L38,18 Z" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6" stroke-linejoin="round"/>'
        + '<path d="M15,24 L15.5,13 L22,18 Z" fill="' + d + '" filter="url(#lb-macio)"/>'
        + '<path d="M49,24 L48.5,13 L42,18 Z" fill="' + d + '" filter="url(#lb-macio)"/>';
    }
    if (tipo === 'coelho') {
      return '<ellipse cx="22" cy="15" rx="5.5" ry="12" transform="rotate(-10 22 15)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<ellipse cx="42" cy="15" rx="5.5" ry="12" transform="rotate(10 42 15)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<ellipse cx="22.3" cy="16" rx="2.7" ry="8" transform="rotate(-10 22.3 16)" fill="' + d + '" filter="url(#lb-macio)"/>'
        + '<ellipse cx="41.7" cy="16" rx="2.7" ry="8" transform="rotate(10 41.7 16)" fill="' + d + '" filter="url(#lb-macio)"/>';
    }
    if (tipo === 'caida') {
      return '<ellipse cx="12.5" cy="31" rx="6.2" ry="13" transform="rotate(14 12.5 31)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<ellipse cx="51.5" cy="31" rx="6.2" ry="13" transform="rotate(-14 51.5 31)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>';
    }
    if (tipo === 'rato') {
      return '<circle cx="15" cy="17" r="9" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<circle cx="49" cy="17" r="9" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<circle cx="15.5" cy="17.5" r="5.5" fill="' + d + '" filter="url(#lb-macio)"/>'
        + '<circle cx="48.5" cy="17.5" r="5.5" fill="' + d + '" filter="url(#lb-macio)"/>';
    }
    if (tipo === 'sapo') {
      return '<circle cx="20" cy="18" r="7.5" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>'
        + '<circle cx="44" cy="18" r="7.5" fill="' + cor + '" stroke="' + s + '" stroke-width="1.6"/>';
    }
    if (tipo === 'chifre') {
      return '<path d="M19,18 C14,13 14,8 17,6 C19,10 21,13 24,15 Z" fill="#F5E6D3" stroke="' + s + '" stroke-width="1.5" stroke-linejoin="round"/>'
        + '<path d="M45,18 C50,13 50,8 47,6 C45,10 43,13 40,15 Z" fill="#F5E6D3" stroke="' + s + '" stroke-width="1.5" stroke-linejoin="round"/>'
        + '<ellipse cx="13" cy="24" rx="5.5" ry="3.2" transform="rotate(-20 13 24)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.4"/>'
        + '<ellipse cx="51" cy="24" rx="5.5" ry="3.2" transform="rotate(20 51 24)" fill="' + cor + '" stroke="' + s + '" stroke-width="1.4"/>';
    }
    return '';
  }

  function bichoRedondo(o) {
    const borda = o.borda || '#7A4632', cab = CABECAS[o.formaCabeca || 'redonda'], cyFoc = o.focinhoY || 39;
    let foc = '';
    if (o.focinho === 'sino') {
      foc = '<path d="M32,' + (cyFoc - 9) + ' C39,' + (cyFoc - 9) + ' 44,' + (cyFoc - 2) + ' 43,' + (cyFoc + 5) + ' C41,' + (cyFoc + 11) + ' 23,' + (cyFoc + 11) + ' 21,' + (cyFoc + 5) + ' C20,' + (cyFoc - 2) + ' 25,' + (cyFoc - 9) + ' 32,' + (cyFoc - 9) + ' Z" fill="' + (o.focinhoCor || 'url(#lb-pp)') + '" filter="url(#lb-macio)"/>';
    } else if (o.focinho === 'oval') {
      foc = '<ellipse cx="32" cy="' + cyFoc + '" rx="11" ry="7.8" fill="' + (o.focinhoCor || 'url(#lb-pp)') + '"/>';
    } else if (o.focinho === 'largo') {
      foc = '<ellipse cx="32" cy="' + (cyFoc + 1) + '" rx="13.5" ry="8.5" fill="' + (o.focinhoCor || '#F8BBD0') + '" stroke="' + borda + '" stroke-width="1.2"/>';
    }
    let nar = '';
    const ny = o.narizY || (cyFoc - 2.5);
    if (o.nariz === 'triangulo') {
      nar = '<path d="M28.5,' + (ny - 1.5) + ' Q32,' + (ny - 2.5) + ' 35.5,' + (ny - 1.5) + ' L32,' + (ny + 3.2) + ' Z" fill="' + (o.narizCor || '#3E1E17') + '" stroke="' + (o.narizCor || '#3E1E17') + '" stroke-width="1" stroke-linejoin="round"/>';
    } else if (o.nariz === 'oval') {
      nar = '<ellipse cx="32" cy="' + ny + '" rx="4" ry="2.7" fill="' + (o.narizCor || '#3E1E17') + '"/><ellipse cx="30.8" cy="' + (ny - .8) + '" rx="1.4" ry=".7" fill="#FFF" opacity=".4"/>';
    } else if (o.nariz === 'porco') {
      nar = '<circle cx="28" cy="' + ny + '" r="1.4" fill="#6D3B47"/><circle cx="36" cy="' + ny + '" r="1.4" fill="#6D3B47"/>';
    }
    let boc = '';
    const by = ny + 4.5;
    if (o.boca === 'sorriso') {
      boc = '<path d="M26,' + by + ' Q32,' + (by + 4.5) + ' 38,' + by + '" fill="none" stroke="' + borda + '" stroke-width="1.8" stroke-linecap="round"/>';
    } else if (o.boca === 'gato') {
      boc = '<path d="M26.5,' + (by + 1) + ' Q29.5,' + (by + 4) + ' 32,' + by + ' Q34.5,' + (by + 4) + ' 37.5,' + (by + 1) + '" fill="none" stroke="' + borda + '" stroke-width="1.7" stroke-linecap="round"/>'
        + '<path d="M32,' + (ny + 2) + ' V' + by + '" stroke="' + borda + '" stroke-width="1.5" stroke-linecap="round"/>';
    } else if (o.boca === 'bigode') {
      boc = '<path d="M26.5,' + (by + 1) + ' Q29.5,' + (by + 4) + ' 32,' + by + ' Q34.5,' + (by + 4) + ' 37.5,' + (by + 1) + '" fill="none" stroke="' + borda + '" stroke-width="1.6" stroke-linecap="round"/>'
        + '<path d="M18,35 L8,33 M18,39 L8,40 M46,35 L56,33 M46,39 L56,40" stroke="' + borda + '" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>';
    }
    return sombra(32, 55, 19, 4) + (o.juba || '')
      + (o.orelhaFrente ? '' : orelhas(o.orelhas, o.orelhaCor || o.cor, o.orelhaDentro, borda))
      + '<path d="' + cab + '" fill="' + o.cor + '" stroke="' + borda + '" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="' + cab + '" fill="url(#lb-vol)"/><path d="' + cab + '" fill="url(#lb-luz)"/>'
      + (o.mancha || '') + (o.orelhaFrente ? orelhas(o.orelhas, o.orelhaCor || o.cor, o.orelhaDentro, borda) : '')
      + bochechas(o.bochechaDx || 14, o.bochechaY || 37, o.bochechaCor)
      + (o.olhoCustom || olhos(o.olhoDx || 9, o.olhoY || 29, o.olhoR || 4.3, o.iris))
      + foc + nar + boc + (o.extra || '');
  }

  function ave(o) {
    const borda = o.borda || '#6E4632';
    const corpo = o.corpoPath || 'M32,13 C43,13 50,23 50,35 C50,47 42,53 32,53 C22,53 14,47 14,35 C14,23 21,13 32,13 Z';
    return sombra(32, 56, 16, 3.6) + (o.atras || '')
      + '<path d="M24,51 L22,57 M40,51 L42,57" stroke="#E0861B" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="' + corpo + '" fill="' + o.cor + '" stroke="' + borda + '" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="' + corpo + '" fill="url(#lb-vol)"/><path d="' + corpo + '" fill="url(#lb-luz)"/>'
      + (o.barriga ? '<ellipse cx="32" cy="40" rx="11" ry="10.5" fill="' + o.barriga + '"/>' : '')
      + (o.asa || '<path d="M16,31 C11,36 12,46 21,46 C22,40 20,34 16,31 Z" fill="' + (o.asaCor || o.cor) + '" stroke="' + borda + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M48,31 C53,36 52,46 43,46 C42,40 44,34 48,31 Z" fill="' + (o.asaCor || o.cor) + '" stroke="' + borda + '" stroke-width="1.5" stroke-linejoin="round"/>')
      + (o.olhos || olhos(8.5, 26, 3.8, o.iris))
      + (o.bico || '<polygon points="28,31 36,31 32,37" fill="url(#lb-lr)" stroke="#B85310" stroke-width="1.2" stroke-linejoin="round"/>')
      + (o.frente || '');
  }

  // Molde 3: Fruta no padrão da laranjinha da capivara (volume, folha com nervura, brilho).
  function fruta(o) {
    const path = o.path || 'M32,16 C45,16 53,24 53,36 C53,48 44,56 32,56 C20,56 11,48 11,36 C11,24 19,16 32,16 Z';
    return sombra(32, 57, 17, 3.5)
      + '<path d="' + path + '" fill="' + o.cor + '" stroke="' + (o.borda || '#8D3B18') + '" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="' + path + '" fill="url(#lb-vol)"/><path d="' + path + '" fill="url(#lb-luz)"/>'
      + brilho(24, 25, 5.5, 3, -25) + (o.detalhe || '')
      + (o.cabo !== false ? '<path d="M32,17 L34,10" stroke="#6B4A2A" stroke-width="3" stroke-linecap="round"/>' : '')
      + (o.folha !== false ? '<path d="M34,14 C38,7 47,5 53,8 C49,15 41,17 34,14 Z" fill="url(#lb-vd)" stroke="#2E7D32" stroke-width="1.2"/><path d="M35,13 C41,10 46,9 51,8" stroke="#2E7D32" stroke-width="1.2" fill="none"/>' : '');
  }

  // Molde 4: Rosto humano amigável (olhos capivara, bochechas suaves, cabelo/chapéu).
  function pessoa(o) {
    return sombra(32, 57, 16, 3.5) + (o.atras || '')
      + '<circle cx="14" cy="34" r="4" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.3"/>'
      + '<circle cx="50" cy="34" r="4" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.3"/>'
      + '<circle cx="32" cy="34" r="18" fill="url(#lb-pl)" stroke="#8D5524" stroke-width="1.7"/>'
      + '<circle cx="32" cy="34" r="18" fill="url(#lb-vol)"/><circle cx="32" cy="34" r="18" fill="url(#lb-luz)"/>'
      + bochechas(11, 38, '#F48FB1') + olhos(7, 32, 3.3, '#5D4037')
      + (o.boca || '<path d="M26,41 Q32,46 38,41" fill="none" stroke="#8D5524" stroke-width="1.9" stroke-linecap="round"/>')
      + (o.cabelo || '') + (o.frente || '');
  }

  return { sombra, olho, olhos, bochechas, brilho, bichoRedondo, ave, fruta, pessoa };
})();
