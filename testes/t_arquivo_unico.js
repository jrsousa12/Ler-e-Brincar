// Teste guardado: motores de entrega — arquivo único (build/arquivo-unico.js) e ícones do app (build/icones.js).
// O arquivo único abre sozinho (sem internet, sem outros arquivos) e mostra o app; os ícones saem PNG no tamanho certo.
// Tudo numa pasta temporária. Uso: node testes/t_arquivo_unico.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { novaPagina } = require('./_navegador');
const raiz = path.join(__dirname, '..');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't_arquivo_unico-'));

  // 1) Arquivo único
  const saida = path.join(tmp, 'app.html');
  const r = spawnSync(process.execPath, [path.join(raiz, 'build/arquivo-unico.js'), saida], { encoding: 'utf8' });
  ok(r.status === 0 && /Arquivo único: .*KB; \d+ CSS, \d+ JS/.test(r.stdout), 'gera e resume: ' + r.stdout.trim());
  const html = fs.readFileSync(saida, 'utf8');
  ok(!/<script src="(?!https:)|<link rel="stylesheet"|<link rel="manifest"/.test(html), 'sem script local, CSS ou manifesto de fora (só a reserva do Vue pela internet)');
  ok(!html.includes('registrar-sw') && html.includes('url(data:font/woff2;base64,'), 'sem service worker e com as fontes dentro');
  const { b, p, erros } = await novaPagina();
  const pedidos = [];
  p.on('request', q => { if (!q.url().startsWith('file://' + saida) && !q.url().startsWith('data:')) pedidos.push(q.url()); });
  await p.goto('file://' + saida);
  await p.waitForSelector('.card', { timeout: 8000 }).catch(() => {});
  ok(await p.locator('.card').count() > 0, 'abre e mostra o app');
  ok(erros.length === 0, 'sem erros na página: ' + erros.join(' | '));
  ok(pedidos.every(u => /icones\/|\.webp$/.test(u)), 'não busca código fora do arquivo: ' + pedidos.filter(u => !/icones\/|\.webp$/.test(u)).slice(0, 3).join(' '));
  await b.close();

  // 2) Ícones do app (PNG com largura e altura no cabeçalho)
  const pasta = path.join(tmp, 'icones');
  const ri = spawnSync(process.execPath, [path.join(raiz, 'build/icones.js')], { encoding: 'utf8', env: { ...process.env, ICONES_PASTA: pasta } });
  ok(ri.status === 0, 'ícones: motor roda · ' + (ri.stderr || '').slice(0, 200));
  const tam = f => { const d = fs.readFileSync(path.join(pasta, f)); return d.toString('ascii', 1, 4) === 'PNG' ? [d.readUInt32BE(16), d.readUInt32BE(20)].join('x') : 'não é PNG'; };
  ok(tam('icone-192.png') === '192x192' && tam('icone-512.png') === '512x512' && tam('icone-mascara-512.png') === '512x512', 'ícones PNG nos tamanhos 192 e 512');
  ok(!fs.readdirSync(path.join(raiz, 'icones')).some(f => fs.statSync(path.join(raiz, 'icones', f)).mtimeMs > Date.now() - 60000 && /^icone-/.test(f)), 'os ícones do projeto não foram tocados');

  // Embutir url(...) do CSS: data: e https: ficam, arquivo que falta fica, tipo desconhecido vira octet-stream; saída padrão
  const AU = require(path.join(raiz, 'build/arquivo-unico.js'));
  const css = AU.embutirUrls("a{b:url(data:x)} c{b:url('https://x.y/z.png')} d{b:url(nao-existe.png)} e{b:url(../index.html)}", 'css');
  ok(css.includes('url(data:x)') && css.includes("url('https://x.y/z.png')") && css.includes('url(nao-existe.png)') && css.includes('url(data:application/octet-stream;base64,'), 'embutir: data/https ficam, que falta fica, tipo desconhecido');
  ok(AU.saidaDe() === path.join(raiz, 'build/previas/ler-e-brincar.html'), 'sem saída: build/previas/ler-e-brincar.html');
  const ip = process.env.ICONES_PASTA; delete process.env.ICONES_PASTA;
  ok(require(path.join(raiz, 'build/icones.js')).pastaIcones() === path.join(raiz, 'icones'), 'sem ICONES_PASTA: a pasta icones do projeto');
  if (ip !== undefined) process.env.ICONES_PASTA = ip;

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(falhas ? `t_arquivo_unico: ${falhas} falha(s)` : 't_arquivo_unico: OK');
  process.exit(falhas ? 1 : 0);
})();
