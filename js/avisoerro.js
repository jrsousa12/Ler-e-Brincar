// Aviso amigável quando o app dá erro: em vez de tela parada, mostra "Recomeçar" (o progresso fica guardado no aparelho).
// Não depende de Vue nem de CSS: funciona mesmo se o resto não carregou.
(function () {
  'use strict';
  const IGNORAR = /ResizeObserver|Script error\.?$/;
  let aberto = false;

  function mostrar(motivo) {
    if (aberto || typeof document === 'undefined' || !document.body) return false;
    aberto = true;
    const caixa = document.createElement('div');
    caixa.id = 'aviso-erro';
    caixa.setAttribute('role', 'alert');
    caixa.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);font-family:system-ui,sans-serif';
    caixa.innerHTML =
      '<div style="max-width:360px;background:#fff;color:#222;border-radius:20px;padding:24px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.3)">' +
      '<div><img src="icones/figuras/macaco-olhos.webp" width="56" height="56" alt=""></div>' +
      '<h2 style="margin:8px 0;font-size:22px">Ops! Algo deu errado</h2>' +
      '<p style="margin:0 0 16px;font-size:17px;line-height:1.4">Não se preocupe: suas estrelas estão guardadas. Toque em Recomeçar.</p>' +
      '<p id="aviso-erro-detalhe" style="margin:0 0 14px;font-size:12px;line-height:1.3;color:#666;word-break:break-word"></p>' +
      '<button type="button" id="aviso-erro-botao" style="font-size:20px;font-weight:700;padding:12px 28px;border:0;border-radius:14px;background:#2f7de1;color:#fff;box-shadow:0 4px 0 #1b559f;cursor:pointer">Recomeçar</button>' +
      '</div>';
    document.body.appendChild(caixa);
    caixa.querySelector('#aviso-erro-detalhe').textContent = String(motivo || '').slice(0, 260);
    caixa.querySelector('#aviso-erro-botao').onclick = () => location.reload();
    if (typeof console !== 'undefined') console.error('Erro no app:', motivo);
    return true;
  }

  // Só erros de verdade; falhas sem importância (ex.: ResizeObserver) não assustam a criança.
  function tratar(erro, msg) {
    const texto = String(msg || (erro && erro.message) || erro || '');
    if (IGNORAR.test(texto)) return false;
    const onde = erro && erro.stack ? String(erro.stack).split('\n').slice(1, 3).map(l => l.trim().replace(/^at\s+/, '').replace(/^.*\//, '')).join(' < ') : '';
    return mostrar(texto + (onde ? ' @ ' + onde : ''));
  }

  window.LB = window.LB || {};
  LB.avisoErro = { mostrar, tratar };
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('error', e => { if (e.error || e.message) tratar(e.error, e.message); });
  }
})();
