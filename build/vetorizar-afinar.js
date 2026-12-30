// Peças do motor vetorizar.js para pintar sem erro e com linha fina (30/12):
// repartir(): cada pixel da figura fica com UMA parte (nada sobra branco, nada borra a vizinha);
// linhaFina(): redesenha o traço pelo miolo (esqueleto) com a espessura pedida; manchas pretas grandes (olhos) ficam cheias.
'use strict';
const { separar } = require('./vetorizar-tracar');
const COMPACTA = 5; // mancha cheia: miolo com até 5 meias-larguras de comprimento

// Distância (em pixels, chanfro 3-4) de cada pixel até o pixel marcado mais perto
function distancia(sementes, n) {
  const G = 1e9, d = new Float64Array(n * n);
  for (let i = 0; i < n * n; i++) d[i] = sementes[i] ? 0 : G;
  const passo = (x, y, i, j, c) => { if (x >= 0 && y >= 0 && x < n && y < n && d[j] + c < d[i]) d[i] = d[j] + c; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    passo(x - 1, y, i, i - 1, 3); passo(x, y - 1, i, i - n, 3); passo(x - 1, y - 1, i, i - n - 1, 4); passo(x + 1, y - 1, i, i - n + 1, 4);
  }
  for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) {
    const i = y * n + x;
    passo(x + 1, y, i, i + 1, 3); passo(x, y + 1, i, i + n, 3); passo(x + 1, y + 1, i, i + n + 1, 4); passo(x - 1, y + 1, i, i + n - 1, 4);
  }
  for (let i = 0; i < n * n; i++) d[i] /= 3;
  return d;
}

// Esqueleto (afinamento de Zhang-Suen): o traço vira uma linha de 1 pixel pelo meio
function esqueleto(m, n) {
  const a = Uint8Array.from(m);
  let mudou = true;
  while (mudou) {
    mudou = false;
    for (const fase of [0, 1]) {
      const tirar = [];
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
        const i = y * n + x;
        if (!a[i]) continue;
        const v = [a[i - n], a[i - n + 1], a[i + 1], a[i + n + 1], a[i + n], a[i + n - 1], a[i - 1], a[i - n - 1]];
        const b = v.reduce((s, q) => s + q, 0);
        if (b < 2 || b > 6) continue;
        let t = 0;
        for (let k = 0; k < 8; k++) if (!v[k] && v[(k + 1) % 8]) t++;
        if (t !== 1) continue;
        if (fase === 0 ? (v[0] && v[2] && v[4]) || (v[2] && v[4] && v[6]) : (v[0] && v[2] && v[6]) || (v[0] && v[4] && v[6])) continue;
        tirar.push(i);
      }
      for (const i of tirar) a[i] = 0;
      if (tirar.length) mudou = true;
    }
  }
  return a;
}

// Cada pixel livre (traço e espaços pequenos) vai para a parte mais perto; bloqueado (brilho do olho) fica sem parte.
// rot: Int32Array com o número da parte (-1 = ainda sem). Devolve o mesmo rot preenchido.
function repartir(rot, n, bloqueado) {
  let fila = [];
  for (let i = 0; i < n * n; i++) if (rot[i] >= 0) fila.push(i);
  while (fila.length) {
    const prox = [];
    for (const i of fila) {
      const x = i % n;
      for (const j of [x > 0 ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n]) {
        if (j >= 0 && j < n * n && rot[j] < 0 && !(bloqueado && bloqueado[j])) { rot[j] = rot[i]; prox.push(j); }
      }
    }
    fila = prox;
  }
  return rot;
}

// Traço → máscara da linha fina: esqueleto engordado até "largura" pixels + manchas pretas grandes (cheias)
function linhaFina(traco, n, largura) {
  const branco = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) branco[i] = traco[i] ? 0 : 1;
  const dentro = distancia(branco, n);           // no traço: distância até o branco (meia espessura)
  const esq = esqueleto(traco, n);
  const meias = [];
  for (let i = 0; i < n * n; i++) if (esq[i]) meias.push(dentro[i]);
  meias.sort((a, b) => a - b);
  const meia = meias.length ? meias[meias.length >> 1] : 1;   // meia espessura típica do traço
  const k = Math.max(1.8 * meia, largura / 2 + 1);                // mais grosso que isto é mancha cheia (olho, nariz)
  const fora = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) fora[i] = dentro[i] > k ? 0 : 1;
  // miolo = só manchas compactas (olho, nariz); linha grossa comprida (contorno) também afina
  const miolo = new Uint8Array(n * n);
  for (const r of separar(fora, n)) {
    let x0 = n, y0 = n, x1 = 0, y1 = 0;
    for (const i of r.pixels) { const x = i % n, y = (i - x) / n; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (Math.max(x1 - x0, y1 - y0) <= COMPACTA * k) for (const i of r.pixels) miolo[i] = 1;
  }
  const ateMiolo = distancia(miolo, n), ateEsq = distancia(esq, n);
  const linha = new Uint8Array(n * n), cheia = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) {
    cheia[i] = traco[i] && ateMiolo[i] <= k ? 1 : 0;
    linha[i] = cheia[i] || (traco[i] && ateEsq[i] <= largura / 2) ? 1 : 0;
  }
  return { linha, cheia, meia };
}

module.exports = { distancia, esqueleto, repartir, linhaFina };
