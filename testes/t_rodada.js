// Teste guardado: kit de rodada (js/rodada.js), sem navegador. Uso: node testes/t_rodada.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const raiz = path.join(__dirname, '..');

let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// Ambiente mínimo: Vue de verdade (vendor/) e festa/voz de mentira que só anotam.
const anotado = { festa: [], voz: [] };
const caixa = { window: { scrollTo() {} }, console };
caixa.LB = { festa: { erro: () => anotado.festa.push('erro'), acerto: () => anotado.festa.push('acerto') }, voz: { falar: t => anotado.voz.push(t) } };
vm.createContext(caixa);
vm.runInContext(fs.readFileSync(path.join(raiz, 'vendor/vue.global.prod.js'), 'utf8') + ';this.Vue = Vue;', caixa);
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/equilibrio.js'), 'utf8'), caixa, { filename: path.join(raiz, 'js/equilibrio.js') });
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/metajogo.js'), 'utf8'), caixa, { filename: path.join(raiz, 'js/metajogo.js') });
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/rodada.js'), 'utf8'), caixa, { filename: path.join(raiz, 'js/rodada.js') });
const { ref } = caixa.Vue;
caixa.LB.materiaDe = { teste: 'matematica' };   // onde fica a brincadeira (js/telas/materias.js)

const ctx = { tela: ref('atividades'), estrelas: ref(0), ajustes: ref({ som: true }), concluidos: ref({}), falados: [], terminou: null };
ctx.falarSozinho = t => ctx.falados.push(t);
ctx.marcarConcluido = id => { ctx.concluidos.value = { ...ctx.concluidos.value, [id]: true }; };
ctx.progresso = ref({});
ctx.terminarItem = padrao => { ctx.terminou = padrao; };

// Rodada de 3 desafios: o do meio tem 2 perguntas.
const desafios = [
  { nome: 'a', certa: 1 },
  { nome: 'b', perguntas: [{ certa: 2 }, { certa: 3 }] },
  { nome: 'c', certa: 4 }
];
const r = caixa.LB.rodada(ctx, {
  id: 'teste',
  sortear: () => desafios,
  etapas: d => d.perguntas,
  frase: d => 'Desafio ' + d.nome,
  aoCarregar: d => { ctx.carregado = d.nome; },
  textos: { erro: v => 'Não foi ' + v, acerto: (q, d, final) => [final ? 'Fim ' + q.certa : 'Meio ' + q.certa, 'Falei ' + q.certa] }
});

r.abrir();
ok(ctx.tela.value === 'teste' && r.indice.value === 0 && r.atual.value.nome === 'a', 'abrir: vai para a tela e começa no 1º');
ok(ctx.falados[0] === 'Desafio a' && ctx.carregado === 'a', 'abrir: lê a frase e chama aoCarregar');
ok(r.pergunta.value.nome === 'a', 'sem etapas: a pergunta é o próprio desafio');

r.escolher(9);
ok(r.estado.value === 'tentar-novamente' && r.mensagem.value === 'Não foi 9' && ctx.estrelas.value === 0, 'erro: tenta de novo, sem estrela');
ok(anotado.festa.pop() === 'erro', 'erro: som de erro');
r.escolher(1);
ok(r.estado.value === 'correto' && r.mensagem.value === 'Fim 1' && ctx.estrelas.value === 1, 'acerto final: 1 estrela');
ok(anotado.voz.pop() === 'Falei 1' && anotado.festa.pop() === 'acerto', 'acerto: voz e festa');
r.escolher(9);
ok(r.estado.value === 'correto', 'depois do acerto, novo toque não muda nada');
ok(!r.ultimo.value, 'ainda não é o último');

