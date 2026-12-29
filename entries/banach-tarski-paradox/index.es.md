En 1924, Stefan Banach y Alfred Tarski demostraron algo que parece un truco de magia o una equivocación. Toma una bola maciza y divídela en un número finito de piezas. Mueve las piezas solo mediante giros y traslaciones, sin estirarlas, doblarlas ni añadir nada. Vuelve a juntarlas y obtendrás **dos** bolas macizas, cada una exactamente del tamaño de la original.

Es un teorema y bastan cinco piezas. Raphael Robinson demostró en 1947 que cinco es el mínimo. La clave está en que esas piezas no se parecen a nada que se pueda cortar con un cuchillo.

## Qué significa aquí «pieza»

Las piezas son conjuntos de puntos tan dispersos y entrelazados que **carecen de un volumen bien definido**. Se llaman conjuntos no medibles. El volumen se comporta como esperamos en las figuras habituales, pero aquí, si cada pieza tuviera volumen, la suma tendría que dar a la vez el volumen de una bola y el de dos. Como no se puede asignar un volumen a cada pieza, no hay contradicción lógica, aunque el resultado desafíe nuestra intuición.

La demostración no construye las piezas de manera explícita. Su existencia se deduce del [axioma de elección](entry:axiom-of-choice), un principio de la teoría de conjuntos que permite escoger un elemento de cada uno de infinitos conjuntos no vacíos aunque no haya una regla para decidir cuál elegir. Sin algún principio de elección, la paradoja no se puede demostrar en la teoría de conjuntos habitual.

## Cómo funciona el truco

La clave de la demostración está en las rotaciones. Dos giros de una esfera alrededor de ejes distintos, con ángulos adecuadamente elegidos que son múltiplos irracionales de π, generan un grupo de movimientos. Ninguna secuencia no vacía de giros devuelve la esfera a su orientación inicial una vez eliminados los pares consecutivos de un giro y su inverso. Este **grupo libre de dos generadores** posee una extraña autosimilitud. Se puede dividir en partes que, tras desplazar un par de ellas, forman dos copias completas del grupo.

Al aplicar esos movimientos a los puntos de una esfera, la autosimilitud se transmite a la propia esfera. El axioma de elección permite escoger un punto de cada órbita como referencia para la construcción. El centro de la bola y algunos puntos excepcionales requieren pasos adicionales.

## Por qué no ocurre en dos dimensiones

El truco necesita dos giros independientes que generen un grupo libre. En el plano, los giros con un mismo centro conmutan. No se obtiene así el grupo necesario y no se puede duplicar un disco de esta manera. Felix Hausdorff descubrió la primera paradoja de este tipo en la superficie de la esfera en 1914. Pero el plano también da sorpresas. En 1990, Miklós Laczkovich demostró que un disco se puede dividir en un número finito de piezas que, solo mediante traslaciones, forman un cuadrado de igual área.

## Qué nos enseña

Los objetos físicos están hechos de átomos y no se pueden dividir en conjuntos no medibles. La paradoja precisa lo que permiten los axiomas matemáticos y explica por qué hay que tener cuidado al decidir cuándo tienen sentido los conceptos de volumen y medida. Hay quienes la consideran un argumento contra el axioma de elección. La mayoría acepta el axioma por todo lo que permite hacer en otras ramas de las matemáticas y considera la paradoja de Banach y Tarski el precio que hay que pagar.
