# Cobertura dos testes (gerado por `node build/cobertura.js --relatorio`)

Linhas de código (sem comentários nem chaves soltas) que algum teste executa de verdade, medido pelo V8 durante `node build/tudo.js` completo. **Não editar à mão.**

| Pasta | Arquivos | Linhas de código | Sem teste | Cobertura |
|---|--:|--:|--:|--:|
| build (motores) | 67 | 3856 | 667 | 83% |
| js | 69 | 3372 | 106 | 97% |
| js/moldes | 41 | 1428 | 0 | 100% |
| js/telas | 37 | 1072 | 120 | 89% |
| **Total** | 214 | 9728 | 893 | **91%** |

## Arquivos com mais linhas sem teste (até 40)

| Arquivo | Linhas | Sem teste | Cobertura |
|---|--:|--:|--:|
| build/antes-depois.js | 126 | 126 | 0% |
| build/nova-brincadeira.js | 80 | 80 | 0% |
| build/vetorizar.js | 73 | 73 | 0% |
| build/capturas.js | 56 | 56 | 0% |
| build/antes-depois-pagina.js | 41 | 41 | 0% |
| build/tudo.js | 77 | 40 | 48% |
| build/exportar-clau.js | 87 | 31 | 64% |
| build/arquivo-unico.js | 28 | 28 | 0% |
| build/icones.js | 25 | 25 | 0% |
| build/cobertura-cli.js | 78 | 24 | 69% |
| js/telas/colorir.js | 73 | 24 | 67% |
| build/biblioteca.js | 56 | 20 | 64% |
| build/listas-regras.js | 104 | 19 | 82% |
| js/reguadesenho.js | 85 | 19 | 78% |
| js/telas/ajustes.js | 68 | 19 | 72% |
| js/telas/aparelho.js | 39 | 18 | 54% |
| js/ondeparou.js | 39 | 17 | 56% |
| js/telas/backup.js | 35 | 17 | 51% |
| js/telas/historias.js | 63 | 17 | 73% |
| build/desenho.js | 42 | 15 | 64% |
| build/importar-zip.js | 44 | 15 | 66% |
| js/registrar-sw.js | 16 | 14 | 13% |
| build/apagar-item.js | 12 | 12 | 0% |
| build/figuras-lp.js | 38 | 12 | 68% |
| js/telas/responsavel.js | 67 | 11 | 84% |
| js/figuras-moldes.js | 150 | 10 | 93% |
| js/impressao.js | 29 | 10 | 66% |
| build/vetorizar-tracar.js | 79 | 9 | 89% |
| build/bncc.js | 62 | 7 | 89% |
| build/listas.js | 75 | 7 | 91% |
| js/icones.js | 123 | 6 | 95% |
| build/ampliar.js | 151 | 5 | 97% |
| build/colorir.js | 81 | 5 | 94% |
| js/svg-defs.js | 86 | 5 | 94% |
| js/telas/album.js | 17 | 5 | 71% |
| js/telas/frase.js | 36 | 5 | 86% |
| build/aprender.js | 56 | 4 | 93% |
| js/app.js | 149 | 4 | 97% |
| js/missao.js | 111 | 4 | 96% |
| js/telas/mercado.js | 60 | 4 | 93% |

Ver as linhas de um arquivo: `node build/cobertura.js --arquivo js/x.js`.
