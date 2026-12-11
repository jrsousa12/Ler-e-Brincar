// Molde (HTML do Vue): Brincadeira "Trem dos números" (achar o número que falta na sequência).
LB.moldes = LB.moldes || {};
LB.moldes.trem = `
    <section v-if="tela === 'trem' && tremAtual" class="brincadeira-silabas brincadeira-trem" aria-label="Brincadeira Trem dos números">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Trem {{ indiceTrem + 1 }} de {{ trensTrem.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(fraseTrem(tremAtual))"><span class="titulo-com-icone" v-html="icone('som', 18)"></span>Ouvir</button>
      </div>

      <p class="dica-texto">Conte de <b>{{ tremAtual.passo }} em {{ tremAtual.passo }}</b>. {{ tremAtual.faltam.length > 1 ? 'Quais números faltam?' : 'Qual número falta?' }}</p>

      <div class="trem" aria-label="Trem com vagões numerados">
        <span class="locomotiva" aria-hidden="true"><svg class="locomotiva-svg" viewBox="0 0 58 42" width="52" height="38"><circle cx="15" cy="9" r="3.5" fill="#CFD8DC" opacity=".85"/><circle cx="22" cy="5.5" r="4.5" fill="#ECEFF1" opacity=".85"/><rect x="11" y="13" width="6" height="8" rx="1.5" fill="#455A64" stroke="#1E2D3D" stroke-width="1.4"/><rect x="8" y="19" width="24" height="14" rx="4" fill="#EF5350" stroke="#B71C1C" stroke-width="1.6"/><rect x="30" y="12" width="19" height="21" rx="3" fill="#2563C9" stroke="#1A4491" stroke-width="1.6"/><rect x="28" y="9" width="23" height="4" rx="2" fill="#FFB927" stroke="#B45309" stroke-width="1.3"/><rect x="34" y="16" width="11" height="8" rx="2" fill="#E3F2FD" stroke="#1A4491" stroke-width="1.3"/><polygon points="8,26 2,33 8,33" fill="#FFB927" stroke="#B45309" stroke-width="1.3" stroke-linejoin="round"/><circle cx="16" cy="34.5" r="5" fill="#4A4A5A" stroke="#FFF" stroke-width="1.6"/><circle cx="16" cy="34.5" r="1.8" fill="#CFD8DC"/><circle cx="30" cy="34.5" r="5" fill="#4A4A5A" stroke="#FFF" stroke-width="1.6"/><circle cx="30" cy="34.5" r="1.8" fill="#CFD8DC"/><circle cx="43" cy="34.5" r="5.5" fill="#4A4A5A" stroke="#FFF" stroke-width="1.6"/><circle cx="43" cy="34.5" r="2" fill="#FFB927"/></svg></span>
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
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirTrem">Concluir 🎉</button>
        </template>
      </div>
    </section>
`;
