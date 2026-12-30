// Teste guardado: motor importar-zip (build/importar-zip.js). Uso: node testes/t_importar_zip.js
// Monta um app de mentira com git, faz dois zips (um mais antigo) e confere: escolhe o mais novo,
// copia novos e mudados, protege arquivo igual a versão antiga do git, nunca apaga, prévia não muda nada.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { importar, relatorio, raizProjeto } = require('../build/importar-zip');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const base = fs.mkdtempSync(path.join(os.tmpdir(), 't-importar-zip-'));
const escrever = (raiz, arqs) => { for (const [rel, txt] of Object.entries(arqs)) { fs.mkdirSync(path.dirname(path.join(raiz, rel)), { recursive: true }); fs.writeFileSync(path.join(raiz, rel), txt); } };
const ler = (rel) => fs.readFileSync(path.join(app, rel), 'utf8');
const git = (...a) => execFileSync('git', a, { cwd: app, stdio: 'ignore' });
const zipar = (nome, arqs) => {
  const pasta = path.join(base, nome);
  escrever(pasta, arqs);
  execFileSync('zip', ['-q', '-r', path.join(base, nome + '.zip'), '.'], { cwd: pasta });
  return path.join(base, nome + '.zip');
};

// App: motor.js teve uma versão "velha" (commit 1) e foi corrigido aqui (commit 2)
const app = path.join(base, 'app');
escrever(app, { 'sw.js': "const VERSAO = 'lb-v10';", 'motor.js': 'velho', 'tela.js': 'tela 1', 'so-no-app.js': 'fica' });
git('init', '-q'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'vazio');
git('add', '-A'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '-m', '1');
escrever(app, { 'motor.js': 'corrigido aqui' });
git('add', '-A'); git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '-m', '2');

// Zip antigo (v11) e zip novo (v12); o novo traz motor.js velho, tela mudada e ícone novo
const antigo = zipar('antigo', { 'sw.js': "const VERSAO = 'lb-v11';", 'motor.js': 'velho', 'tela.js': 'tela 1', 'so-no-antigo.js': 'x' });
const novo = zipar('novo', { 'sw.js': "const VERSAO = 'lb-v12';", 'motor.js': 'velho', 'tela.js': 'tela 2', 'icones/a.webp': 'img' });

// Prévia: nada muda
const p = importar([antigo, novo], { raiz: app });
ok(path.basename(p.novo.zip) === 'novo.zip' && p.novo.versao === 12, 'escolhe o zip de maior VERSAO, em qualquer ordem');
ok(p.cmp.novos.join() === 'icones/a.webp', 'novos: só o ícone');
ok(p.cmp.mudados.sort().join() === 'sw.js,tela.js', 'mudados: sw.js e tela.js');
ok(p.cmp.antigos.join() === 'motor.js', 'protege motor.js (igual a versão antiga do git)');
ok(p.faltam.join() === 'so-no-antigo.js', 'avisa arquivo que só o zip antigo tem');
ok(ler('tela.js') === 'tela 1' && !fs.existsSync(path.join(app, 'icones/a.webp')), 'prévia não muda nada');
ok(!fs.existsSync(p.pastas[0].temp) && !fs.existsSync(p.pastas[1].temp), 'apaga as pastas temporárias');
const r = relatorio(p, false);
ok(r.resumo.includes('Protegidos') && r.resumo.includes('motor.js') && r.resumo.includes('Prévia'), 'resumo mostra protegidos e prévia');

// Gravar
importar([novo, antigo], { raiz: app, gravar: true });
ok(ler('tela.js') === 'tela 2' && ler('icones/a.webp') === 'img' && ler('sw.js').includes('v12'), 'gravar copia novos e mudados');
ok(ler('motor.js') === 'corrigido aqui', 'gravar não volta o motor.js para a versão velha');
ok(ler('so-no-app.js') === 'fica' && !fs.existsSync(path.join(app, 'so-no-antigo.js')), 'nunca apaga; não copia do zip antigo');

// Zip de versão igual ou menor que a do app (v5 e v12, app em v12): nada que difere do app é copiado, mesmo sem histórico no git
const mesmaVersao = zipar('mesma-versao', { 'sw.js': "const VERSAO = 'lb-v12';", 'tela.js': 'tela 3 de outro zip' });
const r3 = importar([mesmaVersao], { raiz: app, gravar: true });
ok(r3.cmp.antigos.join() === 'tela.js' && r3.cmp.mudados.length === 0 && ler('tela.js') === 'tela 2', 'zip de mesma VERSAO não sobrescreve o app');
const muitoVelho = zipar('muito-velho', { 'sw.js': "const VERSAO = 'lb-v5';", 'tela.js': 'tela 0 velha', 'nova-no-zip.js': 'ok' });
const r2 = importar([muitoVelho], { raiz: app, gravar: true });
ok([...r2.cmp.antigos].sort().join() === 'sw.js,tela.js','zip mais velho: tela.js e sw.js ficam protegidos');
ok(ler('tela.js') === 'tela 2' && ler('sw.js').includes('v12'), 'zip mais velho não sobrescreve o app');
ok(ler('nova-no-zip.js') === 'ok', 'arquivo novo do zip mais velho continua sendo copiado');

