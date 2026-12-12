// Molde (HTML do Vue): Telas "Colorir" (lista) e desenho para pintar.
LB.moldes = LB.moldes || {};
LB.moldes.colorir = `
    <!-- COLORIR (lista) -->
    <div v-if="tela === 'colorir'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <div class="grade-cartoes">
        <div class="card" v-for="c in conteudo.colorir" :key="c.id" role="button" tabindex="0" @click="abrirColorir(c)" @keydown.enter.prevent="abrirColorir(c)" @keydown.space.prevent="abrirColorir(c)">
          <div class="card-capa" style="background:linear-gradient(135deg,#FFF3E0,#FFE9E1)" v-html="figura(c.emoji, 54)"></div>
          <div class="card-titulo">{{ c.titulo }}</div>
          <div class="card-meta" v-if="concluidos[c.id]" style="color:var(--cor-sucesso);font-weight:700">✓ Já pintou</div>
        </div>
      </div>
    </div>

    <!-- COLORIR-ITEM -->
    <div v-if="tela === 'colorir-item' && colorirAtual" class="tela-colorir">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('colorir')">← Voltar</button></teleport>
      <h2>{{ colorirAtual.titulo }}</h2>
      <p class="texto-suave">Toque nas formas para pintar</p>
      <div class="paleta">
        <button
          v-for="cor in paletaCores"
          :key="cor"
          class="cor"
          :class="{selecionada: corAtual === cor}"
          :style="{background: cor}"
          @click="corAtual = cor"
          :title="cor"
        ></button>
      </div>
      <div class="linha-passos">
        <button class="btn-secundario btn-passo" @click="desfazer" :disabled="posicao === 0" aria-label="Voltar um passo">↶ Voltar passo</button>
        <button class="btn-secundario btn-passo" @click="refazer" :disabled="posicao >= totalPassos - 1" aria-label="Avançar um passo">Avançar passo ↷</button>
      </div>
      <div class="linha-zoom">
        <button class="btn-secundario btn-zoom" @click="mudarZoom(-0.5)" :disabled="zoomColorir <= 1" aria-label="Diminuir zoom">−</button>
        <button class="btn-secundario btn-zoom" @click="zoomColorir = 1" :disabled="zoomColorir === 1">{{ Math.round(zoomColorir * 100) }}%</button>
        <button class="btn-secundario btn-zoom" @click="mudarZoom(0.5)" :disabled="zoomColorir >= 2.5" aria-label="Aumentar zoom">+</button>
        <button class="btn-secundario btn-zoom" @click="salvarPngColorir" aria-label="Salvar desenho em PNG"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/disquete.webp" width="20" height="20" alt="">Salvar PNG</span></button>
      </div>
      <div class="svg-colorir-janela" :class="{ ampliado: zoomColorir > 1 }">
        <div class="svg-colorir" ref="svgRef" :style="{ width: (zoomColorir * 100) + '%' }" @click="pintarForma"></div>
      </div>
      <div class="linha-botoes mt">
        <button class="btn-secundario" @click="resetarDesenho"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/recomecar.webp" width="20" height="20" alt="">Recomeçar</span></button>
        <button class="btn-primario" @click="concluirColorir">✓ Pronto!</button>
      </div>
    </div>
`;
