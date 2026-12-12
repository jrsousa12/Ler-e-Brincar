// Molde (HTML do Vue): Brincadeira "Trem dos números" (achar o número que falta na sequência).
LB.moldes = LB.moldes || {};
LB.moldes.trem = `
    <section v-if="tela === 'trem' && tremAtual" class="brincadeira-silabas brincadeira-trem" aria-label="Brincadeira Trem dos números">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Trem {{ indiceTrem + 1 }} de {{ trensTrem.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(fraseTrem(tremAtual))"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <p class="dica-texto">Conte de <b>{{ tremAtual.passo }} em {{ tremAtual.passo }}</b>. {{ tremAtual.faltam.length > 1 ? 'Quais números faltam?' : 'Qual número falta?' }}</p>

      <div class="trem" aria-label="Trem com vagões numerados">
        <span class="locomotiva" aria-hidden="true"><svg class="locomotiva-svg" viewBox="0 0 62 44" width="56" height="40"><defs><linearGradient id="tr-vm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF9E99"/><stop offset="48%" stop-color="#EF5350"/><stop offset="100%" stop-color="#B71C1C"/></linearGradient><linearGradient id="tr-az" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7CC4FF"/><stop offset="52%" stop-color="#2563C9"/><stop offset="100%" stop-color="#1A4491"/></linearGradient><linearGradient id="tr-am" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF5B8"/><stop offset="100%" stop-color="#E09600"/></linearGradient><radialGradient id="tr-fum" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#CBD5E1"/></radialGradient></defs><ellipse cx="30" cy="41" rx="24" ry="2.2" fill="#1E2D3D" opacity=".18"/><circle cx="15" cy="9.5" r="3.6" fill="url(#tr-fum)" opacity=".88"/><circle cx="21.5" cy="5.8" r="4.6" fill="url(#tr-fum)" opacity=".92"/><circle cx="29" cy="4.2" r="3" fill="url(#tr-fum)" opacity=".75"/><rect x="12" y="13.5" width="6.2" height="8" rx="1.6" fill="#455A64" stroke="#1E2D3D" stroke-width="1.4"/><rect x="11" y="12.2" width="8.2" height="2.4" rx="1.2" fill="url(#tr-am)" stroke="#B45309" stroke-width="1.1"/><rect x="9" y="20" width="25" height="14" rx="4.5" fill="url(#tr-vm)" stroke="#991B1B" stroke-width="1.5"/><line x1="12" y1="22.8" x2="31" y2="22.8" stroke="#FFF" stroke-width="1.6" stroke-linecap="round" opacity=".55"/><circle cx="9.2" cy="24.5" r="2.6" fill="url(#tr-am)" stroke="#B45309" stroke-width="1.1"/><rect x="32" y="12.5" width="20" height="21.5" rx="3.5" fill="url(#tr-az)" stroke="#1A4491" stroke-width="1.5"/><rect x="30" y="9.5" width="24" height="4.2" rx="2.1" fill="url(#tr-am)" stroke="#B45309" stroke-width="1.3"/><rect x="36" y="16.5" width="12" height="8.5" rx="2.2" fill="#E0F2FE" stroke="#1A4491" stroke-width="1.3"/><path d="M37.5 23l3.5-5m3 5l2.5-3.5" stroke="#FFF" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><polygon points="9,27.5 2.5,34.5 9,34.5" fill="url(#tr-am)" stroke="#B45309" stroke-width="1.3" stroke-linejoin="round"/><circle cx="17" cy="35.5" r="5" fill="#334155" stroke="#FFF" stroke-width="1.5"/><circle cx="17" cy="35.5" r="1.8" fill="#E2E8F0"/><circle cx="31" cy="35.5" r="5" fill="#334155" stroke="#FFF" stroke-width="1.5"/><circle cx="31" cy="35.5" r="1.8" fill="#E2E8F0"/><circle cx="45" cy="35.5" r="5.6" fill="#334155" stroke="#FFF" stroke-width="1.5"/><circle cx="45" cy="35.5" r="2.1" fill="#FBBF24"/></svg></span>
        <div v-for="(n, i) in tremAtual.numeros" :key="i" class="vagao"
             :class="{ vazio: vagaoTrem(i).vazio, ativo: vagaoTrem(i).ativo, certo: !vagaoTrem(i).vazio && tremAtual.faltam.some(f => f.pos === i) }">
          {{ vagaoTrem(i).vazio ? '?' : n }}
        </div>
      </div>

      <div class="opcoes-trem">
        <button v-for="o in perguntaTrem.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                :class="{ acertou: estadoTrem === 'correto' && escolhaTrem === o, quase: estadoTrem === 'tentar-novamente' && escolhaTrem === o }"
                @click="escolherTrem(o)">{{ o }}</button>
      </div>

      <div v-if="mensagemTrem" class="feedback-jogo" :class="estadoTrem" role="status">
        <span>{{ mensagemTrem }}</span>
        <template v-if="estadoTrem === 'correto'">
          <button v-if="!ultimoDoTrem" type="button" class="btn-silaba-3d btn-proximo" @click="seguirTrem">Próximo →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirTrem">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
