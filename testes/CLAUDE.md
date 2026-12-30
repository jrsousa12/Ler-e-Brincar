# Testes guardados (`testes/`)

- Um arquivo por assunto (`t_<assunto>.js`); antes de criar, ampliar o que já existe. Teste novo entra nas etapas e no mapa de `build/fichas/etapas.json`.
- Ajudantes comuns: `_navegador.js` (abrir o app no navegador: `novaPagina`, `abrirApp`; `servir(trocar)` = servidor local que pode trocar ou tirar arquivos, para testar sem Vue/Dexie, service worker e versão nova) `_gerador.js` (cópia do conteúdo para os geradores) e `_sem_playwright.js` (finge que o Playwright não está instalado: `ligar()`/`desligar()` ou `node -r testes/_sem_playwright.js motor.js`).
- Motor que grava fora de `conteudo/` aceita pasta de teste pelo ambiente: `PREVIAS_PASTA`, `PROJETO_RAIZ`, `ICONES_PASTA`, `ETAPAS_FICHA`, `CAPTURAS_TAMANHOS`/`CAPTURAS_TELAS`, `TELAS_CERTAS_PASTA`, `TUDO_TEMPOS`/`TUDO_PRAZO`/`TUDO_VAGAS`, `VETORIZAR_SAIDA`/`VETORIZAR_IMAGENS`, `TUDO_COBERTURA_PASTA`, `CAPTURAS_LISTA` (lista de telas de mentira: capturas, antes/depois, fotos certas), `APRENDER_SAIDA` (biblioteca aprendida), `AMPLIAR_MOTORES` (motores de mentira do ampliar), `CATALOGO_CODIGO` (pasta de código de mentira do catálogo). Teste nunca grava no projeto.
- Rodar todos: `node build/tudo.js` (`--rapido` sem navegador). As etapas rodam ao mesmo tempo (17/12): teste não pode depender de outro nem gravar em lugar comum; falha que some com `--um-por-vez` = dois testes brigando.
- **Robô do GitHub** (16/12) roda `node build/tudo.js` completo a cada envio, com internet aberta e outro sorteio. Por isso: página de teste sempre com `semInternet(p ou contexto)` de `_navegador.js` (senão o Vue/Dexie do jsdelivr entra quando falta o `vendor/`); caminho que só aparece com um sorteio é testado de propósito (senão a trava de cobertura falha por azar). Falhou lá e passa aqui: baixar o log com `gh api repos/jrsousa12/Ler-e-Brincar/actions/jobs/<id>/logs`.

