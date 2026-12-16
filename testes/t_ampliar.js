// Teste guardado: motor de ampliação dos temas em rodadas (build/ampliar.js + build/ampliar-dados.js).
// Uso: node testes/t_ampliar.js. Tudo numa cópia (conteúdo, pedidos, registro e sw.js); nada real é gravado.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const copia = require('./_gerador');
const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const c = copia('build/ampliar.js');
const pedidos = path.join(c.pasta, 'pedidos'), sw = path.join(c.pasta, 'sw.js');
fs.copyFileSync(path.join(raiz, 'sw.js'), sw);
const env = { ...process.env, CONTEUDO_RAIZ: c.pasta, PEDIDOS_RAIZ: pedidos, AMPLIAR_REGISTRO: path.join(c.pasta, 'ampliar.json'), SW_ARQ: sw, CATALOGO_SAIDA: path.join(c.pasta, 'CATALOGO.md') };
const rodar = args => {
  try { return { cod: 0, saida: execFileSync('node', [path.join(raiz, 'build/ampliar.js'), ...args], { env }).toString() }; }
  catch (e) { return { cod: e.status, saida: e.stdout.toString() }; }
};
const versao = () => +fs.readFileSync(sw, 'utf8').match(/lb-v(\d+)/)[1];
const pasta = path.join(pedidos, 'ampliar-1');

// Painel: fixa o ponto de partida e sugere 6 temas
let r = rodar([]);
ok(r.cod === 0 && /\d+ temas, \+25 em cada/.test(r.saida), 'painel roda: ' + r.saida.split('\n')[0]);
ok(fs.existsSync(env.AMPLIAR_REGISTRO), 'painel grava o registro com o ponto de partida');
ok(/Próxima rodada: (EF\w+, ){5}EF\w+/.test(r.saida), 'painel sugere 6 temas');

// Pedir: um texto por tema, sem colchete sobrando, com a lista do que já existe
r = rodar(['pedir', '--temas', 'EF02MA06,EF35LP04,EF03LP04']);
ok(r.cod === 0, 'pedir roda: ' + r.saida.trim().split('\n').pop());
const textos = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter(f => f.startsWith('pedido-')) : [];
ok(textos.length === 3, '3 textos de pedido (achou ' + textos.length + ')');
const lido = b => fs.readFileSync(path.join(pasta, textos.find(f => f.includes(b))), 'utf8');
ok(lido('EF03LP04').includes('sobre a língua') && lido('EF35LP04').includes('interpretação de texto'), 'cada tema usa o seu roteiro (língua ou leitura)');
for (const f of textos) {
  const t = fs.readFileSync(path.join(pasta, f), 'utf8');
  ok(!/\[[A-ZÀ-Ú][^\]\n]*\]/.test(t), f + ': sem colchete sobrando');
  ok(t.includes(' 25 ') && t.includes('Não repita'), f + ': pede 25 e manda o que já existe');
}
ok(rodar(['pedir']).cod === 1, 'não abre outra rodada com uma aberta');
ok(rodar(['pedir', '--temas', 'EF99XX99']).cod === 1, 'tema desconhecido dá erro');

// Gravar sem respostas: avisa e não mexe na versão
const v0 = versao();
r = rodar(['gravar']);
ok(r.cod === 1 && r.saida.includes('falta salvar a resposta'), 'gravar sem resposta avisa');
ok(versao() === v0, 'sem nada gravado, a versão não muda');

// Resposta de Matemática: grava, sobe a versão, a rodada continua aberta (falta Português)
fs.writeFileSync(path.join(pasta, 'EF02MA06.json'), JSON.stringify([
  { id: 1, conta: '13 - 5', resposta: 8, emoji: '🪁', enunciado: 'Rafa tinha 13 pipas no varal. O vento levou 5. Quantas pipas ficaram no varal?', fraseFinal: 'Ficaram 8 pipas.' },
  { id: 2, conta: '16 + 3', resposta: 19, emoji: '🐞', enunciado: 'No jardim havia 16 joaninhas. Chegaram mais 3. Quantas joaninhas há no jardim agora?', fraseFinal: 'Há 19 joaninhas.' }
]));
r = rodar(['gravar']);
ok(/EF02MA06: 2 gravadas/.test(r.saida), 'Matemática: 2 gravadas · ' + r.saida.split('\n').find(l => l.startsWith('EF02MA06')));
ok(versao() === v0 + 1, 'gravou: versão do app sobe 1');
ok(r.cod === 1 && r.saida.includes('pendente'), 'rodada segue aberta enquanto falta um tema');

