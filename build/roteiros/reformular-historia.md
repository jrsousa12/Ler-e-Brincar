# Roteiro para o Gemini reescrever as histórias em parágrafos

Como usar: `node build/reformular.js pedir` preenche este roteiro com as histórias atuais e as perguntas
(um arquivo por lote em `build/pedidos/reformular/`). O dono cola no Gemini, que devolve a resposta em .zip;
salvar o .zip ao lado, com o nome que o motor indicar. Depois: `node build/reformular.js gravar`.

---- INÍCIO ----

Você vai REESCREVER [QUANTIDADE] histórias curtas de um app de leitura para uma criança de 8 anos
(2º e 3º ano do Ensino Fundamental, BNCC), em português do Brasil.

Hoje cada história tem só 5 ou 6 frases soltas. Quero cada uma AMPLIADA e organizada em PARÁGRAFOS,
contando a MESMA história, com os MESMOS personagens, nomes, lugares, objetos e acontecimentos.

## O mais importante: as perguntas não mudam

Cada história já tem 3 perguntas, que vão continuar no app exatamente como estão. Por isso:
- Toda informação que responde a uma pergunta continua no texto novo, com as MESMAS palavras da resposta certa.
- Quando a explicação cita um trecho entre aspas, esse trecho aparece igual no texto novo.
- As respostas erradas continuam erradas: não acrescente nada que as torne verdadeiras.
- A pergunta marcada [pista] continua sendo descoberta pelo texto, mas a resposta NÃO fica escrita com todas as letras.
- Você pode acrescentar detalhes, falas curtas e sentimentos, desde que nada disso contradiga as perguntas.

## Tamanho (depende do nível de cada história, indicado no título dela)

[REGRAS_NIVEL]

- Frases simples, em ordem direta, com palavras do dia a dia de uma criança.
- Nada assustador ou triste demais; final tranquilo.
- Não use o caractere "|" nem comece linha com "=" dentro do texto.

## Formato da resposta

Responda SOMENTE no formato abaixo, sem texto antes ou depois, sem negrito, sem títulos e sem as perguntas.
Cada história começa com a linha "= " seguida do código dela; depois, um parágrafo por linha:

= historia-00
Primeiro parágrafo, com duas ou três frases.
Segundo parágrafo, com duas ou três frases.
Terceiro parágrafo, com duas ou três frases.

## Entrega em arquivo .zip

Gere um arquivo de texto chamado [ARQUIVO].txt com a resposta no formato acima e me entregue
compactado num arquivo .zip chamado [ARQUIVO].zip, para download.

## As histórias como estão hoje

[HISTORIAS]

---- FIM ----
