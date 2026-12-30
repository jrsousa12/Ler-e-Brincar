// Teste guardado: motor de figuras da Matemática (build/figuras-mat.js). Uso: node testes/t_figuras_mat.js
// Trabalha numa CÓPIA do conteúdo (CONTEUDO_RAIZ); o conteudo/ real não é tocado.
'use strict';
const path = require('path');
const copia = require('./_gerador');
const { automatico } = require(path.join(__dirname, '../build/figuras-mat.js'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// 1. Automático pelo enunciado
ok(JSON.stringify(automatico('Quanto é 3 + 2?', '🍎')) === JSON.stringify({ esquerda: '🍎🍎🍎', operador: '+', direita: '🍎🍎' }), 'soma: figuras dos dois lados');
ok(automatico('Quanto é 7 − 3?', '🍪').direita === '3', 'subtração: tira o número');
ok(automatico('Qual é o dobro de 4?', '🍩').esquerda === '🍩🍩🍩🍩 🍩🍩🍩🍩', 'dobro: 2 grupos');
ok(automatico('Qual número é maior?', '⭐') === null, 'sem conta: nada automático');

// 2. Na cópia: prévia não grava; --gravar grava; recusa item que já tem figuras
const c = copia('build/figuras-mat.js');
const LB = () => { const o = {}; new Function('LB', c.ler('mat.js'))(o); return o; };
const semFig = (LB().mat || []).find(a => !a.apoioVisual && /\d+ [+−] \d+/.test(a.enunciado));
const comFig = (LB().mat || []).find(a => a.apoioVisual);
ok(semFig, "há conta sem figuras para testar");
if (semFig) {
  const p = c.pedido(semFig.id + ' | 🍬');
  const antes = c.ler('mat.js');
  ok(c.rodar([p]).cod === 0 && c.ler('mat.js') === antes, 'prévia não muda o conteúdo');
  ok(c.rodar([p, '--gravar']).cod === 0, 'grava sem erro');
  ok(LB().mat.find(a => a.id === semFig.id).apoioVisual, 'item ganhou figuras');
  ok(c.validar().cod === 0, 'validador aprova depois de gravar');
  ok(c.rodar([p]).cod === 1, 'recusa item que já tem figuras');
}
if (comFig) ok(c.rodar([c.pedido(comFig.id + ' | 🍬')]).cod === 1, 'recusa item com figuras');
ok(c.rodar([c.pedido('mat-99999 | 🍬')]).cod === 1, 'recusa id que não existe');
ok(/ERRO/.test(c.rodar([c.pasta + '/nao-existe.txt']).saida), 'pedido que não existe dá ERRO');
// Casos raros: sinal "x", sem pedido, item de Português, sem emoji, sem conta, figuras escritas à mão no último item do banco
ok(automatico('Quanto é 2 x 3?', '🍓').operador === '2 × 3', 'sinal x vira ×');
ok(/^Uso:/.test(c.rodar([]).saida), 'sem pedido mostra o uso');
const semConta = LB().mat.find(a => !a.apoioVisual && !/(\d+)\s*([+−×x])\s*(\d+)/.test(a.enunciado) && !/dobro de \d+/i.test(a.enunciado));
const s = c.rodar([c.pedido(['lp-001 | 🍬', semConta.id, semConta.id + ' | 🍬'].join('\n'))]).saida;
ok(/não é de Matemática/.test(s) && /falta o emoji/.test(s) && /não achei a conta/.test(s), 'recusa Português, falta de emoji e enunciado sem conta · ' + s);
const ultimo = LB().mat[LB().mat.length - 1];
{ const am = path.join(c.pasta, 'mat.js'); require('fs').writeFileSync(am, c.ler('mat.js').replace(/\},\s*\n\];/, '}\n];')); }
if (ultimo.apoioVisual) require('child_process').execFileSync('node', [path.join(__dirname, '../build/item.js'), ultimo.id, '-x', 'apoioVisual'], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta } });
ok(c.rodar([c.pedido(ultimo.id + ' | ⭐⭐ | +'), '--gravar']).cod === 0 && JSON.stringify(LB().mat[LB().mat.length - 1].apoioVisual) === '{"esquerda":"⭐⭐","operador":"+","direita":""}', 'figuras à mão no último item (sem vírgula no fim)');
ok(c.validar().cod === 0, 'validador aprova o último item');
c.apagar();

console.log(falhas ? `t_figuras_mat: ${falhas} falha(s)` : 't_figuras_mat: tudo certo');
process.exit(falhas ? 1 : 0);