// Resposta de língua (acento): passa na conferência própria e grava com o título curto do app
fs.writeFileSync(path.join(pasta, 'EF03LP04.json'), JSON.stringify([
  { id: 1, enunciado: "Qual palavra está escrita certa na frase 'Meu ___ gosta de pescar.'?", opcoes: ['vovo', 'vovô', 'vóvo'], correta: 1,
    explicacao: 'Vovô leva acento circunflexo no último O: vo-vô.', tiposErradas: ['falta-letra', 'sinal-errado'] }
]));
r = rodar(['gravar']);
ok(/EF03LP04: 1 gravadas/.test(r.saida), 'língua: 1 gravada · ' + r.saida.split('\n').find(l => l.startsWith('EF03LP04')));
ok(c.ler('lp.js').includes('Acentos'), 'língua: título curto do app (Acentos)');
ok(/EF03LP04 \(lp\) (\d+) → (\d+)/.test(rodar([]).saida) && +RegExp.$2 === +RegExp.$1 + 1, 'a questão nova conta no tema pedido (BNCC não muda)');

// Resposta de Português: com --aceitar grava mesmo fora do roteiro e fecha a rodada
fs.writeFileSync(path.join(pasta, 'EF35LP04.json'), JSON.stringify([
  { textoBase: 'Lia pegou o guarda-chuva e a capa amarela antes de sair para a escola.', enunciado: 'Como estava o tempo?',
    opcoes: ['Estava chovendo', 'Estava muito quente', 'Estava de noite'], correta: 0,
    explicacao: 'Ela levou guarda-chuva e capa, então estava chovendo.', tiposErradas: ['contrario', 'inventado'] }
]));
r = rodar(['gravar', '--aceitar']);
ok(/EF35LP04: 1 gravadas/.test(r.saida), 'Português: 1 gravada · ' + r.saida.split('\n').find(l => l.startsWith('EF35LP04')));
ok(r.cod === 0 && r.saida.includes('rodada fechada'), 'rodada fecha com os temas gravados');
ok(c.validar().cod === 0, 'validador aceita o conteúdo gravado');
const reg = JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8'));
ok(reg.rodadas[0].gravados.EF02MA06 === 2 && reg.rodadas[0].gravados.EF35LP04 === 1 && reg.rodadas[0].gravados.EF03LP04 === 1, 'registro guarda quantas foram gravadas');
const painel = rodar([]).saida;
ok(painel.includes('Próxima rodada:'), 'depois de fechar, o painel sugere a próxima');
ok(/EF35LP04 \(lp\) (\d+) → (\d+)/.test(painel) && +RegExp.$2 === +RegExp.$1 + 1, 'leitura: a questão nova conta no tema pedido');

// Tema só de escolha (EF02MA07): o pedido proíbe conta e manda o código do tema
r = rodar(['pedir', '--temas', 'EF02MA07']);
const tx = fs.readFileSync(path.join(pedidos, 'ampliar-2', fs.readdirSync(path.join(pedidos, 'ampliar-2')).find(f => f.startsWith('pedido-'))), 'utf8');
ok(r.cod === 0 && tx.includes('SOMENTE questões de escolha') && !tx.includes('sempre que der'), 'EF02MA07: o pedido exige só questões de escolha');
ok(tx.includes('"bncc": "EF02MA07"') && /Não escreva os sinais/.test(tx), 'EF02MA07: manda o código e as palavras a evitar');

