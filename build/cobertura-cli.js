// Telas do motor de cobertura (resumo, trava, base e relatório). Dados e contas: build/cobertura.js
'use strict';
const fs = require('fs');
const path = require('path');

const area = f => (f.startsWith('js/') ? path.dirname(f) : 'build (motores)');

function orfaos(m) {
  const etapas = JSON.parse(fs.readFileSync(m.ETAPAS, 'utf8')).etapas;
  const rodam = new Set(Object.values(etapas).map(c => c.split(' ')[0]));
  const dir = path.join(m.RAIZ, 'testes');
  return fs.readdirSync(dir).filter(f => /^t_.*\.js$/.test(f) && !rodam.has('testes/' + f)).map(f => 'testes/' + f);
}

function resumo({ arqs, vistos }, m) {
  const grupos = {};
  for (const [f, a] of Object.entries(arqs)) {
    const g = grupos[area(f)] = grupos[area(f)] || { arqs: 0, linhas: 0, sem: 0, cam: 0 };
    g.arqs++; g.linhas += a.linhas; g.sem += a.sem; g.cam += a.caminhos;
  }
  const lin = ['| Pasta | Arquivos | Linhas de código | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |', '|---|--:|--:|--:|--:|--:|'];
  let L = 0, S = 0, C = 0;
  for (const [g, v] of Object.entries(grupos).sort()) {
    lin.push(`| ${g} | ${v.arqs} | ${v.linhas} | ${v.sem} | ${m.pct(v)}% | ${v.cam} |`); L += v.linhas; S += v.sem; C += v.cam;
  }
  lin.push(`| **Total** | ${Object.keys(arqs).length} | ${L} | ${S} | **${m.pct({ linhas: L, sem: S })}%** | **${C}** |`);
  return { texto: lin.join('\n'), L, S, C, vistos };
}

function piores(arqs, m, n = 15) {
  return Object.entries(arqs).filter(([, a]) => a.sem || a.caminhos).sort((a, b) => b[1].sem - a[1].sem || b[1].caminhos - a[1].caminhos).slice(0, n)
    .map(([f, a]) => `  ${f}: ${a.sem} de ${a.linhas} linhas sem teste (${m.pct(a)}%), ${a.caminhos} caminho(s) sem teste`);
}
const listaCam = a => a.semCaminhos.slice(0, 6).map(c => `linha ${c.n} «${c.trecho}»`).join('; ');

function conferir(dados, m) {
  const base = m.lerBase(), prob = [];
  if (dados.vistos.nav < 5 || dados.vistos.node < 5) {
    console.log('Cobertura: sem dados suficientes (rode `node build/tudo.js` completo).'); return 1;
  }
  for (const [f, a] of Object.entries(dados.arqs)) {
    const b = base.arquivos[f];
    const limite = Math.ceil(a.linhas * base.novo_max_pct_sem / 100);
    if (!b) {
      if (a.sem > limite) prob.push(`${f}: arquivo novo com ${a.sem} de ${a.linhas} linhas sem teste (aceito até ${base.novo_max_pct_sem}%)`);
      if (a.caminhos > limite) prob.push(`${f}: arquivo novo com ${a.caminhos} caminho(s) sem teste (aceito até ${limite}): ${listaCam(a)}`);
      continue;
    }
    if (a.sem > b.sem + (base.tolerancia_linhas || 0)) prob.push(`${f}: +${a.sem - b.sem} linha(s) sem teste (eram ${b.sem}, agora ${a.sem}): linhas ${a.semLinhas.slice(0, 12).join(', ')}`);
    const bc = b.caminhos === undefined ? a.caminhos : b.caminhos;   // base antiga, sem caminhos: aceita o de hoje
    if (a.caminhos > bc + (base.tolerancia_caminhos || 0)) prob.push(`${f}: +${a.caminhos - bc} caminho(s) sem teste (eram ${bc}, agora ${a.caminhos}): ${listaCam(a)}`);
  }
  const sumiu = Object.keys(base.arquivos).filter(f => !dados.arqs[f]);
  const sem = orfaos(m);
  sem.forEach(f => prob.push(`${f}: teste fora de build/fichas/etapas.json (nunca roda)`));
  if (sumiu.length) console.log(`Cobertura: arquivo(s) que saíram da base (rode --fixar): ${sumiu.join(', ')}`);
  const r = resumo(dados, m);
  console.log(`Cobertura: ${m.pct({ linhas: r.L, sem: r.S })}% das linhas de código executadas por algum teste (${r.L - r.S} de ${r.L}); ${r.C} caminho(s) ainda sem teste.`);
  if (prob.length) {
    console.log('FALTA TESTE: o código abaixo não é executado por nenhum teste automatizado.');
    prob.forEach(p => console.log('  ' + p));
    console.log('Crie ou amplie um teste em testes/t_<assunto>.js, ponha em build/fichas/etapas.json e rode de novo.');
    console.log('Se o teste já cobre e só mudou de lugar: node build/cobertura.js --fixar');
    return 1;
  }
  return 0;
}

