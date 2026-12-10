// Regras das listas das brincadeiras (Motor 15, build/listas.js): como cada item vira linha, como a linha volta a ser item
// (conferindo o que a brincadeira precisa) e como juntar sem repetir. Teste: testes/t_listas.js.
'use strict';

const LETRAS = /^[A-ZÀ-Ú]+$/;
const VOGAL = /[AEIOUÁÉÍÓÚÂÊÔÃÕ]/;
const temEmoji = s => !!s && !/[A-Za-zÀ-ú0-9]/.test(s) && !/\s/.test(s);
const chaveFrase = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
const campos = (linha, n, m = n) => {
  const c = linha.split('|').map(s => s.trim());
  if (c.length < n || c.length > m) throw new Error('precisa de ' + (n === m ? n : n + ' a ' + m) + ' campos separados por |');
  return c;
};

// Frase com emoji (pontuação e Monte a frase)
function lerFrase(linha, { min, max }) {
  const [frase, emoji] = campos(linha, 2);
  if (!/^[A-ZÀ-Ú]/.test(frase)) throw new Error('a frase começa com letra maiúscula');
  if (!/[.?!]$/.test(frase) || /[.?!]/.test(frase.slice(0, -1))) throw new Error('a frase termina com um só sinal: . ? ou !');
  const n = frase.split(/\s+/).length;
  if (n < min || n > max) throw new Error('a frase tem de ' + min + ' a ' + max + ' palavras (tem ' + n + ')');
  if (!temEmoji(emoji)) throw new Error('falta um emoji (só o desenho, sem letras)');
  return [frase, emoji];
}
function juntarFrases(lista, novos) {
  const vistas = new Set(lista.map(x => chaveFrase(x[0])));
  const nova = [...lista];
  let repetidos = 0;
  for (const x of novos) {
    const k = chaveFrase(x[0]);
    if (vistas.has(k)) { repetidos++; continue; }
    vistas.add(k); nova.push(x);
  }
  return { lista: nova, somados: nova.length - lista.length, repetidos };
}
const contarPor = (lista, chave) => {
  const c = {};
  lista.forEach(x => { const k = chave(x); c[k] = (c[k] || 0) + 1; });
  return Object.entries(c).map(([k, n]) => k + ':' + n).join(' ');
};

// Escrever certo: a letra certa e quando ela vale (a regra que a dica ensina)
const CERTAS = { r: ['R', 'RR'], s: ['S', 'SS', 'Z'], m: ['M', 'N'], c: ['C', 'QU'], g: ['G', 'GU'] };
const NIVEL_DA_REGRA = { r: 1, s: 2, m: 3, c: 4, g: 4 };
function conferirOrtografia(antes, certa, depois, regra) {
  const prox = depois[0] || '', ant = antes.slice(-1);
  if (regra === 'm' && (certa === 'M') !== /^[PB]/.test(depois)) throw new Error('M só antes de P e B; antes das outras, N');
  if (regra === 'm' && !/^[B-DF-HJ-NP-TV-Z]/.test(depois)) throw new Error('M ou N aqui só no fim da sílaba, antes de outra consoante');
  if (regra === 'r' && certa === 'RR' && !(VOGAL.test(ant) && VOGAL.test(prox))) throw new Error('RR só entre duas vogais');
  if (regra === 's' && certa === 'SS' && !(VOGAL.test(ant) && VOGAL.test(prox))) throw new Error('SS só entre duas vogais');
  if ((regra === 'c' || regra === 'g') && (certa.length === 2) !== /^[EIÉÍÊ]/.test(depois)) throw new Error(regra === 'c' ? 'QU antes de E e I; C antes de A, O e U' : 'GU antes de E e I; G antes de A, O e U');
}

