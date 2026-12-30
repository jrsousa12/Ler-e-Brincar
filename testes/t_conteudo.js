// Teste guardado: regra de resposta certa + validador. Uso: node testes/t_conteudo.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// 1. Regra de resposta certa (js/respostas.js)
globalThis.LB = {};
require(path.join(raiz, 'js/respostas.js'));
const { ehCorreta } = LB.respostas;
const maca = { tipo: 'operacao', opcoes: [2, 3, 4], correta: 2 };          // mat-036
ok(ehCorreta(maca, 0) && !ehCorreta(maca, 2), 'operação: valor 2 na posição 0');
ok(ehCorreta({ tipo: 'multipla', opcoes: ['2', '3', '4'], correta: 1 }, 1), 'múltipla: posição');
ok(ehCorreta({ tipo: 'multipla', opcoes: ['2', '10', '20'], correta: '20' }, 2), 'múltipla com texto');
ok(ehCorreta({ tipo: 'completar', opcoes: ['caro', 'carro', 'x'], correta: 'carro' }, 1), 'completar');

// 2. Validador: conteúdo real passa
const validar = (env) => {
  try { return { cod: 0, saida: execFileSync('node', [path.join(raiz, 'build/validar.js')], { env: { ...process.env, ...env } }).toString() }; }
  catch (e) { return { cod: e.status, saida: e.stdout.toString() }; }
};
ok(validar({}).cod === 0, 'conteúdo real deve passar');

// 3. Validador: erros plantados numa cópia são pegos
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-'));
for (const f of fs.readdirSync(path.join(raiz, 'conteudo'))) fs.copyFileSync(path.join(raiz, 'conteudo', f), path.join(tmp, f));
const troca = (arq, de, para) => {
  const p = path.join(tmp, arq), t = fs.readFileSync(p, 'utf8');
  if (!t.includes(de)) throw new Error('trecho não achado em ' + arq + ': ' + de);
  fs.writeFileSync(p, t.replace(de, para));
};
troca('mat.js', "opcoes:[10,11,20],correta:10", "opcoes:[10,11,20],correta:11");       // mat-011 conta errada
troca('lp.js', "opcoes:['cafe','café','cafê']", "opcoes:['cafe','café','cafe']");    // lp-037 repetida
troca('lp.js', "id:'lp-012'", "id:'lp-011'");                                          // id repetido
const r = validar({ CONTEUDO_RAIZ: tmp });
ok(r.cod === 1, 'cópia com erros deve falhar');
for (const esperado of ['mat-011: conta 5 + 5 = 10', 'lp-037: opções repetidas', 'lp-011: id repetido']) {
  ok(r.saida.includes(esperado), 'validador deveria acusar "' + esperado + '"');
}
fs.rmSync(tmp, { recursive: true });

// 4. Validador: cada regra acusa o seu erro, em pastas pequenas de conteúdo de mentira (uma por grupo, abaixo de 30 erros)
const falsa = bancos => {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-falsa-'));
  for (const f of ['historias', 'lp', 'mat', 'colorir', 'silabas', 'ordem']) fs.writeFileSync(path.join(p, f + '.js'), 'LB.' + f + ' = ' + JSON.stringify(bancos[f] || []) + ';\n');
  const res = validar({ CONTEUDO_RAIZ: p });
  fs.rmSync(p, { recursive: true });
  return res;
};
const acusa = (res, lista, grupo) => {
  ok(res.cod === 1, grupo + ': deveria falhar');
  for (const e of lista) ok(res.saida.includes(e), grupo + ': deveria acusar "' + e + '"');
};
acusa(falsa({ historias: [{ id: 'historia-1', texto: ['Era uma vez.', 'Fim.'], habilidadesBNCC: ['EF99LP99', 'EF35LP04', 'EF35LP04'], perguntas: [
  { enunciado: 'Quem?', opcoes: ['a', 'b'], correta: 5 },
  { tipo: 'completar', enunciado: 'Sem lacuna', opcoes: ['a', 'b', 'c'], correta: 0, explicacao: 'a' }] }] }),
['historia-1: id fora do padrão historia-00', '2 parágrafos (3 a 6)', '2 frases (5 a 16)', '2 perguntas (precisa de 3)', 'BNCC inválida EF99LP99',
  'BNCC não combina (rode', 'historia-1#1: 2 opções (precisa de 3)', 'historia-1#1: resposta certa não está nas opções: 5', 'historia-1#1: sem explicação',
  'historia-1#2: completar sem ___'], 'histórias');
acusa(falsa({
  lp: [{ id: 'lp-001', materia: 'matematica', habilidadeBNCC: 'EF35LP99', nivel: 5, opcoes: ['a', 'b', 'c'], correta: 0, explicacao: 'a' }],
  mat: [{ id: 'mat-001', materia: 'matematica', habilidadeBNCC: 'EF02MA06', tipo: 'operacao', nivel: 2, enunciado: 'Quanto é 3 × 4?', opcoes: [11, 12, 13], correta: 12, explicacao: 'Não é 3 - 4.' }]
}), ['lp-001: matéria errada: matematica', 'lp-001: BNCC inválida EF35LP99', 'lp-001: nível inválido 5', 'mat-001: BNCC não combina: EF02MA06 → EF03MA03',
  'mat-001: use − (sinal de menos)'], 'questões');
acusa(falsa({
  colorir: [{ id: 'colorir-01', svg: '<svg viewBox="0 0 10 10"><text>oi</text></svg>' }],
  silabas: [{ id: 'sil-001', palavra: 'GATO', silabas: ['GA'], extras: ['GA'], dica: 'um gato', nivel: 9 },
    { id: 'sil-002', palavra: 'GATO', silabas: ['GA', 'TO'], extras: ['BO'], emoji: '🐱', dica: 'mia', nivel: 1 }],
  ordem: [{ id: 'ord-01', titulo: 'Bolo', frases: ['x', 'x', 'y'] }, { id: 'ord-02', titulo: 'Bolo', enunciado: 'Ponha em ordem.', frases: ['a', 'b', 'c'] }]
}), ['colorir-01: SVG sem viewBox 0 0 300 300', 'colorir-01: SVG com texto', 'sil-001: sílabas não formam a palavra GATO', 'sil-001: precisa de 2 sílabas ou mais',
  'sil-001: sílabas extras faltando ou iguais às certas', 'sil-001: sem emoji ou dica', 'sil-001: a dica entrega a palavra', 'sil-001: nível inválido 9',
  'sil-002: palavra repetida GATO', 'ord-01: sem título ou enunciado', 'ord-01: precisa de 3 frases diferentes', 'ord-02: título repetido Bolo'], 'desenhos, sílabas e ordem');

console.log(falhas ? `t_conteudo: ${falhas} falha(s)` : 't_conteudo: OK');
process.exit(falhas ? 1 : 0);