// Onda nova: não abre com rodada aberta; depois leva cada tema até o alvo, com pedidos de até --max questões
ok(rodar(['onda', '--alvo', '200']).cod === 1, 'onda: não abre com uma rodada aberta');
const regA = JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8'));
regA.rodadas[1].gravados.EF02MA07 = 0;   // fecha a rodada 2 na cópia
fs.writeFileSync(env.AMPLIAR_REGISTRO, JSON.stringify(regA));
r = rodar(['onda', '--alvo', '300', '--por-rodada', '3', '--max', '30']);
ok(r.cod === 0 && /onda 2: levar cada um dos \d+ temas até 300/.test(r.saida), 'onda 2 aberta: ' + r.saida.split('\n')[1]);
ok(/faltam \d+ questões em \d+ pedido\(s\), umas \d+ rodada\(s\) de 3/.test(r.saida), 'painel da onda prevê pedidos e rodadas');
const regB = JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8'));
ok(regB.onda === 2 && regB.ondas.length === 1 && regB.ondas[0].rodadas === 2 && regB.alvo === 300, 'registro guarda a onda 1 e abre a 2');
r = rodar(['pedir', '--temas', 'EF02MA06,EF35LP04']);
const p3 = path.join(pedidos, 'ampliar-3'), tx3 = b => fs.readFileSync(path.join(p3, fs.readdirSync(p3).find(f => f.includes(b))), 'utf8');
ok(r.cod === 0 && / 30 /.test(tx3('EF35LP04')) && tx3('EF35LP04').includes('umas 12 questões fáceis'), 'onda: pede até 30 e a mistura acompanha');
ok(tx3('EF02MA06').includes('EF02MA06.zip'), 'onda: o pedido manda entregar em .zip');
ok(JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8')).rodadas[2].onda === 2, 'a rodada nova é da onda 2');

// Resposta em .zip, com uma repetida (a das pipas já existe) e uma nova: tira a repetida e grava a nova
const jsonMat = path.join(c.pasta, 'EF02MA06.json');
fs.writeFileSync(jsonMat, JSON.stringify([
  { id: 1, conta: '13 - 5', resposta: 8, emoji: '🪁', enunciado: 'Rafa tinha 13 pipas no varal. O vento levou 5. Quantas pipas ficaram no varal?', fraseFinal: 'Ficaram 8 pipas.' },
  { id: 2, conta: '12 + 4', resposta: 16, emoji: '🐟', enunciado: 'No aquário havia 12 peixinhos. Papai pôs mais 4. Quantos peixinhos há no aquário?', fraseFinal: 'Há 16 peixinhos.' }
]));
execFileSync('zip', ['-qj', path.join(p3, 'EF02MA06.zip'), jsonMat]);
r = rodar(['gravar']);
const lm = r.saida.split('\n').find(l => l.startsWith('EF02MA06')) || '';
ok(/EF02MA06: 1 gravadas/.test(lm) && lm.includes('1 repetida(s) tirada(s)'), 'zip aberto e repetida tirada · ' + lm);
ok(fs.existsSync(path.join(p3, 'EF02MA06-repetidas.txt')), 'lista das repetidas fica na pasta da rodada');

// Conferidor: quase igual (mesma certa, quase as mesmas palavras) repete; outra certa não
const R = require(path.join(raiz, 'build/ampliar-repetidas'));
const q = (e, certa) => R.chave({ enunciado: e, opcoes: [certa, 'x'], correta: 0 });
ok(R.repete(q('Qual é o dobro de 6 balas que Ana tem na mão hoje?', '12'), q('Qual é o dobro das 6 balas que Ana tem na mão hoje?', '12')), 'quase igual conta como repetida');
ok(!R.repete(q('Qual é o dobro de 6?', '12'), q('Qual é o dobro de 7?', '14')), 'outra conta não é repetida');

// Onda difícil (10/12): dificuldade por nível, campo "nivel" e importar respeitando o nível do item
const AP = require(path.join(raiz, 'build/ampliar-pedido'));
const dv = AP.divisao(50, { 1: 90, 2: 10 });
ok(dv[2] + dv[3] === 50 && dv[3] === 25, 'tema só com nível 1: metade 2, metade 3');
ok(AP.divisao(50, { 2: 95, 3: 2 })[3] === 35, 'tema cheio de nível 2: mais nível 3');
const df = AP.dificuldade({ tipo: 'lp', roteiro: 'lingua' }, 40, {});
ok(/nível 2/.test(df.texto) && /nível 3/.test(df.texto) && /"nivel"/.test(df.campo), 'texto pede níveis 2 e 3 e o campo nivel');
ok(/até 1000/.test(AP.dificuldade({ tipo: 'mat' }, 10, {}).texto), 'matemática: nível 3 com números maiores');
ok(AP.nivelDoItem({ nivel: 3 }, 1) === 3 && AP.nivelDoItem({ nivel: 7 }, 1) === 1 && AP.nivelDoItem({}, undefined) === undefined, 'nível do item: válido vale, inválido cai no padrão');
const IL = require(path.join(raiz, 'build/importar-lp.js'));
const itemLp = { enunciado: 'Qual palavra está certa?', opcoes: ['casa', 'caza', 'kasa'], correta: 0, explicacao: 'Casa se escreve com S.', nivel: 3 };
ok(/ \| nivel=3( |$)/.test(IL.linhaDe(itemLp, { molde: 'escolha', nivel: '1' })), 'importar-lp: o nivel do item vence o --nivel');
ok(/ \| nivel=1( |$)/.test(IL.linhaDe({ ...itemLp, nivel: undefined }, { molde: 'escolha', nivel: '1' })), 'importar-lp: sem nivel no item, usa o --nivel');

// Registro mexido no teste: rodadas fechadas; onda difícil pede pelo nível que o tema já tem; tudo completo não abre rodada
const mexer = f => { const g = JSON.parse(fs.readFileSync(env.AMPLIAR_REGISTRO, 'utf8')); f(g); fs.writeFileSync(env.AMPLIAR_REGISTRO, JSON.stringify(g)); };
const fechar = g => g.rodadas.forEach(x => x.temas.forEach(b => { if (x.gravados[b] == null) x.gravados[b] = 0; }));
mexer(g => { fechar(g); g.dificil = true; });
r = rodar(['pedir', '--temas', 'EF35LP04']);
ok(r.cod === 0 && /EF35LP04/.test(r.saida), 'onda difícil: pedido aberto · ' + r.saida.split('\n')[0]);
mexer(g => { fechar(g); g.alvo = 1; });
r = rodar(['pedir']);
ok(r.cod === 0 && /Todos os temas já estão completos/.test(r.saida), 'tudo completo: não abre rodada');

c.apagar();
console.log(falhas ? falhas + ' falha(s) em t_ampliar' : 'OK t_ampliar: painel, pedir, gravar, versão e registro');
process.exit(falhas ? 1 : 0);