function fixar(dados, m) {
  const base = m.lerBase();
  if (base.tolerancia_linhas === undefined) base.tolerancia_linhas = 2;
  if (base.tolerancia_caminhos === undefined) base.tolerancia_caminhos = 1;
  base.arquivos = Object.fromEntries(Object.entries(dados.arqs).map(([f, a]) => [f, { linhas: a.linhas, sem: a.sem, caminhos: a.caminhos }]));
  base._leia = 'Base da trava de cobertura (build/cobertura.js). sem = linhas de código que nenhum teste executa; caminhos = trechos no meio de uma linha que nunca rodaram (o outro lado de um "se", um "|| padrão", um catch). Só podem baixar: subir faz o tudo.js falhar. tolerancia_caminhos = folga por arquivo (ruído). novo_max_pct_sem = quanto de um arquivo novo pode ficar sem teste. tolerancia_linhas = folga por arquivo para linhas que rodam conforme o tempo do teste (ruído). Atualizar só com --fixar, depois de conferir.';
  fs.writeFileSync(m.BASE, JSON.stringify(base, null, 1) + '\n');
  console.log(`Base gravada: ${Object.keys(base.arquivos).length} arquivos.`);
}

function relatorio(dados, m) {
  const r = resumo(dados, m);
  const topo = Object.entries(dados.arqs).filter(([, a]) => a.sem || a.caminhos).sort((a, b) => b[1].sem - a[1].sem || b[1].caminhos - a[1].caminhos).slice(0, 40)
    .map(([f, a]) => `| ${f} | ${a.linhas} | ${a.sem} | ${m.pct(a)}% | ${a.caminhos} |`);
  const txt = `# Cobertura dos testes (gerado por \`node build/cobertura.js --relatorio\`)

Linhas de código (sem comentários nem chaves soltas) que algum teste executa de verdade, medido pelo V8 durante \`node build/tudo.js\` completo. **Caminho sem teste** = trecho no meio de uma linha que nunca rodou (o outro lado de um "se", um \`|| padrão\` nunca usado, um \`catch\` que nunca pegou erro). **Não editar à mão.**

${r.texto}

## Arquivos com mais linhas e caminhos sem teste (até 40)

| Arquivo | Linhas | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |
|---|--:|--:|--:|--:|
${topo.join('\n')}

Limite: um "se" sem "senão" que nos testes sempre deu verdadeiro não aparece (o V8 não marca esse lado). Ver as linhas e os caminhos de um arquivo: \`node build/cobertura.js --arquivo js/x.js\`.
`;
  fs.writeFileSync(path.join(m.RAIZ, 'docs/COBERTURA.md'), txt);
  console.log('docs/COBERTURA.md atualizado.');
}

function principal(args, m) {
  const dados = m.medir();
  if (args.includes('--fixar')) return fixar(dados, m);
  if (args.includes('--relatorio')) return relatorio(dados, m);
  if (args.includes('--conferir')) process.exit(conferir(dados, m));
  const i = args.indexOf('--arquivo');
  if (i >= 0) {
    const a = dados.arqs[args[i + 1]];
    if (!a) return console.log('Arquivo não medido (só js/ e build/).');
    console.log(`${args[i + 1]}: ${a.sem} de ${a.linhas} linhas sem teste\n${a.semLinhas.join(', ') || '(nenhuma)'}`);
    return console.log(`${a.caminhos} caminho(s) sem teste` + a.semCaminhos.map(c => `\n  linha ${c.n}: ${c.trecho}`).join(''));
  }
  console.log(resumo(dados, m).texto + '\n\nMais linhas sem teste:\n' + piores(dados.arqs, m).join('\n'));
}
module.exports = { principal, orfaos };
