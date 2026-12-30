#!/usr/bin/env node
// Motor 6: comando único de conferência. Roda tudo em ordem e mostra uma linha por etapa.
// Uso: node build/tudo.js            -> todas as etapas
//      node build/tudo.js --rapido   -> pula as que abrem o navegador
//      node build/tudo.js --mudados  -> só as etapas ligadas aos arquivos alterados (git)
//      node build/tudo.js --lista    -> só mostra quais etapas rodariam
//      node build/tudo.js --um-por-vez -> uma etapa de cada vez (para investigar; o padrão roda uma por núcleo)
// Etapas, ordem e mapa "arquivo -> etapas": build/fichas/etapas.json (editar ali).
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const { spawn, spawnSync } = require('child_process');
const { fila } = require('./tudo-fila');

const RAIZ = process.env.PROJETO_RAIZ || path.join(__dirname, '..');   // PROJETO_RAIZ: teste numa pasta de mentira
const FICHA = JSON.parse(fs.readFileSync(process.env.ETAPAS_FICHA || path.join(__dirname, 'fichas/etapas.json'), 'utf8'));   // ETAPAS_FICHA: teste

// Lista os arquivos de uma pasta (com subpastas) que terminam com uma das extensões.
function arquivos(pasta, exts) {
  const dir = path.join(RAIZ, pasta);
  if (!fs.existsSync(dir)) return [];
  if (fs.statSync(dir).isFile()) return [pasta];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return rel === path.join('build', 'previas') ? [] : arquivos(rel, exts); // previas: gerados, fora do git
    return exts.some((x) => e.name.endsWith(x)) ? [rel] : [];
  });
}

// Etapas internas: devolvem a lista de problemas (vazia = ok).
const INTERNAS = {
  sintaxe() {
    const lista = ['js', 'conteudo', 'build', 'testes', 'sw.js'].flatMap((p) => arquivos(p, ['.js']));
    // Igual ao "node --check" (o arquivo vira o corpo de uma função), sem abrir um Node por arquivo
    const quebra = (f) => {
      try { vm.compileFunction(fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/^#!.*/, ''), [], { filename: f }); return false; } catch (e) { return true; }
    };
    return lista.filter(quebra).map((f) => `erro de sintaxe: ${f}`);
  },
  tamanho() {
    const lim = FICHA.limite_linhas;
    const lista = ['js', 'css', 'build', 'testes', 'sw.js', 'index.html']
      .flatMap((p) => arquivos(p, ['.js', '.css', '.html']));
    return lista.map((f) => [f, fs.readFileSync(path.join(RAIZ, f), 'utf8').split('\n').length - 1])
      .filter(([, n]) => n > lim).map(([f, n]) => `${f}: ${n} linhas (limite ${lim})`);
  },
};

// Escolhe as etapas ligadas aos arquivos alterados, na ordem da ficha.
function escolher(alterados, ficha = FICHA) {
  const nomes = new Set();
  const soltos = [];
  for (const f of alterados) {
    const ligadas = Object.keys(ficha.mapa).filter((k) => f.startsWith(k)).flatMap((k) => ficha.mapa[k]);
    const proprio = path.basename(f, '.js');
    if (f.startsWith('testes/') && ficha.etapas[proprio]) ligadas.push(proprio);
    if (ligadas.length) ligadas.forEach((n) => nomes.add(n));
    else soltos.push(f);
  }
  return { etapas: Object.keys(ficha.etapas).filter((n) => nomes.has(n)), soltos };
}

function alteradosNoGit() {
  const r = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: RAIZ, encoding: 'utf8' });
  return r.stdout.split('\n').filter(Boolean).map((l) => l.slice(3).split(' -> ').pop());
}

