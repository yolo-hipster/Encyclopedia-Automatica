Una neurona de una red neuronal hace dos cosas. Suma sus entradas después de multiplicar cada una por su peso y aplica una función fija a esa suma antes de transmitir el resultado. Esa función fija es la **función de activación**, también llamada no linealidad. Parece un detalle menor, pero sin ella una red de cien capas no puede hacer más que una de una sola capa. La función elegida influye en si la red aprende y en la rapidez con que lo hace.

## Qué hace

Para una [neurona artificial](entry:artificial-neuron) con entradas $x_1, \dots, x_n$, pesos $w_1, \dots, w_n$ y un sesgo $b$ (una constante que desplaza la suma), la salida es

$$a = \varphi(z), \qquad z = w_1 x_1 + \dots + w_n x_n + b,$$

donde $z$ es la suma ponderada y $\varphi$ es la función de activación. Una capa aplica la misma $\varphi$ a cada una de sus neuronas. El [perceptrón](entry:perceptron) responde sí o no según si la suma supera un umbral, lo que produce un salto brusco. La mayoría de las redes modernas usan funciones suaves o lineales por tramos, por las razones que se explican más adelante.

```mermaid
flowchart LR
  A["Entradas x"] --> B["Suma ponderada z = w·x + b"]
  B --> C["Función de activación φ"]
  C --> D["Salida a, que pasa a la capa siguiente"]
```

## Por qué hace falta una función no lineal

Al pasar la salida de una capa lineal a otra, se obtiene otra capa lineal. Si la primera calcula $W_1 x$ y la segunda aplica $W_2$ al resultado, ambas juntas calculan $(W_2 W_1)\,x$ mediante una sola matriz. Apilar más capas no aporta nada. La función de activación evita esta reducción cuando es no lineal, porque su efecto no puede incorporarse a una sola matriz.

Un ejemplo sencillo muestra la diferencia. La función XOR devuelve 1 cuando exactamente una de las dos entradas $x_1, x_2 \in \{0, 1\}$ vale 1. Un modelo lineal $a x_1 + b x_2 + c$ necesitaría $c = 0$, $a + c = 1$, $b + c = 1$ y $a + b + c = 0$. Esto es imposible, porque las tres primeras igualdades obligan a que $a + b + c = 2$. Con la función $\max(0, z)$, que se describe más adelante, bastan dos neuronas ocultas. Si $h_1 = \max(0, x_1 + x_2)$ y $h_2 = \max(0, x_1 + x_2 - 1)$, la salida es $h_1 - 2h_2$. Las cuatro entradas $(0,0)$, $(1,0)$, $(0,1)$ y $(1,1)$ dan 0, 1, 1 y 0.

En la demostración de arriba, una activación lineal solo dibuja una recta por muchas neuronas ocultas que tenga la red. Con ReLU, cada neurona puede añadir un cambio de pendiente. El [teorema de aproximación universal](entry:universal-approximation-theorem) muestra lo que permite una sola función no lineal. Cybenko (1989) demostró que una red con una capa oculta y una activación continua en forma de S que se estabiliza en ambos extremos puede aproximar cualquier función continua en una caja acotada con la precisión que se quiera. Leshno y colaboradores (1993) ampliaron este resultado. Para las activaciones localmente acotadas y continuas a trozos que estudiaron, su teorema establece que una red con una capa oculta y sesgos puede aproximar funciones continuas en conjuntos compactos con la precisión que se quiera si y solo si la activación no coincide casi en todas partes con un polinomio. Estos teoremas dicen que existen pesos adecuados. No indican cuántas neuronas hacen falta ni garantizan que el entrenamiento encuentre esos pesos.

## Funciones habituales

