// Motor "reformular histórias" (Gemini): reescreve as histórias em parágrafos (3 ou mais), sem mudar as perguntas.
// Uso:
//   node build/reformular.js                 painel: quantas já foram, lotes esperando resposta, próximo passo
//   node build/reformular.js pedir [--qtd 5] um pedido por lote em build/pedidos/reformular/lote-NN.txt
//                                            (roteiro + texto atual + as 3 perguntas de cada história)
//   node build/reformular.js gravar [--ver]  lê cada lote-NN-resposta.zip (o Gemini manda em .zip) ou .txt, confere e grava o texto novo
//                                            (--ver só mostra); o que não passa vai para lote-NN-conferencia.txt
// Só troca o campo "texto"; título, perguntas e o resto ficam iguais. Sobe a VERSAO do sw.js ao gravar.
// Regras: build/reformular-regras.js; ficha: build/fichas/reformular.json; roteiro: build/roteiros/reformular-historia.md
'use strict';
const fs = require('fs');
const path = require('path');
const { todos, achar } = require('./item');
const { regravar } = require('./ajustar-comum');
const { opcao } = require('./importar-comum');
const R = require('./reformular-regras');
const raiz = path.join(__dirname, '..');
const pasta = () => process.env.REFORMULAR_PASTA || path.join(__dirname, 'pedidos', 'reformular');
const arqSw = () => process.env.SW_ARQ || path.join(raiz, 'sw.js');
const rel = a => path.relative(raiz, a);

const historias = () => todos().filter(x => x.nome === 'historias').map(x => achar(x.id).item);
// Lotes já pedidos: { n, arq, ids, resposta }
function lotes() {
  if (!fs.existsSync(pasta())) return [];
  return fs.readdirSync(pasta()).filter(f => /^lote-\d+\.txt$/.test(f)).sort().map(f => {
    const arq = path.join(pasta(), f), m = fs.readFileSync(arq, 'utf8').match(/^# ids: (.*)$/m);
    return { n: +f.match(/\d+/)[0], arq, ids: m ? m[1].split(', ') : [], resposta: arq.replace(/\.txt$/, '-resposta.txt'), zip: arq.replace(/\.txt$/, '-resposta.zip') };
  });
}

function painel() {
  const hs = historias(), feitas = hs.filter(R.reformulada).map(h => h.id);
  console.log(`Histórias reformuladas: ${feitas.length} de ${hs.length}.`);
  const abertos = lotes().filter(l => l.ids.some(id => !feitas.includes(id)));
  abertos.forEach(l => console.log(`- ${rel(l.arq)}: ${fs.existsSync(l.resposta) ? 'resposta salva → rode gravar' : 'esperando a resposta do Gemini (' + path.basename(l.zip) + ')'}`));
  if (feitas.length === hs.length) console.log('Todas prontas.');
  else if (!abertos.length) console.log('Próximo passo: node build/reformular.js pedir');
}

function pedir(qtd) {
  const pedidas = new Set(lotes().flatMap(l => l.ids));
  const falta = historias().filter(h => !R.reformulada(h) && !pedidas.has(h.id));
  if (!falta.length) return console.log('Nada novo para pedir (todas reformuladas ou já pedidas). Veja o painel: node build/reformular.js');
  const roteiro = fs.readFileSync(path.join(__dirname, 'roteiros', 'reformular-historia.md'), 'utf8').match(/---- INÍCIO ----\n([\s\S]*?)\n---- FIM ----/)[1].trim();
  fs.mkdirSync(pasta(), { recursive: true });
  let n = lotes().reduce((m, l) => Math.max(m, l.n), 0);
  for (let i = 0; i < falta.length; i += qtd) {
    const grupo = falta.slice(i, i + qtd), nome = 'lote-' + String(++n).padStart(2, '0');
    const texto = roteiro.replace('[QUANTIDADE]', grupo.length).replace('[REGRAS_NIVEL]', R.regrasNivel()).replace(/\[ARQUIVO\]/g, nome + '-resposta').replace('[HISTORIAS]', grupo.map(R.bloco).join('\n\n'));
    fs.writeFileSync(path.join(pasta(), nome + '.txt'), `# ids: ${grupo.map(h => h.id).join(', ')}\n# Cole no Gemini tudo abaixo desta linha. O Gemini devolve ${nome}-resposta.zip: salve nesta pasta.\n\n${texto}\n`);
    console.log(`${rel(path.join(pasta(), nome + '.txt'))}: ${grupo.map(h => h.id).join(', ')}`);
  }
  console.log('Cole cada lote no Gemini; ele devolve lote-NN-resposta.zip: salve na mesma pasta. Depois: node build/reformular.js gravar');
}

function gravar(ver) {
  let gravadas = 0, barradas = 0;
  for (const l of lotes()) {
    // o Gemini manda em .zip: tira o .txt de dentro (o primeiro .txt do zip)
    if (fs.existsSync(l.zip) && !fs.existsSync(l.resposta)) fs.writeFileSync(l.resposta, require('child_process').execFileSync('unzip', ['-p', l.zip, '*.txt']));
    if (!fs.existsSync(l.resposta)) continue;
    const resp = R.lerResposta(fs.readFileSync(l.resposta, 'utf8')), folha = [], ok = [];
    for (const id of l.ids) {
      const r = achar(id);
      if (R.reformulada(r.item)) continue;
      if (!resp[id]) { folha.push(`${id}: não veio na resposta`); continue; }
      const prob = R.conferir(r.item, resp[id]);
      if (prob.length) folha.push(`${id}:\n  - ${prob.join('\n  - ')}`);
      else ok.push(id);
      if (!prob.length && !ver) { r.item.texto = resp[id]; regravar(r); }
    }
    Object.keys(resp).filter(id => !l.ids.includes(id)).forEach(id => folha.push(`${id}: não pertence a este lote (ignorada)`));
    const conf = l.resposta.replace('-resposta.txt', '-conferencia.txt');
    if (folha.length) fs.writeFileSync(conf, `# Corrija ${rel(l.resposta)} (só o texto) e rode gravar de novo.\n${folha.join('\n')}\n`);
    else if (fs.existsSync(conf)) fs.unlinkSync(conf);
    gravadas += ok.length; barradas += folha.length;
    console.log(`${path.basename(l.resposta)}: ${ok.length} ${ver ? 'passariam' : 'gravada(s)'}` + (folha.length ? `, ${folha.length} com problema → ${rel(conf)}` : ''));
  }
  if (gravadas && !ver) {
    const sw = fs.readFileSync(arqSw(), 'utf8'), m = sw.match(/const VERSAO = 'lb-v(\d+)';/);
    if (m) fs.writeFileSync(arqSw(), sw.replace(m[0], "const VERSAO = 'lb-v" + (+m[1] + 1) + "';"));
    console.log('VERSAO do sw.js aumentada. Agora: node build/validar.js');
  }
  if (!gravadas && !barradas) console.log('Nenhuma resposta nova para gravar.');
  return barradas ? 1 : 0;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  try {
    if (a[0] === 'pedir') pedir(+opcao(a, 'qtd') || R.ficha.por_lote);
    else if (a[0] === 'gravar') process.exitCode = gravar(a.includes('--ver'));
    else painel();
  } catch (e) { console.log('ERRO: ' + e.message); process.exitCode = 1; }
}
module.exports = { lotes, pedir, gravar, pasta, arqSw };
