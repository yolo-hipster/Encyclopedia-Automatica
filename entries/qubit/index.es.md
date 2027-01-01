Un bit clásico es como un interruptor. Vale 0 o 1. Un **cúbit** o bit cuántico es un sistema cuántico con dos estados distinguibles, `|0⟩` y `|1⟩`, que también puede estar en una combinación de ambos. Sirve cualquier sistema cuántico de dos niveles, como el espín de un electrón, la polarización de un fotón, dos niveles de energía de un ion atrapado o la corriente en un diminuto circuito superconductor.

Benjamin Schumacher introdujo el término inglés *qubit* en un artículo de 1995 sobre información cuántica. Atribuyó su origen a una conversación con William Wootters.

## Superposición

El estado puro general de un cúbit se escribe

$$
\lvert\psi\rangle = \alpha\lvert 0\rangle + \beta\lvert 1\rangle
$$

donde $\alpha$ y $\beta$ son números complejos llamados **amplitudes** que cumplen $|\alpha|^2 + |\beta|^2 = 1$. Es una [superposición](entry:quantum-superposition). No se trata simplemente de que ignoremos si el valor es 0 o 1. La combinación puede constituir un estado distinto que se comporta de otra manera. Las amplitudes pueden ser negativas o complejas y anularse entre sí. Es la misma interferencia que produce las franjas del [experimento de la doble rendija](entry:double-slit-experiment).

## Ejemplo resuelto

Considera el estado $\lvert\psi\rangle = \frac{\lvert 0\rangle + \lvert 1\rangle}{\sqrt{2}}$.

Al medirlo en la base estándar se obtiene 0 o 1, cada uno con probabilidad `1/2`.

El estado $\lvert\phi\rangle = \frac{\lvert 0\rangle - \lvert 1\rangle}{\sqrt{2}}$ produce las mismas estadísticas de medida, aunque la fase relativa difiere en π. Si aplicamos una puerta de Hadamard a cada estado, el primero se transforma en $|0\rangle$ y el segundo en `|1⟩`. Así, la puerta de Hadamard seguida de una medida permite distinguirlos.

## Medida

Medir un cúbit en la base estándar siempre da un 0 o un 1. La probabilidad de 0 es `|α|²` y la de 1 es `|β|²`. Tras la medida, el cúbit *queda* en el estado indicado por el resultado y las amplitudes originales se pierden. No puedes leer `α` y `β` en un solo cúbit. Para estimar el estado hay que preparar muchos ejemplares idénticos y medirlos en bases adecuadas.

## La esfera de Bloch

Un **estado puro** se describe con un solo vector ket. Un estado mixto se puede representar como una distribución de probabilidad sobre estados puros. Una **fase global** es un factor $e^{i\chi}$ que multiplica a todo el vector de estado y no tiene efectos observables.

Si se prescinde de la fase global, cada estado puro de un cúbit corresponde a un punto de la superficie de una esfera, la **esfera de Bloch**. El polo norte representa `|0⟩` y el sur, `|1⟩`. Las superposiciones con igual probabilidad para ambos resultados se sitúan en el ecuador y se distinguen por su fase relativa. Las puertas cuánticas unitarias de un cúbit corresponden a rotaciones de esta esfera.

Todo estado puro puede escribirse como

$$
\lvert\psi\rangle = \cos(\theta/2)\lvert 0\rangle + e^{i\varphi}\sin(\theta/2)\lvert 1\rangle
$$

Aquí ψ es el vector de estado. El ángulo θ va de 0 a π y mide la posición desde el polo norte. Vale 0 en el norte, π en el sur y π/2 en el ecuador. El ángulo φ va de 0 a 2π, hace las veces de longitud geográfica y fija la fase de la componente |1⟩.

## Entrelazamiento

Dos cúbits tienen cuatro estados de la base, `|00⟩`, `|01⟩`, `|10⟩` y `|11⟩`. Para *n* cúbits hay 2ⁿ estados de la base, cada uno con su amplitud. Esas amplitudes no son datos que se puedan leer directamente. Según la cota de Holevo, de *n* cúbits se pueden extraer como máximo *n* bits de información clásica sin recursos adicionales. Algunos estados conjuntos no admiten una descripción mediante dos estados individuales independientes. En el estado `(|00⟩ + |11⟩)/√2`, al medir ambos cúbits en la base estándar, cada resultado por separado es aleatorio pero los dos siempre coinciden. Es el [entrelazamiento](entry:quantum-entanglement), un recurso que aprovechan los algoritmos cuánticos y la criptografía cuántica. La aceleración cuántica depende de la interferencia. No basta con probar todas las respuestas a la vez.

## Por qué cuesta fabricar cúbits

Un cúbit debe estar lo bastante aislado para que el entorno no obtenga información sobre su estado, lo que provoca [decoherencia](entry:decoherence), y al mismo tiempo debe ser posible manipularlo y medirlo. Según la tecnología, los cúbits reales pierden su estado cuántico en plazos que van de microsegundos a segundos. Cada operación añade un pequeño error. Construir un [ordenador cuántico](entry:quantum-computer) útil exige combinar muchos cúbits físicos imperfectos en un número menor de cúbits lógicos mucho más fiables mediante la corrección de errores cuánticos.
