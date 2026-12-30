// Teste guardado: motores de fotos das telas — capturas (build/capturas.js) e antes/depois (build/antes-depois.js),
// com poucas telas e tamanhos (CAPTURAS_TAMANHOS, CAPTURAS_TELAS) numa pasta temporária (PREVIAS_PASTA).
// Confere: fotos e folha-resumo; antes/depois sem mudança dá "Nada mudou"; mudança de estilo e de foto é apontada.
// Uso: node testes/t_capturas.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const raiz = path.join(__dirname, '..');

let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_capturas-'));
const rodar = (motor, env, ...a) => {
  const r = spawnSync(process.execPath, [path.join(raiz, 'build', motor), ...a], { encoding: 'utf8', timeout: 300000,
    env: { ...process.env, PREVIAS_PASTA: tmp, ...env } });
  return { cod: r.status, saida: (r.stdout || '') + (r.stderr || '') };
};

// 1) Capturas: 3 telas no celular → fotos + folha-resumo
let r = rodar('capturas.js', { CAPTURAS_TAMANHOS: 'celular', CAPTURAS_TELAS: '3' });
ok(r.cod === 0 && /celular \(390x844\): 3 telas/.test(r.saida), 'capturas: 3 telas no celular · ' + r.saida.trim());
ok(fs.readdirSync(path.join(tmp, 'capturas', 'celular')).filter(f => f.endsWith('.png')).length === 3 && fs.existsSync(path.join(tmp, 'capturas-celular.png')), 'capturas: 3 fotos e a folha');
r = rodar('capturas.js', { CAPTURAS_TAMANHOS: 'celular', CAPTURAS_TELAS: '1' }, 'tablet');
ok(r.cod === 0 && !/celular/.test(r.saida), 'capturas: filtro por tamanho (nenhum tablet na lista curta)');

// 1b) Lista de mentira (CAPTURAS_LISTA): tela escura e deitada, tela que dá erro, que rola para o lado e erro solto da página
const listaFalsa = path.join(tmp, 'lista.js');
fs.writeFileSync(listaFalsa, `module.exports = { TAMANHOS: { escuro: { width: 390, height: 844, escuro: true }, deitado: { width: 844, height: 390 } }, TELAS: [
  ['01-inicio', () => LB.app.irPara('home')],
  ['02-erro', () => { throw new Error('tela quebrada'); }],
  ['03-larga', () => { document.body.style.width = '3000px'; setTimeout(() => { throw new Error('erro solto'); }, 0); }]
], TELAS_EXTRAS: [] };`);
r = rodar('capturas.js', { CAPTURAS_LISTA: listaFalsa });
ok(r.cod === 1 && /escuro \(390x844\)/.test(r.saida) && /deitado \(844x390\)/.test(r.saida), 'capturas: escuro e deitado, com problema sai com erro · ' + r.saida.split('\n')[0]);
ok(/AVISO: rolagem para o lado em 03-larga/.test(r.saida) && /ERRO: 02-erro: .*tela quebrada/.test(r.saida) && /erro solto/.test(r.saida), 'capturas: avisa a rolagem e os erros');
fs.writeFileSync(listaFalsa, 'module.exports = { TAMANHOS: {}, TELAS: [] };');
const vazio = spawnSync(process.execPath, [path.join(raiz, 'build/capturas.js')], { encoding: 'utf8', env: { ...process.env, PREVIAS_PASTA: '', CAPTURAS_LISTA: listaFalsa } });
ok(vazio.status === 0, 'capturas: sem tamanhos não fotografa nada (pasta padrão sem gravar)');

// 2) Antes/depois: celular (com estados de toque) + impressão, 5 telas
const env = { CAPTURAS_TAMANHOS: 'celular,impressao', CAPTURAS_TELAS: '5' };
ok(rodar('antes-depois.js', env).cod === 2, 'antes/depois: sem modo mostra o uso');
r = rodar('antes-depois.js', env, 'antes');
ok(r.cod === 0 && /antes: 2 tamanhos × \d+ telas guardados/.test(r.saida) && !/ERRO/.test(r.saida), 'antes: guarda fotos e estilos · ' + r.saida.trim());
r = rodar('antes-depois.js', env, 'depois');
ok(r.cod === 0 && /Nada mudou na tela/.test(r.saida) && /folha: .*antes-depois-celular\.png/.test(r.saida), 'depois sem mudar nada: "Nada mudou" e folha · ' + r.saida.split('\n').slice(-3).join(' ')
  + ' · ' + (fs.existsSync(path.join(tmp, 'antes-depois.txt')) ? fs.readFileSync(path.join(tmp, 'antes-depois.txt'), 'utf8').split('\n').slice(1, 4).join(' / ') : ''));

