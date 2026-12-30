// Teste do motor 6 (build/tudo.js): mapa de etapas, ficha coerente e etapas internas.
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { escolher, INTERNAS, FICHA } = require('../build/tudo.js');

const RAIZ = path.join(__dirname, '..');

// 1. Toda etapa citada no mapa/navegador existe; todo comando aponta para arquivo real.
const nomes = Object.keys(FICHA.etapas);
for (const lista of [...Object.values(FICHA.mapa), FICHA.navegador]) {
  for (const n of lista) assert.ok(nomes.includes(n), `etapa desconhecida no mapa: ${n}`);
}
for (const [n, cmd] of Object.entries(FICHA.etapas)) {
  if (cmd === 'interno') assert.ok(INTERNAS[n], `etapa interna sem função: ${n}`);
  else assert.ok(fs.existsSync(path.join(RAIZ, cmd.split(' ')[0])), `arquivo não existe: ${cmd}`);
}

// 2. Todo teste da pasta testes/ está na lista de etapas.
for (const f of fs.readdirSync(path.join(RAIZ, 'testes')).filter((f) => /^t_.*\.js$/.test(f))) {
  assert.ok(nomes.includes(f.replace('.js', '')), `teste fora da ficha: ${f}`);
}

// 3. Escolha pelos arquivos alterados.
let r = escolher(['conteudo/lp.js']);
assert.ok(r.etapas.includes('validar') && r.etapas.includes('t_conteudo'));
assert.ok(!r.etapas.includes('t_gerar_mat'));
r = escolher(['js/sorteio.js']);
assert.ok(r.etapas.includes('t_sorteio') && r.etapas.includes('t_app'), 'prefixos js/ e js/sorteio.js somam');
r = escolher(['testes/t_item.js']);
assert.ok(r.etapas.includes('t_item'), 'teste alterado roda a si mesmo');
r = escolher(['README.md', 'build/fichas/mat.json']);
assert.deepStrictEqual(r.soltos, ['README.md']);
assert.deepStrictEqual(r.etapas, ['sintaxe', 'tamanho', 'varredura', 'catalogo', 't_gerar_mat', 't_importar_mat', 't_ajustar_mat']);
// Ordem segue a ficha, não a do mapa.
r = escolher(['conteudo/x.js']);
assert.deepStrictEqual(r.etapas, nomes.filter((n) => r.etapas.includes(n)));

// 4. Etapas internas passam no projeto atual.
assert.deepStrictEqual(INTERNAS.sintaxe(), []);
assert.deepStrictEqual(INTERNAS.tamanho(), []);

// 5. O comando de verdade, com uma ficha pequena (ETAPAS_FICHA) e a medição numa pasta temporária
{
  const os = require('os');
  const { spawnSync } = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tudo-'));
  const ficha = path.join(tmp, 'etapas.json');
  fs.writeFileSync(ficha, JSON.stringify({ limite_linhas: 300, navegador: ['falha'], mapa: { 'README.md': ['passa'] },
    etapas: { tamanho: 'interno', passa: 'build/cobertura.js --arquivo js/nao-existe.js', falha: 'build/apagar-item.js', cobertura: 'build/cobertura.js --arquivo js/nao-existe.js' } }));
  const tudo = (...a) => spawnSync(process.execPath, [path.join(RAIZ, 'build/tudo.js'), ...a], { cwd: RAIZ, encoding: 'utf8',
    env: { ...process.env, ETAPAS_FICHA: ficha, TUDO_TEMPOS: path.join(tmp, 'tempos.json'), COBERTURA_DIR: process.env.COBERTURA_DIR || path.join(tmp, 'cob') } });
  let x = tudo('--lista');
  assert.ok(x.status === 0 && /Etapas: tamanho, passa, falha, cobertura/.test(x.stdout), 'lista: ' + x.stdout);
  x = tudo('--rapido', '--lista');
  assert.ok(/Etapas: tamanho, passa\n/.test(x.stdout), 'rápido: sem as do navegador nem a cobertura · ' + x.stdout);
  x = tudo('--mudados', '--lista');
  assert.ok(x.status === 0 && /Nenhum arquivo alterado|Etapas:/.test(x.stdout), 'mudados: ' + x.stdout);
  // rodada completa fora de outra rodada medida: prepara a pasta da medição (aqui, a temporária)
  const cob = path.join(tmp, 'cob-nova');
  x = spawnSync(process.execPath, [path.join(RAIZ, 'build/tudo.js')], { cwd: RAIZ, encoding: 'utf8',
    env: { ...process.env, ETAPAS_FICHA: ficha, TUDO_TEMPOS: path.join(tmp, 'tempos.json'), COBERTURA_DIR: '', TUDO_COBERTURA_PASTA: cob, NODE_OPTIONS: '' } });
  assert.ok(x.status === 1 && fs.existsSync(cob), 'rodada completa prepara a pasta da medição · ' + x.stdout);
  x = tudo();
  assert.ok(x.status === 1 && /✓ passa/.test(x.stdout) && /✗ falha/.test(x.stdout) && /FALHOU: falha/.test(x.stdout), 'rodada com falha: ' + x.stdout);
  assert.ok(/Uso: node build\/apagar-item/.test(x.stdout), 'mostra o detalhe da etapa que falhou');
  x = tudo('--rapido');
  assert.ok(x.status === 0 && /TUDO OK \(2 etapas\)/.test(x.stdout), 'rápido sem falhas: ' + x.stdout);
  fs.rmSync(tmp, { recursive: true, force: true });
}

