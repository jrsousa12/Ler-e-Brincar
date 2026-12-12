// Molde (HTML do Vue): Ajustes (aparece embaixo da Área do responsável).
LB.moldes = LB.moldes || {};
LB.moldes.ajustes = `
    <div v-if="tela === 'responsavel'">
      <h2 class="mt"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/nav-ajustes.webp" width="28" height="28" alt=""></span>Ajustes</h2>
      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="24" height="24" alt=""></span>Voz</div>
        <p class="card-meta" v-if="!vozDisponivel">Este aparelho não tem voz para leitura.</p>
        <div class="linha-resumo">
          <span>Ler as perguntas sozinho</span>
          <button class="filtro" :class="{ativo: ajustes.vozAuto}" @click="alternar('vozAuto')">{{ ajustes.vozAuto ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: ajustes.velocidade === 0.75}" @click="mudarVelocidade(0.75)"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/tartaruga.webp" width="20" height="20" alt="">Devagar</span></button>
          <button class="filtro" :class="{ativo: ajustes.velocidade === 0.9}" @click="mudarVelocidade(0.9)">Normal</button>
          <button class="filtro" :class="{ativo: ajustes.velocidade === 1.05}" @click="mudarVelocidade(1.05)"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/coelho.webp" width="20" height="20" alt="">Rápida</span></button>
        </div>
        <div class="card-meta" style="margin-top:12px">Toque numa voz para ouvir e escolher. A mais natural vem primeiro.</div>
        <div class="filtros" style="margin-top:8px;margin-bottom:0" v-if="vozes.length">
          <button class="filtro" :class="{ativo: !ajustes.nomeVoz}" @click="escolherVoz('')"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/brilho.webp" width="20" height="20" alt="">Automática</span></button>
          <button class="filtro" v-for="v in vozes" :key="v.nome" :class="{ativo: ajustes.nomeVoz === v.nome}" @click="escolherVoz(v.nome)">{{ v.nome }}</button>
        </div>
        <p class="card-meta" v-else-if="vozDisponivel">Nenhuma voz em português encontrada neste aparelho.</p>
      </div>
      <div class="card sem-clique">
        <div class="linha-resumo">
          <span class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/rimas.webp" width="24" height="24" alt=""></span>Sons de festa</span>
          <button class="filtro" :class="{ativo: ajustes.som}" @click="alternar('som')">{{ ajustes.som ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
      </div>
      <div class="card sem-clique" v-if="podeVibrar">
        <div class="linha-resumo">
          <span class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/vibrar.webp" width="22" height="22" alt="">Vibrar ao responder</span></span>
          <button class="filtro" :class="{ativo: ajustes.vibrar}" @click="alternar('vibrar')">{{ ajustes.vibrar ? '✓ Ligado' : 'Desligado' }}</button>
        </div>
      </div>
      <div class="card sem-clique">
        <div class="linha-resumo">
          <span class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/zen.webp" width="22" height="22" alt="">Reduzir movimento</span></span>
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
        <div class="card-titulo"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/colorir.webp" width="24" height="24" alt=""></span>Cor do app</div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: ajustes.tema === 'azul'}" @click="ajustes.tema = 'azul'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/impar.webp" width="18" height="18" alt="">Azul</span></button>
          <button class="filtro" :class="{ativo: ajustes.tema === 'creme'}" @click="ajustes.tema = 'creme'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/creme.webp" width="20" height="20" alt="">Creme</span></button>
          <button class="filtro" :class="{ativo: ajustes.tema === 'clau'}" @click="ajustes.tema = 'clau'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/coruja.webp" width="20" height="20" alt="">Clau</span></button>
        </div>
      </div>
      <div class="card sem-clique">
        <div class="card-titulo"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/claro-escuro.webp" width="22" height="22" alt="">Claro ou escuro</span></div>
        <div class="filtros" style="margin-top:10px;margin-bottom:0">
          <button class="filtro" :class="{ativo: (ajustes.modoCor || 'auto') === 'auto'}" @click="ajustes.modoCor = 'auto'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/celular.webp" width="20" height="20" alt="">Automático</span></button>
          <button class="filtro" :class="{ativo: ajustes.modoCor === 'claro'}" @click="ajustes.modoCor = 'claro'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/sol.webp" width="20" height="20" alt="">Claro</span></button>
          <button class="filtro" :class="{ativo: ajustes.modoCor === 'escuro'}" @click="ajustes.modoCor = 'escuro'"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/lua.webp" width="20" height="20" alt="">Escuro</span></button>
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
        <button class="btn-secundario" @click="resetarProgresso"><span class="titulo-com-icone"><img class="ui-icone" src="icones/ui/vassoura.webp" width="20" height="20" alt="">Zerar progresso</span></button>
      </div>
    </div>
`;
