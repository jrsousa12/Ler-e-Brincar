// Molde (HTML do Vue): Brincadeira "Metade e terço" (partes iguais, repartir entre amigos, que parte está pintada).
LB.moldes = LB.moldes || {};
LB.moldes.metade = `
    <section v-if="tela === 'metade' && atualMetade" class="brincadeira-silabas brincadeira-metade" aria-label="Brincadeira Metade e terço">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceMetade + 1 }} de {{ listaMetade.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualMetade.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <p class="enunciado-metade">{{ atualMetade.enunciado }}</p>

      <div v-if="atualMetade.tipo === 'iguais'" class="opcoes-metade figuras-metade">
        <button v-for="o in perguntaMetade.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba opcao-figura-metade"
                :class="{ acertou: estadoMetade === 'correto' && escolhaMetade === o, quase: estadoMetade === 'tentar-novamente' && escolhaMetade === o }"
                :aria-label="'Opção ' + (perguntaMetade.opcoes.indexOf(o) + 1)" @click="escolherMetade(o)" v-html="desenharMetade(atualMetade.figuras[o])"></button>
      </div>

      <template v-else-if="atualMetade.tipo === 'dividir'">
        <div v-if="estadoMetade !== 'correto'" class="objetos-metade" aria-hidden="true"><span v-for="i in atualMetade.total" :key="i" v-html="figura(atualMetade.emoji, 34)"></span></div>
        <div v-else class="grupos-metade" aria-hidden="true">
          <div v-for="(g, i) in gruposMetade(atualMetade)" :key="i" class="grupo-metade"><span class="amigo-metade" v-html="figura('🧒', 28)"></span><span v-for="(e, j) in g" :key="j" v-html="figura(e, 22)"></span></div>
        </div>
      </template>

      <div v-else class="figura-metade" v-html="desenharMetade(atualMetade.figura)"></div>

      <div v-if="atualMetade.tipo !== 'iguais'" class="opcoes-metade">
        <button v-for="o in perguntaMetade.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                :class="{ acertou: estadoMetade === 'correto' && escolhaMetade === o, quase: estadoMetade === 'tentar-novamente' && escolhaMetade === o }"
                @click="escolherMetade(o)">{{ o }}</button>
      </div>

      <div v-if="mensagemMetade" class="feedback-jogo" :class="estadoMetade" role="status">
        <span>{{ mensagemMetade }}</span>
        <template v-if="estadoMetade === 'correto'">
          <button v-if="!ultimoMetade" type="button" class="btn-silaba-3d btn-proximo" @click="seguirMetade">Próximo →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirMetade">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
