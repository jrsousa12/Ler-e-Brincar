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
            <defs><marker id="rt-seta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M2 2L8 5L2 8" fill="none" stroke="var(--cor-sucesso)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
            <path v-for="(a, i) in arcosReta(atualReta)" :key="i" :d="caminhoArco(a)" class="arco-reta" marker-end="url(#rt-seta)" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="sapo-reta" :style="{ left: posReta(atualReta, estadoReta === 'correto' ? atualReta.certa : atualReta.inicio) + '%' }" aria-hidden="true">
            <svg class="sapo-svg" viewBox="0 0 52 44" width="46" height="39">
              <defs>
                <radialGradient id="sp-vd" cx="36%" cy="28%" r="72%"><stop offset="0%" stop-color="#B9F6B0"/><stop offset="52%" stop-color="#5CCB64"/><stop offset="100%" stop-color="#247A2C"/></radialGradient>
                <radialGradient id="sp-bar" cx="45%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFDE7"/><stop offset="100%" stop-color="#C8E6C9"/></radialGradient>
              </defs>
              <ellipse cx="26" cy="39" rx="16" ry="3.6" fill="#1E2D3D" opacity=".18"/>
              <ellipse cx="12.5" cy="33" rx="6.6" ry="4.4" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.6"/>
              <ellipse cx="39.5" cy="33" rx="6.6" ry="4.4" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.6"/>
              <ellipse cx="26" cy="26" rx="15" ry="11.5" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.8"/>
              <ellipse cx="26" cy="29.5" rx="10" ry="6.5" fill="url(#sp-bar)"/>
              <path d="M16 19.5Q26 16 35 19" fill="none" stroke="#FFF" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
              <circle cx="17.5" cy="13.5" r="6" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.6"/>
              <circle cx="34.5" cy="13.5" r="6" fill="url(#sp-vd)" stroke="#1B5E20" stroke-width="1.6"/>
              <circle cx="17.5" cy="13" r="3.7" fill="#FFF"/>
              <circle cx="34.5" cy="13" r="3.7" fill="#FFF"/>
              <circle cx="18.2" cy="12.8" r="2" fill="#1E2D3D"/>
              <circle cx="35.2" cy="12.8" r="2" fill="#1E2D3D"/>
              <circle cx="17.2" cy="11.7" r=".95" fill="#FFF"/>
              <circle cx="34.2" cy="11.7" r=".95" fill="#FFF"/>
              <ellipse cx="14" cy="23.5" rx="2.9" ry="1.8" fill="#FF8A80" opacity=".75"/>
              <ellipse cx="38" cy="23.5" rx="2.9" ry="1.8" fill="#FF8A80" opacity=".75"/>
              <path d="M19.5,24.2 Q26,28.8 32.5,24.2" fill="none" stroke="#1B5E20" stroke-width="1.9" stroke-linecap="round"/>
              <path d="M17.5 34.5c0-1.5 1.8-2 2.4-.5m12.2.5c0-1.5 1.8-2 2.4-.5" fill="none" stroke="#1B5E20" stroke-width="1.3" stroke-linecap="round"/>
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
