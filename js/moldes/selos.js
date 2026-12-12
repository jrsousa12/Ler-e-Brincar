// Molde (HTML do Vue): Tela "Minhas conquistas" (selos e progresso).
LB.moldes = LB.moldes || {};
LB.moldes.selos = `
    <!-- RECOMPENSAS -->
    <div v-if="tela === 'recompensas'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <p class="texto-suave">Você tem <strong>{{ estrelas }} ⭐</strong> e completou <strong>{{ totalConcluidos }}</strong> de {{ totalItens }} itens.</p>
      <div class="barra-progresso">
        <div class="barra-preenchida" :style="{width: progressoGeral + '%'}"></div>
      </div>
      <p class="texto-centro texto-suave">{{ progressoGeral }}% concluído</p>
      <div class="placar-missao">
        <div><span><img class="ui-icone" src="icones/ui/missao.webp" width="28" height="28" alt=""></span><strong>{{ missoesFeitas }}</strong> missões</div>
        <div><span><img class="ui-icone" src="icones/ui/fogo.webp" width="28" height="28" alt=""></span><strong>{{ diasSeguidos }}</strong> dias seguidos</div>
      </div>
      <div class="grid-selos">
        <div class="selo" v-for="s in selos" :key="s.id" :class="{desbloqueado: s.desbloqueado}">
          <span class="emoji">{{ s.emoji }}</span>
          <div class="nome">{{ s.nome }}</div>
        </div>
      </div>
    </div>
`;