const LISTAS = {
  rimas: {
    unidade: 'palavras',
    contar: l => l.reduce((n, g) => n + g.length - 1, 0),
    niveis: l => l.length + ' grupos',
    linha: g => g.join(' | '),
    ler(linha) {
      const [final, ...itens] = campos(linha, 2, 30);
      if (!LETRAS.test(final)) throw new Error('o 1º campo é o final que rima, em maiúsculas (ex.: ÃO)');
      itens.forEach(t => {
        const [palavra, emoji, ...resto] = t.split(' ');
        if (!LETRAS.test(palavra || '') || resto.length || !temEmoji(emoji)) throw new Error('cada palavra: "PALAVRA emoji" (' + t + ')');
        if (!palavra.endsWith(final)) throw new Error(palavra + ' não termina em ' + final);
      });
      return [final, ...itens];
    },
    // Mesmo final: as palavras novas entram no grupo; final novo: grupo novo (precisa de 2 palavras para rimar)
    juntar(lista, novos) {
      const nova = lista.map(g => [...g]);
      const usadas = new Set(nova.flatMap(g => g.slice(1).map(t => t.split(' ')[0])));
      let somados = 0, repetidos = 0;
      for (const [final, ...itens] of novos) {
        const frescos = itens.filter(t => { const p = t.split(' ')[0]; if (usadas.has(p)) { repetidos++; return false; } usadas.add(p); return true; });
        const g = nova.find(x => x[0] === final);
        if (g) { g.push(...frescos); somados += frescos.length; }
        else if (frescos.length >= 2) { nova.push([final, ...frescos]); somados += frescos.length; }
        else repetidos += frescos.length;
      }
      return { lista: nova, somados, repetidos };
    }
  },
  pontuacao: {
    unidade: 'frases',
    contar: l => l.length,
    niveis: l => contarPor(l, x => x[0].slice(-1)),
    linha: x => x.join(' | '),
    ler: linha => lerFrase(linha, { min: 1, max: 8 }),
    juntar: juntarFrases
  },
  frases: {
    unidade: 'frases',
    contar: l => l.length,
    niveis: l => contarPor(l, x => { const n = x[0].split(' ').length; return 'n' + (n <= 3 ? 1 : n === 4 ? 2 : 3); }),
    linha: x => x.join(' | '),
    ler: linha => lerFrase(linha, { min: 2, max: 7 }),
    juntar: juntarFrases
  },
  ortografia: {
    unidade: 'palavras',
    contar: l => l.length,
    niveis: l => contarPor(l, x => x[2]),
    linha: x => x.slice(0, 3).join(' | '),
    ler(linha) {
      const [molde, emoji, regra] = campos(linha, 3, 4);
      const m = molde.match(/^([A-ZÀ-Ú]*)\[([A-Z]+)\]([A-ZÀ-Ú]*)$/);
      if (!m) throw new Error('a palavra em maiúsculas com o pedaço que falta entre colchetes (ex.: CA[RR]O)');
      if (!CERTAS[regra]) throw new Error('regra deve ser r, s, m, c ou g');
      if (!CERTAS[regra].includes(m[2])) throw new Error('na regra ' + regra + ' o que falta é ' + CERTAS[regra].join(' ou '));
      conferirOrtografia(m[1], m[2], m[3], regra);
      if (!temEmoji(emoji)) throw new Error('falta um emoji (só o desenho, sem letras)');
      return [molde, emoji, regra, NIVEL_DA_REGRA[regra]];
    },
    juntar(lista, novos) {
      const vistas = new Set(lista.map(x => x[0].replace(/[[\]]/g, '')));
      const nova = [...lista];
      let repetidos = 0;
      for (const x of novos) {
        const k = x[0].replace(/[[\]]/g, '');
        if (vistas.has(k)) { repetidos++; continue; }
        vistas.add(k); nova.push(x);
      }
      return { lista: nova, somados: nova.length - lista.length, repetidos };
    }
  }
};

function lista(nome) {
  if (!LISTAS[nome]) throw new Error('lista desconhecida: ' + nome + ' (use ' + Object.keys(LISTAS).join(', ') + ')');
  return LISTAS[nome];
}

module.exports = { LISTAS, lista, chaveFrase, CERTAS, NIVEL_DA_REGRA };