- **[Sigmoide](entry:sigmoid-function)** (función logística), $\sigma(z) = 1/(1 + e^{-z})$. Comprime cualquier entrada al intervalo entre 0 y 1.
- **Tanh**, la tangente hiperbólica, comprime las entradas al intervalo entre $-1$ y 1 y está centrada en cero.
- **[ReLU](entry:relu)** (unidad lineal rectificada), $\max(0, z)$. Devuelve cero para las entradas negativas y deja pasar las positivas sin modificarlas. Es fácil de calcular y produce muchos ceros exactos, una propiedad llamada esparsidad (Glorot et al., 2011).
- **Leaky ReLU**. Se parece a ReLU, pero multiplica las entradas negativas por una pendiente pequeña en lugar de anularlas. Maas y colaboradores (2013) usaron una pendiente de 0.01.
- **GELU**, $z\,\Phi(z)$, donde $\Phi$ es la función de distribución acumulada de la normal estándar. En vez de dejar pasar la entrada según su signo, como hace ReLU, la multiplica por la probabilidad de que un valor de una normal estándar sea menor que ella (Hendrycks y Gimpel, 2016). La usa [BERT](entry:bert), un modelo de lenguaje basado en el [Transformer](entry:transformer) (Devlin et al., 2018).
- **Swish**, $z\,\sigma(\beta z)$, se encontró mediante una búsqueda automatizada entre muchas fórmulas candidatas (Ramachandran et al., 2017).

Las capas de salida suelen usar una función distinta, elegida según la forma de la respuesta. Por ejemplo, se usa una sigmoide para obtener una sola probabilidad o [softmax](entry:softmax) para obtener una probabilidad por cada clase.

## Por qué la elección afecta al entrenamiento

Las redes aprenden mediante [descenso del gradiente](entry:gradient-descent) y calculan el gradiente por [retropropagación](entry:backpropagation). La señal de error retrocede por las capas y en cada paso se multiplica por la pendiente de la función de activación de la capa. Por eso Rumelhart, Hinton y Williams (1986) usaron una activación con derivada. Un umbral abrupto tiene pendiente cero casi en todas partes, así que no dejaría pasar la señal de error.

La pendiente de la sigmoide es $\sigma(z)\,(1 - \sigma(z))$. Alcanza su máximo de 0.25 cuando $z = 0$ y baja a aproximadamente 0.0066 cuando $z = 5$. En diez capas con sigmoide, el efecto de las activaciones por sí solas multiplica la señal de error por un factor de como máximo $0.25^{10}$, aproximadamente una millonésima, antes de tener en cuenta los pesos. Esta reducción es el [problema del desvanecimiento del gradiente](entry:vanishing-gradient-problem). Glorot y Bengio (2010) observaron que la sigmoide logística era poco adecuada para redes profundas inicializadas con pesos aleatorios, en parte porque su salida media puede llevar a la última capa oculta a la saturación, donde la curva es plana.

La pendiente de ReLU es 1 para las entradas positivas, por lo que la señal pasa sin reducirse. En un experimento, Krizhevsky, Sutskever y Hinton (2012) entrenaron una red convolucional de cuatro capas con el conjunto de imágenes CIFAR-10. Con ReLU, la red alcanzó un 25 % de error de entrenamiento seis veces más rápido que con tanh. La [tasa de aprendizaje](entry:learning-rate) se ajustó por separado para cada red. Los autores señalan que la magnitud de este efecto depende de la arquitectura. ReLU tiene un inconveniente. Si una neurona recibe una entrada negativa en todos los ejemplos de entrenamiento, su salida es cero y no recibe señal de error, de modo que deja de aprender. Leaky ReLU mantiene una señal pequeña para estas neuronas.

## Límites e ideas equivocadas

Ninguna función de activación es la mejor en todos los casos. En una tarea de reconocimiento del habla, Maas y colaboradores obtuvieron resultados casi idénticos con Leaky ReLU y ReLU, y ambas superaron a tanh. Las mejoras observadas con funciones más recientes son modestas y dependen de la tarea. Al sustituir ReLU por Swish, la exactitud top-1 en ImageNet aumentó un 0.9 % en una red y un 0.6 % en otra (Ramachandran et al., 2017).

ReLU no es derivable en cero. Aun así, Glorot y colaboradores (2011) observaron que las redes con rectificadores igualaban o superaban a las redes con tanh.

La función de activación y la [función de pérdida](entry:loss-function) cumplen propósitos distintos. La función de pérdida evalúa las respuestas finales de la red. En los modelos habituales, se fija de antemano la función de activación y el entrenamiento ajusta los pesos.
