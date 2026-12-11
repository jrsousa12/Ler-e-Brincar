// Molde (HTML do Vue): Brincadeira "Reta numérica" (tocar no ponto da reta; sapinho em SVG + arcos dos pulos no acerto).
LB.moldes = LB.moldes || {};
LB.moldes.reta = `
    <section v-if="tela === 'reta' && atualReta" class="brincadeira-silabas brincadeira-reta" aria-label="Brincadeira Reta numérica">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceReta + 1 }} de {{ listaReta.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualReta.fala)"><span class="titulo-com-icone" v-html="icone('som', 18)"></span>Ouvir</button>
      </div>

      <p class="enunciado-reta">{{ atualReta.enunciado }}</p>

      <div class="area-reta">
        <div class="ceu-reta">
          <svg v-if="estadoReta === 'correto'" class="arcos-reta" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path v-for="(a, i) in arcosReta(atualReta)" :key="i" :d="caminhoArco(a)" class="arco-reta" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="sapo-reta" :style="{ left: posReta(atualReta, estadoReta === 'correto' ? atualReta.certa : atualReta.inicio) + '%' }" aria-hidden="true">
            <svg class="sapo-svg" viewBox="0 0 48 40" width="42" height="35">
              <ellipse cx="24" cy="36" rx="15" ry="3.5" fill="rgba(30,45,61,.15)"/>
              <ellipse cx="12" cy="30" rx="6" ry="4.5" fill="#43A047" stroke="#1B5E20" stroke-width="1.6"/>
              <ellipse cx="36" cy="30" rx="6" ry="4.5" fill="#43A047" stroke="#1B5E20" stroke-width="1.6"/>
              <ellipse cx="24" cy="24" rx="14" ry="11" fill="#66BB6A" stroke="#1B5E20" stroke-width="1.8"/>
              <ellipse cx="24" cy="27" rx="9.5" ry="6.5" fill="#C8E6C9"/>
              <circle cx="16.5" cy="12.5" r="5.5" fill="#66BB6A" stroke="#1B5E20" stroke-width="1.6"/>
              <circle cx="31.5" cy="12.5" r="5.5" fill="#66BB6A" stroke="#1B5E20" stroke-width="1.6"/>
              <circle cx="16.5" cy="12" r="3.4" fill="#FFF"/>
              <circle cx="31.5" cy="12" r="3.4" fill="#FFF"/>
              <circle cx="17.2" cy="11.8" r="1.8" fill="#1E2D3D"/>
              <circle cx="32.2" cy="11.8" r="1.8" fill="#1E2D3D"/>
              <circle cx="13" cy="21" r="2.3" fill="#FF8A80" opacity=".65"/>
              <circle cx="35" cy="21" r="2.3" fill="#FF8A80" opacity=".65"/>
              <path d="M18,22 Q24,26 30,22" fill="none" stroke="#1B5E20" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
        </div>
        <div class="linha-reta">
          <button v-for="m in perguntaReta.opcoes" :key="m" type="button" class="ponto-reta"
                  :class="{ inicio: m === atualReta.inicio, acertou: estadoReta === 'correto' && m === atualReta.certa, quase: estadoReta === 'tentar-novamente' && escolhaReta === m }"
                  :aria-label="'Número ' + m" @click="escolherReta(m)">
            <span class="risco-reta"></span><span class="numero-reta">{{ m }}</span>
          </button>
        </div>
      </div>
      <p v-if="estadoReta === 'correto' && atualReta.conta" class="conta-reta">{{ atualReta.conta }}</p>

      <div v-if="mensagemReta" class="feedback-jogo" :class="estadoReta" role="status">
        <span>{{ mensagemReta }}</span>
        <template v-if="estadoReta === 'correto'">
          <button v-if="!ultimoReta" type="button" class="btn-silaba-3d btn-proximo" @click="seguirReta">Próximo →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirReta">Concluir 🎉</button>
        </template>
      </div>
    </section>
`;
