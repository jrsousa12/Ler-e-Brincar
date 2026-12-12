// Telas "Colorir" (lista) e "Colorir item" (pintar o desenho tocando nas partes).
// Histórico: cada pintura guarda o desenho; "Voltar" desfaz um passo e "Avançar" refaz.
LB.usarColorir = function (ctx) {
  'use strict';
  const { ref, nextTick } = Vue;
  const colorirAtual = ref(null);
  const svgRef = ref(null);
  const corAtual = ref('#FF6B6B');
  const paletaCores = [
    '#C92A2A', '#FF6B6B', '#FFC9C9', '#E8590C', '#FFA94D', '#FFD43B', '#FFF3BF',
    '#2B8A3E', '#51CF66', '#B2F2BB', '#0B7285', '#3BC9DB', '#1864AB', '#4DABF7', '#A5D8FF',
    '#5F3DC4', '#9775FA', '#D0BFFF', '#C2255C', '#F783AC', '#FCC2D7',
    '#F1C27D', '#C68642', '#8B5E3C', '#5C3A21', '#868E96', '#212529', '#FFFFFF'
  ];
  const LIMITE = 60;
  let passos = [];
  const posicao = ref(0);
  const totalPassos = ref(1);
  const zoomColorir = ref(1);

  function comecarHistorico() { passos = [svgRef.value ? svgRef.value.innerHTML : '']; posicao.value = 0; totalPassos.value = 1; }

  function guardarPasso() {
    passos = passos.slice(0, posicao.value + 1);
    passos.push(svgRef.value.innerHTML);
    if (passos.length > LIMITE) passos.shift();
    posicao.value = passos.length - 1;
    totalPassos.value = passos.length;
  }

  function irPasso(n) {
    if (n < 0 || n >= passos.length || !svgRef.value) return;
    posicao.value = n;
    svgRef.value.innerHTML = passos[n];
  }
  const desfazer = () => irPasso(posicao.value - 1);
  const refazer = () => irPasso(posicao.value + 1);

  function abrirColorir(c) {
    colorirAtual.value = c;
    ctx.tela.value = 'colorir-item';
    zoomColorir.value = 1;
    nextTick(() => { if (svgRef.value) svgRef.value.innerHTML = c.svg; comecarHistorico(); });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function pintarForma(e) {
    const el = e.target;
    if (!el || el.tagName === 'svg') return;
    const attr = el.tagName === 'line' ? 'stroke' : (['path', 'circle', 'ellipse', 'rect', 'polygon'].includes(el.tagName) ? 'fill' : null);
    if (!attr || el.getAttribute(attr) === corAtual.value) return;
    el.setAttribute(attr, corAtual.value);
    guardarPasso();
  }

  function resetarDesenho() {
    if (!svgRef.value || !colorirAtual.value || svgRef.value.innerHTML === colorirAtual.value.svg) return;
    svgRef.value.innerHTML = colorirAtual.value.svg;
    guardarPasso(); // recomeçar também pode ser desfeito
  }

  function mudarZoom(delta) {
    const prox = Math.round((zoomColorir.value + delta) * 10) / 10;
    zoomColorir.value = Math.max(1, Math.min(2.5, prox));
  }

  function salvarPngColorir() {
    const svgEl = svgRef.value && svgRef.value.querySelector('svg');
    if (!svgEl || !colorirAtual.value) return;
    const xml = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = function () {
      const c = document.createElement('canvas');
      c.width = 900; c.height = 900;
      const g = c.getContext('2d');
      g.fillStyle = '#FFFFFF';
      g.fillRect(0, 0, 900, 900);
      g.drawImage(img, 0, 0, 900, 900);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = (colorirAtual.value.id || 'desenho') + '.png';
      a.href = c.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  function concluirColorir() {
    if (colorirAtual.value) ctx.marcarConcluido(colorirAtual.value.id);
    LB.festa.acerto(ctx.ajustes.value.som !== false);
    ctx.terminarItem('colorir');
  }

  return { colorirAtual, svgRef, corAtual, paletaCores, posicao, totalPassos, zoomColorir, mudarZoom, salvarPngColorir, desfazer, refazer, abrirColorir, pintarForma, resetarDesenho, concluirColorir };
};
