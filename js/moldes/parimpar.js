// Molde (HTML do Vue): Brincadeira "Par ou ímpar" (formar pares e ver se sobra um; no nível 3, só o número).
LB.moldes = LB.moldes || {};
LB.moldes.parimpar = `
    <section v-if="tela === 'parimpar' && atualParimpar" class="brincadeira-silabas brincadeira-parimpar" aria-label="Brincadeira Par ou ímpar">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceParimpar + 1 }} de {{ listaParimpar.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualParimpar.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <p class="enunciado-parimpar">{{ prontoParimpar && atualParimpar.montar ? atualParimpar.numero + ' ' + atualParimpar.nome + '. É par ou ímpar?' : atualParimpar.enunciado }}</p>

      <div v-if="atualParimpar.nivel >= 3" class="numero-parimpar">{{ atualParimpar.numero }}</div>
      <template v-else>
        <div class="pares-parimpar">
          <span v-for="(p, k) in paresParimpar" :key="'p' + k" class="dupla-parimpar" aria-hidden="true"><span v-html="figura(atualParimpar.emoji, 28)"></span><span v-html="figura(atualParimpar.emoji, 28)"></span></span>
          <template v-if="!atualParimpar.montar || prontoParimpar">
            <span v-for="i in soltosParimpar" :key="'s' + i" class="sozinho-parimpar" aria-label="Sobrou um" v-html="figura(atualParimpar.emoji, 28)"></span>
          </template>
        </div>
        <div v-if="atualParimpar.montar && !prontoParimpar" class="soltos-parimpar">
          <button v-for="i in soltosParimpar" :key="i" type="button" class="objeto-parimpar" :class="{ tocado: tocadoParimpar === i }"
                  :aria-label="'Objeto ' + (i + 1)" @click="tocarParimpar(i)" v-html="figura(atualParimpar.emoji, 36)"></button>
        </div>
      </template>

      <div v-if="prontoParimpar" class="opcoes-parimpar">
        <button v-for="o in perguntaParimpar.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                :class="{ acertou: estadoParimpar === 'correto' && escolhaParimpar === o, quase: estadoParimpar === 'tentar-novamente' && escolhaParimpar === o }"
                @click="escolherParimpar(o)"><span class="titulo-com-icone"><img class="ui-icone" :src="o === 'par' ? 'icones/ui/par.webp' : 'icones/ui/impar.webp'" width="26" height="26" alt="">{{ o === 'par' ? 'Par' : 'Ímpar' }}</span></button>
      </div>

      <div v-if="mensagemParimpar" class="feedback-jogo" :class="estadoParimpar" role="status">
        <span>{{ mensagemParimpar }}</span>
        <template v-if="estadoParimpar === 'correto'">
          <button v-if="!ultimoParimpar" type="button" class="btn-silaba-3d btn-proximo" @click="seguirParimpar">Próximo →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirParimpar">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
