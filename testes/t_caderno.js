// Teste guardado: caderno de erros e pontos fracos (js/caderno.js) + escolha da missão (js/missao.js), com o nível por habilidade (js/nivel.js).
// Uso: node testes/t_caderno.js
'use strict';
const path = require('path');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

globalThis.LB = {};
for (const f of ['js/nomeshab.js', 'js/nivel.js', 'js/caderno.js', 'conteudo/historias.js', 'conteudo/lp.js', 'conteudo/mat.js', 'conteudo/colorir.js', 'js/missao.js']) {
  require(path.join(raiz, f));
}
const K = LB.caderno;
const a = { id: 'lp-001', materia: 'lingua-portuguesa', habilidadeBNCC: 'H1' };

// 1. Regra de entrar e sair
let c = K.anotar(K.vazio(), a, false, '2026-11-19');
ok(K.total(c) === 1 && c.itens['lp-001'].seguidos === 0, 'errou: entra no caderno');
c = K.anotar(c, a, true, '2026-11-20');
ok(K.total(c) === 1 && c.itens['lp-001'].seguidos === 1, '1 acerto: continua');
// Brincadeiras: só pesam a habilidade, sem criar item no caderno
const cb = K.anotarHabilidade(K.anotarHabilidade(K.vazio(), 'H9', false), 'H9', true);
ok(cb.hab.H9.certas === 1 && cb.hab.H9.erradas === 1 && Object.keys(cb.itens).length === 0, 'anotarHabilidade: soma na habilidade e não cria item');
ok(Object.keys(K.anotarHabilidade(K.vazio(), '', false).hab).length === 0, 'anotarHabilidade sem habilidade não anota');
const c2 = K.anotar(c, a, false, '2026-11-21');
ok(c2.itens['lp-001'].seguidos === 0 && c2.itens['lp-001'].desde === '2026-11-19', 'errou de novo: zera seguidos, mantém a data');
c = K.anotar(c, a, true, '2026-11-21');
ok(K.total(c) === 0, '2 acertos seguidos: sai do caderno');
ok(K.anotar(K.vazio(), a, true, 'x').itens['lp-001'] === undefined, 'acerto de primeira fora do caderno: não entra');

// 2. Peso das habilidades
let h = K.vazio();
for (let i = 0; i < 6; i++) h = K.anotar(h, { ...a, id: 'x' + i }, false, 'd');
ok(K.peso(h, 'H1') > 3.5 && K.peso(h, 'H9') === 1, 'habilidade que erra sempre pesa mais');
ok(c.hab.H1.certas === 2 && c.hab.H1.erradas === 1, 'conta certas/erradas de primeira');

// 3. Missão: revisão entra e habilidade fraca é puxada
const vue = { computed: f => ({ get value() { return f(); } }) };
globalThis.Vue = vue;
LB.CONTEUDO = { stories: LB.historias, activities: [...LB.lp, ...LB.mat], colorir: LB.colorir };
const ref = v => ({ value: v });
function criar(caderno) {
  const ctx = { concluidos: ref({}), caderno: ref(caderno), missao: ref(null), diasMissao: ref([]) };
  const m = LB.usarMissao(ctx);
  return { ctx, m };
}
const lpAlvo = LB.lp[LB.lp.length - 1];
let cad = K.anotar(K.vazio(), lpAlvo, false, '2026-11-19');
const { ctx, m } = criar(cad);
m.garantir();
const passos = ctx.missao.value.passos;
ok(passos.length === 8, 'missão continua com 8 passos');
ok(passos.some(p => p.id === lpAlvo.id && p.revisao), 'atividade do caderno volta na missão como revisão');
ok(m.publico.passosMissao.value.some(p => p.rotulo === 'Revisão de Português'), 'rótulo de revisão');
ok(new Set(passos.map(p => p.id)).size === 8, 'sem passo repetido');