// Roda uma etapa; devolve (promessa) { ok, resumo, detalhe }.
function rodar(nome) {
  const cmd = FICHA.etapas[nome];
  if (cmd === 'interno') {
    const prob = INTERNAS[nome]();
    return Promise.resolve({ ok: !prob.length, resumo: prob.length ? `${prob.length} problema(s)` : 'ok', detalhe: prob.slice(0, 8) });
  }
  const [arq, ...args] = cmd.split(' ');
  const env = { ...process.env };
  if (nome === 'cobertura') ['NODE_V8_COVERAGE', 'NODE_OPTIONS'].forEach((k) => delete env[k]); // a conferência não entra na conta
  return new Promise((pronto) => {
    const filho = spawn(process.execPath, [arq, ...args], { cwd: RAIZ, env });
    let saida = '';
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { saida += d; });
    const prazo = setTimeout(() => { saida += '\nparou: passou do tempo máximo (5 minutos)'; filho.kill('SIGKILL'); }, Number(process.env.TUDO_PRAZO) || 300000);   // TUDO_PRAZO: teste
    filho.on('close', (cod) => {
      clearTimeout(prazo);
      const linhas = saida.trim().split('\n');
      const avisos = linhas.find((l) => /aviso\(s\)/.test(l));
      pronto({ ok: cod === 0, resumo: avisos || linhas[linhas.length - 1], detalhe: linhas.slice(-6) });
    });
  });
}

// Tempos da última rodada (fora do git): as etapas mais demoradas começam primeiro.
// Sem tempos guardados (ex.: robô do GitHub), as de navegador começam primeiro.
const TEMPOS = process.env.TUDO_TEMPOS || path.join(RAIZ, 'build/previas/tudo-tempos.json');   // TUDO_TEMPOS: teste
function lerTempos() {
  try { return JSON.parse(fs.readFileSync(TEMPOS, 'utf8')); } catch (e) { return {}; }
}

// Pasta da medição da rodada completa (TUDO_COBERTURA_PASTA: teste)
const pastaCobertura = () => process.env.TUDO_COBERTURA_PASTA || path.join(RAIZ, 'build/previas/cobertura');

async function principal(argv) {
  let { etapas, soltos } = { etapas: Object.keys(FICHA.etapas), soltos: [] };
  if (argv.includes('--mudados')) {
    const alt = alteradosNoGit();
    if (!alt.length) { console.log('Nenhum arquivo alterado: nada a conferir.'); return 0; }
    ({ etapas, soltos } = escolher(alt));
  }
  const completa = !argv.includes('--mudados') && !argv.includes('--rapido');
  if (argv.includes('--rapido')) etapas = etapas.filter((n) => !FICHA.navegador.includes(n));
  if (!completa) etapas = etapas.filter((n) => n !== 'cobertura');   // parcial não mede: não há dados para comparar
  if (soltos.length) console.log(`Sem etapa ligada (ver mapa na ficha): ${soltos.join(', ')}`);
  if (argv.includes('--lista')) { console.log(`Etapas: ${etapas.join(', ') || '(nenhuma)'}`); return 0; }

  // Rodada completa: mede a cobertura (build/cobertura.js)
  // (já dentro de uma rodada medida, ex. no t_tudo: continua medindo na mesma pasta, sem apagar)
  if (completa && !process.env.COBERTURA_DIR) {
    const dir = pastaCobertura();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    process.env.COBERTURA_DIR = dir;
    process.env.NODE_V8_COVERAGE = path.join(dir, 'v8');
    process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} -r ${path.join(__dirname, 'cobertura-gancho.js')}`.trim();
  }

  const falhas = [];
  const vagas = argv.includes('--um-por-vez') ? 1 : Number(process.env.TUDO_VAGAS) || os.cpus().length;
  const tempos = lerTempos();
  const prioridade = (n) => tempos[n] || (FICHA.navegador.includes(n) ? 0.5 : 0);
  const inicio = Date.now();
  const res = await fila(etapas, rodar, { vagas, ultima: 'cobertura', prioridade, mostrar: (nome, r) => {
    console.log(`${r.ok ? '✓' : '✗'} ${nome.padEnd(12)} ${r.segundos.toFixed(1)}s  ${r.resumo}`);
    if (!r.ok) { falhas.push(nome); r.detalhe.forEach((l) => console.log(`    ${l}`)); }
  } });
  etapas.forEach((n, i) => { tempos[n] = res[i].segundos; });
  fs.mkdirSync(path.dirname(TEMPOS), { recursive: true });
  fs.writeFileSync(TEMPOS, JSON.stringify(tempos));
  console.log(`Tempo total: ${((Date.now() - inicio) / 1000).toFixed(0)}s (${vagas} etapa(s) ao mesmo tempo)`);
  console.log(falhas.length ? `FALHOU: ${falhas.join(', ')}` : `TUDO OK (${etapas.length} etapas)`);
  return falhas.length ? 1 : 0;
}

if (require.main === module) principal(process.argv.slice(2)).then((c) => process.exit(c));
module.exports = { escolher, INTERNAS, FICHA, pastaCobertura };
