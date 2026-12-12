// Regras do motor importar-zip (build/importar-zip.js): extrair, achar o zip mais novo e comparar com o app.
// Proteção: se o arquivo do zip é igual a uma versão ANTIGA do mesmo arquivo no git, o app já tem
// algo mais novo e ele não é copiado (ex.: zip feito antes de uma correção feita aqui).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const IGNORAR = ['.git/', 'build/previas/', 'node_modules/', '__MACOSX/'];

// Extrai o zip numa pasta temporária; devolve { pasta: raiz do projeto (tem sw.js ou index.html), temp: apagar no fim }
function extrair(zip) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'importar-zip-'));
  execFileSync('unzip', ['-q', '-o', zip, '-d', temp]);
  const temRaiz = (p) => fs.existsSync(path.join(p, 'sw.js')) || fs.existsSync(path.join(p, 'index.html'));
  if (temRaiz(temp)) return { pasta: temp, temp };
  const sub = fs.readdirSync(temp).map((n) => path.join(temp, n)).filter((p) => fs.statSync(p).isDirectory() && temRaiz(p));
  return { pasta: sub[0] || temp, temp };
}

// Número da VERSAO do sw.js (lb-v217 -> 217); 0 se não houver
function versao(pasta) {
  const sw = path.join(pasta, 'sw.js');
  const m = fs.existsSync(sw) && fs.readFileSync(sw, 'utf8').match(/VERSAO\s*=\s*'[^']*?(\d+)'/);
  return m ? +m[1] : 0;
}

// Todos os arquivos (caminho relativo, com /), sem as pastas ignoradas
function listar(pasta, rel = '') {
  const lista = [];
  for (const nome of fs.readdirSync(path.join(pasta, rel))) {
    const r = rel ? rel + '/' + nome : nome;
    if (IGNORAR.some((i) => (r + '/').startsWith(i))) continue;
    if (fs.statSync(path.join(pasta, r)).isDirectory()) lista.push(...listar(pasta, r));
    else lista.push(r);
  }
  return lista;
}

// Mesmo código que o git usa para guardar um arquivo
const hashGit = (arq) => {
  const c = fs.readFileSync(arq);
  return crypto.createHash('sha1').update('blob ' + c.length + '\0').update(c).digest('hex');
};

// Versões que o arquivo já teve no git do app (as 300 últimas mudanças)
function historico(raiz, rel) {
  try {
    const saida = execFileSync('git', ['log', '-n', '300', '--format=', '--raw', '--no-abbrev', '--', rel], { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return new Set(saida.split('\n').flatMap((l) => l.split(/\s+/).slice(2, 4)).filter((h) => /^[0-9a-f]{40}$/.test(h)));
  } catch (e) { return new Set(); }
}

// Compara a pasta do zip com o app: novos, mudados (vão ser copiados), antigos (protegidos) e iguais.
// Protege quando (a) o arquivo do zip é igual a uma versão antiga no git, ou (b) o zip é de VERSAO
// igual ou menor que a do app: o app já está nessa versão ou adiante, então tudo que difere fica
// (ex.: zip v221 com app v222; zip v222 com app v222 feito antes de correções). Zip de VERSAO maior copia.
function comparar(pasta, raiz, versaoZip = 0, versaoApp = 0) {
  const r = { novos: [], mudados: [], antigos: [], iguais: 0 };
  const zipAntigo = versaoZip > 0 && versaoApp > 0 && versaoZip <= versaoApp;
  for (const rel of listar(pasta)) {
    const noApp = path.join(raiz, rel);
    if (!fs.existsSync(noApp)) { r.novos.push(rel); continue; }
    const h = hashGit(path.join(pasta, rel));
    if (h === hashGit(noApp)) r.iguais++;
    else if (zipAntigo || historico(raiz, rel).has(h)) r.antigos.push(rel);
    else r.mudados.push(rel);
  }
  return r;
}

// Arquivos que só um zip mais antigo tem (ou tem diferente e o mais novo não tem): aviso, não copia
function soNosAntigos(novo, antigos) {
  const doNovo = new Set(listar(novo));
  const faltam = new Set();
  for (const p of antigos) for (const rel of listar(p)) if (!doNovo.has(rel)) faltam.add(rel);
  return [...faltam].sort();
}

function copiar(lista, de, para) {
  for (const rel of lista) {
    fs.mkdirSync(path.dirname(path.join(para, rel)), { recursive: true });
    fs.copyFileSync(path.join(de, rel), path.join(para, rel));
  }
}

// Resumo por pasta: "icones/ui 30, js/moldes 12"
function porPasta(lista) {
  const c = {};
  for (const rel of lista) { const d = path.dirname(rel); c[d] = (c[d] || 0) + 1; }
  return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([d, n]) => d + ' ' + n).join(', ');
}

module.exports = { extrair, versao, listar, comparar, soNosAntigos, copiar, porPasta, hashGit };
