// Tela "Selos": progresso geral, conquistas e selos da missão do dia (missões e dias seguidos).
LB.usarSelos = function (ctx) {
  'use strict';
  const { computed } = Vue;
  const C = LB.CONTEUDO;
  const feitos = lista => lista.filter(x => ctx.concluidos.value[x.id]).length;

  const totalItens = computed(() => C.stories.length + C.activities.length + C.colorir.length);
  const totalConcluidos = computed(() => Object.keys(ctx.concluidos.value).length);
  const progressoGeral = computed(() =>
    totalItens.value ? Math.round(totalConcluidos.value / totalItens.value * 100) : 0);

  const historiasLidas = computed(() => feitos(C.stories));
  const atividadesConcluidas = computed(() => feitos(C.activities));
  const coloridos = computed(() => feitos(C.colorir));

  const missoesFeitas = computed(() => ctx.diasMissao.value.length);
  const seguidos = () => ctx.diasSeguidos.value;

  const selos = computed(() => [
    { id: 'missao1', nome: 'Primeira Missão', emoji: '🚀', icone: 'icones/ui/foguete.webp', desbloqueado: missoesFeitas.value >= 1 },
    { id: 'missao10', nome: '10 Missões', emoji: '🛰️', icone: 'icones/ui/satelite.webp', desbloqueado: missoesFeitas.value >= 10 },
    { id: 'dias3', nome: '3 Dias Seguidos', emoji: '🔥', icone: 'icones/ui/fogo.webp', desbloqueado: seguidos() >= 3 },
    { id: 'dias7', nome: '7 Dias Seguidos', emoji: '🌈', icone: 'icones/ui/arcoiris.webp', desbloqueado: seguidos() >= 7 },
    { id: 'dias15', nome: '15 Dias Seguidos', emoji: '👑', icone: 'icones/ui/coroa.webp', desbloqueado: seguidos() >= 15 },
    { id: 'iniciante', nome: 'Leitor Iniciante', emoji: '🌱', icone: 'icones/ui/broto.webp', desbloqueado: historiasLidas.value >= 1 },
    { id: 'devorador', nome: 'Devorador de Histórias', emoji: '📚', icone: 'icones/ui/historias.webp', desbloqueado: historiasLidas.value >= 5 },
    { id: 'matematico', nome: 'Pequeno Matemático', emoji: '🧮', icone: 'icones/ui/contas.webp', desbloqueado: atividadesConcluidas.value >= 5 },
    { id: 'artista', nome: 'Artista', emoji: '🎨', icone: 'icones/ui/colorir.webp', desbloqueado: coloridos.value >= 3 },
    { id: 'cinquenta', nome: '50 Estrelas', emoji: '⭐', icone: 'icones/ui/estrela.webp', desbloqueado: ctx.estrelas.value >= 50 },
    { id: 'cem', nome: 'Colecionador', emoji: '🌟', icone: 'icones/ui/brilho.webp', desbloqueado: ctx.estrelas.value >= 100 },
    { id: 'explorador', nome: 'Explorador', emoji: '🧭', icone: 'icones/ui/bussola.webp', desbloqueado: totalConcluidos.value >= 10 },
    { id: 'campeao', nome: 'Campeão', emoji: '🏆', icone: 'icones/ui/premios.webp', desbloqueado: progressoGeral.value >= 50 }
  ]);
  const selosDesbloqueados = computed(() => selos.value.filter(s => s.desbloqueado).length);

  return { totalItens, totalConcluidos, progressoGeral, selos, selosDesbloqueados, missoesFeitas };
};
