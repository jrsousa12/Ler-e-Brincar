// Brincadeira "Mercadinho": pagar o preço com moedas e notas, ou calcular o troco (regras em js/mercadoregras.js).
// O vai e vem da rodada (estrela, Próximo, Concluir) fica no kit js/rodada.js.
LB.usarMercado = function (ctx) {
  'use strict';
  const { ref, computed } = Vue;
  const bandejaMercado = ref([]);   // dinheiro já posto para pagar (nível 1)
  const reais = v => LB.mercadoRegras.texto(v);          // "R$ 3,50"
  const falado = v => LB.mercadoRegras.fala(v);          // "3 reais e 50 centavos"

  function frase(compra) {
    const lista = compra.produtos.map(p => p.nome + ' por ' + falado(p.preco)).join(' e ');
    if (compra.tipo === 'montar') return 'Compre ' + lista + '. Pague certinho!';
    return 'Compre ' + lista + '. ' + perguntaTotal(compra);   // a nota de pagamento só aparece depois de acertar o total
  }
  const perguntaTotal = compra => compra.etapas[0].pergunta.replace('a compra', compra.produtos.length > 1 ? 'tudo junto' : 'a compra');
  const fraseTroco = compra => 'Você paga com uma nota de ' + falado(compra.pago) + '. Quanto de troco?';

  const r = LB.rodada(ctx, {
    id: 'mercado', habilidade: 'EF02MA20', titulo: 'Mercadinho',
    niveis: 4, sortear: niveis => LB.mercadoRegras.sortearRodada(niveis),
    etapas: c => c.etapas,           // nível 1 (montar) não tem etapas: uma pergunta só
    frase,
    aoCarregar: () => { bandejaMercado.value = []; },
    textos: {
      erro: valor => 'Não foi ' + reais(valor) + '. Pense de novo e tente outra!',
      acerto: (q, c, final) => final
        ? [LB.elogio() + ' O troco é ' + reais(q.certa) + '! ⭐', LB.elogio() + ' O troco é ' + falado(q.certa) + '!']
        : [LB.elogio() + ' Dá ' + reais(q.certa) + '.', null]   // 1ª pergunta: sem festa de voz; segue sozinho para o troco
    }
  });

  const compraMercado = r.atual;
  const somaBandeja = computed(() => bandejaMercado.value.reduce((s, d) => s + d.valor, 0));
  const perguntaMercado = computed(() => compraMercado.value && compraMercado.value.etapas ? r.pergunta.value : null);
  // Classe da moeda/nota: tipo + cor do valor (0,5 vira "v0_5", pois o ponto não serve em classe).
  const classeDinheiro = valor => LB.mercado.dinheiro.find(d => d.valor === valor).tipo + ' v' + String(valor).replace('.', '_');
  const ouvirMercado = computed(() => {
    const c = compraMercado.value;
    if (!c) return '';
    if (c.tipo === 'montar') return 'Pague ' + falado(c.total);
    return r.etapa.value === 0 ? frase(c) : fraseTroco(c);
  });
  // Última pergunta da compra: só nela aparece a mensagem de parabéns (e Próxima/Concluir).
  const finalMercado = computed(() => !compraMercado.value || !compraMercado.value.etapas || r.etapa.value === compraMercado.value.etapas.length - 1);

  // Acertou o total: espera um instante, mostra a pergunta do troco (com a nota) e rola a tela até ela.
  function escolherMercado(valor) {
    const c = compraMercado.value;
    r.escolher(valor);
    if (r.estado.value !== 'correto' || finalMercado.value) return;
    setTimeout(() => {
      if (compraMercado.value !== c || r.etapa.value !== 0) return;   // saiu da tela ou mudou de compra
      r.seguir();
      Vue.nextTick(() => {
        const el = document.getElementById('etapa-troco');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      ctx.falarSozinho(fraseTroco(c));
    }, 1100);
  }

  // Nível 1: cada toque põe uma moeda ou nota na bandeja; ao chegar no preço, confere (também ao tirar).
  function conferirBandeja() {
    r.limpar();
    const soma = somaBandeja.value, total = compraMercado.value.total;
    if (soma === total) r.acertou('Pagou certinho: ' + reais(total) + '! ⭐', LB.elogio() + ' Pagou certinho!');
    else if (soma > total) r.errou('Passou! Você pôs ' + reais(soma) + '. Toque numa nota ou moeda da bandeja para tirar.');
  }

  function porDinheiro(valor) {
    if (r.estado.value === 'correto') return;
    bandejaMercado.value.push({ valor, id: Date.now() + '-' + Math.random() });
    conferirBandeja();
  }

  function tirarDinheiro(id) {
    if (r.estado.value === 'correto') return;
    bandejaMercado.value = bandejaMercado.value.filter(d => d.id !== id);
    conferirBandeja();
  }

  return {
    ...r.exportar('Mercado'), escolherMercado, finalMercado, perguntaMercado, comprasMercado: r.lista, compraMercado, ultimaDoMercado: r.ultimo,
    bandejaMercado, somaBandeja, classeDinheiro, ouvirMercado, reaisMercado: reais, porDinheiro, tirarDinheiro
  };
};