// 6. Numa pasta de mentira (PROJETO_RAIZ): erro de sintaxe, arquivo grande, pastas que faltam e git com mudanças
//    (no robô do GitHub o projeto chega limpo e sem erro: estes caminhos só rodam aqui)
{
  const os = require('os');
  const { spawnSync } = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tudo-raiz-'));
  fs.mkdirSync(path.join(tmp, 'js'));
  fs.writeFileSync(path.join(tmp, 'js/ruim.js'), 'const = ;\n');
  fs.writeFileSync(path.join(tmp, 'js/grande.js'), '1;\n'.repeat(5));
  const ficha = path.join(tmp, 'etapas.json');
  fs.writeFileSync(ficha, JSON.stringify({ limite_linhas: 3, navegador: [], mapa: { 'js/': ['sintaxe', 'tamanho', 'mudo'] },
    etapas: { sintaxe: 'interno', tamanho: 'interno', mudo: path.join(RAIZ, 'build/cobertura-v8.js') } }));
  spawnSync('git', ['init', '-q'], { cwd: tmp });
  const x = spawnSync(process.execPath, [path.join(RAIZ, 'build/tudo.js'), '--mudados'], { cwd: tmp, encoding: 'utf8',
    env: { ...process.env, PROJETO_RAIZ: tmp, ETAPAS_FICHA: ficha, TUDO_TEMPOS: path.join(tmp, 'tempos.json') } });
  assert.ok(x.status === 1 && /Sem etapa ligada.*etapas\.json/.test(x.stdout), 'mudados acha os arquivos novos no git · ' + x.stdout);
  assert.ok(/✗ sintaxe .*1 problema\(s\)\n {4}erro de sintaxe: js\/ruim\.js/.test(x.stdout), 'erro de sintaxe apontado · ' + x.stdout);
  assert.ok(/✗ tamanho .*\n {4}js\/grande\.js: 5 linhas \(limite 3\)/.test(x.stdout), 'arquivo grande apontado · ' + x.stdout);
  assert.ok(/✓ mudo /.test(x.stdout), 'etapa que não escreve nada também passa');
  fs.rmSync(tmp, { recursive: true, force: true });
  // git sem nada alterado: nada a conferir; pasta padrão da medição
  const limpo = fs.mkdtempSync(path.join(os.tmpdir(), 't_tudo-limpo-'));
  spawnSync('git', ['init', '-q'], { cwd: limpo });
  const xl = spawnSync(process.execPath, [path.join(RAIZ, 'build/tudo.js'), '--mudados'], { cwd: limpo, encoding: 'utf8', env: { ...process.env, PROJETO_RAIZ: limpo } });
  assert.ok(xl.status === 0 && /Nenhum arquivo alterado/.test(xl.stdout), 'git sem mudança: nada a conferir · ' + xl.stdout);
  fs.rmSync(limpo, { recursive: true, force: true });
  const tpc = process.env.TUDO_COBERTURA_PASTA; delete process.env.TUDO_COBERTURA_PASTA;
  assert.ok(require(path.join(RAIZ, 'build/tudo.js')).pastaCobertura() === path.join(RAIZ, 'build/previas/cobertura'), 'sem TUDO_COBERTURA_PASTA: build/previas/cobertura');
  if (tpc !== undefined) process.env.TUDO_COBERTURA_PASTA = tpc;
}

