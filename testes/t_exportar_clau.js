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
ok(cli('--clau').status === 1, '--clau sem pasta dá erro');
const clauDe = (nome, corpo) => { const d = path.join(tmp, nome, 'ferramentas/lib'); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}'); fs.writeFileSync(path.join(d, 'regras.js'), 'export const validarAssunto = ' + corpo); return path.join(tmp, nome); };
const v2 = cli('--clau', clauDe('clau2', "a => [a.id + ': tipo A', a.id + ': tipo A', a.id + '-q01: tipo B'];")).stdout;
ok(/Validador de lá: \d+× tipo A \| \d+× tipo B/.test(v2), 'validador de lá: tipos contados, o mais comum primeiro · ' + v2.split('\n')[0]);
ok(/Validador de lá: sem erros/.test(cli('--clau', clauDe('clau3', 'a => [];')).stdout), 'validador de lá sem mensagens: sem erros');
ok(E.pastaPrevias() === (process.env.PREVIAS_PASTA || path.join(__dirname, '..', 'build/previas')), 'sem PREVIAS_PASTA, as prévias vão para build/previas');

// Questões fora do formato de lá: cada regra acusa; assunto pequeno, sem nome de habilidade e matéria desconhecida
const ruim = E.converterQuestao({ id: 'x-1', habilidadeBNCC: 'EF00XX00', nivel: 9, tipo: 'outro', enunciado: 'E?', opcoes: ['a'], correta: 5, explicacao: ' ' }, 'lb-x', 1, () => 5);
ok(ruim.tipo === 'outro', 'tipo sem par lá fica como está');
const er = E.conferirQuestao(ruim);
for (const m of ['tipo outro sem par lá', 'nível fora de 1 a 3', 'sem explicação', 'precisa de 3 ou 4 alternativas', 'certa fora das opções']) ok(er.includes(m), 'conferir acusa: ' + m);
const peq = E.montarAssuntos({ lp: [{ id: 'x-1', habilidadeBNCC: 'EF00XX00', materia: 'artes', nivel: 9, tipo: 'outro', enunciado: 'E?', opcoes: ['a', 'b'], correta: 0, explicacao: '' }], mat: [], respostas: LB.respostas });
ok(peq.length === 1 && peq[0].id === 'lb-ef00xx00' && peq[0].titulo === 'EF00XX00' && peq[0].materia === 'artes', 'assunto de uma parte, sem nome da habilidade e matéria desconhecida');
const rp = E.relatorio(peq);
ok(rp.erros.length >= 3 && rp.texto.includes('## Erros de formato') && rp.texto.includes('menos de 10 questões: lb-ef00xx00'), 'relatório lista os erros e os assuntos pequenos');

// Linha de comando com conteúdo fora do formato: FALHOU e sai com erro
const falsa = path.join(tmp, 'conteudo');
fs.mkdirSync(falsa);
for (const f of ['historias', 'colorir', 'silabas', 'mat']) fs.writeFileSync(path.join(falsa, f + '.js'), 'LB.' + f + ' = [];');
fs.writeFileSync(path.join(falsa, 'lp.js'), 'LB.lp = ' + JSON.stringify([{ id: 'lp-001', habilidadeBNCC: 'EF35LP04', materia: 'lingua-portuguesa', nivel: 9, tipo: 'multipla', enunciado: 'E?', opcoes: ['a', 'b', 'c'], correta: 0, explicacao: 'a' }]) + ';');
const ff = spawnSync('node', [path.join(__dirname, '..', 'build/exportar-clau.js')], { env: { ...process.env, PREVIAS_PASTA: tmp, CONTEUDO_RAIZ: falsa }, encoding: 'utf8' });
ok(ff.status === 1 && /^FALHOU: 1 assuntos, 1 questões, 1 erro/m.test(ff.stdout), 'conteúdo fora do formato: FALHOU · ' + ff.stdout.trim());
fs.rmSync(tmp, { recursive: true, force: true });

if (falhas) { console.log('t_exportar_clau: ' + falhas + ' falha(s)'); process.exit(1); }
console.log('t_exportar_clau: OK (' + assuntos.length + ' assuntos, ' + total + ' questões)');
