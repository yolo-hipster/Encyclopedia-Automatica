Na frase *“A taça não coube na mala porque ela era grande demais”*, o contexto indica que *ela* se refere à taça. Ao ler a frase, voltamos às palavras anteriores e damos mais peso às que ajudam a interpretar o pronome. Um mecanismo de atenção permite que uma rede neural faça algo parecido.

## O problema que a atenção resolveu

Os primeiros sistemas de tradução neural usavam uma [rede neural recorrente](entry:recurrent-neural-network) para ler a frase inteira e representá-la em um único vetor de tamanho fixo. A tradução era gerada a partir desse vetor. Em frases longas, essa representação podia perder detalhes importantes.

Em 2014, Dzmitry Bahdanau, Kyunghyun Cho e Yoshua Bengio propuseram que o decodificador, a parte do sistema que gera a tradução, consultasse todas as posições da frase de origem a cada passo e aprendesse a dar um peso a cada uma. Nos experimentos, a qualidade da tradução melhorou em frases longas. Os pesos também mostraram quais trechos da frase de origem correspondiam a palavras da tradução.

## Como funciona

Cada palavra é representada por um [embedding](entry:embedding), uma lista de números. Na atenção por produto escalar, a rede obtém três vetores a partir dessa representação:

- uma **consulta** (*query*), que representa a informação procurada por essa palavra
- uma **chave** (*key*), que indica quando essa palavra pode ser relevante para outras
- um **valor** (*value*), que contém a informação a ser compartilhada

Para atualizar a representação de uma palavra, a atenção compara sua consulta com cada chave por meio de um produto escalar. A função *softmax* transforma as pontuações em pesos cuja soma é um. O resultado é a média ponderada dos valores:

```
Attention(Q, K, V) = softmax(Q Kᵀ / √d) V
```

`Q`, `K` e `V` reúnem consultas, chaves e valores, respectivamente. `Kᵀ` é a transposta de `K`, ou seja, suas linhas e colunas trocam de lugar. A divisão por `√d`, a raiz quadrada do tamanho dos vetores de consulta e chave, reduz a escala das pontuações. Isso diminui o risco de a *softmax* se tornar pouco sensível a variações nas pontuações durante o treinamento.

## Atenção é tudo de que se precisa

Em 2017, uma equipe do Google apresentou o [transformer](entry:transformer), uma arquitetura que usa atenção para relacionar posições sem recorrer a camadas recorrentes. Isso permite processar várias posições em paralelo durante o treinamento. Nos testes de tradução apresentados pela equipe, o modelo obteve resultados melhores e treinou em menos tempo que as alternativas comparadas. Quando os elementos de uma sequência consultam a própria sequência, temos a [autoatenção](entry:self-attention). Vários cálculos de atenção em paralelo podem se concentrar em relações diferentes. Essa técnica se chama atenção de múltiplas cabeças.

Camadas de transformer são a base de muitos [grandes modelos de linguagem](entry:large-language-model).

## Limites

Na atenção padrão, cada posição é comparada com todas as outras. O custo dessas comparações cresce com o quadrado do comprimento da sequência. Por isso, há pesquisas sobre formas de reduzir o custo de processar contextos longos. Os pesos mostram como os valores foram combinados, mas ainda se discute até que ponto eles explicam uma previsão do modelo.
