// Brincadeira "Monte a frase" (regras em js/fraseregras.js; vai e vem da rodada no kit js/rodada.js).
// Como no Ditado: toca nas palavras na ordem; com a frase completa, as certas ficam e as erradas voltam.
LB.usarFrase = function (ctx) {
  'use strict';
  const { ref } = Vue;
  const casas = ref([]);
  const pecas = ref([]);

  const r = LB.rodada(ctx, {
    id: 'frase', habilidade: 'EF02LP08', titulo: 'Monte a frase',
    niveis: 3, banco: () => LB.fraseRegras.FRASES.length, chave: d => d.id,
    sortear: niveis => LB.fraseRegras.sortearRodada(niveis, l => LB.metaJogo.escolher(ctx, 'frase', l)),
    frase: d => d.fala,
    aoCarregar: d => { casas.value = Array(d.palavras.length).fill(null); pecas.value = [...d.pecas]; }
  });

  function conferir() {
    if (casas.value.some(c => c === null)) return;
    const certas = r.atual.value.palavras;
    if (casas.value.every((c, i) => c.texto === certas[i])) {
      const frase = r.atual.value.frase;
      return r.acertou(LB.elogio() + ' ' + frase + ' ⭐', LB.elogio() + ' ' + frase);
    }
    casas.value = casas.value.map((c, i) => {
      if (c.texto === certas[i]) return c;
      pecas.value.push(c);
      return null;
    });
    r.errou('Quase lá! As palavras certas ficaram. Dica: a frase começa com letra maiúscula e termina com o ponto.');
  }

  function porPalavra(peca) {
    if (r.estado.value === 'correto') return;
    if (r.estado.value) r.limpar();
    const vazio = casas.value.findIndex(c => c === null);
    if (vazio === -1) return;
    casas.value[vazio] = peca;
    pecas.value = pecas.value.filter(p => p.id !== peca.id);
    LB.voz.falar(peca.texto);
    conferir();
  }

  function tirarPalavra(i) {
    if (r.estado.value === 'correto' || !casas.value[i]) return;
    pecas.value.push(casas.value[i]);
    casas.value[i] = null;
    r.limpar();
  }

  return { ...r.exportar('Frase'), casasFrase: casas, pecasFrase: pecas, porPalavraFrase: porPalavra, tirarPalavraFrase: tirarPalavra };
};
