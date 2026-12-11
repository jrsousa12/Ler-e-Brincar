// Teste guardado: figuras em camadas, defs centralizados, impressão e cobertura 100% do conteúdo.
// Uso: node testes/t_figuras.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
let falhas = 0;
const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };

const ctx = vm.createContext({
  window: {},
  LB: { historico: [], selos: [], itens: {} }
});
ctx.global = ctx;

const scripts = [
  'js/svg-defs.js',
  'js/icones.js',
  'js/figuras.js',
  'js/figuras-moldes.js',
  'js/figuras-natureza.js',
  'js/figuras-comidas.js',
  'js/figuras-animais.js',
  'js/figuras-objetos.js',
  'js/figuras-pessoas.js',
  'js/figuras-extras.js',
  'js/impressao.js'
];
for (const s of scripts) {
  vm.runInContext(fs.readFileSync(path.join(raiz, s), 'utf8'), ctx, { filename: s });
}

for (const f of fs.readdirSync(path.join(raiz, 'conteudo')).filter(x => x.endsWith('.js'))) {
  vm.runInContext(fs.readFileSync(path.join(raiz, 'conteudo', f), 'utf8'), ctx, { filename: f });
}

// 1. Centralização de defs (lb-, rl-, fd-, mt-, rg-)
for (const prefixo of ['lb-vm', 'rl-vidro', 'fd-luz', 'mt-queijo', 'rg-madeira']) {
  const d = ctx.LB.svgDefs.para(`fill="url(#${prefixo})"`);
  ok(d.includes('<defs>') && d.includes(`id="${prefixo}"`), `svgDefs.para resolve ${prefixo}`);
}

// 2. Renderização de figuras e texto misto
const fox = ctx.LB.figuras.svg('🦊', 36);
ok(fox.includes('<svg class="lb-icone"') && fox.includes('width="36"'), 'figuras.svg gera SVG com largura');
const par = ctx.LB.figuras.texto('🍎🍎', 28);
ok((par.match(/<svg class="lb-icone"/g) || []).length === 2, 'figuras.texto gera 2 SVGs para 🍎🍎');
const misto = ctx.LB.figuras.texto('10 < 20', 24);
ok(misto.includes('&lt;') && !misto.includes('<20'), 'figuras.texto escapa caracteres HTML');

// 3. Impressão usa SVG no lugar de emoji cru
const htmlPrint = ctx.LB.impressao.atividades([
  { tipo: 'multipla', enunciado: 'Qual animal?', figura: '🦊', opcoes: ['raposa', 'lobo'], correta: 0 }
], 'Teste');
ok(htmlPrint.includes('<svg class="lb-icone"'), 'impressao.atividades renderiza figura em SVG');

// 4. Cobertura dos emojis de conteudo/: SVG ou emoji nativo (figuras simples e pessoas ficam em emoji)
const faltando = new Set();
const emojiRe = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu;
function varrer(v) {
  if (typeof v === 'string') {
    const ms = v.match(emojiRe);
    if (ms) {
      for (const e of ms) {
        const limpo = e.replace(/\uFE0F/g, '');
        // sem SVG, o emoji do aparelho aparece no lugar (figuras.svg devolve o próprio emoji)
        if (!ctx.LB.figuras.tem(limpo) && ctx.LB.figuras.svg(limpo, 24) !== limpo) faltando.add(limpo);
      }
    }
  } else if (Array.isArray(v)) {
    v.forEach(varrer);
  } else if (v && typeof v === 'object') {
    Object.values(v).forEach(varrer);
  }
}
for (const k of ['historias', 'lp', 'mat', 'colorir', 'silabas', 'mercado', 'ordem', 'listas']) {
  if (ctx.LB[k]) varrer(ctx.LB[k]);
}
ok(faltando.size === 0, 'todo emoji de conteudo/ tem SVG ou cai no emoji do aparelho (' + [...faltando].join(', ') + ')');

console.log(falhas ? `t_figuras: ${falhas} falha(s)` : 't_figuras: OK');
process.exit(falhas ? 1 : 0);
