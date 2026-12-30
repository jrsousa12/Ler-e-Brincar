# Cobertura dos testes (gerado por `node build/cobertura.js --relatorio`)

Linhas de código (sem comentários nem chaves soltas) que algum teste executa de verdade, medido pelo V8 durante `node build/tudo.js` completo. **Caminho sem teste** = trecho no meio de uma linha que nunca rodou (o outro lado de um "se", um `|| padrão` nunca usado, um `catch` que nunca pegou erro). **Não editar à mão.**

| Pasta | Arquivos | Linhas de código | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |
|---|--:|--:|--:|--:|--:|
| build (motores) | 69 | 4192 | 0 | 100% | 240 |
| js | 69 | 3320 | 0 | 100% | 0 |
| js/moldes | 41 | 1426 | 0 | 100% | 0 |
| js/telas | 37 | 1071 | 0 | 100% | 0 |
| **Total** | 216 | 10009 | 0 | **100%** | **240** |

## Arquivos com mais linhas e caminhos sem teste (até 40)

| Arquivo | Linhas | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |
|---|--:|--:|--:|--:|
| build/capturas.js | 56 | 0 | 100% | 10 |
| build/nova-brincadeira.js | 80 | 0 | 100% | 10 |
| build/ajustar-historia.js | 68 | 0 | 100% | 9 |
| build/ajustar-mat-regras.js | 71 | 0 | 100% | 9 |
| build/ajustar-mat.js | 74 | 0 | 100% | 8 |
| build/biblioteca.js | 56 | 0 | 100% | 8 |
| build/colorir.js | 81 | 0 | 100% | 8 |
| build/gerar-silabas.js | 74 | 0 | 100% | 8 |
| build/reformular.js | 70 | 0 | 100% | 8 |
| build/ampliar-dados.js | 51 | 0 | 100% | 7 |
| build/ampliar.js | 151 | 0 | 100% | 7 |
| build/figuras-mat.js | 46 | 0 | 100% | 7 |
| build/item.js | 90 | 0 | 100% | 7 |
| build/pedir.js | 94 | 0 | 100% | 7 |
| build/gerar-mat.js | 91 | 0 | 100% | 6 |
| build/importar-zip.js | 44 | 0 | 100% | 6 |
| build/telas-certas.js | 78 | 0 | 100% | 6 |
| build/varrer-limpar.js | 57 | 0 | 100% | 6 |
| build/aprender.js | 56 | 0 | 100% | 5 |
| build/fotos-rodada.js | 60 | 0 | 100% | 5 |
| build/importar-zip-regras.js | 58 | 0 | 100% | 5 |
| build/pedido.js | 69 | 0 | 100% | 5 |
| build/ajustar-comum.js | 24 | 0 | 100% | 4 |
| build/ajustar-regras.js | 51 | 0 | 100% | 4 |
| build/antes-depois.js | 75 | 0 | 100% | 4 |
| build/arquivo-unico.js | 28 | 0 | 100% | 4 |
| build/capturas-telas.js | 55 | 0 | 100% | 4 |
| build/catalogo.js | 64 | 0 | 100% | 4 |
| build/cobertura.js | 67 | 0 | 100% | 4 |
| build/reformular-regras.js | 45 | 0 | 100% | 4 |
| build/varrer-regras.js | 94 | 0 | 100% | 4 |
| build/vetorizar.js | 90 | 0 | 100% | 4 |
| build/antes-depois-pagina.js | 41 | 0 | 100% | 3 |
| build/cobertura-gancho.js | 81 | 0 | 100% | 3 |
| build/desenho.js | 42 | 0 | 100% | 3 |
| build/figuras-lp.js | 38 | 0 | 100% | 3 |
| build/importar-comum.js | 25 | 0 | 100% | 3 |
| build/svg-ui.js | 75 | 0 | 100% | 3 |
| build/tudo.js | 98 | 0 | 100% | 3 |
| build/ajustar-enunciado.js | 85 | 0 | 100% | 2 |

Limite: um "se" sem "senão" que nos testes sempre deu verdadeiro não aparece (o V8 não marca esse lado). Ver as linhas e os caminhos de um arquivo: `node build/cobertura.js --arquivo js/x.js`.
