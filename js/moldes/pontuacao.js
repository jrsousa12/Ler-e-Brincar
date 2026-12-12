// Molde (HTML do Vue): Brincadeira "Pontuação" (escolher . ? ou ! no fim da frase).
LB.moldes = LB.moldes || {};
LB.moldes.pontuacao = `
    <section v-if="tela === 'pontuacao' && atualPontuacao" class="brincadeira-silabas brincadeira-pontuacao" aria-label="Brincadeira Pontuação">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Frase {{ indicePontuacao + 1 }} de {{ listaPontuacao.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualPontuacao.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir frase</button>
      </div>

      <div class="figura-pontuacao" @click="ouvir(atualPontuacao.fala)">
        <div class="emoji-pontuacao" aria-hidden="true">{{ atualPontuacao.emoji }}</div>
        <p>Escute a frase. Que sinal vai no fim?</p>
      </div>

      <p class="frase-pontuacao">{{ atualPontuacao.texto }}<span class="sinal-pontuacao" :class="{ cheio: estadoPontuacao === 'correto' }">{{ estadoPontuacao === 'correto' ? atualPontuacao.certa : '_' }}</span></p>

      <div class="opcoes-pontuacao">
        <button v-for="o in perguntaPontuacao.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba opcao-pontuacao"
                :class="{ acertou: estadoPontuacao === 'correto' && escolhaPontuacao === o, quase: estadoPontuacao === 'tentar-novamente' && escolhaPontuacao === o }"
                :aria-label="nomeSinal(o)" @click="escolherPontuacao(o)"><span class="marca-pontuacao">{{ o }}</span><span class="nome-pontuacao">{{ nomeSinal(o) }}</span></button>
      </div>

      <div v-if="mensagemPontuacao" class="feedback-jogo" :class="estadoPontuacao" role="status">
        <span>{{ mensagemPontuacao }}</span>
        <template v-if="estadoPontuacao === 'correto'">
          <button v-if="!ultimoPontuacao" type="button" class="btn-silaba-3d btn-proximo" @click="seguirPontuacao">Próxima →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirPontuacao">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
