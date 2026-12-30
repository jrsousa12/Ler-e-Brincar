// Teste guardado: figuras nas perguntas de escrita certa da LP (build/figuras-lp.js + regras + tela).
// Uso: node testes/t_figuras_lp.js. O motor roda numa CÓPIA do conteúdo; o conteudo/ real não é tocado.
'use strict';
const path = require('path');
const copia = require('./_gerador');
const { novaPagina, abrirApp } = require('./_navegador');
const R = require(path.join(__dirname, '../build/figuras-lp-regras.js'));
const ficha = require(path.join(__dirname, '../build/fichas/figuras-lp.json'));
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
const q = (enunciado, opcoes, correta = 0) => ({ tipo: 'multipla', enunciado, opcoes, correta });

(async () => {
  // 1. Regras: só perguntas de "qual a escrita certa" (a resposta não pode virar figura em rima, sinônimo...)
  ok(R.ehEscrita(q('Qual é o jeito certo de escrever?', ['livro', 'livo', 'livru'])), 'jeito certo de escrever entra');
  ok(R.ehEscrita(q("Complete a frase: 'O ___ voou.'", ['avião', 'aviao', 'avian'])), 'complete com a grafia certa entra');
  ok(!R.ehEscrita(q('Qual palavra rima com pão?', ['mão', 'pé', 'sol'])), 'rima fica de fora');
  ok(!R.ehEscrita(q('Complete a frase certa: o ___ late.', ['cão', 'gato', 'peixe'])), 'palavras diferentes ficam de fora');
  ok(!R.ehEscrita(q('Qual palavra significa o mesmo que pular?', ['saltar', 'sentar', 'andar'])), 'sinônimo fica de fora');
  ok(R.chave(q('Como se separa?', ['car-ro', 'ca-rro'])) === 'carro', 'chave sem hífen de sílabas');
  ok(ficha['avó'] !== ficha['avô'], 'ficha separa palavras que só mudam no acento');

  // 2. Motor na cópia: a prévia não grava; o conteúdo atual já está todo com figura; validador aprova
  const c = copia('build/figuras-lp.js');
  const antes = c.ler('lp.js');
  const r = c.rodar([]);
  ok(r.cod === 0 && c.ler('lp.js') === antes, 'prévia não muda o conteúdo');
  ok(/0 ganham figura/.test(r.saida), 'toda pergunta de escrita certa com figura na ficha já tem figura');
  ok(!/Faltam na ficha/.test(r.saida), 'nenhuma palavra faltando na ficha');
  ok(c.validar().cod === 0, 'validador aprova');
  // --gravar devolve a figura a um item que a perdeu; sem o lp.js: ERRO
  const item = (...a) => require('child_process').execFileSync('node', [path.join(__dirname, '../build/item.js'), ...a], { env: { ...process.env, CONTEUDO_RAIZ: c.pasta }, encoding: 'utf8' });
  const alvo = (item('--busca', 'jeito certo de escrever').match(/lp-\d+/g) || []).find(id => /figura/.test(item(id, '-c', 'figura')));
  ok(alvo, 'acha item com figura na cópia');
  item(alvo, '-x', 'figura');
  const g = c.rodar(['--gravar']);
  ok(g.cod === 0 && /1 ganham figura/.test(g.saida) && /Gravado: figura em 1/.test(g.saida) && c.ler('lp.js') === antes, '--gravar devolve a figura: ' + g.saida.split('\n').pop());
  // o último item do banco (linha sem vírgula) vira escrita certa sem figura; outra pergunta com palavra fora da ficha
  const fsx = require('fs'), arqLp = path.join(c.pasta, 'lp.js');
  fsx.writeFileSync(arqLp, fsx.readFileSync(arqLp, 'utf8').replace(/\},\s*\n\];/, '}\n];'));
  const ultimoLp = fsx.readFileSync(arqLp, 'utf8').split('\n').filter(l => l.startsWith('{id:')).pop().match(/^\{id:'([^']+)'/)[1];
  const base = JSON.parse(item(alvo, '-c', 'enunciado,opcoes,correta,tipo').replace(/^[^{]*/, '').replace(/[^}]*$/, '') || '{}');
  ok(base.enunciado, 'lê o item de escrita certa · ' + JSON.stringify(base).slice(0, 80));
  item(ultimoLp, 'enunciado=' + base.enunciado, 'opcoes:=' + JSON.stringify(base.opcoes), 'correta:=' + JSON.stringify(base.correta), 'tipo=' + base.tipo);
  item(alvo, 'opcoes:=["zumbazinho","zumbassinho","zunbazinho"]', 'correta:=' + JSON.stringify(typeof base.correta === 'number' ? 0 : 'zumbazinho'));
  const g2 = c.rodar(['--gravar']);
  ok(g2.cod === 0 && /Faltam na ficha \(1\): zumbazinho/.test(g2.saida) && /Gravado: figura em 1/.test(g2.saida) && /\}\n\];/.test(fsx.readFileSync(arqLp, 'utf8')), 'palavra fora da ficha e figura no último item · ' + g2.saida);
  require('fs').rmSync(path.join(c.pasta, 'lp.js'));
  const e = c.rodar([]);
  ok(e.cod === 1 && /ERRO/.test(e.saida), 'sem o lp.js: ERRO');
  c.apagar();

  // 3. Tela: a atividade mostra a figura
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);
  await p.evaluate(() => {
    const a = LB.lp.find(x => x.figura);
    LB.app.abrirAtividade(a);
  });
  await p.waitForTimeout(300);
  const fig = await p.locator('.figura-atividade').count() === 1 ? await p.textContent('.figura-atividade') : '';
  ok(fig.trim().length > 0, 'atividade mostra a figura da palavra');
  const voz = await p.evaluate(() => {
    const esc = LB.lp.find(x => x.id === 'lp-881'), outra = LB.lp.find(x => !LB.escritaCerta.ehEscrita(x) && x.tipo === 'multipla');
    return { esc: LB.app.textoPergunta(esc), opcoesEsc: esc.opcoes, outra: LB.app.textoPergunta(outra), opcoesOutra: outra.opcoes };
  });
  ok(voz.opcoesEsc.every(o => !voz.esc.includes(o)), 'escrita certa: a voz lê só a pergunta (sem as opções erradas)');
  ok(voz.opcoesOutra.every(o => voz.outra.includes(String(o))), 'outras perguntas: a voz continua lendo as opções');
  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_figuras_lp: ${falhas} falha(s)` : 't_figuras_lp: OK');
  process.exit(falhas ? 1 : 0);
})();
