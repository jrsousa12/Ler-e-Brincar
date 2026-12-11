// Brincadeira "Material dourado" (regras em js/douradoregras.js; vai e vem da rodada no kit js/rodada.js).
// Montar: + e − em cada coluna (placa, barra, cubinho); 10 cubinhos viram 1 barra sozinhos. Pronto confere.
// Ler (nível 3): os blocos aparecem e ela escolhe o número.
LB.usarDourado = function (ctx) {
  'use strict';
  const { ref, computed } = Vue;
  const R = () => LB.douradoRegras;
  const mesa = ref({ c: 0, d: 0, u: 0 });
  const aviso = ref('');

  const r = LB.rodada(ctx, {
    id: 'dourado', habilidade: 'EF02MA04', titulo: 'Material dourado',
    niveis: 4, sortear: niveis => R().sortearRodada(niveis),
    frase: d => d.fala,
    aoCarregar: d => { mesa.value = d.tipo === 'ler' ? { ...d.mesa } : { c: 0, d: 0, u: 0 }; aviso.value = ''; },
    textos: {
      erro: valor => 'Não é ' + valor + '. Conte as placas, as barras e os cubinhos e tente de novo!',
      acerto: q => [LB.elogio() + ' É ' + q.certa + ': ' + R().decompor(q.certa) + '! ⭐', LB.elogio() + ' ' + q.certa + ' tem ' + R().decompor(q.certa) + '!']
    }
  });

  const totalDourado = computed(() => R().valor(mesa.value));
  const colunasDourado = computed(() => R().PECAS.filter(p => p.chave !== 'c' || (r.atual.value && r.atual.value.placas)));

  function mexer(chave, mais) {
    if (r.estado.value === 'correto' || r.atual.value.tipo !== 'montar') return;
    if (r.estado.value) r.limpar();
    const m = { ...mesa.value, [chave]: Math.max(0, mesa.value[chave] + mais) };
    const { mesa: nova, trocas } = R().juntar(m);
    if (nova.c > 9) return;
    mesa.value = nova;
    aviso.value = trocas.length ? trocas.join(' e ') + '! 🔄' : '';
    if (trocas.length) LB.voz.falar(trocas.join(' e ') + '!');
  }

  function prontoDourado() {
    if (r.estado.value === 'correto') return;
    const alvo = r.atual.value.numero;
    if (totalDourado.value === alvo) {
      const como = R().decompor(alvo);
      return r.acertou(LB.elogio() + ' ' + alvo + ' é ' + como + '! ⭐', LB.elogio() + ' ' + alvo + ' é ' + como + '!');
    }
    r.errou('Você montou ' + totalDourado.value + '. ' + R().dica(mesa.value, alvo));
  }

  // Lista para desenhar as peças de uma coluna (um item por peça).
  const pecasDe = chave => Array.from({ length: mesa.value[chave] }, (_, i) => i);

  return { ...r.exportar('Dourado'), mesaDourado: mesa, avisoDourado: aviso, totalDourado, colunasDourado,
    maisDourado: ch => mexer(ch, 1), menosDourado: ch => mexer(ch, -1), prontoDourado, pecasDourado: pecasDe };
};
