// Teste guardado: Questões e Contas por habilidade (js/telas/atividades.js), sem navegador.
// Uso: node testes/t_atividades.js
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');

let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

// Conta as questões de cada habilidade (cada item tem habilidadeBNCC e materia nas linhas do conteúdo).
const contar = (arq) => {
  const src = fs.readFileSync(path.join(raiz, 'conteudo', arq), 'utf8');
  const c = {};
  for (const m of src.matchAll(/habilidadeBNCC:'([^']*)'/g)) c[m[1]] = (c[m[1]] || 0) + 1;
  return c;
};
for (const arq of ['lp.js', 'mat.js']) {
  const c = contar(arq);
  const fracas = Object.entries(c).filter(([, n]) => n < 10);
  // Cada cartão precisa ter pelo menos uma rodada cheia (10 perguntas).
  ok(fracas.length === 0, arq + ': habilidades com menos de 10 questões: ' + fracas.map(x => x.join('=')).join(', '));
}
ok(Object.keys(contar('lp.js')).length === 22, 'Português deveria ter 22 cartões (habilidades)');
ok(Object.keys(contar('mat.js')).length === 17, 'Matemática deveria ter 17 cartões (habilidades)');

// A tela mostra o progresso da rodada e a contagem de feitas (não "x de 289").
const molde = fs.readFileSync(path.join(raiz, 'js', 'moldes', 'atividades.js'), 'utf8');
ok(molde.includes('longo: atividadeAtual.enunciado.length'), 'molde: enunciado longo usa a largura toda');
ok(molde.includes('progressoRodada'), 'molde deve mostrar "Pergunta X de 10"');
ok(!molde.includes('{{ g.feitos }} de'), 'molde não deve mostrar "x de N" nos cartões');

// A lógica da rodada: 10 perguntas, sem enunciado repetido.
const tela = fs.readFileSync(path.join(raiz, 'js', 'telas', 'atividades.js'), 'utf8');
ok(/TAMANHO_RODADA = 10/.test(tela), 'rodada deve ter 10 perguntas');
ok(/vistos\.has\(a\.enunciado\)/.test(tela), 'rodada deve evitar enunciados repetidos');

// Ícone de cada habilidade (30/12): a criança acha o cartão pela figura. Cada habilidade tem o seu,
// sem repetir dentro da matéria, e o arquivo existe; código sem ícone usa o da matéria.
const LB = {};
new Function('LB', fs.readFileSync(path.join(raiz, 'js', 'nomeshab.js'), 'utf8'))(LB);
for (const [arq, materia] of [['lp.js', 'lingua-portuguesa'], ['mat.js', 'matematica']]) {
  const icones = Object.keys(contar(arq)).map(h => [h, LB.iconeHabilidade(h, materia)]);
  const padrao = LB.iconeHabilidade('SEM-CODIGO', materia);
  for (const [h, ic] of icones) {
    ok(ic !== padrao, arq + ': habilidade ' + h + ' sem ícone próprio');
    ok(fs.existsSync(path.join(raiz, ic)), arq + ': ícone de ' + h + ' não existe: ' + ic);
  }
  ok(new Set(icones.map(x => x[1])).size === icones.length, arq + ': duas habilidades com o mesmo ícone');
}
ok(LB.iconeHabilidade('X', 'matematica') === 'icones/ui/matematica.svg' && LB.iconeHabilidade('X') === 'icones/ui/portugues.svg', 'sem ícone: o da matéria');
ok(molde.includes(':src="g.icone"'), 'cartão deve usar o ícone da habilidade');
ok(/LB\.iconeHabilidade\(item\.habilidadeBNCC/.test(fs.readFileSync(path.join(raiz, 'js', 'missao.js'), 'utf8')), 'passos de Português/Matemática da missão usam o ícone da habilidade');

console.log(falhas ? `t_atividades: ${falhas} falha(s)` : 't_atividades: OK');
process.exit(falhas ? 1 : 0);