r.seguir();
ok(r.atual.value.nome === 'b' && r.etapa.value === 0 && r.estado.value === '' && r.escolha.value === null, 'seguir: próximo desafio limpo');
r.escolher(2);
ok(r.mensagem.value === 'Meio 2' && ctx.estrelas.value === 1, '1ª pergunta de 2: sem estrela');
r.seguir();
ok(r.atual.value.nome === 'b' && r.etapa.value === 1 && r.pergunta.value.certa === 3, 'seguir: 2ª pergunta do mesmo desafio');
r.escolher(3);
ok(ctx.estrelas.value === 2, '2ª pergunta de 2: estrela');

r.seguir();
r.acertou('Manual', '');
ok(ctx.estrelas.value === 3 && r.estado.value === 'correto', 'acertou() manual (ex.: bandeja do Mercadinho) dá estrela');
ok(r.ultimo.value, 'último desafio reconhecido');
r.seguir();
ok(r.atual.value.nome === 'c', 'seguir no último não passa do fim');
ok(r.mensagem.value.includes('Meta de hoje: 2 de 3'), 'desafio limpo: mostra a meta do dia (o "a" teve erro e não conta)');
r.concluir();
ok(ctx.concluidos.value.teste !== true && ctx.terminou === 'matematica', 'meta ainda não cumprida: NÃO marca ✓, mas volta para a matéria');
ok(caixa.LB.metaJogo.pct(ctx, 'teste') === 67, 'barra: 2 de 3 desafios = 67%');

// Nova rodada: o 3º desafio limpo cumpre a meta do dia, marca ✓ e o jogo continua livre
ctx.terminou = null;
r.abrir();
r.escolher(r.pergunta.value.certa);
ok(r.mensagem.value.includes('Meta de hoje cumprida') && ctx.concluidos.value.teste === true, 'meta do dia cumprida: ✓ e aviso de que pode jogar de novo');
ok(caixa.LB.metaJogo.pct(ctx, 'teste') === 100, 'barra em 100%');
r.seguir();
r.escolher(r.pergunta.value.certa);
r.seguir();
r.escolher(r.pergunta.value.certa);
ok(r.estado.value === 'correto' && r.mensagem.value.includes('já cumprida'), 'depois da meta: segue jogando, sem bloqueio');
r.concluir();
ok(ctx.concluidos.value.teste === true && ctx.terminou === 'matematica', 'meta cumprida: o ✓ continua');

// Virou o dia: o ✓ sai e a contagem zera
ctx.progresso.value = { teste: { dia: '2000-01-01', n: 3 } };
caixa.LB.metaJogo.virarDia(ctx);
ok(!ctx.concluidos.value.teste && caixa.LB.metaJogo.pct(ctx, 'teste') === 0, 'outro dia: sem ✓ e barra em 0%');

const nomes = Object.keys(r.exportar('Teste'));
['abrirTeste', 'escolherTeste', 'seguirTeste', 'concluirTeste', 'perguntaTeste', 'estadoTeste', 'ultimoTeste', 'indiceTeste', 'listaTeste']
  .forEach(n => ok(nomes.includes(n), 'exportar tem ' + n));

// Rodada sem conteúdo não abre a tela.
ctx.tela.value = 'atividades';
caixa.LB.rodada(ctx, { id: 'vazia', sortear: () => [], textos: {} }).abrir();
ok(ctx.tela.value === 'atividades', 'rodada vazia não abre a tela');

// Embaralhar: mesma lista em outra ordem, sem mexer na original.
const original = [1, 2, 3, 4, 5, 6];
const mist = caixa.LB.rodada.embaralhar(original);
ok(mist !== original && original.join() === '1,2,3,4,5,6' && [...mist].sort().join() === '1,2,3,4,5,6', 'embaralhar copia e mantém os itens');

