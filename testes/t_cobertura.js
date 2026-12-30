// Motor de cobertura (build/cobertura.js): contas dos trechos, linhas de código e a trava "código novo sem teste", numa cópia.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { cobertas, unir } = require('../build/cobertura-v8.js');
const { linhasDeCodigo } = require('../build/cobertura.js');

let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHA: ' + m); } };

// 1. Trechos do V8: função nunca chamada desfaz o trecho de fora; união junta
const r = cobertas(100, [{ ranges: [{ startOffset: 0, endOffset: 100, count: 1 }, { startOffset: 40, endOffset: 60, count: 0 }] }]);
ok(JSON.stringify(r) === '[[0,40],[60,100]]', 'trecho de função sem chamada fica de fora: ' + JSON.stringify(r));
ok(JSON.stringify(unir([[[0, 10]], [[5, 20], [30, 40]]])) === '[[0,20],[30,40]]', 'união de execuções');

// 1b. Gancho do navegador: recarregar a página traz o mesmo arquivo duas vezes; as duas contam
const { juntar } = require('../build/cobertura-gancho.js');
const url = 'file://' + path.join(__dirname, '..', 'js/x.js');
const fn = (a, b) => [{ ranges: [{ startOffset: 0, endOffset: 30, count: 1 }, { startOffset: a, endOffset: b, count: 0 }] }];
const j = juntar([{ url, source: 'x'.repeat(30), functions: fn(10, 20) }, { url, source: 'x'.repeat(30), functions: fn(0, 10) },
  { url: 'https://fora/a.js', source: 'x', functions: [] }]);
ok(JSON.stringify(j) === '{"js/x.js":[[0,30]]}', 'recarregar: junta as duas medições do mesmo arquivo · ' + JSON.stringify(j));

// 1b2. Função de um motor rodada na página (script sem nome): credita no arquivo do motor
{
  const fonte = require('fs').readFileSync(path.join(__dirname, '..', 'build/antes-depois-pagina.js'), 'utf8');
  const m = fonte.match(/function \w+\([^)]*\) \{[\s\S]*?\n\}/);   // primeira função do arquivo
  const src = '(' + m[0] + ')';
  const k = juntar([{ url: '', source: src, functions: [{ functionName: '', ranges: [{ startOffset: 0, endOffset: src.length, count: 1 }] },
    { functionName: m[0].match(/function (\w+)/)[1], ranges: [{ startOffset: 1, endOffset: src.length - 1, count: 1 }] }] }]);
  const r = k['build/antes-depois-pagina.js'];
  ok(r && r[0][0] === m.index && r[0][1] === m.index + m[0].length, 'função de motor rodada na página: credita no arquivo · ' + JSON.stringify(r));
}

// 1b2b. Função que começa no 1º caractere do script (page.evaluate(() => ...)) também conta
{
  const fonte = require('fs').readFileSync(path.join(__dirname, '..', 'build/antes-depois-pagina.js'), 'utf8');
  const m = fonte.match(/function \w+\([^)]*\) \{[\s\S]*?\n\}/);
  const k = juntar([{ url: '', source: m[0], functions: [{ functionName: '', ranges: [{ startOffset: 0, endOffset: m[0].length, count: 1 }] },
    { functionName: '', ranges: [{ startOffset: 0, endOffset: m[0].length, count: 1 }] }] }]);
  const r = k['build/antes-depois-pagina.js'];
  ok(r && r[0][0] === m.index, 'função no início do script: credita no arquivo · ' + JSON.stringify(r));
}

// 1b2c. Função curta (menos de 40 letras): credita só se o texto é único entre os motores
{
  const curta = texto => juntar([{ url: '', source: texto, functions: [{ functionName: '', ranges: [{ startOffset: 0, endOffset: texto.length, count: 1 }] },
    { functionName: '', ranges: [{ startOffset: 0, endOffset: texto.length, count: 1 }] }] }]);
  ok(curta("() => LB.app.irPara('missao')")['build/capturas-telas.js'], 'função curta e única: credita no arquivo');
  ok(!Object.keys(curta('process.exitCode')).length, 'texto curto repetido em vários motores: não credita');
  ok(!Object.keys(curta('() => 1')).length, 'texto curtíssimo: não credita');
}

