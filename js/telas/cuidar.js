// Tela "Cuidar da capivara" (em Prêmios): vestir roupinhas e dar frutas (regras em js/cuidar.js).
// O que a capivara veste fica em ctx.roupa (vai no progresso e na cópia de segurança) e aparece em todo o app.
// Teste: testes/t_cuidar.js
LB.usarCuidar = function (ctx) {
  'use strict';
  const { ref, computed, reactive } = Vue;
  const C = LB.cuidar;
  const comendo = ref('');   // emoji da fruta que a capivara está comendo agora
  let fimComer = null;
  const aberto = ref('');    // grupo aberto (um por vez, para a capivara caber na tela); '' = todos fechados
  const alternar = lugar => { aberto.value = aberto.value === lugar ? '' : lugar; };

  const grupos = computed(() => C.GRUPOS.map(g => ({
    ...g, aberto: aberto.value === g.lugar,
    itens: C.ITENS.filter(i => i.lugar === g.lugar).map(i => ({
      ...i, liberado: C.liberado(i, ctx.estrelas.value),
      vestindo: g.lugar !== 'fruta' && ctx.roupa.value[g.lugar] === i.id
    }))
  })));
  const proximo = computed(() => C.proximo(ctx.estrelas.value));
  const humor = computed(() => comendo.value ? 'feliz' : 'normal');

  function tocar(item) {
    if (!C.liberado(item, ctx.estrelas.value)) {
      ctx.ouvir('Junte ' + item.estrelas + ' estrelas para ganhar: ' + item.nome + '.');
      return;
    }
    if (item.lugar === 'fruta') {
      comendo.value = item.emoji;
      clearTimeout(fimComer);
      fimComer = setTimeout(() => { comendo.value = ''; }, 2200);
      ctx.falarSozinho('Nham! Que delícia: ' + item.nome + '!');
      return;
    }
    const tirou = ctx.roupa.value[item.lugar] === item.id;
    ctx.roupa.value = C.vestir(ctx.roupa.value, item.id, ctx.estrelas.value);
    ctx.falarSozinho(tirou ? 'Tirou: ' + item.nome + '.' : 'Ficou lindo: ' + item.nome + '!');
  }

  return { cuidar: reactive({ grupos, proximo, humor, comendo, tocar, alternar }) };
};