// 7. Etapas ao mesmo tempo (build/tudo-fila.js): resultado na ordem da ficha, a cobertura só depois de todas,
//    etapa que passa do tempo máximo é parada, saída de erro aparece, tempos guardados e --um-por-vez
{
  const os = require('os');
  const { spawnSync } = require('child_process');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_tudo-fila-'));
  const marca = path.join(tmp, 'lenta-acabou');
  const script = (n, codigo) => { fs.writeFileSync(path.join(tmp, n + '.js'), codigo); return path.join(tmp, n + '.js'); };
  const etapas = {
    lenta: script('lenta', `setTimeout(() => { require('fs').writeFileSync(${JSON.stringify(marca)}, '1'); console.log('lenta ok'); }, 800);`),
    rapida: script('rapida', "console.log('rapida ok');"),
    dorme: script('dorme', 'setTimeout(() => {}, 20000);'),
    grita: script('grita', "console.error('saiu no erro'); process.exit(1);"),
    cobertura: script('ultima', `const ok = require('fs').existsSync(${JSON.stringify(marca)}); console.log(ok ? 'depois de todas' : 'antes'); process.exit(ok ? 0 : 1);`),
  };
  const ficha = path.join(tmp, 'etapas.json'), tempos = path.join(tmp, 'tempos.json');
  fs.writeFileSync(ficha, JSON.stringify({ limite_linhas: 300, navegador: ['rapida'], mapa: {}, etapas }));
  const tudo = (...a) => spawnSync(process.execPath, [path.join(RAIZ, 'build/tudo.js'), ...a], { cwd: RAIZ, encoding: 'utf8',
    env: { ...process.env, ETAPAS_FICHA: ficha, TUDO_TEMPOS: tempos, TUDO_PRAZO: '1500', TUDO_VAGAS: '4', COBERTURA_DIR: process.env.COBERTURA_DIR || path.join(tmp, 'cob') } });
  let x = tudo();
  const ordem = x.stdout.split('\n').filter((l) => /^[✓✗] /.test(l)).map((l) => l.slice(2).split(' ')[0]);
  assert.deepStrictEqual(ordem, ['lenta', 'rapida', 'dorme', 'grita', 'cobertura'], 'resultado na ordem da ficha · ' + x.stdout);
  assert.ok(x.status === 1 && /✓ lenta/.test(x.stdout) && /✓ cobertura .*depois de todas/.test(x.stdout), 'cobertura só depois de todas · ' + x.stdout);
  assert.ok(/✗ dorme[\s\S]*parou: passou do tempo máximo/.test(x.stdout), 'etapa que passa do tempo é parada · ' + x.stdout);
  assert.ok(/✗ grita[\s\S]*saiu no erro/.test(x.stdout), 'saída de erro aparece no detalhe · ' + x.stdout);
  assert.ok(/4 etapa\(s\) ao mesmo tempo/.test(x.stdout) && /FALHOU: dorme, grita/.test(x.stdout), 'quatro de cada vez · ' + x.stdout);
  const t = JSON.parse(fs.readFileSync(tempos, 'utf8'));
  assert.ok(t.lenta >= 0.7 && t.dorme >= 1.4, 'tempos guardados para a próxima rodada · ' + JSON.stringify(t));
  fs.unlinkSync(marca);
  x = tudo('--um-por-vez');
  assert.ok(/1 etapa\(s\) ao mesmo tempo/.test(x.stdout) && /✓ cobertura/.test(x.stdout), '--um-por-vez (com os tempos guardados) · ' + x.stdout);
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Robô do GitHub: a cada envio roda a conferência completa (com navegador e cobertura), depois das bibliotecas
{
  const robo = fs.readFileSync(path.join(RAIZ, '.github/workflows/verificar.yml'), 'utf8');
  assert.ok(/^on:\n {2}push:/m.test(robo), 'robô roda a cada envio');
  const testes = robo.split(/^ {2}testes:$/m)[1] || '';
  assert.ok(/needs: verificar/.test(testes), 'testes rodam depois de garantir o vendor/');
  assert.ok(/playwright" install --with-deps chromium/.test(testes), 'robô instala o navegador dos testes');
  assert.ok(/--prefix "\$HOME\/pw"/.test(testes) && /NODE_PATH=\$HOME\/pw\/node_modules/.test(testes), 'Playwright fora do projeto (testes em cópia também acham)');
  assert.ok(/run: .*node build\/tudo\.js 2>&1[^\n]*exit \$\{PIPESTATUS\[0\]\}/.test(testes) && !/tudo\.js --(rapido|mudados)/.test(testes),
    'robô roda a conferência completa e falha quando ela falha');
  assert.ok(/if: failure\(\)[\s\S]*upload-artifact[\s\S]*tudo\.log/.test(testes), 'robô guarda o relatório quando falha');
}

// fila sem prioridade nem mostrar: só a ordem
require(path.join(RAIZ, 'build/tudo-fila.js')).fila(['a', 'b'], async (n) => ({ ok: n }), { vagas: 2 }).then((r) => assert.deepStrictEqual(r.map((x) => x.ok), ['a', 'b'], 'fila sem prioridade: ordem da lista'));
console.log('t_tudo: OK');
