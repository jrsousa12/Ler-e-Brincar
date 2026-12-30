// Telas "Atividades" (lista de uma matéria) e "Atividade" (uma questão de LP ou Matemática).
// Cada cartão é uma habilidade da BNCC. Tocar nele abre uma rodada de 10 perguntas seguidas.
LB.usarAtividades = function (ctx) {
  'use strict';
  const { ref, computed } = Vue;
  const TAMANHO_RODADA = 10;
  const atividadeAtual = ref(null);
  const rodada = ref([]);                              // perguntas da rodada atual
  const posicao = ref(0);                              // posição da pergunta atual dentro da rodada
  const filtroMateria = ref('lingua-portuguesa');   // 'lingua-portuguesa' (Questões) ou 'matematica' (Contas)

  const atividadesFiltradas = computed(() => {
    const todas = LB.CONTEUDO.activities;
    if (filtroMateria.value === 'todas') return todas;
    return todas.filter(a => a.materia === filtroMateria.value);
  });

  // Cartões da lista: uma habilidade da BNCC vira um cartão só (ex.: "Sílabas", "Somas e subtrações").
  const gruposAtividades = computed(() => {
    const grupos = new Map();
    for (const a of atividadesFiltradas.value) {
      const chave = a.materia + '|' + a.habilidadeBNCC;
      if (!grupos.has(chave)) grupos.set(chave, { chave, titulo: LB.nomeHabilidade(a.habilidadeBNCC, a.titulo), icone: LB.iconeHabilidade(a.habilidadeBNCC, a.materia), materia: a.materia, itens: [] });
      grupos.get(chave).itens.push(a);
    }
    return [...grupos.values()].map(g => {
      const feitos = g.itens.filter(a => ctx.concluidos.value[a.id]).length;
      return { ...g, feitos, pct: Math.round(100 * feitos / g.itens.length) };
    });
  });

  // Rodada: 10 perguntas sorteadas, sem enunciado repetido; as que ainda não foram feitas vêm primeiro.
  function sortearRodada(itens) {
    const vistos = new Set(), novas = [], feitas = [];
    for (const a of [...itens].sort(() => Math.random() - 0.5)) {
      if (vistos.has(a.enunciado)) continue;
      vistos.add(a.enunciado);
      (ctx.concluidos.value[a.id] ? feitas : novas).push(a);
    }
    return [...novas, ...feitas].slice(0, TAMANHO_RODADA);
  }

  function abrirGrupo(g) {
    const fila = sortearRodada(g.itens);
    abrirAtividade(fila[0], fila);
  }

  const ra = LB.criarResposta(ctx, () => {
    const a = atividadeAtual.value;
    return {
      item: a, id: a.id, materia: a.materia, habilidade: a.habilidadeBNCC, titulo: a.titulo,
      aoAcertar: () => ctx.marcarConcluido(a.id),
      aoPrimeira: (deprimeira) => ctx.anotarCaderno(a, deprimeira)
    };
  });

  // Abre uma pergunta. Sem rodada (ex.: vinda do caderno), a rodada é só ela.
  function abrirAtividade(a, fila) {
    rodada.value = fila && fila.length ? fila : [a];
    posicao.value = Math.max(0, rodada.value.indexOf(a));
    atividadeAtual.value = LB.sortearOpcoes(a); // ordem dos botões muda a cada vez
    a = atividadeAtual.value;
    filtroMateria.value = a.materia;   // o Voltar leva à lista da matéria certa
    ra.zerar();
    ctx.tela.value = 'atividade';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    ctx.falarSozinho(LB.voz.textoPergunta(a.enunciado, LB.escritaCerta.ehEscrita(a) ? [] : a.opcoes)); // escrita certa: só a pergunta
  }

  // Próxima pergunta da rodada; na última, celebra e volta à lista.
  function concluirAtividade() {
    const prox = rodada.value[posicao.value + 1];
    if (prox) { abrirAtividade(prox, rodada.value); return; }
    LB.festa.grande(ctx.ajustes.value.som !== false);
    rodada.value = [];
    posicao.value = 0;
    ctx.terminarItem('atividades');
  }

  const progressoRodada = computed(() => rodada.value.length > 1 ? (posicao.value + 1) + ' de ' + rodada.value.length : '');

  return { atividadeAtual, filtroMateria, atividadesFiltradas, gruposAtividades, ra, abrirAtividade, abrirGrupo, concluirAtividade, progressoRodada };
};
