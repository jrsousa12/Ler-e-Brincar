// Teste guardado: fotos certas das telas (build/telas-certas.js), com 3 telas e só o celular
// (CAPTURAS_TAMANHOS, CAPTURAS_TELAS) em pasta temporária (TELAS_CERTAS_PASTA, PREVIAS_PASTA).
// Confere: --fixar grava; sem mudança passa; tela mudada, nova e sumida falham com folha "certa | agora";
// navegador de outra versão e robô do GitHub só avisam; --fixar de uma tela só.
// Uso: node testes/t_telas_certas.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const raiz = path.join(__dirname, '..');

let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_telas_certas-'));
const certas = path.join(tmp, 'certas'), cel = path.join(certas, 'celular');
const rodar = (env, ...a) => {
  const amb = { ...process.env, PREVIAS_PASTA: tmp, TELAS_CERTAS_PASTA: certas, CAPTURAS_TAMANHOS: 'celular', CAPTURAS_TELAS: '3', ...env };
  delete amb.CI; Object.assign(amb, env);
  const r = spawnSync(process.execPath, [path.join(raiz, 'build', 'telas-certas.js'), ...a], { encoding: 'utf8', timeout: 300000, env: amb });
  return { cod: r.status, saida: (r.stdout || '') + (r.stderr || '') };
};
const fotos = () => fs.readdirSync(cel).filter(f => f.endsWith('.png')).sort();

// 1) --fixar grava as fotos certas e a versão do navegador
let r = rodar({}, '--fixar');
ok(r.cod === 0 && /\d+ foto\(s\) certa\(s\) gravada\(s\)/.test(r.saida), '--fixar grava · ' + r.saida.trim());
const lista = fotos();
ok(lista.length >= 3 && fs.readFileSync(path.join(certas, 'navegador.txt'), 'utf8').trim().length > 0, '--fixar: fotos e navegador.txt');

// 2) Sem mudança: passa
r = rodar({});
ok(r.cod === 0 && /0 mudaram\./.test(r.saida), 'sem mudança passa · ' + r.saida.trim());

// 3) Uma foto certa trocada (como se a tela tivesse mudado), uma apagada (tela nova) e uma a mais (tela sumiu)
const [a, b, c] = lista;
fs.copyFileSync(path.join(cel, b), path.join(cel, a));
fs.unlinkSync(path.join(cel, c));
fs.copyFileSync(path.join(cel, b), path.join(cel, '99-sumiu.png'));
r = rodar({});
const rel = fs.readFileSync(path.join(tmp, 'telas-certas.txt'), 'utf8');
ok(r.cod === 1 && /3 mudaram/.test(r.saida) && /--fixar/.test(r.saida), 'mudança falha e ensina o --fixar · ' + r.saida.trim());
ok(new RegExp(`celular/${a.replace('.png', '')}: \\d+ pixels diferentes`).test(rel), 'relatório aponta os pixels da tela mudada · ' + rel);
ok(/tela nova, sem foto certa/.test(rel) && /99-sumiu: a tela sumiu/.test(rel), 'relatório: tela nova e tela que sumiu');
ok(/folha: .*telas-certas-celular\.png/.test(r.saida) && fs.existsSync(path.join(tmp, 'telas-certas-celular.png')), 'folha certa | agora');

// 4) Navegador de outra versão ou robô do GitHub: só avisa
const nav = path.join(certas, 'navegador.txt'), versao = fs.readFileSync(nav, 'utf8');
fs.writeFileSync(nav, 'outro-navegador\n');
r = rodar({});
ok(r.cod === 0 && /AVISO: fotos certas tiradas no navegador outro-navegador/.test(r.saida), 'outra versão só avisa · ' + r.saida.trim());
fs.writeFileSync(nav, versao);
r = rodar({ CI: 'true' });
ok(r.cod === 0 && /AVISO: robô do GitHub/.test(r.saida), 'robô só avisa · ' + r.saida.trim());

// 5) --fixar só de uma tela: as outras continuam diferentes; depois --fixar de tudo volta a passar
r = rodar({}, '--fixar', 'celular/' + a.replace('.png', ''), '99-sumiu');
ok(r.cod === 0 && /1 foto\(s\) certa/.test(r.saida) && !fs.existsSync(path.join(cel, '99-sumiu.png')), '--fixar de uma tela e tira a que sumiu · ' + r.saida.trim());
r = rodar({});
ok(r.cod === 1 && /1 mudaram/.test(r.saida), 'só a tela não fixada continua mudada · ' + r.saida.trim());
rodar({}, '--fixar');
ok(rodar({}).cod === 0 && fotos().join() === lista.join(), '--fixar de tudo volta ao normal');


// 6) Lista de mentira (CAPTURAS_LISTA): tablet deitado escuro e calmo, com classe, tela que quebra e erro solto;
//    --fixar com erro sai com falha; foto certa de outro tamanho e sem navegador.txt
const certas2 = path.join(tmp, 'certas2'), falsa = path.join(tmp, 'lista.js');
fs.writeFileSync(falsa, `module.exports = { TAMANHOS: { 'tablet-deitado': { width: 844, height: 390, escuro: true, calmo: true, classes: 'teste-a teste-b' } }, TELAS: [
  ['01-inicio', () => { LB.app.irPara('home'); queueMicrotask(() => { throw new Error('erro solto'); }); }],
  ['02-erro', () => { throw new Error('tela quebrada'); }]
], TELAS_EXTRAS: [] };`);
const env2 = { TELAS_CERTAS_PASTA: certas2, CAPTURAS_LISTA: falsa };
r = rodar(env2, '--fixar');
ok(r.cod === 1 && /ERRO: .*tablet-deitado\/02-erro: .*tela quebrada/.test(r.saida) && /erro solto/.test(r.saida) && /1 foto\(s\) certa/.test(r.saida), '--fixar com tela quebrada: grava e sai com falha · ' + r.saida.trim());
fs.copyFileSync(path.join(cel, lista[0]), path.join(certas2, 'tablet-deitado', '01-inicio.png'));   // foto de celular: outro tamanho
fs.unlinkSync(path.join(certas2, 'navegador.txt'));
r = rodar(env2);
ok(/tablet-deitado\/01-inicio: tamanho diferente/.test(r.saida) && /navegador \?, este é/.test(r.saida) && fs.existsSync(path.join(tmp, 'telas-certas-tablet-deitado.png')), 'tamanho diferente, sem navegador.txt e folha do tablet deitado · ' + r.saida.trim());
fs.rmSync(tmp, { recursive: true, force: true });
console.log(falhas ? `${falhas} falha(s)` : 'ok: fotos certas (gravar, conferir, mudou, nova, sumiu, avisos, fixar uma)');
process.exit(falhas ? 1 : 0);