// Habilidade fraca: em 200 dias simulados, aparece mais que sem peso
const habs = [...new Set(LB.mat.map(x => x.habilidadeBNCC))];
const fraca = habs[0];
let pesada = K.vazio();
for (let i = 0; i < 10; i++) pesada = K.anotar(pesada, { id: 'f' + i, materia: 'z', habilidadeBNCC: fraca }, false, 'd');
pesada.itens = {};
// Simula 800 dias (troca a data de "hoje") e conta quantas vezes a habilidade fraca cai na missão.
const contar = (cadx, conta = p => p.tipo === 'mat' && LB.mat.find(x => x.id === p.id).habilidadeBNCC === fraca) => {
  const Real = Date;
  let n = 0;
  for (let d = 1; d <= 800; d++) {
    const t = criar(cadx);
    globalThis.Date = class extends Real { constructor(...x) { super(...(x.length ? x : [Real.UTC(2026, 0, d, 12)])); } };
    t.m.garantir();
    globalThis.Date = Real;
    n += t.ctx.missao.value.passos.filter(conta).length;
  }
  return n;
};
const semPeso = contar(K.vazio()), comPeso = contar(pesada);
ok(comPeso > semPeso, `habilidade fraca puxada (${comPeso} com peso × ${semPeso} sem)`);

// Nível da habilidade (js/nivel.js): subiu até o nível 3 → as atividades de nível 3 dela passam a cair na missão.
const alta = habs.find(h => { const f = LB.nivel.faixa(h); return f && f[0] === 1 && f.includes(3); });
const ehAlta = p => { const x = p.tipo === 'mat' && LB.mat.find(y => y.id === p.id); return x && x.habilidadeBNCC === alta && x.nivel === 3; };
const subida = { ...K.vazio(), niv: { [alta]: { n: 3, u: '' } } };
const noNivel = contar(subida, ehAlta), semNivel = contar(K.vazio(), ehAlta);
ok(noNivel > semNivel, `nível 3 de ${alta} na missão depois de subir (${noNivel} × ${semNivel} antes)`);

// Foco do responsável (ajustes.foco): peso triplo e 1 passo garantido da habilidade em todo dia.
ok(K.peso(K.vazio(), 'H1', 'H1') === K.FOCO_VEZES && K.peso(K.vazio(), 'H2', 'H1') === 1, 'foco pesa o triplo só na habilidade escolhida');
const focoHab = habs[habs.length - 1];
let diasComFoco = 0;
const Real = Date;
for (let d = 1; d <= 60; d++) {
  const ctxF = { concluidos: ref({}), caderno: ref(K.vazio()), missao: ref(null), diasMissao: ref([]), ajustes: ref({ foco: focoHab }) };
  const mf = LB.usarMissao(ctxF);
  globalThis.Date = class extends Real { constructor(...x) { super(...(x.length ? x : [Real.UTC(2026, 0, d, 12)])); } };
  mf.garantir();
  globalThis.Date = Real;
  const ps = ctxF.missao.value.passos;
  if (ps.length === 8 && ps.some(p => p.tipo === 'mat' && LB.mat.find(x => x.id === p.id).habilidadeBNCC === focoHab)) diasComFoco++;
}
ok(diasComFoco === 60, `foco em todas as missões (${diasComFoco} de 60 dias)`);
// Trocar o foco refaz a missão de hoje se ainda não começou; se já começou, mantém.
const ctxT = { concluidos: ref({}), caderno: ref(K.vazio()), missao: ref(null), diasMissao: ref([]), ajustes: ref({ foco: '' }) };
const mt = LB.usarMissao(ctxT);
mt.garantir();
ctxT.ajustes.value.foco = focoHab; mt.garantir();
ok(ctxT.missao.value.foco === focoHab, 'foco novo refaz a missão não começada');
mt.marcarPasso(0); ctxT.ajustes.value.foco = ''; mt.garantir();
ok(ctxT.missao.value.foco === focoHab && ctxT.missao.value.feitos[0], 'missão já começada não muda com o foco');

