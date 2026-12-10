# Mapa da fusão com o "Estude com a Clau" (Projeto-5-ano)

> **Situação**: fusão **adiada pelo dono (09/12)**; não sugerir até ele pedir. Este arquivo só guarda o mapa, para o dia em que for feita.
> Atualizar quando algo daqui mudar (conteúdo, brincadeira nova, progresso).

## 1. Os dois apps hoje

| | Ler & Brincar (este) | Estude com a Clau |
|---|---|---|
| Público | 1 criança, 2º/3º ano | 2 alunas, 5º ano + painel do professor |
| Código | Vue 3 + Dexie, scripts comuns (`LB.*`) | JavaScript puro, módulos ES (`import`) |
| Progresso | IndexedDB (`js/banco.js`) + reserva no localStorage | localStorage, chave `clau-v1` (`app-aluna/js/estado.js`) |
| Conteúdo | um item por linha (`conteudo/lp.js`, `mat.js`) | um JSON por assunto (`app-aluna/conteudo/<materia>/<id>.json`) |
| Mascote | capivara (`js/capivara.js`) | Clau, a corujinha (`js/clau.js`) |
| Claro/escuro | classe `html.escuro` (Ajustes) | atributo `html[data-tema]` (Perfil → Tema) |
| Elo comum | **código BNCC em cada questão** | **código BNCC em cada questão** |

## 2. Conteúdo (pronto para exportar)

- Motor: `node build/exportar-clau.js` (resumo) · `--gravar` (JSONs em `build/previas/exportar-clau/`) · `--clau <pasta>` (confere com o validador de lá). Teste `t_exportar_clau`.
- Um assunto por habilidade BNCC (`lb-ef02ma05`); acima de 60 questões vira partes (`-1`, `-2`). Hoje: 49 assuntos, 1901 questões, 0 erro de formato.

| Aqui | Lá | Observação |
|---|---|---|
| `habilidadeBNCC` | `habilidade` | igual |
| `nivel` 1-3 | `nivel` 1-3 | igual |
| `tipo: multipla` | `multipla` | |
| `tipo: operacao` | `multipla` | alternativas viram texto |
| `tipo: completar` | `lacuna` | enunciado com `___` |
| `opcoes` + `correta` (posição ou valor, regra em `js/respostas.js`) | `alternativas` (a 1ª é a certa) | o motor põe a certa em 1º |
| `explicacao` | `explicacao` | igual |
| `apoioVisual` | (não existe) | vai junto; lá precisa de tela que mostre |
| (não existe) | `porque` (frase para cada errada), `dica` | **falta nas 1901** |
| (não existe) | textos de estudo do assunto: `clau`, `objetivos`, `cartoes`, `fiqueDeOlho`, `palavrasChave`, `resumao` | **falta nos 49** |
| `id` (`lp-037`) | `<assunto>-q01` | o id daqui fica em `origem` |

- Ficam de fora do exportador (lá não há formato igual): histórias (`conteudo/historias.js`), sílabas, ordem dos fatos, desenhos de colorir.

## 3. Progresso da criança

- A cópia de segurança (`js/backup.js`) leva `resumoBNCC`: por código, `respostas`, `primeiras`, `acertosPrimeira`, `nivel`.
- Lá o progresso por habilidade é `estado.habilidades[codigo] = { acertos, erros }` (`js/motor/revisao.js`): dá para converter (`acertos ≈ acertosPrimeira`, `erros ≈ primeiras − acertosPrimeira`).
- Estrelas, selos e missões não têm par direto (lá: estrelas, medalhas, troféus, álbum).

## 4. Brincadeiras parecidas

| Aqui | Lá |
|---|---|
| Memória (`js/telas/memoria.js`) | Jogo da Memória (`telas/memoria.js`) |
| Mercadinho (`mercadoregras.js`) | Mercadinho (`telas/mercadinho.js`) |
| Monte a Palavra (`silabas`) | Monte a palavra (`telas/monte-palavra.js`) |
| Ordem dos Fatos (`ordemregras.js`) | Ordem (`telas/ordem.js`) |
| Colorir (`conteudo/colorir.js`) | Colorir (`telas/colorir.js`) |
| Régua (`reguaregras.js`) | Medidas / balança (`telas/medidas*.js`) |
| Caderno de erros (`js/caderno.js`) | Revisão espaçada (`js/motor/revisao.js`) |
| Missão do dia (`js/missao.js`) | Missão (`js/motor/missao.js`) |
| Só aqui: histórias, Som e Figura, Trem, Pacotes, Relógio, Formas, Gráfico, Ditado, Letra que falta | Só lá: simulado, cartões, desafio contra o relógio, chefão, ligar, classificar, etc. |

## 5. Código que já serve nos dois (sem Vue, sem tela)

- Puras (só funções, levam-se como estão, trocando `LB.x = ...` por `export`): `respostas`, `sorteio`, `nivel`, `caderno`, `backup`, `nomeshab`, `evolucao`, todos os `*regras.js` (trem, mercado, ordem, pacote, ditado, letrafalta, formas, gráfico, relógio, régua) e os `*desenho.js`.
- Mascote em SVG feito pelo código: `capivara*.js`, `mascote.js` (também sem Vue).
- Presas ao Vue (refazer na fusão): `js/telas/*`, `js/moldes/*`, `missao.js`, `pergunta.js`, `rodada.js`, `voltar.js`, `app.js`.
- Regra para coisa nova: lógica num arquivo `*regras.js` puro e só a tela no Vue.

## 6. Visual (tema Clau já igual)

| Aqui (`css/base.css` + `tema-clau.css`) | Lá (`app-aluna/css`) |
|---|---|
| `--cor-fundo` #FBF6EC | `--fundo` #fbf6ec |
| `--cor-card` #fff | `--papel` #ffffff |
| `--cor-primaria` #2C3B6E | `--noite` #2c3b6e |
| `--cor-ler` (Português, roxo) | `--portugues` #7a5cc0 |
| `--cor-brincar` (Matemática, azul) | `--matematica` #2f80d1 |
| `--cor-borda` | `--linha` |
| `--font-family` (Nunito) | `--fonte` (Nunito) |
| `--radius` 18px | `--raio` |

- Não renomear agora: na fusão, um dos dois lados muda de uma vez (troca em lote com motor).

## 7. Decisões em aberto (do dono, na hora da fusão)

- Mascote: capivara, Clau ou um por série.
- Base do app unido: a de lá (JS puro), a daqui (Vue) ou nova.
- Um app com escolha de criança/série, ou dois apps com o mesmo visual e o mesmo progresso.
- Quem escreve o `porque` e os textos de estudo das 1901 questões (pedir à outra IA, por tema).
