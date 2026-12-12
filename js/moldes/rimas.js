// Molde (HTML do Vue): Brincadeira "Caça-rimas" (achar a figura que rima com a palavra).
LB.moldes = LB.moldes || {};
LB.moldes.rimas = `
    <section v-if="tela === 'rimas' && atualRimas" class="brincadeira-silabas brincadeira-rimas" aria-label="Brincadeira Caça-rimas">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Rima {{ indiceRimas + 1 }} de {{ listaRimas.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualRimas.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <div class="alvo-rimas" @click="ouvir(atualRimas.alvo)">
        <div class="emoji-rimas" aria-hidden="true">{{ atualRimas.emoji }}</div>
        <p class="palavra-rimas">{{ atualRimas.alvo }}</p>
        <p>O que rima com {{ atualRimas.alvo.toLowerCase() }}?</p>
      </div>

      <div class="opcoes-rimas" :class="{ quatro: perguntaRimas.opcoes.length === 4 }">
        <button v-for="o in perguntaRimas.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba opcao-rimas"
                :class="{ acertou: estadoRimas === 'correto' && escolhaRimas === o, quase: estadoRimas === 'tentar-novamente' && escolhaRimas === o }"
                @click="escolherRimas(o)"><span class="emoji-opcao-rimas" aria-hidden="true">{{ emojiRima(o) }}</span>{{ o }}</button>
      </div>

      <div v-if="mensagemRimas" class="feedback-jogo" :class="estadoRimas" role="status">
        <span>{{ mensagemRimas }}</span>
        <template v-if="estadoRimas === 'correto'">
          <button v-if="!ultimoRimas" type="button" class="btn-silaba-3d btn-proximo" @click="seguirRimas">Próxima →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirRimas">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
