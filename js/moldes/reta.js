// Molde (HTML do Vue): Brincadeira "Reta numérica" (tocar no ponto da reta; sapinho em SVG em camadas + arcos dos pulos no acerto).
LB.moldes = LB.moldes || {};
LB.moldes.reta = `
    <section v-if="tela === 'reta' && atualReta" class="brincadeira-silabas brincadeira-reta" aria-label="Brincadeira Reta numérica">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceReta + 1 }} de {{ listaReta.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualReta.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <p class="enunciado-reta">{{ atualReta.enunciado }}</p>

      <div class="area-reta">
        <div class="ceu-reta">
          <svg v-if="estadoReta === 'correto'" class="arcos-reta" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path v-for="(a, i) in arcosReta(atualReta)" :key="i" :d="caminhoArco(a)" class="arco-reta" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="sapo-reta" :style="{ left: posReta(atualReta, estadoReta === 'correto' ? atualReta.certa : atualReta.inicio) + '%' }" aria-hidden="true">
            <svg class="sapo-svg" viewBox="0 0 48 40" width="42" height="35">
              <defs>
                <radialGradient id="sp-vd" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#A5E69C"/><stop offset="55%" stop-color="#66BB6A"/><stop offset="100%" stop-color="#2E7D32"/></radialGradient>
                <radialGradient id="sp-bar" cx="45%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFDE7"/><stop offset="100%" stop-color="#C8E6C9"/></radialGradient>
              </defs>
              <ellipse cx="24" cy="36" rx="15" ry="3.5" fill="#1E2D3D" opacity=".16"/>
              <ellipse cx="11.5" cy="30.5" rx="6.2" ry="4.2" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.5"/>
              <ellipse cx="36.5" cy="30.5" rx="6.2" ry="4.2" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.5"/>
              <ellipse cx="24" cy="24" rx="14" ry="11" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.7"/>
              <ellipse cx="24" cy="27.2" rx="9.5" ry="6.2" fill="url(#sp-bar)"/>
              <circle cx="16.5" cy="12.5" r="5.5" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.5"/>
              <circle cx="31.5" cy="12.5" r="5.5" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.5"/>
              <circle cx="16.5" cy="12" r="3.4" fill="#FFF"/>
              <circle cx="31.5" cy="12" r="3.4" fill="#FFF"/>
              <circle cx="17.2" cy="11.8" r="1.8" fill="#1E2D3D"/>
              <circle cx="32.2" cy="11.8" r="1.8" fill="#1E2D3D"/>
              <circle cx="16.5" cy="11" r=".7" fill="#FFF"/>
              <circle cx="31.5" cy="11" r=".7" fill="#FFF"/>
              <ellipse cx="13" cy="21" rx="2.6" ry="1.7" fill="#FF8A80" opacity=".65"/>
              <ellipse cx="35" cy="21" rx="2.6" ry="1.7" fill="#FF8A80" opacity=".65"/>
              <path d="M18,22 Q24,26.2 30,22" fill="none" stroke="#1B5E20" stroke-width="1.8" stroke-linecap="round"/>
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
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirReta">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
