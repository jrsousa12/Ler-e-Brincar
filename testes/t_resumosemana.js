// Teste guardado: Resumo da semana do responsável (Fase 14, etapa 13). Contas em js/resumosemana.js.
// Uso: node testes/t_resumosemana.js
'use strict';
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  await abrirApp(p);

  // Contas: últimos 7 dias, 1ª tentativa, acertou mais / trava, brincadeiras, missões, texto para copiar
  const r = await p.evaluate(() => {
    const hoje = new Date(2026, 11, 10, 15);
    const dia = (d, h = 10) => new Date(2026, 11, d, h).toISOString();
    const reg = [];
    const add = (d, habilidade, acertou, extra = {}) => reg.push({ data: dia(d), id: 'lp-1', materia: 'lingua-portuguesa', habilidade, acertou, tentativa: 1, titulo: 'x', ...extra });
    for (let i = 0; i < 5; i++) add(9, 'EF12LP07', i < 5);           // Rimas: 100% de 5
    for (let i = 0; i < 4; i++) add(8, 'EF02MA05', i < 1);           // Somas: 25% de 4
    for (let i = 0; i < 4; i++) add(4, 'EF03LP04', i < 3);           // Acentos: 75% de 4 (4/12 = 1º dia da janela)
    add(9, 'EF02MA05', true, { tentativa: 2 });                      // 2ª tentativa: não conta
    add(10, 'EF02MA09', true, { id: 'trem', titulo: 'Trem dos números' });
    add(3, 'EF35LP03', false);                                       // fora da janela (3/12)
    add(9, 'EF02LP09', false); add(9, 'EF02LP09', false);            // só 2 perguntas: fora do acerto
    const R = LB.resumoSemana.calcular(reg, hoje, ['2026-12-01', '2026-12-08', '2026-12-09'], 4);
    const vazio = LB.resumoSemana.calcular([], hoje, [], 0);
    return { R, vazio };
  });
  const R = r.R;
  ok(R.periodo === '4/12 a 10/12', 'período: últimos 7 dias até hoje');
  ok(R.dias === 4, 'dias de uso: 4, 8, 9 e 10');
  ok(R.perguntas === 16, '1ª tentativa só, dentro da janela: 16 perguntas');
  ok(R.missoes === 2, 'missões da semana: 8 e 9 (a de 1/12 fica fora)');
  ok(R.brincadeiras.join() === 'Trem dos números', 'brincadeiras jogadas pelo nome');
  ok(R.praticou[0].habilidade === 'EF12LP07' && R.praticou[0].nome === 'Rimas', 'mais praticada primeiro, com nome curto');
  ok(R.melhores.map(h => h.habilidade).join() === 'EF12LP07,EF03LP04', 'acertou mais: Rimas 100%, Acentos 75%');
  ok(R.trava.map(h => h.habilidade).join() === 'EF02MA05', 'trava: Somas 25% (com 2 perguntas não entra)');
  ok(R.frase.includes('4 dias') && R.frase.includes('16 perguntas') && R.frase.includes('2 missões'), 'frase-resumo: ' + R.frase);
  ok(R.texto.includes('Onde trava:') && R.texto.includes('caderno de revisão: 4'), 'texto para copiar');
  ok(r.vazio.dias === 0 && r.vazio.frase.includes('Nenhum uso'), 'semana sem uso: frase própria');

  // Tela: cartão no topo da área do responsável
  await p.evaluate(async () => {
    await LB.tentativas.apagar();
    for (let i = 0; i < 4; i++) await LB.tentativas.registrar({ id: 'lp-1', materia: 'lingua-portuguesa', habilidade: 'EF12LP07', titulo: 'x', acertou: true, tentativa: 1 });
    for (let i = 0; i < 3; i++) await LB.tentativas.registrar({ id: 'mat-1', materia: 'matematica', habilidade: 'EF02MA05', titulo: 'y', acertou: false, tentativa: 1 });
    LB.app.tela = 'responsavel';
  });
  await p.waitForTimeout(500);
  ok(await p.locator('.card-semana').count() === 1, 'cartão do resumo na área do responsável');
  ok(await p.evaluate(() => document.querySelector('.card-semana') === document.querySelector('.card')), 'é o primeiro cartão');
  const txt = await p.textContent('.card-semana');
  ok(txt.includes('7 perguntas') && txt.includes('Rimas') && txt.includes('Somas e subtrações'), 'mostra o que praticou, acertos e trava');
  // Botão mostra o ícone de verdade, não o código dele como texto (erro achado em 29/12)
  const botao = await p.textContent('.card-semana button');
  ok(botao.trim() === 'Copiar resumo' && !botao.includes('<'), 'botão copiar sem código aparecendo: ' + botao.slice(0, 40));
  ok(await p.locator('.card-semana button img.ui-icone').count() === 1, 'botão copiar com o ícone');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await p.click('.card-semana button:has-text("Copiar resumo")');
  await p.waitForTimeout(200);
  ok((await p.textContent('.card-semana button')).includes('Copiado'), 'botão copiar avisa que copiou');

  // Foco da missão (etapa 14): escolher a habilidade guarda nos ajustes e refaz a missão não começada.
  ok(await p.locator('.card-foco select option').count() > 10, 'lista de habilidades no foco');
  await p.selectOption('.card-foco select', 'EF02MA05');
  await p.waitForTimeout(300);
  const f = await p.evaluate(() => ({ ajuste: LB.app.ajustes.foco, missao: LB.app.missao && LB.app.missao.foco }));
  ok(f.ajuste === 'EF02MA05', 'foco guardado nos ajustes');
  ok(!f.missao || f.missao === 'EF02MA05', 'missão de hoje refeita com o foco');

  ok(!erros.length, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_resumosemana: ${falhas} falha(s)` : 't_resumosemana: OK');
  process.exit(falhas ? 1 : 0);
})();
