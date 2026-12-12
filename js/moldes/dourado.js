// Molde (HTML do Vue): Brincadeira "Material dourado" (montar o número com placas, barras e cubinhos; ou ler os blocos).
LB.moldes = LB.moldes || {};
LB.moldes.dourado = `
    <section v-if="tela === 'dourado' && atualDourado" class="brincadeira-silabas brincadeira-dourado" aria-label="Brincadeira Material dourado">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Desafio {{ indiceDourado + 1 }} de {{ listaDourado.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(atualDourado.fala)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <p class="enunciado-dourado">
        <template v-if="atualDourado.tipo === 'montar'">Monte o número <strong class="alvo-dourado">{{ atualDourado.numero }}</strong></template>
        <template v-else>{{ atualDourado.enunciado }}</template>
      </p>

      <div class="mesa-dourado" :class="{ 'sem-placa': !atualDourado.placas }">
        <div v-for="p in colunasDourado" :key="p.chave" class="coluna-dourado" :class="'col-' + p.chave">
          <span class="titulo-coluna-dourado">{{ p.ordens }}</span>
          <div class="pecas-dourado" :aria-label="mesaDourado[p.chave] + ' ' + p.plural">
            <span v-for="i in pecasDourado(p.chave)" :key="i" class="peca-dourado" :class="'peca-' + p.chave"></span>
          </div>
          <span v-if="atualDourado.tipo === 'montar' || estadoDourado === 'correto'" class="conta-dourado">{{ mesaDourado[p.chave] }} {{ mesaDourado[p.chave] === 1 ? p.nome : p.plural }}</span>
          <div v-if="atualDourado.tipo === 'montar'" class="botoes-dourado">
            <button type="button" class="btn-silaba-3d btn-menos-dourado" :aria-label="'Tirar ' + p.nome" @click="menosDourado(p.chave)">−</button>
            <button type="button" class="btn-silaba-3d btn-mais-dourado" :aria-label="'Pôr ' + p.nome" @click="maisDourado(p.chave)">+</button>
          </div>
        </div>
      </div>

      <p v-if="avisoDourado" class="aviso-dourado" role="status">{{ avisoDourado }}</p>

      <div v-if="atualDourado.tipo === 'montar'" class="acoes-dourado">
        <button type="button" class="btn-silaba-3d btn-pronto-dourado" :disabled="estadoDourado === 'correto'" @click="prontoDourado">Pronto ✔</button>
      </div>
      <div v-else class="opcoes-dourado">
        <button v-for="o in perguntaDourado.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                :class="{ acertou: estadoDourado === 'correto' && escolhaDourado === o, quase: estadoDourado === 'tentar-novamente' && escolhaDourado === o }"
                @click="escolherDourado(o)">{{ o }}</button>
      </div>

      <div v-if="mensagemDourado" class="feedback-jogo" :class="estadoDourado" role="status">
        <span>{{ mensagemDourado }}</span>
        <template v-if="estadoDourado === 'correto'">
          <button v-if="!ultimoDourado" type="button" class="btn-silaba-3d btn-proximo" @click="seguirDourado">Próximo →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirDourado">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
