// Cartão "Sequência de dias" no Início (regras em js/sequencia.js; contador em js/missao.js).
// Teste: testes/t_sequencia.js
LB.usarSequencia = function (ctx) {
  'use strict';
  const { computed, reactive } = Vue;
  const S = LB.sequencia;

  const dias = computed(() => S.semana(ctx.diasMissao.value, new Date()));
  const feitoHoje = computed(() => dias.value[6].feito);
  const recorde = computed(() => S.recorde(ctx.diasMissao.value));
  const seguidos = computed(() => ctx.diasSeguidos.value);
  const frase = computed(() => S.frase(seguidos.value, feitoHoje.value, recorde.value));
  const titulo = computed(() => seguidos.value === 1 ? '1 dia seguido' : seguidos.value + ' dias seguidos');

  const ouvirSequencia = () => ctx.ouvir(titulo.value + '. ' + frase.value);

  return { sequencia: reactive({ dias, feitoHoje, recorde, seguidos, frase, titulo, ouvir: ouvirSequencia }) };
};
