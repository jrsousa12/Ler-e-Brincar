// Rodada de fotos de todas as telas (usada por build/antes-depois.js e build/telas-certas.js).
// Sorteio e relógio fixos, animações paradas: duas rodadas sem mudança dão as mesmas fotos.
// rodada(navegador, destino, tamanhos, { estilos }) → lista de erros; grava <destino>/<tamanho>/<tela>.png
// e, com estilos, <destino>/estilos.json (estilo final de cada elemento, também com dedo em cima).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { TELAS, TELAS_EXTRAS } = require(process.env.CAPTURAS_LISTA || './capturas-telas');   // CAPTURAS_LISTA: lista de mentira (teste)
const pg = require('./antes-depois-pagina');
const raiz = path.join(__dirname, '..');
const COM_ESTADOS = ['celular', 'celular-escuro', 'celular-creme'];   // também com dedo em cima, apertando e foco
const ESTADOS = ['hover', 'active', 'hover+active', 'focus-visible'];
const TOQUE = 'button, a, label, .card, .carta-memoria, .dinheiro';
const ESPERA = 300;

// Liga (ou desliga) :hover/:active/:focus-visible em todos os botões, cartões e links da tela
async function forcar(cdp, estado) {
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: TOQUE });
  for (const nodeId of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: estado ? estado.split('+') : [] });
}

// Deixa a tela assentar: 400 ms no relógio da página, um tempo real para desenhar, animações paradas
async function andar(p) {
  await p.clock.runFor(400);
  await p.waitForTimeout(ESPERA);
  await p.evaluate(pg.congelar);
}

async function rodada(b, destino, tamanhos, { estilos = true } = {}) {
  fs.rmSync(destino, { recursive: true, force: true });
  const dic = {}, telas = {}, erros = [];
  const guardar = (chave, lista) => { telas[chave] = lista.map(([c, t]) => {
    const h = crypto.createHash('md5').update(t).digest('hex').slice(0, 16); dic[h] = t; return [c, h]; }); };
  for (const [tam, cfg] of Object.entries(tamanhos)) {
    fs.mkdirSync(path.join(destino, tam), { recursive: true });
    const ctx = await b.newContext({ viewport: { width: cfg.width, height: cfg.height },
      colorScheme: cfg.escuro ? 'dark' : 'light', reducedMotion: cfg.calmo ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(pg.SORTEIO_FIXO);
    const p = await ctx.newPage();
    // Relógio da página sob controle: os temporizadores só andam quando o motor manda (runFor)
    await p.clock.install({ time: new Date('2026-11-27T10:00:00') });
    if (cfg.impressao) await p.emulateMedia({ media: 'print' });
    p.on('pageerror', e => erros.push(tam + ': ' + e.message));
    await p.goto('file://' + path.join(raiz, 'index.html'));
    await p.waitForSelector('.card', { timeout: 5000 }).catch(() => {});
    await andar(p);
    if (cfg.classes) await p.evaluate(c => document.documentElement.classList.add(...c.split(' ')), cfg.classes);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const ir = Object.fromEntries([...TELAS, ...TELAS_EXTRAS].map(([n, f]) => [n, f]));
    for (const [tela, f, antes] of [...TELAS, ...TELAS_EXTRAS]) {
      try {
        if (antes) { await p.evaluate(ir[antes]); await andar(p); }
        await p.evaluate(f);
      } catch (e) { erros.push(`${tam}/${tela}: ${e.message.split('\n')[0]}`); continue; }
      await andar(p);
      await p.screenshot({ path: path.join(destino, tam, tela + '.png'), animations: 'disabled', style: '.confete{display:none!important}' });
      if (!estilos) continue;
      guardar(`${tam}/${tela}`, await p.evaluate(pg.estilos));
      if (!COM_ESTADOS.includes(tam)) continue;
      for (const estado of ESTADOS) {
        await forcar(cdp, estado); await p.evaluate(pg.congelar);
        guardar(`${tam}/${tela}:${estado}`, await p.evaluate(pg.estilos));
        await forcar(cdp, null);
      }
    }
    await ctx.close();
  }
  if (estilos) fs.writeFileSync(path.join(destino, 'estilos.json'), JSON.stringify({ dic, telas, erros }));
  return erros;
}

// Compara duas fotos (PNG em Buffer) numa página aberta: 0 = iguais, -1 = tamanho diferente,
// ou o texto "N pixels diferentes em x…, y…"
async function compararFotos(p, ba, bd) {
  if (ba.equals(bd)) return 0;
  return p.evaluate(pg.pixelsDiferentes, ['data:image/png;base64,' + ba.toString('base64'), 'data:image/png;base64,' + bd.toString('base64')]);
}

module.exports = { rodada, compararFotos };
