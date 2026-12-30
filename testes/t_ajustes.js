// Teste guardado: área do responsável por dentro — portão dos adultos, Ajustes (voz, velocidade, zerar),
// cópia de segurança (baixar e importar arquivo), aparelho (instalar, versão nova, tela cheia) e impressão.
// Uso: node testes/t_ajustes.js   (js/telas/ajustes.js, backup.js, aparelho.js, responsavel.js, js/impressao.js)
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { novaPagina, abrirApp } = require('./_navegador');

(async () => {
  let falhas = 0;
  const ok = (cond, msg) => { if (!cond) { falhas++; console.log('FALHA: ' + msg); } };
  const { b, p, erros } = await novaPagina();
  const ev = (f, a) => p.evaluate(f, a);
  await abrirApp(p);
  // Sem som de verdade: guarda o que a voz falaria; impressão sem a janela do navegador
  await ev(() => {
    window.__falado = [];
    LB.voz.falar = (t) => window.__falado.push(t);
    window.print = () => { window.__impressos = (window.__impressos || 0) + 1; window.dispatchEvent(new Event('afterprint')); };
  });

  // 1) Portão dos adultos: conta errada troca a conta e avisa; certa abre o responsável
  await ev(() => LB.app.abrirPortao());
  await p.waitForSelector('.portao-parental');
  await ev(() => { LB.app.portao.resposta = '1'; LB.app.conferirPortao(); });
  ok(await ev(() => LB.app.portao.erro === true && LB.app.portaoAberto), 'conta errada: portão continua e avisa o erro');
  await ev(() => LB.app.fecharPortao());
  ok(!(await ev(() => LB.app.portaoAberto)), 'fechar o portão');
  await ev(() => { LB.app.abrirPortao(); LB.app.portao.resposta = String(LB.app.portao.a * LB.app.portao.b); LB.app.conferirPortao(); });
  ok(await ev(() => LB.app.tela === 'responsavel'), 'conta certa abre a área do responsável');

  // 2) Voz: velocidade e escolha de voz guardam e falam um exemplo
  await ev(() => { LB.app.mudarVelocidade(0.75); LB.app.escolherVoz(''); LB.app.alternar('som'); LB.app.alternar('som'); LB.app.mudarTamanho('grande'); });
  ok(await ev(() => LB.app.ajustes.velocidade === 0.75 && LB.app.ajustes.nomeVoz === '' && window.__falado.length === 2), 'velocidade e voz: guardam e falam o exemplo');
  ok(await ev(() => document.documentElement.classList.contains('tamanho-grande')), 'tamanho da letra vai para a página');
  await ev(() => LB.app.mudarTamanho('medio'));

  // 3) Cópia de segurança: baixar gera o arquivo e lembra a data; importar o arquivo pede confirmação
  await ev(() => { LB.app.estrelas = 5; });
  await ev(() => { window.__soltos = 0; const o = URL.revokeObjectURL.bind(URL); URL.revokeObjectURL = (u) => { window.__soltos++; o(u); }; });
  const [baixado] = await Promise.all([p.waitForEvent('download'), ev(() => LB.app.baixarCopia())]);
  const arq = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 't_ajustes-')), 'copia.json');
  await baixado.saveAs(arq);
  ok(/^ler-e-brincar.*\.json$/.test(baixado.suggestedFilename()) && JSON.parse(fs.readFileSync(arq, 'utf8')), 'baixar cópia: arquivo JSON com nome certo · ' + baixado.suggestedFilename());
  ok(await ev(() => !!LB.app.ajustes.ultimaCopia && /Cópia baixada/.test(LB.app.avisoCopia)), 'baixar cópia: guarda a data e avisa');
  ok(await p.waitForFunction(() => window.__soltos > 0, null, { timeout: 3000 }).then(() => true, () => false), 'baixar cópia: o endereço temporário do arquivo é solto depois');
  await ev(() => { LB.app.estrelas = 99; });
  await p.setInputFiles('.esconder-arquivo', arq);
  await p.waitForSelector('.caixa-confirmar');
  await p.click('.caixa-confirmar .btn-primario');
  await p.waitForFunction(() => /trazido/.test(LB.app.avisoCopia));
  ok(await ev(() => LB.app.estrelas === 5), 'importar o arquivo escolhido traz o progresso da cópia');

  // 4) Zerar: confirmando, apaga estrelas e volta ao Início
  const zerou = ev(() => LB.app.resetarProgresso());
  await p.waitForSelector('.caixa-confirmar');
  await p.click('.caixa-confirmar .btn-primario');
  await zerou;
  ok(await ev(() => LB.app.estrelas === 0 && LB.app.tela === 'home'), 'zerar confirmado apaga as estrelas e vai ao Início');

  // 5) Imprimir: atividades com erro primeiro e um desenho (sem a janela do navegador)
  await ev(() => LB.app.irPara('responsavel'));
  await ev(() => { LB.app.imprimirAtividades('matematica'); LB.app.imprimirAtividades('lingua-portuguesa');
    LB.app.desenhoParaImprimir = LB.CONTEUDO.colorir[0].id; LB.app.imprimirDesenho(); });
  ok(await ev(() => window.__impressos === 3 && !document.body.classList.contains('imprimindo')), 'imprime 3 folhas e limpa depois');
  ok(await ev(() => /Para colorir/.test(document.getElementById('print-container').innerHTML)), 'folha do desenho tem o título para colorir');
  const folha = await ev(() => LB.impressao.atividades([{ enunciado: 'Quanto é 2 + 3?', opcoes: ['5', '6'], apoioVisual: { esquerda: '🍎🍎', operador: '+', direita: '🍎🍎🍎' } }], 'Teste'));
  ok(/<b>\+<\/b>/.test(folha), 'folha de atividades mostra o apoio visual da conta');

  // 6) Resumo: sem permissão de copiar, mostra o texto numa caixa para copiar à mão
  await ev(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('negado')) }, configurable: true }); LB.app.copiarResumo(); });
  await p.waitForSelector('.caixa-confirmar');
  ok(await ev(() => !LB.app.resumoCopiado && /Copie o resumo/.test(document.querySelector('.caixa-confirmar').textContent)), 'sem permissão: mostra o resumo para copiar');
  await p.click('.caixa-confirmar .btn-secundario');

  // 7) Aparelho: pedido de instalar do navegador mostra o botão; instalar some com ele; versão nova avisa
  await ev(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = () => { window.__instalou = true; };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
  });
  ok(await ev(() => LB.app.podeInstalar), 'pedido de instalar mostra o botão');
  await ev(() => LB.app.instalar());
  ok(await ev(() => window.__instalou && !LB.app.podeInstalar), 'instalar chama o navegador e tira o botão');
  await ev(() => LB.app.instalar());   // sem pedido guardado: não faz nada
  await ev(() => window.dispatchEvent(new Event('lb-versao-nova')));
  ok(await ev(() => LB.app.versaoNova), 'versão nova do app avisa');
  // Tela cheia: no navegador de teste pode não ser permitido; não pode quebrar
  await ev(() => LB.app.alternarTelaCheia());
  await p.waitForTimeout(200);
  await ev(() => LB.app.alternarTelaCheia());
  await ev(() => { document.requestFullscreen = undefined; document.documentElement.requestFullscreen = () => { throw new Error('não'); }; LB.app.alternarTelaCheia(); });
  ok(await ev(() => typeof LB.app.emTelaCheia === 'boolean'), 'tela cheia liga e desliga sem quebrar');
  ok(await ev(() => { const bt = [...document.querySelectorAll('.btn-secundario')].find(x => /tela cheia/i.test(x.textContent));
    return !LB.app.telaCheiaDisponivel || !!(bt && bt.querySelector('img[src="icones/ui/tela-cheia.svg"]')); }), 'botão Tela cheia mostra o ícone');

  // 8) Modo de cor automático acompanha o aparelho
  await p.emulateMedia({ colorScheme: 'dark' });
  await ev(() => { LB.app.ajustes.modoCor = 'auto'; });
  await p.waitForTimeout(100);
  ok(await ev(() => document.documentElement.classList.contains('escuro')), 'automático: aparelho escuro escurece o app');
  await p.emulateMedia({ colorScheme: 'light' });
  await p.waitForTimeout(100);
  ok(await ev(() => !document.documentElement.classList.contains('escuro')), 'automático: aparelho claro volta');

  // 9) Desmontar o app solta os avisos do aparelho (sem erro)
  await ev(() => LB.app.$.appContext.app.unmount());
  ok(erros.length === 0, 'sem erros na página: ' + erros.join(' | '));
  await b.close();
  console.log(falhas ? `t_ajustes: ${falhas} falha(s)` : 't_ajustes: OK');
  process.exit(falhas ? 1 : 0);
})();