// Linha de comando (PROJETO_RAIZ = app de mentira): sem zip, zip que não existe, prévia, --gravar --testar
// O zip vem com o projeto dentro de uma subpasta (como o GitHub baixa); o app de mentira não tem catalogo/tudo: --testar acusa
const cli = (...a) => { try { return { cod: 0, saida: execFileSync('node', [path.join(__dirname, '../build/importar-zip.js'), ...a], { env: { ...process.env, PROJETO_RAIZ: app }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) }; } catch (e) { return { cod: e.status, saida: e.stdout }; } };
ok(cli().cod === 1 && /Uso:/.test(cli().saida), 'sem zip mostra o uso');
ok(/não encontrado/.test(cli(path.join(base, 'nada.zip')).saida), 'zip que não existe');
const sub = zipar('sub', { 'projeto/sw.js': "const VERSAO = 'lb-v13';", 'projeto/cli.js': 'do cli' });
const pv = cli(sub);
ok(pv.cod === 0 && !fs.existsSync(path.join(app, 'cli.js')) && fs.existsSync(path.join(app, 'build/previas/importar-zip.txt')), 'prévia pela linha de comando não copia');
const gt = cli(sub, '--gravar', '--testar');
ok(gt.cod === 1 && ler('cli.js') === 'do cli', 'grava (achando a subpasta do zip) e --testar acusa a falha');


// Relatório com zips sem versão, nada novo nem mudado e mais de 5 arquivos só nos antigos; raiz padrão
const rel = relatorio({ pastas: [{ zip: '/x/a.zip' }, { zip: '/x/b.zip' }], novo: { zip: '/x/a.zip' }, cmp: { novos: [], mudados: [], iguais: 3, antigos: [] }, faltam: ['1', '2', '3', '4', '5', '6'] }, false).resumo;
ok(rel.includes('a.zip (versão ?)') && rel.includes('b.zip (?)') && /Novos: 0\n/.test(rel) && /Mudados: 0\n/.test(rel) && rel.includes('1, 2, 3, 4, 5...'), 'relatório: sem versão, nada novo e lista curta dos antigos');
const pr = process.env.PROJETO_RAIZ; delete process.env.PROJETO_RAIZ;
ok(raizProjeto() === path.join(__dirname, '..'), 'sem PROJETO_RAIZ: a raiz do projeto');
if (pr !== undefined) process.env.PROJETO_RAIZ = pr;

// Regras, casos raros: zip sem a raiz do app, sw.js sem VERSAO, pasta ignorada, app fora do git, resumo de várias pastas
{
  const Rz = require('../build/importar-zip-regras');
  const solto = fs.mkdtempSync(path.join(require('os').tmpdir(), 'zip-solto-'));
  fs.mkdirSync(path.join(solto, 'nada'));
  fs.writeFileSync(path.join(solto, 'nada', 'a.txt'), 'a');
  fs.mkdirSync(path.join(solto, 'node_modules'));
  fs.writeFileSync(path.join(solto, 'node_modules', 'x.js'), 'x');
  fs.writeFileSync(path.join(solto, 'sw.txt'), "const VERSAO = 'lb';");
  const zs = path.join(solto, '..', path.basename(solto) + '.zip');
  require('child_process').execFileSync('zip', ['-q', '-r', zs, '.'], { cwd: solto });
  const ex = Rz.extrair(zs);
  ok(ex.pasta === ex.temp && Rz.versao(ex.pasta) === 0, 'zip sem raiz do app: usa a pasta toda; sem sw.js, versão 0');
  fs.writeFileSync(path.join(ex.pasta, 'sw.js'), "const VERSAO = 'lb';");
  ok(Rz.versao(ex.pasta) === 0, 'sw.js sem número na VERSAO: 0');
  ok(!Rz.listar(ex.pasta).some(f => f.startsWith('node_modules/')), 'pasta ignorada fica de fora');
  const appSolto = fs.mkdtempSync(path.join(require('os').tmpdir(), 'app-solto-'));
  fs.mkdirSync(path.join(appSolto, 'nada'));
  fs.writeFileSync(path.join(appSolto, 'nada', 'a.txt'), 'outro');
  ok(Rz.comparar(ex.pasta, appSolto).mudados.includes('nada/a.txt'), 'app fora do git: sem histórico, o diferente é mudado');
  ok(Rz.porPasta(['js/a.js', 'css/b.css', 'css/c.css']) === 'css 2, js 1', 'resumo por pasta: a maior primeiro');
  for (const d of [solto, ex.temp, appSolto, zs]) fs.rmSync(d, { recursive: true, force: true });
}
fs.rmSync(base, { recursive: true, force: true });
console.log(falhas ? `t_importar_zip: ${falhas} falha(s)` : 't_importar_zip: OK');
process.exit(falhas ? 1 : 0);
