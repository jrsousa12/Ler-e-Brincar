// Molde (HTML do Vue): Brincadeira "Monte a frase" (tocar nas palavras na ordem certa).
LB.moldes = LB.moldes || {};
LB.moldes.frase = `
    <section v-if="tela === 'frase' && atualFrase" class="brincadeira-silabas brincadeira-frase" aria-label="Brincadeira Monte a frase">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('portugues')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Frase {{ indiceFrase + 1 }} de {{ listaFrase.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualFrase.frase)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir frase</button>
      </div>

      <div class="figura-frase" @click="ouvir(atualFrase.frase)">
        <div class="emoji-frase" aria-hidden="true">{{ atualFrase.emoji }}</div>
        <p>Toque nas palavras na ordem certa.</p>
      </div>

      <div class="casas-frase" :class="estadoFrase">
        <button v-for="(c, i) in casasFrase" :key="'c' + i" type="button" class="casa-frase" :class="{ cheia: !!c }"
                @click="tirarPalavraFrase(i)" :aria-label="c ? c.texto + ', toque para tirar' : 'Espaço ' + (i + 1) + ' vazio'">{{ c ? c.texto : '•' }}</button>
      </div>

      <div class="pecas-frase">
        <button v-for="p in pecasFrase" :key="p.id" type="button" class="btn-silaba-3d bloco-silaba" @click="porPalavraFrase(p)">{{ p.texto }}</button>
      </div>

      <div v-if="mensagemFrase" class="feedback-jogo" :class="estadoFrase" role="status">
        <span>{{ mensagemFrase }}</span>
        <template v-if="estadoFrase === 'correto'">
          <button v-if="!ultimoFrase" type="button" class="btn-silaba-3d btn-proximo" @click="seguirFrase">Próxima →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirFrase">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
