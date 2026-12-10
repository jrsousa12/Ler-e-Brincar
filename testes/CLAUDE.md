# Testes guardados (`testes/`)

- Um arquivo por assunto (`t_<assunto>.js`); antes de criar, ampliar o que já existe. Teste novo entra nas etapas e no mapa de `build/fichas/etapas.json`.
- Ajudantes comuns: `_navegador.js` (abrir o app no navegador: `novaPagina`, `abrirApp`) e `_gerador.js` (cópia do conteúdo para os geradores).
- Rodar todos: `node build/tudo.js` (`--rapido` sem navegador).

## Lista
- `node testes/t_conteudo.js` (regra de resposta certa + validador)
- `node testes/t_app.js` (abre o app no navegador; `CAPTURAS=pasta` salva fotos; teste de navegador novo usa `testes/_navegador.js`: `novaPagina`, `abrirApp`)
- `node testes/t_sorteio.js` (sorteio da ordem das opções)
- `node testes/t_caderno.js` (caderno de erros e pontos fracos na missão)
- `node testes/t_nivel.js` (nível que sobe e desce por habilidade, `js/nivel.js`, guardado no caderno)
- `node testes/t_backup.js` (cópia de segurança)
- `node testes/t_silabas.js` (brincadeira Monte a Palavra, `js/telas/silabas.js`)
- `node testes/t_brincadeiras.js` (Memória e Som e Figura, `js/telas/memoria.js` e `somfigura.js`, palavras de `conteudo/silabas.js`)
- `node testes/t_mercado.js` (Mercadinho: pagar certinho, troco e dois produtos; contas em `js/mercadoregras.js`, produtos e preços em `conteudo/mercado.js`)
- `node testes/t_trem.js` (Trem dos números: sequências de 2, 5 e 10; contas em `js/tremregras.js`)
- `node testes/t_ordem.js` (Ordem dos Fatos: pôr 3 fatos em ordem; sequências em `conteudo/ordem.js`)
- `node testes/t_pacote.js` (Pacotes de contas: questões do banco de Matemática em pacotes de 4 por habilidade BNCC, ligadas ao caderno de erros; regras em `js/pacoteregras.js`)
- `node testes/t_ampliar.js` (motor de ampliação dos temas: painel, pedir, gravar, VERSAO e registro, tudo numa cópia)
- `node testes/t_exportar_clau.js` (exportador para o app "Estude com a Clau": conversão dos tipos, certa em 1º, assuntos por habilidade de 10 a 60, sem erro de formato)
- `node testes/t_estilos.js` (organização do CSS: todo arquivo no `index.html` e no `sw.js`, peças antes das telas, cada seletor com um só dono; lista de telas do motor antes/depois)
- `node testes/t_ortografia.js` (Escrever certo: R/RR, S/SS, M/N, C/QU e G/GU com dica da regra; palavras em `js/ortografiaregras.js`)
- `node testes/t_frase.js` (Monte a frase: palavras na ordem certa, as certas ficam; frases em `js/fraseregras.js`)
- `node testes/t_rimas.js` (Caça-rimas: uma só opção rima, todas com figura; palavras em `js/rimasregras.js`)
- `node testes/t_pontuacao.js` (Pontuação: . ? ! no fim da frase, opções por nível; frases em `js/pontuacaoregras.js`)
- `node testes/t_dourado.js` (Material dourado: montar com placas, barras e cubinhos, 10 viram 1, ler os blocos; contas em `js/douradoregras.js`)
- `node testes/t_metade.js` (Metade e terço: partes iguais, repartir entre amigos, que parte está pintada; contas em `js/metaderegras.js`, SVG em `js/metadedesenho.js`)
- `node testes/t_reta.js` (Reta numérica: antes/depois, pulos de 1 e de 10 para frente e para trás, dica do erro, um arco por pulo; contas em `js/retaregras.js`)
- `node testes/t_parimpar.js` (Par ou ímpar: formar pares tocando, pares prontos, só o número; rodada mistura par e ímpar; contas em `js/parimparregras.js`)
- `node testes/t_jornada.js` (Mapa da jornada: 10 ⭐ por casinha, 10 casinhas por trecho, paisagens que recomeçam, capivara que anda até a casinha nova; regras em `js/jornada.js`; a festa do trecho fica em `t_celebracoes`)
- `node testes/t_cuidar.js` (Cuidar da capivara: itens liberados por estrelas sem gastar, vestir/tirar, fruta que a capivara come, roupa no Início e no progresso; regras em `js/cuidar.js`)
- `node testes/t_album.js` (Álbum de figurinhas: uma por habilidade com atividades; ganha no nível mais alto com 4 de 5 de primeira; fica colada mesmo se o nível cair; festa "Figurinha nova!" sem festa atrasada para quem atualizou; regras em `js/album.js`)
- `node testes/t_sequencia.js` (Sequência de dias no Início: últimos 7 dias até hoje, recorde que nunca se perde, frases sem castigo; regras em `js/sequencia.js`)
