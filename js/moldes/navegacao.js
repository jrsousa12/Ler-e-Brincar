// Molde (HTML do Vue): Barra de navegação de baixo com ícones SVG.
LB.moldes = LB.moldes || {};
LB.moldes.navegacao = `
  <nav class="nav-inferior" v-if="!portaoAberto">
    <a @click="irPara('home')" :class="{ativo: area === 'home'}"><span class="icone">🏠</span>Início</a>
    <a @click="irPara('brincar')" :class="{ativo: area === 'brincar'}"><span class="icone">🎮</span>Brincar</a>
    <a @click="irPara('premios')" :class="{ativo: area === 'premios'}"><span class="icone">🏆</span>Prêmios</a>
    <a @click="abrirPortao" class="nav-ajustes" role="button" aria-label="Ajustes (área dos adultos)"><span class="icone">⚙️</span>Ajustes</a>
  </nav>
</div>
`;
