// Brincadeira "Par ou ímpar" (regras em js/parimparregras.js; vai e vem da rodada no kit js/rodada.js).
// Nível 1: toca em dois objetos e eles viram um par; quando não dá mais, responde par ou ímpar.
// Nível 2: os pares já vêm prontos. Nível 3: só o número.
LB.usarParimpar = function (ctx) {
  'use strict';
  const { ref, computed } = Vue;
  const soltos = ref([]);      // índices dos objetos ainda sem par
  const pares = ref([]);       // [[i, j], ...]
  const tocado = ref(null);    // primeiro objeto tocado (esperando o segundo)

  const r = LB.rodada(ctx, {
    id: 'parimpar', habilidade: 'EF03MA01', titulo: 'Par ou ímpar', opcoesFixas: true,
    niveis: 4, sortear: niveis => LB.parimparRegras.sortearRodada(niveis),
    frase: d => d.fala,
    aoCarregar: d => {
      const todos = Array.from({ length: d.nivel >= 3 ? 0 : d.numero }, (_, i) => i);
      tocado.value = null;
      if (d.montar) { soltos.value = todos; pares.value = []; return; }
      pares.value = [];
      for (let i = 0; i + 1 < todos.length; i += 2) pares.value.push([i, i + 1]);
      soltos.value = todos.length % 2 ? [todos.length - 1] : [];
    },
    textos: {
      erro: (valor, d) => 'Não é ' + valor + '. ' + LB.parimparRegras.dica(d),
      acerto: (q, d) => { const t = LB.elogio() + ' ' + d.final; return [t + ' ⭐', t]; }
    }
  });

  // Pode responder quando os pares já estão formados (sobrou 0 ou 1).
  const prontoParimpar = computed(() => !!r.atual.value && (!r.atual.value.montar || soltos.value.length <= 1));

  function tocarParimpar(i) {
    if (!r.atual.value || !r.atual.value.montar || prontoParimpar.value) return;
    if (tocado.value === null) { tocado.value = i; return; }
    if (tocado.value === i) { tocado.value = null; return; }
    pares.value.push([tocado.value, i]);
    soltos.value = soltos.value.filter(x => x !== i && x !== tocado.value);
    tocado.value = null;
    if (prontoParimpar.value) LB.voz.falar(soltos.value.length ? 'Sobrou um sozinho! É par ou ímpar?' : 'Todos têm par! É par ou ímpar?');
  }

  return { ...r.exportar('Parimpar'), soltosParimpar: soltos, paresParimpar: pares, tocadoParimpar: tocado, prontoParimpar, tocarParimpar };
};
