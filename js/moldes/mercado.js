// Molde (HTML do Vue): Brincadeira "Mercadinho" (pagar certinho e calcular o troco).
LB.moldes = LB.moldes || {};
LB.moldes.mercado = `
    <section v-if="tela === 'mercado' && compraMercado" class="brincadeira-silabas brincadeira-mercado" aria-label="Brincadeira Mercadinho">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="voltar('matematica')">← Voltar</button></teleport>
      <div class="topo-jogo">
        <span class="badge-fase">Compra {{ indiceMercado + 1 }} de {{ comprasMercado.length }}</span>
        <button type="button" class="btn-silaba-3d btn-ouvir-palavra" @click="ouvir(ouvirMercado)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
      </div>

      <div class="prateleira">
        <div v-for="p in compraMercado.produtos" :key="p.nome" class="produto">
          <span class="produto-emoji" aria-hidden="true" v-html="figura(p.emoji, 48)"></span>
          <span class="produto-nome">{{ p.nome }}</span>
          <span class="etiqueta-preco">{{ reaisMercado(p.preco) }}</span>
        </div>
      </div>

      <!-- Nível 1: montar o preço com moedas e notas -->
      <template v-if="compraMercado.tipo === 'montar'">
        <p class="dica-texto">Pague <b>{{ reaisMercado(compraMercado.total) }}</b> com moedas e notas.</p>
        <div class="bandeja" :class="estadoMercado" aria-label="Bandeja de pagamento">
          <button v-for="d in bandejaMercado" :key="d.id" type="button" class="dinheiro" :class="classeDinheiro(d.valor)"
                  @click="tirarDinheiro(d.id)" :aria-label="'Tirar ' + reaisMercado(d.valor)">{{ reaisMercado(d.valor) }}</button>
          <span v-if="!bandejaMercado.length" class="bandeja-vazia">Toque no dinheiro para pagar</span>
        </div>
        <p class="soma-bandeja">Você pôs: <b>{{ reaisMercado(somaBandeja) }}</b></p>
        <div class="carteira" aria-label="Carteira">
          <button v-for="v in compraMercado.carteira" :key="v" type="button" class="dinheiro" :class="classeDinheiro(v)"
                  @click="porDinheiro(v)" :aria-label="'Pôr ' + reaisMercado(v)">{{ reaisMercado(v) }}</button>
        </div>
      </template>

      <!-- Níveis 2, 3 e 4 (troco): 1ª pergunta = total, sem nota; ao acertar, a 2ª (nota e troco) aparece embaixo e a tela rola até ela -->
      <template v-else>
        <template v-if="etapaMercado === 0">
          <p class="pergunta-mercado">{{ compraMercado.etapas[0].pergunta.replace('a compra', compraMercado.produtos.length > 1 ? 'tudo junto' : 'a compra') }}</p>
          <div class="opcoes-mercado">
            <button v-for="o in compraMercado.etapas[0].opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                    :class="{ acertou: estadoMercado === 'correto' && escolhaMercado === o, quase: estadoMercado === 'tentar-novamente' && escolhaMercado === o }"
                    @click="escolherMercado(o)">{{ reaisMercado(o) }}</button>
          </div>
        </template>
        <p v-else class="total-feito"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/correto.webp" width="20" height="20" alt=""></span> Total da compra: <b>{{ reaisMercado(compraMercado.total) }}</b></p>
        <div v-if="etapaMercado >= 1" id="etapa-troco" class="etapa-troco">
          <p class="dica-texto">Você paga com uma nota de <b>R$ {{ compraMercado.pago }}</b>.</p>
          <div class="carteira"><span class="dinheiro" :class="classeDinheiro(compraMercado.pago)">R$ {{ compraMercado.pago }}</span></div>
          <p class="pergunta-mercado">{{ perguntaMercado.pergunta }}</p>
          <div class="opcoes-mercado">
            <button v-for="o in perguntaMercado.opcoes" :key="o" type="button" class="btn-silaba-3d bloco-silaba"
                    :class="{ acertou: estadoMercado === 'correto' && escolhaMercado === o, quase: estadoMercado === 'tentar-novamente' && escolhaMercado === o }"
                    @click="escolherMercado(o)">{{ reaisMercado(o) }}</button>
          </div>
        </div>
      </template>

      <div v-if="mensagemMercado && (estadoMercado !== 'correto' || finalMercado)" class="feedback-jogo" :class="estadoMercado" role="status">
        <span>{{ mensagemMercado }}</span>
        <template v-if="estadoMercado === 'correto'">
          <button v-if="!ultimaDoMercado" type="button" class="btn-silaba-3d btn-proximo" @click="seguirMercado">Próxima →</button>
          <button v-else type="button" class="btn-silaba-3d btn-proximo" @click="concluirMercado">Concluir <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
        </template>
      </div>
    </section>
`;
