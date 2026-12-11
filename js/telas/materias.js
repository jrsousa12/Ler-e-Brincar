// Mapa do app por matéria (Etapa B, 27/11): telas "Português", "Matemática" e "Prêmios".
// LB.materiaDe é a fonte única de onde fica cada brincadeira (Voltar e Concluir voltam para lá).
// Teste: testes/t_materias.js
LB.materiaDe = {
  silabas: 'portugues', memoria: 'portugues', 'som-figura': 'portugues', ordem: 'portugues',
  mercado: 'matematica', trem: 'matematica', pacote: 'matematica',
  relogio: 'matematica',
  regua: 'matematica',
  formas: 'matematica',
  grafico: 'matematica',
  ditado: 'portugues',
  letrafalta: 'portugues',
  ortografia: 'portugues',
  frase: 'portugues',
  rimas: 'portugues',
  pontuacao: 'portugues',
  dourado: 'matematica',
  metade: 'matematica',
  reta: 'matematica',
  parimpar: 'matematica'
};

// Telas de cada aba do menu de baixo (Início, Brincar, Prêmios) (para acender a aba certa)
LB.areaDaTela = function (tela, filtroMateria) {
  'use strict';
  // Português e Matemática não têm aba própria: tudo isso acende "Brincar" (layout Clau, 09/12)
  if (LB.materiaDe[tela] || ['brincar', 'portugues', 'matematica', 'ler', 'historia', 'atividades', 'atividade'].includes(tela)) return 'brincar';
  if (['premios', 'recompensas', 'jornada', 'album', 'cuidar', 'colorir', 'colorir-item'].includes(tela)) return 'premios';
  return 'home';
};

LB.usarMaterias = function (ctx, atividades) {
  'use strict';
  const area = Vue.computed(() => LB.areaDaTela(ctx.tela.value, atividades.filtroMateria.value));
  // Questões (Português) ou Contas (Matemática): lista de atividades só daquela matéria
  function abrirQuestoes(materia) {
    atividades.filtroMateria.value = materia;
    ctx.irPara('atividades');
  }
  // Barra de % dos cartões: jogo = melhor rodada (100 = concluído); Questões, Contas e Histórias = feitas ÷ total.
  const progressoDe = (id) => ctx.concluidos.value[id] ? 100 : (ctx.progresso.value[id] || 0);
  const pctDe = (lista) => lista.length ? Math.round(100 * lista.filter(x => ctx.concluidos.value[x.id]).length / lista.length) : 0;
  const pctQuestoes = Vue.computed(() => pctDe(LB.CONTEUDO.activities.filter(a => a.materia === 'lingua-portuguesa')));
  const pctContas = Vue.computed(() => pctDe(LB.CONTEUDO.activities.filter(a => a.materia === 'matematica')));
  const pctHistorias = Vue.computed(() => pctDe(LB.CONTEUDO.stories));
  return { area, abrirQuestoes, progressoDe, pctQuestoes, pctContas, pctHistorias };
};
