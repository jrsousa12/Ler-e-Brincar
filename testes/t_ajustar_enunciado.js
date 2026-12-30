// Teste guardado: casos raros do motor dos enunciados longos (build/ajustar-enunciado.js), que o t_ajustar não passa:
// nível 1, enunciado sem "Leia:", explicação nova, folha com erro de cada tipo e gravar com explicação. Tudo numa cópia.
// Uso: node testes/t_ajustar_enunciado.js
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const copia = require('./_gerador');
const raiz = path.join(__dirname, '..');
const E = require(path.join(raiz, 'build/ajustar-enunciado.js'));
const L = require(path.join(raiz, 'build/fichas/qualidade.json')).limites;
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// 1. Conferência pura
ok(E.partes('') === null && E.partes(undefined) === null, 'sem enunciado ou sem "Leia:": não separa');
const leia = { id: 'lp-x', nivel: 1, enunciado: 'Leia: "Ana pegou o guarda-chuva." Por quê?', opcoes: ['Chovia', 'Fazia sol', 'Era noite'], correta: 0 };
ok(E.conferir(leia, 'x'.repeat(L.enunciado_nivel1 + 1)).join().includes('até ' + L.enunciado_nivel1), 'nível 1: usa o limite do nível 1');
ok(E.conferir(leia, 'Ana pegou o guarda-chuva. Por quê?').join().includes('perdeu o jeito Leia'), 'recusa quem perde o jeito Leia: "texto" pergunta');
const solto = { id: 'lp-y', nivel: 2, enunciado: 'Ana pegou o guarda-chuva e saiu. Por quê?', opcoes: ['Chovia', 'Fazia sol', 'Era noite'], correta: 0 };
ok(!E.conferir(solto, 'Ana pegou o guarda-chuva. Por quê?').length, 'sem "Leia:": compara o enunciado inteiro');
ok(!E.conferir(solto, 'Leia: "Ana pegou o guarda-chuva." Por quê?').length, 'sem "Leia:" antes e com "Leia:" depois: aceita');
ok(E.conferir(solto, 'Ana saiu. Por quê?', 'x'.repeat(L.explicacao + 1)).join().includes('explicação com'), 'explicação nova acima do limite: recusa');
ok(!E.conferir(solto, 'Ana saiu. Por quê?', 'Curta.').length, 'explicação nova curta: aceita');

// 2. Folha e aplicar numa cópia
const c = copia('build/gerar-lp.js');
const env = { ...process.env, CONTEUDO_RAIZ: c.pasta, REVISAO_RAIZ: c.pasta };
const rodar = args => { try { return execFileSync('node', [path.join(raiz, 'build/ajustar-enunciado.js'), ...args], { env }).toString(); } catch (e) { return e.stdout.toString(); } };
const item = args => execFileSync('node', [path.join(raiz, 'build/item.js'), ...args], { env }).toString();
const longo = 'Helena e a mãe leram a receita juntas, passo a passo, para não esquecer nenhum ingrediente do bolo de laranja. ' +
  'Depois foram ao mercado da esquina comprar farinha, ovos e leite. Por que leram a receita passo a passo?';
item(['lp-253', 'enunciado=' + longo]);
item(['lp-254', '-x', 'explicacao']);
item(['lp-254', 'enunciado=' + longo]);
const folha = path.join(c.pasta, 'enunciado-revisao.txt');
let saida = rodar(['lp-253', 'lp-254']);
const txt = fs.readFileSync(folha, 'utf8');
ok(/2 enunciado/.test(saida) && txt.includes('lp-253 | enunciado=Helena') && txt.includes('# explicação: \n'), 'folha de enunciado sem "Leia:" e item sem explicação');
const curto = 'Helena e a mãe leram a receita juntas, passo a passo, para não esquecer nenhum ingrediente do bolo. Por que leram assim?';
fs.writeFileSync(folha, [
  'lp-99999 | enunciado=Qualquer coisa?',
  'lp-253 | pergunta=Só a pergunta?',
  'lp-253 | texto=Ela disse "oi" e saiu.',
  'lp-253 | texto=Helena saiu.',
  'lp-254 | enunciado=' + curto
].join('\n') + '\n');
saida = rodar(['--aplicar', folha]);
ok(saida.includes('RECUSADO lp-99999: não existe'), 'item que não existe: recusado');
ok(saida.includes('RECUSADO lp-253: falta texto= (ou enunciado=)'), 'sem texto nem enunciado: recusado');
ok(saida.includes('RECUSADO lp-253: aspas dentro do texto'), 'aspas duplas no texto: recusado');
ok(/RECUSADO lp-253: .*(sumiu|saiu do texto)/.test(saida), 'texto que perde a pista: recusado · ' + (saida.split('\n').find(l => l.startsWith('RECUSADO lp-253: a')) || ''));
ok(saida.includes('ok lp-254:'), 'enunciado novo bom: aceito');
fs.writeFileSync(folha, 'lp-254 | enunciado=' + curto + ' | explicacao=Elas leram passo a passo para não esquecer nenhum ingrediente.\n');
saida = rodar(['--aplicar', folha, '--gravar']);
ok(saida.includes('gravado') && item(['lp-254']).includes('para não esquecer nenhum ingrediente.'), 'grava o enunciado e a explicação nova');
ok(/"id":"lp-254".*"explicacao":"Elas leram/.test(c.ler('registro.jsonl')), 'registro guarda a explicação nova');
fs.writeFileSync(folha, 'lp-253 | texto=' + curto + '\n');
ok(rodar(['--aplicar', folha]).includes('ok lp-253:'), 'texto= sem pergunta, em item sem "Leia:": usa só o texto');
fs.writeFileSync(folha, 'lp-002 | texto=O menino comeu uma maçã.\n');
ok(/ok lp-002: \d+ letras/.test(rodar(['--aplicar', folha])), 'texto= sem pergunta, em item com "Leia:": mantém a pergunta antiga');
item(['lp-255', '-x', 'enunciado']);
ok(rodar(['lp-255']).includes('Nenhum enunciado precisa de ajuste.'), 'item sem enunciado: nada a ajustar');

c.apagar();
console.log(falhas ? falhas + ' falha(s) em t_ajustar_enunciado' : 'OK t_ajustar_enunciado: nível 1, sem "Leia:", explicação nova, recusas e gravar');
process.exit(falhas ? 1 : 0);
