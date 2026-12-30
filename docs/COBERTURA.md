# Cobertura dos testes (gerado por `node build/cobertura.js --relatorio`)

Linhas de código (sem comentários nem chaves soltas) que algum teste executa de verdade, medido pelo V8 durante `node build/tudo.js` completo. **Caminho sem teste** = trecho no meio de uma linha que nunca rodou (o outro lado de um "se", um `|| padrão` nunca usado, um `catch` que nunca pegou erro). **Não editar à mão.**

| Pasta | Arquivos | Linhas de código | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |
|---|--:|--:|--:|--:|--:|
| build (motores) | 69 | 4200 | 0 | 100% | 0 |
| js | 69 | 3320 | 0 | 100% | 0 |
| js/moldes | 41 | 1426 | 0 | 100% | 0 |
| js/telas | 37 | 1071 | 0 | 100% | 0 |
| **Total** | 216 | 10017 | 0 | **100%** | **0** |

## Arquivos com mais linhas e caminhos sem teste (até 40)

| Arquivo | Linhas | Linhas sem teste | Cobertura de linhas | Caminhos sem teste |
|---|--:|--:|--:|--:|


Limite: um "se" sem "senão" que nos testes sempre deu verdadeiro não aparece (o V8 não marca esse lado). Ver as linhas e os caminhos de um arquivo: `node build/cobertura.js --arquivo js/x.js`.
