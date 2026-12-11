// Molde (HTML do Vue): Ajustes (aparece embaixo da Área do responsável).
LB.moldes = LB.moldes || {};
LB.moldes.ajustes = `
    <div v-if="tela === 'responsavel'">
      <h2 class="mt"><span class="titulo-com-icone" v-html="icone('ajustes', 24)"></span>Ajustes</h2>
      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone" v-html="icone('som', 20)"></span>Voz</div>
        <p class="card-meta" v-if="!vozDisponivel">Este aparelho não tem voz para leitura.</p>
        <div class="linha-resumo">
          <span>Ler as perguntas sozinho</span>
          <button class="filtro" :class="{ativo: ajustes.vozAuto}" @click="alternar('vozAuto')">{{ ajustes.vozAuto ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: ajustes.velocidade === 0.75}" @click="mudarVelocidade(0.75)">🐢 Devagar</button>
          <button class="filtro" :class="{ativo: ajustes.velocidade === 0.9}" @click="mudarVelocidade(0.9)">Normal</button>
          <button class="filtro" :class="{ativo: ajustes.velocidade === 1.05}" @click="mudarVelocidade(1.05)">🐇 Rápida</button>
        </div>
        <div class="card-meta" style="margin-top:12px">Toque numa voz para ouvir e escolher. A mais natural vem primeiro.</div>
        <div class="filtros" style="margin-top:8px;margin-bottom:0" v-if="vozes.length">
          <button class="filtro" :class="{ativo: !ajustes.nomeVoz}" @click="escolherVoz('')">✨ Automática</button>
          <button class="filtro" v-for="v in vozes" :key="v.nome" :class="{ativo: ajustes.nomeVoz === v.nome}" @click="escolherVoz(v.nome)">{{ v.nome }}</button>
        </div>
        <p class="card-meta" v-else-if="vozDisponivel">Nenhuma voz em português encontrada neste aparelho.</p>
      </div>
      <div class="card sem-clique">
        <div class="linha-resumo">
          <span class="card-titulo"><span class="titulo-com-icone" v-html="icone('rimas', 20)"></span>Sons de festa</span>
          <button class="filtro" :class="{ativo: ajustes.som}" @click="alternar('som')">{{ ajustes.som ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
      </div>
      <div class="card sem-clique" v-if="podeVibrar">
        <div class="linha-resumo">
          <span class="card-titulo">📳 Vibrar ao responder</span>
          <button class="filtro" :class="{ativo: ajustes.vibrar}" @click="alternar('vibrar')">{{ ajustes.vibrar ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
      </div>
      <div class="card sem-clique">
        <div class="linha-resumo">
          <span class="card-titulo">🧘 Reduzir movimento</span>
          <button class="filtro" :class="{ativo: ajustes.reduzirMovimento}" @click="alternar('reduzirMovimento')">{{ ajustes.reduzirMovimento ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
        <div class="card-meta">Tira o confete e as animações (bom para quem se distrai ou enjoa).</div>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo">Fonte para dislexia</div>
        <div class="card-meta" style="margin-bottom:10px">Usa a fonte Lexend com mais espaçamento</div>
        <button class="filtro" :class="{ativo: ajustes.dislexia}" @click="alternar('dislexia')">{{ ajustes.dislexia ? '✓ Ativada' : 'Desativada' }}</button>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone" v-html="icone('colorir', 20)"></span>Cor do app</div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: ajustes.tema === 'azul'}" @click="ajustes.tema = 'azul'">🔵 Azul</button>
          <button class="filtro" :class="{ativo: ajustes.tema === 'creme'}" @click="ajustes.tema = 'creme'">🍦 Creme</button>
          <button class="filtro" :class="{ativo: ajustes.tema === 'clau'}" @click="ajustes.tema = 'clau'">🦉 Clau</button>
        </div>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo">🌗 Claro ou escuro</div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: (ajustes.modoCor || 'auto') === 'auto'}" @click="ajustes.modoCor = 'auto'">📱 Automático</button>
          <button class="filtro" :class="{ativo: ajustes.modoCor === 'claro'}" @click="ajustes.modoCor = 'claro'">☀️ Claro</button>
          <button class="filtro" :class="{ativo: ajustes.modoCor === 'escuro'}" @click="ajustes.modoCor = 'escuro'">🌙 Escuro</button>
        </div>
        <div class="card-meta" style="margin-top:8px">Automático segue o aparelho. A cor do app vale no modo claro.</div>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo">Tamanho do texto</div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: ajustes.tamanho === 'pequeno'}" @click="mudarTamanho('pequeno')">Pequeno</button>
          <button class="filtro" :class="{ativo: ajustes.tamanho === 'medio'}" @click="mudarTamanho('medio')">Médio</button>
          <button class="filtro" :class="{ativo: ajustes.tamanho === 'grande'}" @click="mudarTamanho('grande')">Grande</button>
        </div>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo">Zerar progresso</div>
        <div class="card-meta" style="margin-bottom:10px">Apaga estrelas, selos, missões e respostas.</div>
        <button class="btn-secundario" @click="resetarProgresso">🧹 Zerar progresso</button>
      </div>
    </div>
`;
