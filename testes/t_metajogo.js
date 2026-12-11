// Teste guardado: meta dos jogos (js/metajogo.js) — banco fechado e meta de 3 desafios por dia.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (c, msg) => { if (!c) { falhas++; console.log('FALHA: ' + msg); } };
const caixa = { console, Math, Date, JSON, Array, Object, Number, String };
caixa.window = caixa;
vm.createContext(caixa);
vm.runInContext(fs.readFileSync(path.join(raiz, 'vendor/vue.global.prod.js'), 'utf8') + ';this.Vue = Vue;', caixa);
vm.runInContext('this.LB = { rodada: { embaralhar: l => [...l] } };', caixa);
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/metajogo.js'), 'utf8'), caixa);
const { ref } = caixa.Vue, M = caixa.LB.metaJogo;
const ctx = { concluidos: ref({}), progresso: ref({}) };
ctx.marcarConcluido = id => { ctx.concluidos.value = { ...ctx.concluidos.value, [id]: true }; };

// Banco fechado de 4 itens
M.registrar('lista', () => 4);
const itens = [1, 2, 3, 4].map(id => ({ id }));
ok(M.pct(ctx, 'lista') === 0, 'banco: começa em 0%');
M.anotar(ctx, 'lista', 1); M.anotar(ctx, 'lista', 1);
ok(M.pct(ctx, 'lista') === 25, 'banco: item repetido não conta duas vezes (25%)');
ok(M.pendentes(ctx, 'lista', itens, 2).every(x => x.id !== 1), 'banco: sorteia primeiro o que falta');
ok(M.pendentes(ctx, 'lista', itens, 4).length === 4, 'banco: completa a rodada com itens já feitos se faltar');
M.anotar(ctx, 'lista', 2); M.anotar(ctx, 'lista', 3);
ok(!ctx.concluidos.value.lista && M.pct(ctx, 'lista') === 75, 'banco: 75% sem ✓ enquanto faltar item');
const fim = M.anotar(ctx, 'lista', 4);
ok(fim.novo && ctx.concluidos.value.lista && M.pct(ctx, 'lista') === 100, 'banco: só acabou o banco, ✓ e 100%');
M.virarDia(ctx);
ok(ctx.concluidos.value.lista === true, 'banco: virar o dia não tira o ✓');

// Meta por dia (3 desafios)
M.registrar('gera', null);
M.anotar(ctx, 'gera'); M.anotar(ctx, 'gera');
ok(M.pct(ctx, 'gera') === 67 && !ctx.concluidos.value.gera, 'dia: 2 de 3 = 67% sem ✓');
const m = M.anotar(ctx, 'gera');
ok(m.novo && ctx.concluidos.value.gera && M.pct(ctx, 'gera') === 100, 'dia: 3º desafio cumpre a meta');
ok(!M.anotar(ctx, 'gera').novo && M.pct(ctx, 'gera') === 100, 'dia: passar da meta não trava nem estraga');
ctx.progresso.value = { ...ctx.progresso.value, gera: { dia: '2000-01-01', n: 3 } };
M.virarDia(ctx);
ok(!ctx.concluidos.value.gera && M.pct(ctx, 'gera') === 0 && ctx.concluidos.value.lista, 'dia: ao virar o dia o ✓ sai e zera; o banco fica');

// Progresso antigo (número, da regra velha): sai o ✓ sem prova
ctx.progresso.value = { gera: 100 }; ctx.concluidos.value = { gera: true, 'lp-001': true };
M.virarDia(ctx);
ok(!ctx.concluidos.value.gera && ctx.concluidos.value['lp-001'], 'migração: ✓ antigo de jogo sai; itens normais ficam');

console.log(falhas ? 't_metajogo: ' + falhas + ' falha(s)' : 't_metajogo: OK');
process.exit(falhas ? 1 : 0);