## Lista
- `node testes/t_conteudo.js` (regra de resposta certa + validador; cada regra do validador acusa o seu erro em pastas de conteúdo de mentira)
- `node testes/t_app.js` (abre o app no navegador; `CAPTURAS=pasta` salva fotos; teste de navegador novo usa `testes/_navegador.js`: `novaPagina`, `abrirApp`)
- `node testes/t_tema_padrao.js` (cor Clau padrão para todos: versão antiga volta para Clau uma vez, escolha da versão nova é mantida)
- `node testes/t_sorteio.js` (sorteio da ordem das opções)
- `node testes/t_caderno.js` (caderno de erros e pontos fracos na missão; foco do responsável)
- `node testes/t_nivel.js` (nível que sobe e desce por habilidade, `js/nivel.js`, guardado no caderno)
- `node testes/t_backup.js` (cópia de segurança)
- `node testes/t_silabas.js` (brincadeira Monte a Palavra, `js/telas/silabas.js`)
- `node testes/t_brincadeiras.js` (Memória e Som e Figura, `js/telas/memoria.js` e `somfigura.js`, palavras de `conteudo/silabas.js`)
- `node testes/t_mercado.js` (Mercadinho: pagar certinho, troco e dois produtos; contas em `js/mercadoregras.js`, produtos e preços em `conteudo/mercado.js`)
- `node testes/t_trem.js` (Trem dos números: sequências de 2, 5 e 10; contas em `js/tremregras.js`)
- `node testes/t_ordem.js` (Ordem dos Fatos: pôr 3 fatos em ordem; sequências em `conteudo/ordem.js`)
- `node testes/t_pacote.js` (Pacotes de contas: questões do banco de Matemática em pacotes de 4 por habilidade BNCC, ligadas ao caderno de erros; regras em `js/pacoteregras.js`)
- `node testes/t_ampliar.js` (motor de ampliação dos temas: painel, pedir, gravar, VERSAO e registro, tudo numa cópia)
- `node testes/t_ampliar_casos.js` (casos raros do ampliar: erros de uso, painel sem nada a pedir, onda por soma, resposta recusada, só repetidas ou em outro tema, `sw.js` sem VERSAO)
- `node testes/t_listas.js` (motor das listas das brincadeiras: o banco passa nas regras, pedir, regras de rima/sinal/ortografia, gravar junta sem repetir e sobe a VERSAO, tudo numa cópia)
- `node testes/t_reformular.js` (motor de reformular histórias: regras de parágrafo/frase/palavra, resposta certa que some, pedir em lotes sem repetir, gravar só o que passa, VERSAO, tudo numa cópia)
- `node testes/t_exportar_clau.js` (exportador para o app "Estude com a Clau": conversão dos tipos, certa em 1º, assuntos por habilidade de 10 a 60, sem erro de formato)
- `node testes/t_estilos.js` (organização do CSS: todo arquivo no `index.html` e no `sw.js`, peças antes das telas, cada seletor com um só dono; lista de telas do motor antes/depois)
- `node testes/t_ortografia.js` (Escrever certo: R/RR, S/SS, M/N, C/QU e G/GU com dica da regra; palavras em `conteudo/listas.js`)
- `node testes/t_frase.js` (Monte a frase: palavras na ordem certa, as certas ficam; frases em `conteudo/listas.js`)
- `node testes/t_rimas.js` (Caça-rimas: uma só opção rima, todas com figura; palavras em `conteudo/listas.js`)
- `node testes/t_pontuacao.js` (Pontuação: . ? ! no fim da frase, opções por nível; frases em `conteudo/listas.js`)
- `node testes/t_dourado.js` (Material dourado: montar com placas, barras e cubinhos, 10 viram 1, ler os blocos; contas em `js/douradoregras.js`)
- `node testes/t_metade.js` (Metade e terço: partes iguais, repartir entre amigos, que parte está pintada; contas em `js/metaderegras.js`, SVG em `js/metadedesenho.js`)
- `node testes/t_reta.js` (Reta numérica: antes/depois, pulos de 1 e de 10 para frente e para trás, dica do erro, um arco por pulo; contas em `js/retaregras.js`)
- `node testes/t_parimpar.js` (Par ou ímpar: formar pares tocando, pares prontos, só o número; rodada mistura par e ímpar; contas em `js/parimparregras.js`)
- `node testes/t_jornada.js` (Mapa da jornada: 10 ⭐ por casinha, 10 casinhas por trecho, paisagens que recomeçam, capivara que anda até a casinha nova; regras em `js/jornada.js`; a festa do trecho fica em `t_celebracoes`)
- `node testes/t_figuras_lp.js` (figuras nas perguntas de escrita certa da LP: quais entram, motor `build/figuras-lp.js` na cópia, figura na tela, voz lê só a pergunta)
- `node testes/t_elogios.js` (elogios do acerto variados, sem repetir os últimos 10; `js/elogios.js`)
- `node testes/t_cuidar.js` (Cuidar da capivara: grupos com setinha, um aberto por vez; itens liberados por estrelas sem gastar, vestir/tirar, fruta que a capivara come, roupa no Início e no progresso; regras em `js/cuidar.js`)
- `node testes/t_album.js` (Álbum de figurinhas: uma por habilidade com atividades; ganha no nível mais alto com 4 de 5 de primeira; fica colada mesmo se o nível cair; festa "Figurinha nova!" sem festa atrasada para quem atualizou; regras em `js/album.js`)
- `node testes/t_sequencia.js` (Sequência de dias no Início: últimos 7 dias até hoje, recorde que nunca se perde, frases sem castigo; regras em `js/sequencia.js`)
- `node testes/t_importar_zip.js` (motor importar-zip: escolhe o zip de maior VERSAO, copia novos e mudados, protege arquivo igual a versão antiga do git, nunca apaga, prévia não muda nada; app de mentira com git)
- `node testes/t_resumosemana.js` (Resumo da semana do responsável: últimos 7 dias, só a 1ª tentativa, acertou mais ≥70% e trava <60% com 3 perguntas ou mais, brincadeiras, missões, texto para copiar; contas em `js/resumosemana.js`)
- `node testes/t_telas_lista.js` (a lista única das telas fotografadas, `build/capturas-telas.js`, abre sem erro no navegador, inclusive as jogadas e janelas do antes/depois)
- `node testes/t_ajustar_enunciado.js` (casos raros do motor dos enunciados longos: nível 1, sem "Leia:", explicação nova, cada recusa da folha, gravar com explicação; numa cópia)
- `node testes/t_importar_lp.js` (importador de Português: itens recusados na linha do pedido, regras do roteiro de língua, item sem texto-base, linha de comando)
- `node testes/t_biblioteca.js` (biblioteca de peças com peças e PECAS.md de mentira: peça fora das regras, lista desatualizada, gravar sem navegador)
- `node testes/t_pedido.js` (peças comuns dos geradores, `build/pedido.js`, num banco de mentira: menos de 3 opções, sem pedido, emoji repetido, `--ver`)
- `node testes/t_fotos_pagina.js` (peças que rodam dentro da página nas fotos, `build/antes-depois-pagina.js`: animação sem fim cancelada, colorir com muitas partes, fotos iguais)
- `node testes/t_ajustes.js` (tela dos Ajustes: portão, voz, cópia de segurança baixar/abrir, zerar, imprimir, instalar, versão nova, tela cheia, cor automática)
- `node testes/t_desenhos.js` (moldes de figuras, ícones, régua, gráfico e Colorir: salvar PNG e concluir)
- `node testes/t_historias.js` (tela das Histórias: ouvir com voz de mentira, responder tudo, concluir e registros)
- `node testes/t_carregar.js` (carregamento pelo servidor local: sem Vue avisa, sem Dexie usa localStorage, service worker e versão nova)
- `node testes/t_arquivo_unico.js` (arquivo único abre no navegador; ícones em pasta temporária)
- `node testes/t_apagar_item.js` (apagar item numa cópia)
- `node testes/t_capturas.js` (capturas e antes/depois em pasta temporária: antes, depois igual, mudanças de estilo e foto; ~2 min)
- `node testes/t_telas_certas.js` (motor das fotos certas das telas em pasta temporária: gravar, conferir, tela mudada/nova/sumida, avisos de outro navegador e do robô, `--fixar` de uma tela; `TELAS_CERTAS_PASTA`)
- `node testes/t_casos_raros.js` (casos raros das regras, sem navegador: empates, listas vazias, valor que falta, aparelho sem guardar dados, sem leitor de voz, aviso de erro; parte em `_casos_raros_aviso.js`)
- `node testes/t_casos_raros_telas.js` (casos raros das telas no navegador: toque depois do acerto, casas cheias, dados que faltam, tela cheia e instalar que o aparelho recusa, Voltar do aparelho com o portão aberto; parte em `_casos_raros_telas2.js`)
- `node testes/t_svg_ui.js` (motor dos ícones de UI em SVG em pasta temporária: alvo da ficha, do webp antigo ou padrão, borda fina, original com código barrado; os 74 SVGs do app prontos e nenhum webp em `icones/ui`)
- `node testes/t_vetorizar.js` (imagem → desenho de colorir, aprender peças e foto da biblioteca, tudo em pasta temporária)

