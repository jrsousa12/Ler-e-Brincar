// Álbum de figurinhas (Fase 14, etapa 11): regras puras, sem tela.
// Uma figurinha por habilidade da BNCC que tem atividades (LB.nivel.habilidades()).
// Dominar = estar no nível mais alto da habilidade e acertar 8 das últimas 10 de primeira lá (js/nivel.js).
// Depois de ganha, a figurinha fica colada para sempre: a festa guarda 'figurinha:<código>' em ctx.selosVistos.
// Teste: testes/t_album.js
LB.album = (function () {
  'use strict';
  const EMOJIS = {
    EF01LP08: '🔈', EF01LP10: '🔤', EF02LP02: '🧩', EF02LP04: '📖', EF02LP05: '〰️', EF02LP08: '✂️', EF02LP09: '❗',
    EF02LP10: '🔁', EF02LP26: '📚', EF03LP01: '✏️', EF03LP03: '🦙', EF03LP04: '🎩', EF03LP05: '👏', EF03LP06: '📢',
    EF03LP08: '🏃', EF03LP09: '🌈', EF12LP07: '🎵', EF15LP03: '🔍', EF35LP03: '💡', EF35LP04: '🕵️', EF35LP07: '💬',
    EF35LP13: '🦊',
    EF02MA01: '⚖️', EF02MA04: '🧱', EF02MA05: '➕', EF02MA06: '🍎', EF02MA07: '✖️', EF02MA08: '🍕', EF02MA09: '🐾',
    EF02MA14: '🎲', EF02MA17: '🥛', EF02MA18: '📅', EF02MA20: '🪙', EF03MA01: '💯', EF03MA03: '🧮', EF03MA06: '📝',
    EF03MA07: '🐞', EF03MA08: '➗', EF03MA09: '🥧', EF03MA24: '🛒'
  };
  const materia = h => h.includes('MA') ? 'matematica' : 'portugues';

  function dominada(niv, h) {
    const N = LB.nivel, f = N.faixa(h), d = niv && niv[h];
    if (!f || !d || N.de(niv, h) !== f[f.length - 1]) return false;
    return [...(d.u || '')].filter(x => x === 'C').length >= N.SOBE_COM;
  }

  // Todas as figurinhas, Português primeiro; vistos = ctx.selosVistos (festas já mostradas)
  function figurinhas(niv, vistos) {
    const hs = LB.nivel.habilidades();
    const ordem = [...hs.filter(h => materia(h) === 'portugues'), ...hs.filter(h => materia(h) === 'matematica')];
    return ordem.map((h, i) => {
      const id = 'figurinha:' + h, f = LB.nivel.faixa(h);
      return {
        id, habilidade: h, numero: i + 1, materia: materia(h), nome: LB.nomeHabilidade(h),
        emoji: EMOJIS[h] || '⭐', colada: dominada(niv, h) || (vistos || []).includes(id),
        nivel: LB.nivel.de(niv, h), maior: f[f.length - 1], praticou: !!(niv && niv[h])
      };
    });
  }

  // Figurinhas recém-dominadas, no formato da festa do selo novo (js/telas/selonovo.js)
  const festas = niv => LB.nivel.habilidades().filter(h => dominada(niv, h)).map(h => ({
    id: 'figurinha:' + h, titulo: 'Figurinha nova!', emoji: EMOJIS[h] || '⭐',
    nome: LB.nomeHabilidade(h), desbloqueado: true
  }));

  return { EMOJIS, dominada, figurinhas, festas };
})();
