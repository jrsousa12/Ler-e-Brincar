// Teste guardado: casos raros das regras do app (sem navegador). Uso: node testes/t_casos_raros.js
// Cada bloco cobre um caminho que o uso comum não passa: empate, lista vazia, valor que falta,
// aparelho sem guardar dados, voz que não existe, erro do app. Cada módulo tem também o seu teste próprio.
'use strict';
const path = require('path');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

globalThis.window = globalThis;
globalThis.LB = {};
const avisos = console.warn; console.warn = () => {};
for (const f of ['nomeshab', 'nivel', 'caderno', 'album', 'backup', 'respostas', 'equilibrio', 'sorteio', 'evolucao', 'svg-defs', 'figuras',
  'icones', 'formasdesenho', 'metajogo', 'pacoteregras', 'parimparregras', 'reguadesenho', 'resumosemana', 'retaregras', 'tremregras',
  'douradoregras', 'tentativas', 'mercadoregras']) require(path.join(raiz, 'js', f + '.js'));

// Figurinha de habilidade sem emoji próprio: estrela
LB.CONTEUDO = { activities: [{ habilidadeBNCC: 'EF99LP99', nivel: 1 }, { habilidadeBNCC: 'EF99LP99', nivel: 2 }] };
LB.nivel.recarregar();
const nivFig = { EF99LP99: { n: 2, u: 'C'.repeat(LB.nivel.SOBE_COM) } };
ok(LB.album.figurinhas(nivFig, [])[0].emoji === '⭐' && LB.album.festas(nivFig)[0].emoji === '⭐', 'figurinha sem emoji próprio usa a estrela');

// Cópia de segurança: nível sem número vale 1; nome do arquivo com a data de hoje
ok(LB.backup.resumoBNCC({ caderno: { niv: { EF01LP01: {} } } }, []).EF01LP01.nivel === 1, 'nível guardado sem número vale 1');
ok(LB.backup.nomeArquivo().includes(new Date().toISOString().slice(0, 10)), 'nome da cópia sem data usa hoje');

// Caderno: empate nos acertos seguidos desempata pela data
const cad = { itens: { b: { materia: 'm', seguidos: 0, desde: '2026-02' }, a: { materia: 'm', seguidos: 0, desde: '2026-01' } } };
ok(LB.caderno.paraRevisar(cad, 'm').join() === 'a,b', 'revisão: empate sai o mais antigo primeiro');

// Material dourado: montado certo sem dica, coluna que deve ficar vazia, uma só peça
const D = LB.douradoRegras;
ok(D.dica({ c: 1, d: 2, u: 3 }, 123) === '', 'montou certo: sem dica');
ok(/tire os cubinhos/.test(D.dica({ c: 1, d: 2, u: 5 }, 120)), 'número sem unidades: tire os cubinhos');
ok(/tem 1 dezena/.test(D.dica({ c: 1, d: 0, u: 0 }, 110)), 'uma só dezena no singular');
ok(D.decompor(100) === '1 placa', 'decompor com uma só peça');

// Equilíbrio das respostas: sorteio padrão e lista curta demais
ok(LB.equilibrio.lugar(3) >= 0 && LB.equilibrio.colocar([7], 0).join() === '7', 'equilíbrio sem sorteio de teste e com 1 opção');
// Sorteio das opções: sem pergunta e sem o módulo de equilíbrio
ok(LB.sortearOpcoes(null) === null, 'sortear sem pergunta devolve como veio');
const eq = LB.equilibrio; delete LB.equilibrio;
ok(LB.sortearOpcoes({ opcoes: ['a', 'b', 'c'], correta: 0 }).opcoes.length === 3, 'sortear sem o equilíbrio usa o sorteio puro');
LB.equilibrio = eq;

// Evolução: registro fora das semanas mostradas e ordem de quem mudou mais
const hoje = new Date(2026, 5, 17, 12), dia = 86400000;
const reg = (h, dias, acertou) => ({ habilidade: h, data: new Date(hoje - dias * dia).toISOString(), tentativa: 1, acertou, materia: 'matematica' });
ok(LB.evolucao.semanas([reg('X', 400, true)], hoje, 4).every(s => !s.dias), 'registro muito antigo fica fora das semanas');
const regs = [];
for (const [h, antes, agora] of [['A', 0, 5], ['B', 1, 5], ['C', 5, 0], ['D', 5, 1]]) {
  for (let i = 0; i < 5; i++) { regs.push(reg(h, 14, i < antes)); regs.push(reg(h, 2, i < agora)); }
}
regs.push(reg('A', 60, true));
const ev = LB.evolucao.habilidades(regs, hoje);
ok(ev.melhoraram.map(h => h.habilidade).join() === 'A,B' && ev.pioraram.map(h => h.habilidade).join() === 'C,D', 'melhoraram e pioraram em ordem');

// Figuras e ícones: tamanho padrão, texto que é uma figura só, emoji vazio
LB.figuras.registrar({ '🧪': '<path d="M0 0"/>' });
ok(/width="28"/.test(LB.figuras.svg('🧪')) && /lb-icone/.test(LB.figuras.texto('🧪')), 'figura no tamanho padrão e texto com uma figura só');
const I = LB.icones;
ok(/width="28"/.test(I.figura('🍎')) && /lb-icone/.test(I.figura('🧪')), 'ícone de arquivo e figura desenhada no tamanho padrão');
ok(I.figura(undefined) === undefined && I.texto(undefined) === '', 'ícone de emoji vazio');
ok(/maca\.svg/.test(I.texto('🍎')) && !I.texto('🍎').includes('🍎'), 'texto que é só uma figura de arquivo');
ok(/maca\.svg/.test(I.texto('🍎x')) && I.texto('🍎x').endsWith('x'), 'texto com figura e letra');
ok(/scale\(1\)/.test(LB.formasDesenho({ forma: 'círculo', cor: '#f00' })), 'forma sem tamanho fica em tamanho 1');