// 3) Mexe no "antes" guardado (como se o CSS tivesse mudado) e compara
const pasta = path.join(tmp, 'antes-depois');
const est = JSON.parse(fs.readFileSync(path.join(pasta, 'antes', 'estilos.json'), 'utf8'));
const chave = Object.keys(est.telas).find(k => k.startsWith('celular/') && !k.includes(':'));
const lista = est.telas[chave].filter(([c]) => !c.startsWith('html>head'));
const [c0, h0] = lista[0], [, h1] = lista.find(([, h]) => h !== h0);
est.dic[h0 + 'x'] = est.dic[h0].replace(/:[^\n]*/, ': valor-de-antes');   // um estilo diferente no mesmo elemento
est.telas[chave] = est.telas[chave].map(([c, h]) => (c === c0 ? [c, h0 + 'x'] : [c, h]));
est.telas[chave].push(['html>body>div.so-no-antes', h1]);                 // elemento que "sumiu"
est.telas[chave].splice(est.telas[chave].findIndex(([c]) => c === lista[lista.length - 1][0]), 1);   // e um que "apareceu"
fs.writeFileSync(path.join(pasta, 'antes', 'estilos.json'), JSON.stringify(est));
const fotos = fs.readdirSync(path.join(pasta, 'antes', 'celular')).sort();
fs.copyFileSync(path.join(pasta, 'antes', 'celular', fotos[1]), path.join(pasta, 'antes', 'celular', fotos[0]));   // foto trocada
fs.copyFileSync(path.join(pasta, 'antes', 'impressao', fs.readdirSync(path.join(pasta, 'antes', 'impressao'))[0]), path.join(pasta, 'antes', 'celular', fotos[2]));   // tamanho diferente
fs.unlinkSync(path.join(pasta, 'depois', 'celular', fotos[3]));            // foto que não existe no depois
r = rodar('antes-depois.js', env, 'comparar');
const rel = fs.readFileSync(path.join(tmp, 'antes-depois.txt'), 'utf8');
ok(r.cod === 1 && /Detalhes:/.test(r.saida), 'comparar com mudança: falha e manda ver os detalhes');
ok(rel.includes('ESTILO ' + chave) && rel.includes('valor-de-antes') && rel.includes('(sumiu)') && rel.includes('(apareceu)'), 'relatório: estilo mudado, sumiu e apareceu');
ok(rel.includes(`FOTO celular/${fotos[0]}:`) && rel.includes(`FOTO celular/${fotos[2]}: tamanho diferente`) && rel.includes(`FOTO celular/${fotos[3]}: não existe no depois`), 'relatório: foto diferente, de outro tamanho e que sumiu');


// 4) Antes/depois com lista de mentira: tablet deitado (folha larga), tela que quebra e um pontinho que muda de cor (ruído)
const listaAD = cor => `module.exports = { TAMANHOS: { 'tablet-deitado': { width: 844, height: 390 } }, EXTRAS: {}, TELAS: [
  ['01-ponto', () => { LB.app.irPara('home'); const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:200px;top:200px;width:5px;height:5px;z-index:2147483647;background:${cor}'; document.body.appendChild(d); }],
  ['02-erro', () => { throw new Error('tela quebrada'); }]
], TELAS_EXTRAS: [] };`;
const envAD = { CAPTURAS_LISTA: listaFalsa };
fs.writeFileSync(listaFalsa, listaAD('red'));
r = rodar('antes-depois.js', envAD, 'antes');
ok(/ERRO: .*02-erro: .*tela quebrada/.test(r.saida), 'antes: avisa a tela que quebra · ' + r.saida.trim());
fs.writeFileSync(listaFalsa, listaAD('blue'));
r = rodar('antes-depois.js', envAD, 'depois');
ok(/1 com ruído/.test(r.saida) && /folha: .*antes-depois-tablet-deitado\.png/.test(r.saida) && /ruído tablet-deitado\/01-ponto\.png: \d+/.test(fs.readFileSync(path.join(tmp, 'antes-depois.txt'), 'utf8')), 'depois: pontinho vira ruído e folha do tablet deitado · ' + r.saida.trim());
ok(rodar('antes-depois.js', { PREVIAS_PASTA: '' }).cod === 2, 'sem PREVIAS_PASTA e sem modo: só o uso (pasta padrão sem gravar)');
// Diferenças de estilo com dados feitos aqui: elemento igual não conta; mudou, sumiu, apareceu; <head> fica de fora
{
  const { diferencas } = require(path.join(__dirname, '../build/antes-depois.js'));
  const A = { dic: { h1: 'color:red', h2: 'margin:0', h3: 'x:1' }, telas: { t: [['html>body', 'h2'], ['html>body>p', 'h1'], ['html>body>i', 'h2'], ['html>head>t', 'h3']] } };
  const B = { dic: { h2: 'margin:0', h4: 'color:blue' }, telas: { t: [['html>body', 'h2'], ['html>body>p', 'h4'], ['html>body>b', 'h2']] } };
  ok(JSON.stringify(diferencas(A, B, 't')) === JSON.stringify(['html>body>p  color: red → blue', 'html>body>i  (sumiu)', 'html>body>b  (apareceu)']), 'diferenças de estilo: só o que mudou · ' + JSON.stringify(diferencas(A, B, 't')));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(falhas ? `t_capturas: ${falhas} falha(s)` : 't_capturas: OK');
process.exit(falhas ? 1 : 0);
