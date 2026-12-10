// Mapa da jornada (Fase 14, etapa 9): regras puras, sem tela.
// As estrelas movem a capivara: cada 10 ⭐ = 1 casinha; 10 casinhas = 1 trecho com paisagem própria.
// No fim de cada trecho há um presente (festa pela janela do selo novo). As paisagens recomeçam: a trilha não acaba.
// Teste: testes/t_jornada.js
LB.jornada = (function () {
  'use strict';
  const POR_CASA = 10;      // estrelas por casinha
  const CASAS = 10;         // casinhas por trecho
  const POR_TRECHO = POR_CASA * CASAS;

  // Paisagens na ordem da trilha (fundo de cima, fundo de baixo, enfeites)
  const PAISAGENS = [
    { nome: 'Floresta', emoji: '🌳', ceu: '#d8f3dc', chao: '#95d5b2', enfeites: ['🌳', '🍄', '🌲', '🦋'] },
    { nome: 'Rio', emoji: '🏞️', ceu: '#d7ecff', chao: '#8ecae6', enfeites: ['🐟', '🪷', '🐸', '🦆'] },
    { nome: 'Montanha', emoji: '⛰️', ceu: '#e9e4f5', chao: '#c3b8de', enfeites: ['⛰️', '🦅', '🌲', '❄️'] },
    { nome: 'Praia', emoji: '🏖️', ceu: '#fff3c4', chao: '#ffd99a', enfeites: ['🐚', '🦀', '🌴', '⛱️'] },
    { nome: 'Fazenda', emoji: '🌻', ceu: '#fdf0d5', chao: '#c9e4a6', enfeites: ['🌻', '🐄', '🐔', '🌽'] },
    { nome: 'Céu', emoji: '☁️', ceu: '#e0f4ff', chao: '#b8dcf5', enfeites: ['☁️', '🌈', '🎈', '⭐'] }
  ];

  // Onde a capivara está com este total de estrelas
  function posicao(estrelas) {
    const e = Math.max(0, Math.floor(estrelas || 0));
    const trecho = Math.floor(e / POR_TRECHO);           // 0 = primeiro trecho
    const noTrecho = e - trecho * POR_TRECHO;
    const casa = Math.floor(noTrecho / POR_CASA);        // 0 a 9
    return {
      trecho, casa,
      paisagem: PAISAGENS[trecho % PAISAGENS.length],
      faltamCasa: POR_CASA - (noTrecho % POR_CASA),      // estrelas até a próxima casinha (ou o presente)
      faltamPresente: POR_TRECHO - noTrecho
    };
  }

  // Trechos já completos, um item por trecho (vão para a lista de festas do selo novo)
  function chegadas(estrelas) {
    const n = Math.floor(Math.max(0, estrelas || 0) / POR_TRECHO);
    const lista = [];
    for (let i = 0; i < n; i++) {
      const p = PAISAGENS[i % PAISAGENS.length];
      lista.push({ id: 'jornada:' + (i + 1), titulo: 'Trecho completo!', emoji: '🎁',
        nome: 'A capivara atravessou: ' + p.nome + ' ' + p.emoji, desbloqueado: true });
    }
    return lista;
  }

  // Desenho da trilha: 10 casinhas + o presente, de baixo para cima, em zigue-zague (x e y em %)
  const XS = [22, 50, 78, 70, 42, 18, 34, 62, 82, 60, 32];
  const PONTOS = XS.map((x, i) => ({ x, y: 94 - i * 8.8 }));

  return { POR_CASA, CASAS, POR_TRECHO, PAISAGENS, PONTOS, posicao, chegadas };
})();
