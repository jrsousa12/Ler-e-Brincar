// Cuidar da capivara (Fase 14, etapa 10): regras puras, sem tela.
// Decisão do dono (10/12): nada é gasto. Cada roupinha ou fruta se libera ao chegar a um total de estrelas.
// Desenho das roupinhas: js/capivara-roupas.js. Teste: testes/t_cuidar.js
LB.cuidar = (function () {
  'use strict';
  // lugar: cabeca, rosto, pescoco (roupinhas) ou fruta
  const ITENS = [
    { id: 'maca', lugar: 'fruta', nome: 'Maçã', emoji: '🍎', estrelas: 0 },
    { id: 'banana', lugar: 'fruta', nome: 'Banana', emoji: '🍌', estrelas: 10 },
    { id: 'bone', lugar: 'cabeca', nome: 'Boné', emoji: '🧢', estrelas: 20 },
    { id: 'laco', lugar: 'pescoco', nome: 'Gravatinha', emoji: '🎀', estrelas: 30 },
    { id: 'flor', lugar: 'cabeca', nome: 'Flor', emoji: '🌸', estrelas: 45 },
    { id: 'melancia', lugar: 'fruta', nome: 'Melancia', emoji: '🍉', estrelas: 60 },
    { id: 'escuros', lugar: 'rosto', nome: 'Óculos escuros', emoji: '🕶️', estrelas: 75 },
    { id: 'palha', lugar: 'cabeca', nome: 'Chapéu de palha', emoji: '👒', estrelas: 95 },
    { id: 'uva', lugar: 'fruta', nome: 'Uva', emoji: '🍇', estrelas: 115 },
    { id: 'cachecol', lugar: 'pescoco', nome: 'Cachecol', emoji: '🧣', estrelas: 140 },
    { id: 'redondos', lugar: 'rosto', nome: 'Óculos redondos', emoji: '👓', estrelas: 165 },
    { id: 'morango', lugar: 'fruta', nome: 'Morango', emoji: '🍓', estrelas: 190 },
    { id: 'coroa', lugar: 'cabeca', nome: 'Coroa', emoji: '👑', estrelas: 220 },
    { id: 'medalha', lugar: 'pescoco', nome: 'Medalha', emoji: '🏅', estrelas: 260 },
    { id: 'abacaxi', lugar: 'fruta', nome: 'Abacaxi', emoji: '🍍', estrelas: 300 }
  ];
  const GRUPOS = [
    { lugar: 'cabeca', titulo: 'Na cabeça' }, { lugar: 'rosto', titulo: 'No rosto' },
    { lugar: 'pescoco', titulo: 'No pescoço' }, { lugar: 'fruta', titulo: 'Frutas para comer' }
  ];
  const ROUPA_VAZIA = { cabeca: '', rosto: '', pescoco: '' };

  const liberado = (item, estrelas) => (estrelas || 0) >= item.estrelas;
  const porId = id => ITENS.find(i => i.id === id);
  // Próximo item a liberar (para "Faltam N ⭐ para ...")
  const proximo = estrelas => ITENS.find(i => !liberado(i, estrelas)) || null;

  // Vestir ou tirar (tocar de novo na mesma peça tira). Peça trancada não muda nada.
  function vestir(roupa, id, estrelas) {
    const item = porId(id), r = { ...ROUPA_VAZIA, ...(roupa || {}) };
    if (!item || item.lugar === 'fruta' || !liberado(item, estrelas)) return r;
    r[item.lugar] = r[item.lugar] === id ? '' : id;
    return r;
  }
  // Roupa guardada que não vale mais (ex.: cópia antiga com menos estrelas): tira o que está trancado
  function limpar(roupa, estrelas) {
    const r = { ...ROUPA_VAZIA };
    Object.keys(r).forEach(l => { const it = porId((roupa || {})[l]); if (it && it.lugar === l && liberado(it, estrelas)) r[l] = it.id; });
    return r;
  }

  return { ITENS, GRUPOS, ROUPA_VAZIA, liberado, porId, proximo, vestir, limpar };
})();
