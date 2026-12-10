// Regras do motor de figuras da LP (build/figuras-lp.js): quais perguntas são de "qual a escrita certa"
// e qual é a palavra que a figura mostra. Sem tela: testado em testes/t_figuras_lp.js.
'use strict';

const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
// Esqueleto do som: junta as grafias que soam igual (ch/x, ss/ç/z, rr/r, qu/c, h mudo...)
function esqueleto(p) {
  return semAcento(p.toLowerCase()).replace(/[^a-z]/g, '')
    .replace(/ch/g, 'x').replace(/lh/g, 'L').replace(/nh/g, 'N').replace(/h/g, '')
    .replace(/(ss|ç|sc|z)/g, 's').replace(/rr/g, 'r').replace(/qu/g, 'k').replace(/c(?=[aou])/g, 'k')
    .replace(/gu(?=[ei])/g, 'g').replace(/[mn](?=[^aeiou]|$)/g, 'n').replace(/u/g, 'o').replace(/i/g, 'e')
    .replace(/(.)\1+/g, '$1');
}
function distancia(a, b) {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let ant = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, ant + (a[i - 1] === b[j - 1] ? 0 : 1));
      ant = t;
    }
  }
  return d[b.length];
}

const PEDE_ESCRITA = /escrit|escrev|grafia|jeito certo|complete|correta|certa/i;
const OUTRO_ASSUNTO = /rima|sílaba|silaba|sinônimo|antônimo|oposto|significa|plural|singular|feminino|masculino|ordem|aumentativo|diminutivo|adjetivo|verbo/i;

// Pergunta de escrita certa: só uma palavra em cada opção, todas "a mesma palavra" escrita de jeitos diferentes
function ehEscrita(item) {
  if (item.tipo !== 'multipla' || !Array.isArray(item.opcoes) || item.opcoes.length < 2) return false;
  if (!PEDE_ESCRITA.test(item.enunciado) || OUTRO_ASSUNTO.test(item.enunciado)) return false;
  const ops = item.opcoes.map(o => String(o).trim());
  if (ops.some(o => /\s/.test(o) || o.length < 3)) return false;
  const certa = esqueleto(ops[item.correta]);
  return ops.every(o => distancia(esqueleto(o), certa) <= 1);
}

// Chave da palavra na ficha: a palavra certa, minúscula, com acento (avô ≠ avó), sem hífen de sílabas
const chave = item => String(item.opcoes[item.correta]).trim().toLowerCase().replace(/-(?=\S)/g, '');

module.exports = { esqueleto, distancia, ehEscrita, chave };