## Estratégia de testes: camadas, ordem e alcance (16/12)
Ordem em que `node build/tudo.js` roda (do mais barato ao mais caro; falha cedo = aponta a camada que quebrou). Etapas e mapa: `build/fichas/etapas.json`.
1. **Estático**: `sintaxe`, `tamanho` (300 linhas), `varredura` (`t_varrer`). Pega erro bobo antes de tudo.
2. **Conteúdo**: `validar`, `qualidade`, `catalogo`, `pecas`, `t_conteudo`, `t_bncc`. Cobre `conteudo/` (7,8 mil itens) — dados, não código.
3. **Regras puras do app (Node, sem navegador)**: `t_sorteio`, `t_caderno`, `t_nivel`, `t_backup`, `t_banco`, `t_evolucao`, `t_voz`, `t_elogios`, `t_atividades`, `t_figuras`, `t_metajogo`, `t_rodada`. Base da lógica: se quebram, nada acima presta.
4. **Motores de build (em cópia, nunca no projeto)**: `t_gerar_*`, `t_importar_*`, `t_ajustar*`, `t_pedir`, `t_ampliar`, `t_reformular`, `t_listas`, `t_importar_zip`, `t_exportar_clau`, `t_item`, `t_catalogo`, `t_conferir`, `t_tudo`, `t_cobertura`, `t_figuras_*`, `t_nova_brincadeira`.
5. **Telas no navegador (Chromium)**: `t_app` (fluxo geral), uma por brincadeira (`t_silabas`, `t_mercado`, `t_trem`, `t_dourado`, `t_reta`, ...), `t_jornada`, `t_cuidar`, `t_album`, `t_celebracoes`, `t_resumosemana`, `t_rolagem`, `t_ondeparou`, `t_tema_padrao`, `t_colorir`, `t_materias`. Cada tela nova ganha o seu.
6. **PWA, CSS e fotos**: `t_offline` (lista do `sw.js`, também as imagens de `js/`/`css/`; instalável; funciona sem internet; internet caindo no meio do uso, voltando e caindo na 1ª instalação), `t_estilos` (organização do CSS), `telas` (fotos certas das telas; mudou sem querer = falha).
7. **Cobertura (trava final, só na rodada completa)**: `cobertura` — mede o que os testes realmente executam e falha se surgir código sem teste.

