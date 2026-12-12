// Molde (HTML do Vue): Tela "Álbum de figurinhas" (js/telas/album.js).
LB.moldes = LB.moldes || {};
LB.moldes.album = `
    <div v-if="tela === 'album'">
      <teleport to="#slot-voltar"><button class="btn-voltar" @click="irPara('premios')">← Voltar</button></teleport>
      <p class="texto-centro album-conta">Você tem <strong>{{ album.coladas }}</strong> de {{ album.total }} figurinhas</p>
      <div class="album-abas" role="tablist">
        <button type="button" role="tab" class="album-aba" :class="{ativa: album.pagina === 'portugues'}"
                :aria-selected="album.pagina === 'portugues'" @click="album.pagina = 'portugues'">
          <span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/portugues.webp" width="24" height="24" alt=""></span>Português <small>{{ album.coladasDe('portugues') }}/{{ album.totalDe('portugues') }}</small>
        </button>
        <button type="button" role="tab" class="album-aba" :class="{ativa: album.pagina === 'matematica'}"
                :aria-selected="album.pagina === 'matematica'" @click="album.pagina = 'matematica'">
          <span class="titulo-com-icone" ><img class="ui-icone" src="icones/ui/matematica.webp" width="24" height="24" alt=""></span>Matemática <small>{{ album.coladasDe('matematica') }}/{{ album.totalDe('matematica') }}</small>
        </button>
      </div>
      <div class="album-pagina">
        <button type="button" v-for="f in album.daPagina" :key="f.id" class="figurinha"
                :class="{colada: f.colada}" @click="album.tocar(f)"
                :aria-label="f.nome + (f.colada ? ': ganha' : ': ainda falta')">
          <span class="figurinha-numero">{{ f.numero }}</span>
          <span class="figurinha-desenho" aria-hidden="true" v-html="f.colada ? figura(f.emoji, 44) : '?'"></span>
          <span class="figurinha-nome">{{ f.nome }}</span>
          <span v-if="!f.colada" class="figurinha-nivel">nível {{ f.nivel }} de {{ f.maior }}</span>
        </button>
      </div>
      <p class="texto-centro texto-suave">Chegue no nível mais alto de uma habilidade e acerte 4 de 5 para ganhar a figurinha.</p>
    </div>
`;
