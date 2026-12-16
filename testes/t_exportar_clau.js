// Teste guardado: exportador para o app "Estude com a Clau" (build/exportar-clau.js, Motor 13).
// Uso: node testes/t_exportar_clau.js
'use strict';
const path = require('path');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const E = require(path.join(__dirname, '..', 'build/exportar-clau.js'));
globalThis.LB = require(path.join(__dirname, '..', 'build/carregar'))();
require(path.join(__dirname, '..', 'js/nomeshab.js'));
const ic = LB.respostas.indiceCorreto;

// Múltipla com posição: a certa vai para a 1ª alternativa
const m = E.converterQuestao({ id: 'lp-9', habilidadeBNCC: 'EF03LP04', nivel: 2, tipo: 'multipla', enunciado: 'Qual tem acento?',
  opcoes: ['cafe', 'café', 'cafê'], correta: 1, explicacao: 'Café.' }, 'lb-ef03lp04', 3, ic);
ok(m.id === 'lb-ef03lp04-q03' && m.tipo === 'multipla' && m.habilidade === 'EF03LP04' && m.origem === 'lp-9', 'campos da múltipla');
ok(m.alternativas[0] === 'café' && m.alternativas.length === 3 && m.alternativas.includes('cafe'), 'certa em 1º na múltipla');

// Conta (valor certo) vira múltipla com texto; figuras de apoio vão junto
const o = E.converterQuestao({ id: 'mat-9', habilidadeBNCC: 'EF02MA05', nivel: 1, tipo: 'operacao', enunciado: '6 + 3?',
  opcoes: [3, 9, 10], correta: 9, explicacao: '6 + 3 = 9.', apoioVisual: { esquerda: '🍎' } }, 'x', 1, ic);
ok(o.tipo === 'multipla' && o.alternativas[0] === '9' && o.apoioVisual.esquerda === '🍎', 'conta: valor certo em 1º, como texto');

// Completar vira lacuna (precisa de ___)
const c = E.converterQuestao({ id: 'lp-1', habilidadeBNCC: 'EF35LP07', nivel: 1, tipo: 'completar', enunciado: 'A ___ está quente.',
  opcoes: ['bola', 'praia', 'sopa'], correta: 'praia', explicacao: 'Praia.' }, 'x', 1, ic);
ok(c.tipo === 'lacuna' && c.alternativas[0] === 'praia' && E.conferirQuestao(c).length === 0, 'completar vira lacuna válida');
ok(E.conferirQuestao({ ...c, enunciado: 'Sem espaço.' }).includes('lacuna sem ___'), 'lacuna sem ___ é barrada');
ok(E.conferirQuestao({ ...m, alternativas: ['a', 'A', 'b'] }).includes('alternativas repetidas'), 'repetidas são barradas');

// Conteúdo de verdade: um assunto por habilidade, nenhum acima de 60, todas as questões exportadas e sem erro de formato
const assuntos = E.montarAssuntos(LB);
const total = LB.lp.length + LB.mat.length;
ok(assuntos.every(a => a.questoes.length <= 60 && a.questoes.length >= 10), 'assuntos entre 10 e 60 questões');
ok(assuntos.reduce((s, a) => s + a.questoes.length, 0) === total, 'todas as questões exportadas');
ok(new Set(assuntos.flatMap(a => a.questoes.map(q => q.origem))).size === total, 'nenhuma questão repetida ou perdida');
ok(assuntos.every(a => a.questoes.every(q => q.habilidade === a.habilidades[0])), 'questão no assunto da sua habilidade');
ok(assuntos.every(a => ['portugues', 'matematica'].includes(a.materia) && a.titulo), 'matéria e título de lá');
const r = E.relatorio(assuntos);
ok(r.erros.length === 0, 'sem erro de formato: ' + r.erros.slice(0, 3).join('; '));

// Linha de comando numa pasta temporária: --gravar e --clau com um validador de mentira; pasta errada dá erro
const fs = require('fs'), os = require('os');
const { spawnSync } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't-exportar-clau-'));
const lib = path.join(tmp, 'clau/ferramentas/lib');
fs.mkdirSync(lib, { recursive: true });
fs.writeFileSync(path.join(lib, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(lib, 'regras.js'), "export const validarAssunto = a => a.questoes.length > 50 ? [a.id + ': muitas questões'] : [];");
const cli = (...a) => spawnSync('node', [path.join(__dirname, '..', 'build/exportar-clau.js'), ...a], { env: { ...process.env, PREVIAS_PASTA: tmp }, encoding: 'utf8' });
const g = cli('--gravar', '--clau', path.join(tmp, 'clau'));
ok(g.status === 0 && /Gravado em/.test(g.stdout) && /Validador de lá: (\d+× muitas questões|sem erros)/.test(g.stdout) && /^OK: /m.test(g.stdout), 'CLI grava e confere com o validador de lá: ' + g.stdout + g.stderr);
ok(fs.existsSync(path.join(tmp, 'exportar-clau.txt')) && fs.readdirSync(path.join(tmp, 'exportar-clau')).length >= 2, 'relatório e pastas por matéria');
ok(cli('--clau', path.join(tmp, 'nada')).status === 1, 'pasta da Clau errada dá erro');
fs.rmSync(tmp, { recursive: true, force: true });

if (falhas) { console.log('t_exportar_clau: ' + falhas + ' falha(s)'); process.exit(1); }
console.log('t_exportar_clau: OK (' + assuntos.length + ' assuntos, ' + total + ' questões)');