// Nível próprio (niveis): sortear recebe os níveis do caderno; a 1ª resposta de cada pergunta anota o nível.
caixa.LB.CONTEUDO = { activities: [] };
vm.runInContext(fs.readFileSync(path.join(raiz, 'js/nivel.js'), 'utf8'), caixa, { filename: path.join(raiz, 'js/nivel.js') });
const anotadosNivel = [];
caixa.LB.tentativas = { registrar() {} };
const ctxN = { ...ctx, tela: ref(''), caderno: ref({ niv: { 'jogo:niv': { n: 3, u: '' } } }) };
ctxN.anotarHabilidade = () => {};
ctxN.anotarNivel = (chave, certo) => anotadosNivel.push(chave + ':' + certo);
let recebidos = null;
const rn = caixa.LB.rodada(ctxN, { id: 'niv', habilidade: 'X', titulo: 'Nível', niveis: 4,
  sortear: niveis => { recebidos = niveis; return niveis.map(n => ({ certa: n })); }, textos: { erro: () => '', acerto: () => ['', ''] } });
rn.abrir();
ok(recebidos && recebidos.join() === '2,3,3,3,4', 'sortear recebe aquece + 3 do nível + desafio');
rn.escolher(9); rn.escolher(2);
ok(anotadosNivel.join() === 'jogo:niv:false', 'só a 1ª resposta anota o nível da brincadeira');

// Equilíbrio: a certa vem sempre na 1ª posição na lista original; o kit distribui nos 3 lugares por igual
const muitas = Array.from({ length: 300 }, (_, i) => ({ certa: 'c' + i, opcoes: ['c' + i, 'x' + i, 'y' + i] }));
const re = caixa.LB.rodada(ctx, { id: 'teste', sortear: () => muitas, textos: { erro: () => 'n', acerto: () => ['s', 's'] } });
re.abrir();
const lugares = [0, 0, 0]; let repetiu = 0, anterior = -1;
for (let i = 0; i < muitas.length; i++) {
  const q = re.pergunta.value, p = q.opcoes.indexOf(q.certa);
  lugares[p]++; if (p === anterior) repetiu++; anterior = p;
  ok(q.opcoes.length === 3 && new Set(q.opcoes).size === 3, 'equilíbrio: opções intactas');
  re.escolher(q.certa);
  if (i < muitas.length - 1) re.seguir();
}
ok(Math.max(...lugares) - Math.min(...lugares) <= 2, 'equilíbrio: a certa cai nos 3 lugares por igual: ' + lugares);
ok(repetiu === 0, 'equilíbrio: nunca o mesmo lugar duas vezes seguidas (repetiu ' + repetiu + ')');
// botões fixos (Par/Ímpar, reta) não mudam de lugar
const fixas = Array.from({ length: 30 }, (_, i) => ({ certa: 'par', opcoes: ['par', 'ímpar'] }));
const rf = caixa.LB.rodada(ctx, { id: 'teste', opcoesFixas: true, sortear: () => fixas, textos: { erro: () => 'n', acerto: () => ['s', 's'] } });
rf.abrir();
let mexeu = 0;
for (let i = 0; i < fixas.length; i++) { if (rf.pergunta.value.opcoes[0] !== 'par') mexeu++; rf.escolher('par'); if (i < fixas.length - 1) rf.seguir(); }
ok(mexeu === 0, 'opcoesFixas: os botões ficam onde estão');

// Jogo de banco sem título e fora das matérias: registra pelo id, avisa o banco todo e volta ao Início
const regs = [];
caixa.LB.tentativas = { registrar: t => regs.push(t) };
const rb = caixa.LB.rodada(ctx, { id: 'solto', habilidade: 'EF02MA01', banco: () => 1, chave: d => d.nome,
  sortear: () => [{ nome: 'x', certa: 1 }], textos: { erro: () => 'n', acerto: () => ['s', ''] } });
ok(rb.pergunta.value === null, 'antes de abrir: sem pergunta');
rb.abrir(); rb.escolher(1);
ok(regs[0].titulo === 'solto' && /todo o banco/.test(rb.mensagem.value), 'banco acertado todo: aviso; título é o id');
ctx.terminou = null; rb.concluir();
ok(ctx.terminou === 'home', 'brincadeira sem matéria volta ao Início');

console.log(falhas ? `t_rodada: ${falhas} falha(s)` : 't_rodada: OK');
process.exit(falhas ? 1 : 0);