// 1b3. Servidor local dos testes (servir) conta como o arquivo; script grande sem endereço (do Playwright) é ignorado
{
  const loc = juntar([{ url: 'http://127.0.0.1:4321/js/y.js?v=1', source: 'x'.repeat(30), functions: fn(10, 20) },
    { url: '', source: 'y'.repeat(30000), functions: [{ functionName: 'f', ranges: [{ startOffset: 5, endOffset: 900, count: 1 }] }] }]);
  ok(JSON.stringify(loc) === '{"js/y.js":[[0,10],[20,30]]}', 'servidor local e script grande · ' + JSON.stringify(loc));
}

// 1c. Endereços do V8: file://, caminho absoluto e nome dado ao vm valem; o resto (evalmachine, node:) não
const { relativo } = require('../build/cobertura.js');
const R = path.join(__dirname, '..');
ok(relativo('file://' + R + '/js/a.js') === 'js/a.js' && relativo(R + '/js/b.js') === 'js/b.js' && relativo('js/c.js') === 'js/c.js'
  && relativo('evalmachine.<anonymous>') === null && relativo('node:fs') === null, 'endereços do V8 viram caminhos do projeto');

// 2. Só conta linha de código (não comentário, não chave solta)
const cod = linhasDeCodigo("'use strict';\n// nota\n/* a\n b */\nconst a = 1;\nif (a) {\n  f();\n}\n\n");
ok(cod.map(l => l.n).join() === '5,6,7', 'linhas de código: ' + cod.map(l => l.n));

// 3. Trava, numa cópia: arquivo com 4 linhas de código
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'cob-'));
const w = (rel, t) => { fs.mkdirSync(path.dirname(path.join(raiz, rel)), { recursive: true }); fs.writeFileSync(path.join(raiz, rel), t); };
const fonte = 'const a = 1;\nconst b = 2;\nconst c = 3;\nconst d = 4;\n';
w('js/a.js', fonte);
w('build/fichas/etapas.json', JSON.stringify({ etapas: { t_x: 'testes/t_x.js' } }));
w('testes/t_x.js', '');
fs.mkdirSync(path.join(raiz, 'docs'));
const dir = path.join(raiz, 'dados'); fs.mkdirSync(path.join(dir, 'v8'), { recursive: true });
const dados = rodado => {   // 5 execuções de navegador e 5 de Node (mínimo para a conferência valer)
  for (let i = 0; i < 5; i++) {
    fs.writeFileSync(path.join(dir, `nav-t-${i}.json`), JSON.stringify({ 'js/a.js': rodado }));
    // execução de Node: o arquivo inteiro rodou, menos a função que ocupa o fim dele
    const f = { functionName: '', isBlockCoverage: true, ranges: [{ startOffset: 0, endOffset: fonte.length, count: 1 }] };
    fs.writeFileSync(path.join(dir, 'v8', `c${i}.json`), JSON.stringify({ result: [{ url: 'file://' + path.join(raiz, 'js/a.js'), functions: [f] }, { url: 'node:fs', functions: [] }, { url: 'file:///nao/existe.js', functions: [] }] }));
  }
};
const cob = (...a) => spawnSync(process.execPath, [path.join(__dirname, '../build/cobertura.js'), ...a],
  { env: { ...process.env, CONTEUDO_RAIZ: raiz, COBERTURA_DIR: dir }, encoding: 'utf8' });

dados([]);   // nada do navegador: só o Node cobre o arquivo
let s = cob('--fixar');
ok(/Base gravada/.test(s.stdout), 'fixar grava a base');
s = cob('--conferir');
ok(s.status === 0 && /100%/.test(s.stdout), 'tudo coberto: passa · ' + s.stdout.trim());

