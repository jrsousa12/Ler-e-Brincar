// Tela "Álbum de figurinhas" (em Prêmios): uma página de Português e uma de Matemática (regras em js/album.js).
// Tocar numa figurinha lê o nome; na vazia, diz quanto falta.
// Teste: testes/t_album.js
LB.usarAlbum = function (ctx) {
  'use strict';
  const { ref, computed, watch, reactive } = Vue;
  const pagina = ref('portugues');

  const todas = computed(() => LB.album.figurinhas(ctx.caderno.value && ctx.caderno.value.niv, ctx.selosVistos.value));
  const daPagina = computed(() => todas.value.filter(f => f.materia === pagina.value));
  const coladas = computed(() => todas.value.filter(f => f.colada).length);
  const coladasDe = m => todas.value.filter(f => f.materia === m && f.colada).length;
  const totalDe = m => todas.value.filter(f => f.materia === m).length;

  watch(() => ctx.tela.value, t => {
    if (t === 'album') ctx.falarSozinho('Você tem ' + coladas.value + ' figurinhas de ' + todas.value.length + '.');
  });

  function tocar(f) {
    if (f.colada) { ctx.ouvir(f.nome + '. Figurinha ganha!'); return; }
    ctx.ouvir(f.nome + '. ' + (f.nivel < f.maior
      ? 'Você está no nível ' + f.nivel + '. Chegue no nível ' + f.maior + '.'
      : 'Você já está no último nível. Acerte ' + LB.nivel.SOBE_COM + ' de ' + LB.nivel.JANELA + ' para ganhar.'));
  }

  return {
    album: reactive({ pagina, daPagina, coladas, total: computed(() => todas.value.length), coladasDe, totalDe, tocar })
  };
};
