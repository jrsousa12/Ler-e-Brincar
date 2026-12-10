// Molde (HTML do Vue): Brincadeira "Reta numérica" (tocar no ponto da reta; arcos dos pulos no acerto).
LB.moldes = LB.moldes || {};
LB.moldes.reta = `
    <section v-if="tela === 'reta' && atualReta" class="brincadeira-silabas brincadeira-reta" aria-label="Brincadeira Reta numérica">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceReta + 1 }} de {{ listaReta.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualReta.fala)">🔊 Ouvir</button>
      </div>

      <p class="enunciado-reta">{{ atualReta.enunciado }}</p>

      <div class="area-reta">
        <div class="ceu-reta">
          <svg v-if="estadoReta === 'correto'" class="arcos-reta" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path v-for="(a, i) in arcosReta(atualReta)" :key="i" :d="caminhoArco(a)" class="arco-reta" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="sapo-reta" :style="{ left: posReta(atualReta, estadoReta === 'correto' ? atualReta.certa : atualReta.inicio) + '%' }" aria-hidden="true">🐸</span>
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