### Alcance hoje (medido 16/12: `docs/COBERTURA.md`, gerado)
- **100% das linhas de código** de `js/` e `build/` executadas por algum teste (9762 linhas; 88 etapas).
- **Fora do alcance da medição**: `sw.js` (o service worker real roda à parte; `t_carregar` e `t_offline` testam o efeito), CSS/visual (a etapa `telas` compara as fotos com as certas guardadas; `t_capturas` e `t_telas_certas` testam os motores), `conteudo/` (dados: validador) e `vendor/`.
- **Caminhos** (16/12): além das linhas, conta os trechos no meio de uma linha que nunca rodaram (o outro lado de um "se", um `|| padrão`, um `catch`). Desde 30/12 o app (`js/`, telas e moldes) e os motores de `build/` estão com 0 caminho sem teste (só pode continuar 0). Total e por arquivo em `docs/COBERTURA.md`. Limite: "se" sem "senão" que sempre deu verdadeiro não aparece (o V8 não marca).
- Linha coberta = rodou ao menos uma vez; não garante que todo caso foi conferido. Ao achar erro sem teste que o pegasse, ampliar o teste do assunto.

### Trava de cobertura (regra de ouro antes de publicar)
- `node build/tudo.js` completo liga `NODE_V8_COVERAGE` + `build/cobertura-gancho.js` (navegador) e a etapa `cobertura` compara com a base `build/fichas/cobertura.json`.
- **Falha** se: arquivo novo tem mais de 10% das linhas sem teste; arquivo antigo ganhou mais de 2 linhas ou mais de 1 caminho sem teste; arquivo novo com mais caminhos sem teste que 10% das linhas; `testes/t_*.js` não está em `etapas.json` (nunca roda). A saída lista os arquivos e linhas.
- **Corrigir = escrever o teste** (`testes/t_<assunto>.js`, ampliar o existente se couber), pô-lo em `etapas.json` (lista, `navegador` se abrir o navegador, `mapa`), rodar `node build/tudo.js` até passar.
- `node build/cobertura.js --arquivo js/x.js` mostra as linhas e os caminhos sem teste; `--fixar` regrava a base só depois de conferir (código que só mudou de lugar na refatoração, ou teste novo que subiu a cobertura); `--relatorio` atualiza `docs/COBERTURA.md`. Rodadas parciais (`--mudados`, `--rapido`) não medem.
