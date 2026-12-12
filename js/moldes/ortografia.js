// Molde (HTML do Vue): Brincadeira "Escrever certo" (figura + palavra com buraco; escolher R/RR, S/SS, M/N, C/QU, G/GU).
LB.moldes = LB.moldes || {};
LB.moldes.ortografia = `
    <section v-if="tela === 'ortografia' && atualOrtografia" class="brincadeira-silabas brincadeira-ortografia" aria-label="Brincadeira Escrever certo">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Palavra {{ indiceOrtografia + 1 }} de {{ listaOrtografia.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualOrtografia.palavra)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir palavra</button>
      </div>

      <div class="figura-ortografia" @click="ouvir(atualOrtografia.palavra)">
        <div class="emoji-ortografia" aria-hidden="true">{{ atualOrtografia.emoji }}</div>
        <p>O que falta?</p>
      </div>

      <p class="palavra-ortografia" :class="estadoOrtografia" aria-label="Palavra com um pedaço faltando">
        <span>{{ atualOrtografia.antes }}</span><span class="buraco-ortografia" :class="{ cheio: estadoOrtografia === 'correto' }">{{ estadoOrtografia === 'correto' ? atualOrtografia.certa : '?' }}</span><span>{{ atualOrtografia.depois }}</span>
      </p>

      <div class="opcoes-ortografia">
        <button v-for="o in perguntaOrtografia.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                :class="{ acertou: estadoOrtografia === 'correto' && escolhaOrtografia === o, quase: estadoOrtografia === 'tentar-novamente' && escolhaOrtografia === o }"
                @click="escolherOrtografia(o)">{{ o }}</button>
      </div>

      <div v-if="mensagemOrtografia" class="feedback-jogo" :class="estadoOrtografia" role="status">
        <span>{{ mensagemOrtografia }}</span>
        <template v-if="estadoOrtografia === 'correto'">
          <button v-if="!ultimoOrtografia" type="button" class="btn-silaba-3d btn-proximo" @click="seguirOrtografia">Próxima →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirOrtografia">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