// Barra das brincadeiras: dia sem contagem, outro dia, jogo sem banco
const jogo = { progresso: { value: { j: { dia: LB.metaJogo.hoje() }, k: { dia: '2000-01-01', n: 3 } } } };
ok(LB.metaJogo.pct(jogo, 'j') === 0 && LB.metaJogo.pct(jogo, 'k') === 0, 'barra sem contagem ou de outro dia fica vazia');
LB.metaJogo.visto(jogo, 'sem-banco', 'x'); ok(!jogo.progresso.value['sem-banco'], 'visto em jogo sem banco não anota');

// Pacotes: itens sem nível e sem explicação, poucas habilidades, habilidade sem faixa, lista vazia
const q = (h, i) => ({ id: h + i, materia: 'matematica', habilidadeBNCC: h, enunciado: 'Quanto?', opcoes: ['1', '2', '3'], correta: 0 });
const itens = [0, 1, 2, 3].map(i => q('HX', i)).concat([q('HY', 0)]);
const pac = LB.pacoteRegras.sortearRodada(itens, LB.caderno.vazio(), () => 0.5);
ok(pac.length === 1 && pac[0].perguntas.every(p => p.nivel === 1 && p.explicacao === ''), 'pacote com uma só habilidade e itens sem nível');
ok(LB.pacoteRegras.sortearRodada([], null).length === 0, 'rodada de pacotes sem itens');

// Par ou ímpar: dica do nível 3 e do par; rodada de 1 só nível não mistura (vai direto)
const P = LB.parimparRegras;
ok(/último algarismo/.test(P.dica({ nivel: 3 })) && /ninguém sobrou/.test(P.dica({ nivel: 1, certa: 'par' })), 'dicas do par ou ímpar');
ok(P.sortearRodada([3]).length === 1, 'rodada de um desafio só');

// Régua: objeto curto sem nome escrito e guia que não começa no zero
const r = LB.reguaDesenho([{ nome: 'clipe', cor: '#999', inicio: 2, fim: 2.5 }], 10, true);
ok(!/reg-nome/.test(r) && (r.match(/reg-guia/g) || []).length === 2, 'régua: objeto curto sem rótulo, duas guias');

// Resumo da semana: brincadeira sem título, resposta sem habilidade, empates, sem perguntas
LB.materiaDe = { trem: 'matematica' };
const rs = (o, dias = 1) => ({ data: new Date(hoje - dias * dia).toISOString(), tentativa: 1, ...o });
const sem = [rs({ id: 'trem', acertou: true }), rs({ id: 'x', acertou: true })];
for (const h of ['H1', 'H2', 'H3', 'H4']) for (let i = 0; i < 3; i++) sem.push(rs({ id: h, habilidade: h, acertou: h < 'H3' }));
const res = LB.resumoSemana.calcular(sem, hoje, [], 0);
ok(res.brincadeiras.includes('trem') && res.melhores.length === 2 && res.trava.length === 2, 'resumo: brincadeira sem título e empates');
ok(!/certas de primeira/.test(LB.resumoSemana.calcular([rs({ id: 'x', tentativa: 2 })], hoje, [], 0).frase), 'resumo sem perguntas não mostra porcentagem');

// Reta numérica: dicas de cada lado
const R = LB.retaRegras;
ok(/direita/.test(R.dica({ tipo: 'depois', inicio: 4 }, 2)), 'dica do depois');
ok(/para trás/.test(R.dica({ tipo: 'tras', inicio: 8, passo: 1, pulos: 2 }, 8)), 'tocou no início (para trás)');
ok(/vai para frente/.test(R.dica({ tipo: 'tras', inicio: 8, passo: 1, pulos: 2 }, 9)), 'lado errado (para trás)');
ok(/vai para trás/.test(R.dica({ tipo: 'frente', inicio: 8, passo: 1, pulos: 2 }, 7)), 'lado errado (para frente)');
ok(/são 1 pulo\./.test(R.dica({ tipo: 'frente', inicio: 8, passo: 1, pulos: 2 }, 9)), 'um pulo no singular');

// Trem: nível 4 sem passo sorteia o passo
ok([2, 5, 10].includes(LB.tremRegras.nivel4().passo), 'trem nível 4 sem passo');

// Mercadinho: 1 real e 50 centavos no singular
ok(LB.mercadoRegras.fala(1.5) === '1 real e 50 centavos', 'um real com centavos no singular');

// Respostas guardadas: aparelho sem banco e sem espaço (localStorage falha) não quebra
(async () => {
  LB.banco = { db: null };
  const guardado = {};
  globalThis.localStorage = { getItem: k => guardado[k] || null, setItem: (k, v) => { guardado[k] = v; }, removeItem: k => { delete guardado[k]; } };
  ok((await LB.tentativas.todas()).length === 0, 'sem nada guardado: lista vazia');
  globalThis.localStorage = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }, removeItem: () => { throw new Error('x'); } };
  await LB.tentativas.registrar({ id: 'a' }); await LB.tentativas.substituir([{ id: 'a' }]);
  ok((await LB.tentativas.todas()).length === 0, 'sem guardar dados: segue sem quebrar');
  console.warn = avisos;
  require('./_casos_raros_aviso')(ok);
  console.log(falhas ? `t_casos_raros: ${falhas} falha(s)` : 't_casos_raros: OK');
  process.exit(falhas ? 1 : 0);
})();
