// Área do responsável: progresso, onde errou mais (por habilidade da BNCC) e impressão.
LB.usarResponsavel = function (ctx) {
  'use strict';
  const { ref, computed, watch } = Vue;
  const C = LB.CONTEUDO;
  const registros = ref([]);
  const desenhoParaImprimir = ref(C.colorir[0] ? C.colorir[0].id : '');
  const NOMES = { leitura: '📖 Leitura', 'lingua-portuguesa': '📝 Português', matematica: '🧮 Matemática' };

  watch(ctx.tela, async (t) => { if (t === 'responsavel') registros.value = await LB.tentativas.todas(); });

  // Só a 1ª tentativa de cada pergunta conta para a taxa de acerto.
  const porMateria = computed(() => Object.keys(NOMES).map(mat => {
    const primeiras = registros.value.filter(r => r.materia === mat && r.tentativa === 1);
    const certas = primeiras.filter(r => r.acertou).length;
    return {
      materia: mat, nome: NOMES[mat], respondidas: primeiras.length,
      taxa: primeiras.length ? Math.round(certas / primeiras.length * 100) : null
    };
  }));

  const ondeErrou = computed(() => {
    const grupos = {};
    for (const r of registros.value) {
      const g = grupos[r.habilidade] || (grupos[r.habilidade] = {
        habilidade: r.habilidade, materia: NOMES[r.materia] || r.materia, erros: 0, total: 0, titulos: new Set()
      });
      if (r.tentativa === 1) g.total++;
      if (!r.acertou) { g.erros++; g.titulos.add(r.titulo); }
    }
    return Object.values(grupos).filter(g => g.erros > 0)
      .sort((a, b) => b.erros - a.erros).slice(0, 6)
      .map(g => ({ ...g, exemplos: [...g.titulos].slice(0, 3).join(' · ') }));
  });

  const feitosPorArea = computed(() => {
    const n = lista => lista.filter(x => ctx.concluidos.value[x.id]).length;
    const lp = C.activities.filter(a => a.materia === 'lingua-portuguesa');
    const mat = C.activities.filter(a => a.materia === 'matematica');
    return [
      { nome: '📖 Histórias', feitos: n(C.stories), total: C.stories.length },
      { nome: '📝 Português', feitos: n(lp), total: lp.length },
      { nome: '🧮 Matemática', feitos: n(mat), total: mat.length },
      { nome: '🎨 Desenhos', feitos: n(C.colorir), total: C.colorir.length }
    ];
  });

  // Atividades com erro primeiro; completa com as ainda não feitas.
  function imprimirAtividades(materia) {
    const daMateria = C.activities.filter(a => a.materia === materia);
    const comErro = new Set(registros.value.filter(r => !r.acertou).map(r => r.id));
    const lista = [...daMateria.filter(a => comErro.has(a.id)),
      ...daMateria.filter(a => !comErro.has(a.id) && !ctx.concluidos.value[a.id]),
      ...daMateria].filter((a, i, arr) => arr.indexOf(a) === i).slice(0, 8);
    LB.impressao.imprimir(LB.impressao.atividades(lista, materia === 'matematica' ? 'Matemática' : 'Português'));
  }
  function imprimirDesenho() {
    const c = C.colorir.find(x => x.id === desenhoParaImprimir.value);
    if (c) LB.impressao.imprimir(LB.impressao.desenho(c));
  }

  // Evolução no tempo (contas em js/evolucao.js).
  const evolucao = computed(() => {
    const lista = LB.evolucao.semanas(registros.value, new Date(), 6);
    const linhas = LB.evolucao.MATERIAS.map(m => ({
      nome: NOMES[m], resumo: LB.evolucao.resumo(lista, m),
      semanas: lista.map(s => ({ rotulo: s.rotulo, ...s.mat[m] }))
    }));
    return { linhas, rotulos: lista.map(s => s.rotulo), diasEstaSemana: lista[lista.length - 1].dias,
      mudancas: LB.evolucao.habilidades(registros.value, new Date()) };
  });

  const noCaderno = computed(() => LB.caderno.total(ctx.caderno.value));
  // Resumo dos últimos 7 dias (contas em js/resumosemana.js); "Copiar" leva o texto para mandar por mensagem
  const resumoSemana = computed(() => LB.resumoSemana.calcular(registros.value, new Date(), ctx.diasMissao.value, noCaderno.value));
  const resumoCopiado = ref(false);
  async function copiarResumo() {
    try { await navigator.clipboard.writeText(resumoSemana.value.texto); resumoCopiado.value = true; }
    catch (e) { resumoCopiado.value = false; ctx.perguntar({ titulo: 'Copie o resumo', texto: resumoSemana.value.texto, sim: 'Fechar', nao: 'Voltar' }); }
    setTimeout(() => { resumoCopiado.value = false; }, 2500);
  }
  const niveis = computed(() => LB.nivel.painel(ctx.caderno.value && ctx.caderno.value.niv)); // js/nivel.js

  // Foco: o adulto marca uma habilidade e a missão do dia dá prioridade a ela (js/missao.js).
  const opcoesFoco = ['lingua-portuguesa', 'matematica'].map(mat => ({
    nome: NOMES[mat],
    habs: [...new Set(C.activities.filter(a => a.materia === mat && a.habilidadeBNCC).map(a => a.habilidadeBNCC))]
      .map(h => ({ h, nome: LB.nomeHabilidade(h) })).sort((a, b) => a.nome.localeCompare(b.nome))
  }));
  const foco = computed({
    get: () => ctx.ajustes.value.foco || '',
    set: v => { ctx.ajustes.value.foco = v; }
  });

  return {
    registros, evolucao, noCaderno, resumoSemana, resumoCopiado, copiarResumo, niveis, opcoesFoco, foco, porMateria, ondeErrou, feitosPorArea, desenhoParaImprimir,
    imprimirAtividades, imprimirDesenho
  };
};