// Casos raros da missão: tudo já feito, muitas revisões, itens sem nível e habilidade sem faixa, botões da tela.
{
  const feitos = {}; [...LB.historias, ...LB.lp, ...LB.mat, ...LB.colorir].forEach(x => { feitos[x.id] = true; });
  const ctxR = { concluidos: ref(feitos), caderno: ref(K.vazio()), missao: ref(null), diasMissao: ref([]), ajustes: ref({}) };
  LB.usarMissao(ctxR).garantir();
  ok(ctxR.missao.value.passos.filter(Boolean).length === 8, 'tudo já feito: a missão sorteia entre todos');
  let c4 = K.vazio(); LB.lp.slice(0, 4).forEach(x => { c4 = K.anotar(c4, x, false, 'd'); });
  const ctx4 = { concluidos: ref({}), caderno: ref(c4), missao: ref(null), diasMissao: ref([]) };
  LB.usarMissao(ctx4).garantir();
  ok(ctx4.missao.value.passos.filter(p => p.revisao && p.tipo === 'lp').length === 2, '4 no caderno: 2 revisões');
  const real = LB.CONTEUDO;
  const lpz = [1, 2, 3].map(i => ({ id: 'zl' + i, materia: 'lingua-portuguesa', habilidadeBNCC: 'ZZ' }));
  const matz = [{ id: 'zm0', materia: 'matematica', habilidadeBNCC: 'ZZ', nivel: 1 }, ...[1, 2, 3].map(i => ({ id: 'zm' + i, materia: 'matematica', habilidadeBNCC: 'ZZ', nivel: 5 }))];
  LB.CONTEUDO = { stories: real.stories, colorir: real.colorir, activities: [...lpz, ...matz] };
  const ctxZ = { concluidos: ref({ zl1: true, zl2: true, zl3: true }), caderno: ref(K.vazio()), missao: ref(null), diasMissao: ref([]),
    irPara: t => { ctxZ.tela = t; }, falarSozinho: f => { ctxZ.fala = f; }, passoAtivo: ref(-1), estrelas: ref(0), ajustes: ref({ som: false }),
    abrir: { historia: () => { ctxZ.aberto = 'historia'; }, colorir: () => { ctxZ.aberto = 'colorir'; }, atividade: () => { ctxZ.aberto = 'atividade'; } } };
  const mz = LB.usarMissao(ctxZ); mz.garantir();
  const ps = ctxZ.missao.value.passos;
  ok(ps.filter(p => p.tipo === 'lp').length === 3, 'itens sem nível já feitos: entram assim mesmo');
  ok(ps.filter(p => p.tipo === 'mat').length === 3, 'nível longe demais: entra quando não sobra outro');
  const pub = mz.publico;
  pub.fazerPasso(0); ok(ctxZ.aberto === 'historia', 'passo da história abre a história');
  pub.fazerPasso(7); ok(ctxZ.aberto === 'colorir', 'passo do desenho abre o desenho');
  ctxZ.aberto = ''; pub.fazerPasso(99); ok(ctxZ.aberto === '', 'passo que não existe não abre nada');
  const st = globalThis.setTimeout; let festa = null;
  LB.festa = { grande: som => { festa = som; } }; globalThis.setTimeout = f => f();
  ps.forEach((x, i) => mz.marcarPasso(i));
  globalThis.setTimeout = st;
  ok(festa === false && ctxZ.estrelas.value === 3, 'missão completa: festa (sem som) e 3 estrelas');
  pub.abrirMissao(); ok(ctxZ.tela === 'missao' && /completa/.test(ctxZ.fala), 'missão completa: o mascote diz para voltar amanhã');
  LB.CONTEUDO = real;
}

console.log(falhas ? `t_caderno: ${falhas} falha(s)` : `t_caderno: OK (fraca na missão: ${comPeso} × ${semPeso} sem peso; nível subido: ${noNivel} × ${semNivel})`);
process.exit(falhas ? 1 : 0);
