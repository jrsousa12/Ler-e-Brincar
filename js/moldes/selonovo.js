// Molde (HTML do Vue): janela de festa do selo novo (js/telas/selonovo.js).
LB.moldes = LB.moldes || {};
LB.moldes.selonovo = `
  <div class="caixa-fundo" v-if="seloNovo" @click.self="fecharSeloNovo">
    <div class="caixa-confirmar caixa-selo" role="alertdialog" aria-modal="true" aria-labelledby="selo-titulo">
      <div class="selo-raios" aria-hidden="true"></div>
      <div class="selo-ganho" aria-hidden="true"><img v-if="seloNovo.icone" class="ui-icone" :src="seloNovo.icone" width="76" height="76" alt=""><span v-else v-html="figura(seloNovo.emoji, 72)"></span></div>
      <h2 id="selo-titulo">{{ seloNovo.titulo }}</h2>
      <p class="selo-ganho-nome">{{ seloNovo.nome }}</p>
      <div class="linha-botoes">
        <button class="btn-secundario" @click="ouvir(seloNovo.titulo + ' ' + seloNovo.nome)"><span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/som.webp" width="22" height="22" alt=""></span>Ouvir</button>
        <button class="btn-primario" @click="fecharSeloNovo">Oba! <img class="ui-icone" src="icones/ui/festa.webp" width="22" height="22" alt=""></button>
      </div>
    </div>
  </div>
`;