// Telas do motor: resumo por pasta, linhas de um arquivo e o relatório em docs/
s = cob();
ok(/\| js \| 1 \| 4 \| 0 \| 100% \|/.test(s.stdout) && /Mais linhas sem teste:/.test(s.stdout), 'resumo por pasta · ' + s.stdout.split('\n')[2]);
ok(/js\/a.js: 0 de 4 linhas sem teste\n\(nenhuma\)/.test(cob('--arquivo', 'js/a.js').stdout), '--arquivo mostra as linhas sem teste');
ok(/não medido/.test(cob('--arquivo', 'conteudo/x.js').stdout), '--arquivo fora de js/ e build/: avisa');
cob('--relatorio');
ok(/# Cobertura dos testes[\s\S]*\| \*\*Total\*\* \| 1 \| 4 \| 0 \| \*\*100%\*\* \|/.test(fs.readFileSync(path.join(raiz, 'docs/COBERTURA.md'), 'utf8')), 'relatório em docs/COBERTURA.md');

// código novo sem teste num arquivo que já estava na base
w('js/a.js', fonte + 'const e = 5;\nconst f = 6;\n');
ok(cob('--conferir').status === 0, 'até 2 linhas soltas passam (ruído de tempo)');
w('js/a.js', fonte + 'const e = 5;\nconst f = 6;\nconst g = 7;\n');
s = cob('--conferir');
ok(s.status === 1 && /\+3 linha\(s\) sem teste/.test(s.stdout) && /Crie ou amplie um teste/.test(s.stdout), 'linhas novas sem teste: falha e manda criar teste · ' + s.stdout);
ok(/js\/a.js: 3 de 7 linhas sem teste \(57%\)/.test(cob().stdout), 'resumo lista o arquivo com linhas sem teste');

// arquivo novo sem teste
w('js/a.js', fonte); w('js/nova.js', 'const x = 1;\nconst y = 2;\n');
s = cob('--conferir');
ok(s.status === 1 && /js\/nova.js: arquivo novo/.test(s.stdout), 'arquivo novo sem teste falha');

// teste que não está nas etapas nunca roda
w('js/nova.js', ''); w('testes/t_solto.js', '');
s = cob('--conferir');
ok(s.status === 1 && /t_solto.js: teste fora/.test(s.stdout), 'teste fora das etapas falha');

// caminhos: trecho no meio de uma linha que nunca rodou (o outro lado do "se", o "|| padrão")
fs.rmSync(path.join(raiz, 'testes/t_solto.js'));
const doisCam = 'const a = 1 ? 2 : 3, b = 1 || 4;\n';
const navB = (t, ...partes) => {   // partes = trechos que NÃO rodaram
  const rod = []; let pos = 0;
  for (const p of partes) { const i = t.indexOf(p); rod.push([pos, i]); pos = i + p.length; }
  rod.push([pos, t.length]);
  fs.writeFileSync(path.join(dir, 'nav-b.json'), JSON.stringify({ 'js/b.js': rod }));
};
w('js/b.js', doisCam); navB(doisCam, ': 3', '|| 4');
const umCam = 'const z = 1 ? 2 : 3;\n', iz = umCam.indexOf(': 3');   // motor (build/) com 1 caminho sem teste: aceito
w('build/x.js', umCam); fs.writeFileSync(path.join(dir, 'nav-c.json'), JSON.stringify({ 'build/x.js': [[0, iz], [iz + 3, umCam.length]] }));
s = cob('--conferir');
ok(s.status === 1 && /js\/b.js: arquivo novo com 2 caminho\(s\) sem teste \(aceito até 1\): linha 1 «: 3»; linha 1 «\|\| 4»/.test(s.stdout), 'arquivo novo com caminhos sem teste falha · ' + s.stdout);
cob('--fixar');
ok(JSON.parse(fs.readFileSync(path.join(raiz, 'build/fichas/cobertura.json'), 'utf8')).arquivos['js/b.js'].caminhos === 2, 'base guarda os caminhos');
s = cob('--conferir');
ok(s.status === 0 && /3 caminho\(s\) ainda sem teste/.test(s.stdout), 'caminhos já na base passam · ' + s.stdout);
ok(/2 caminho\(s\) sem teste\n {2}linha 1: : 3\n {2}linha 1: \|\| 4/.test(cob('--arquivo', 'js/b.js').stdout), '--arquivo mostra os caminhos');
s = cob();
ok(/js\/b.js: 0 de 1 linhas sem teste \(100%\), 2 caminho\(s\) sem teste\n {2}build\/x.js: 0 de 1 linhas sem teste \(100%\), 1 caminho/.test(s.stdout)
  && /\| build \(motores\) \| 1 \| 1 \| 0 \| 100% \| 1 \|/.test(s.stdout), 'resumo: mais caminhos primeiro, motor na pasta build · ' + s.stdout);
cob('--relatorio');
ok(/\| js\/b.js \| 1 \| 0 \| 100% \| 2 \|\n\| build\/x.js \| 1 \| 0 \| 100% \| 1 \|/.test(fs.readFileSync(path.join(raiz, 'docs/COBERTURA.md'), 'utf8')), 'relatório mostra os caminhos');
const quatro = 'const a = 1 ? 2 : 3, b = 1 || 4, c = 1 ? 5 : 6, d = 1 || 7;\n';
w('js/b.js', quatro); navB(quatro, ': 3', '|| 4', ': 6', '|| 7');
s = cob('--conferir');
ok(s.status === 1 && /js\/b.js: \+2 caminho\(s\) sem teste \(eram 2, agora 4\)/.test(s.stdout), 'caminhos novos sem teste: falha · ' + s.stdout);
const base = JSON.parse(fs.readFileSync(path.join(raiz, 'build/fichas/cobertura.json'), 'utf8'));
delete base.arquivos['js/b.js'].caminhos; delete base.tolerancia_linhas; delete base.tolerancia_caminhos;
base.arquivos['js/sumiu.js'] = { linhas: 1, sem: 0, caminhos: 0 };
fs.writeFileSync(path.join(raiz, 'build/fichas/cobertura.json'), JSON.stringify(base));
s = cob('--conferir');
ok(s.status === 0 && /saíram da base \(rode --fixar\): js\/sumiu.js/.test(s.stdout), 'base antiga sem caminhos nem folgas: aceita o de hoje e avisa o que saiu · ' + s.stdout);
cob('--fixar');
const nova = JSON.parse(fs.readFileSync(path.join(raiz, 'build/fichas/cobertura.json'), 'utf8'));
ok(nova.tolerancia_linhas === 2 && nova.tolerancia_caminhos === 1 && !nova.arquivos['js/sumiu.js'], 'fixar põe as folgas e tira o que saiu');

// poucos dados (rodada parcial) não vale como conferência
fs.rmSync(path.join(dir, 'v8'), { recursive: true });
s = cob('--conferir');
ok(s.status === 1 && /sem dados suficientes/.test(s.stdout), 'rodada parcial não confere');


// Gancho num script sem nome de arquivo (node -e): página fechada por fora (sem o close do gancho) não quebra ao navegar nem ao fechar o navegador
{
  const dirG = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cob-gancho-'));
  const roteiro = "(async () => { const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await (await b.newContext()).newPage();" +
    " await p.setContent('<p>oi</p>'); await Object.getPrototypeOf(p).close.call(p); await p.goto('about:blank').catch(() => {});" +
    " await b.close(); console.log('fim'); })()";
  const sg = require('child_process').spawnSync(process.execPath, ['-r', path.join(__dirname, '../build/cobertura-gancho.js'), '-e', roteiro],
    { env: { ...process.env, COBERTURA_DIR: dirG }, encoding: 'utf8', cwd: path.join(__dirname, '..') });
  ok(sg.status === 0 && sg.stdout.includes('fim') && fs.readdirSync(dirG).every(f => f.includes('-desconhecido-') || !f.startsWith('nav-')), 'gancho em node -e: nome "desconhecido" e medida parada sem quebrar · ' + sg.stdout + sg.stderr.slice(0, 300));
  fs.rmSync(dirG, { recursive: true, force: true });
}
// Projeto vazio e sem COBERTURA_DIR: pasta padrão que não existe (sem dados), pastas de código que faltam, arquivo sem linhas
{
  const vazioP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cob-vazio-'));
  const env0 = { ...process.env, CONTEUDO_RAIZ: vazioP }; delete env0.COBERTURA_DIR;
  const s = require('child_process').execFileSync(process.execPath, ['-e', "const c = require(process.argv[1]); const d = c.lerDados(); console.log(JSON.stringify([c.medidos().length, Object.keys(d.por).length, d.vistos.nav, c.pct({ linhas: 0, sem: 0 })]))", path.join(__dirname, '../build/cobertura.js')], { env: env0, encoding: 'utf8' }).trim();
  ok(s === '[0,0,0,100]', 'projeto vazio: nada medido, sem dados, arquivo sem linhas = 100% · ' + s);
  fs.rmSync(vazioP, { recursive: true, force: true });
}
fs.rmSync(raiz, { recursive: true, force: true });
console.log(falhas ? `${falhas} falha(s) em t_cobertura` : 'OK t_cobertura: trechos, linhas, caminhos e a trava de código sem teste');
process.exit(falhas ? 1 : 0);
