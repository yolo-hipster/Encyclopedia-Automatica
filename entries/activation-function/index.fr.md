Un neurone d’un réseau neuronal effectue deux opérations. Il multiplie chaque entrée par un poids, additionne les produits, puis applique une fonction fixe à cette somme avant de transmettre le résultat. Cette fonction est la **fonction d’activation**, parfois appelée simplement non-linéarité. Ce détail change à la fois ce que le réseau peut représenter et la façon dont il apprend. Sans non-linéarité, un réseau de cent couches ne peut pas faire davantage qu’un réseau à une seule couche.

## Rôle de la fonction d’activation

Pour un [neurone artificiel](entry:artificial-neuron) dont les entrées sont $x_1, \dots, x_n$, les poids $w_1, \dots, w_n$ et le biais $b$ (une constante qui décale la somme), la sortie s’écrit

$$a = \varphi(z), \qquad z = w_1 x_1 + \dots + w_n x_n + b,$$

où $z$ est la somme pondérée et $\varphi$ la fonction d’activation. Une couche applique la même fonction $\varphi$ à chacun de ses neurones. Le [perceptron](entry:perceptron) répond oui ou non selon que la somme dépasse ou non un seuil, avec un saut brutal au seuil. La plupart des réseaux modernes utilisent des fonctions lisses ou linéaires par morceaux, pour les raisons expliquées plus loin.

```mermaid
flowchart LR
  A["Entrées x"] --> B["Somme pondérée z = w·x + b"]
  B --> C["Fonction d’activation φ"]
  C --> D["Sortie a, transmise à la couche suivante"]
```

## Pourquoi une non-linéarité est nécessaire

En faisant passer la sortie d’une couche linéaire dans une autre, on obtient encore une couche linéaire. Si la première calcule $W_1 x$ et que la seconde applique $W_2$ à ce résultat, l’ensemble calcule $(W_2 W_1)\,x$ au moyen d’une seule matrice. Ajouter des couches ne change rien à ce principe. Une fonction d’activation non linéaire empêche cette réduction, car son effet ne peut pas être représenté par une matrice.

Un exemple simple montre la différence. La fonction XOR renvoie 1 quand exactement une des deux entrées $x_1, x_2 \in \{0, 1\}$ vaut 1. Un modèle linéaire $a x_1 + b x_2 + c$ devrait satisfaire $c = 0$, $a + c = 1$, $b + c = 1$ et $a + b + c = 0$. C’est impossible, car les trois premières égalités imposent $a + b + c = 2$. Avec la fonction $\max(0, z)$ décrite plus loin, deux neurones cachés suffisent. En posant $h_1 = \max(0, x_1 + x_2)$ et $h_2 = \max(0, x_1 + x_2 - 1)$, on obtient la sortie $h_1 - 2h_2$. Les quatre entrées $(0,0)$, $(1,0)$, $(0,1)$ et $(1,1)$ donnent respectivement 0, 1, 1 et 0.

Dans la démonstration ci-dessus, une activation linéaire donne toujours une droite, quel que soit le nombre de neurones cachés. Avec ReLU, chaque neurone peut ajouter un changement de pente. Le [théorème d’approximation universelle](entry:universal-approximation-theorem) montre ce que permet une seule non-linéarité. Cybenko (1989) a démontré qu’un réseau à une couche cachée doté d’une activation continue en forme de S, qui tend vers une limite à chaque extrémité, peut approcher toute fonction continue sur un pavé borné avec la précision souhaitée. Leshno et ses collègues (1993) ont étendu ce résultat. Pour les activations localement bornées et continues par morceaux qu’ils étudient, leur théorème établit qu’un réseau à une couche cachée avec des biais peut approcher toute fonction continue sur un compact avec la précision souhaitée si et seulement si l’activation ne coïncide presque partout avec aucun polynôme. Ces théorèmes établissent l’existence de poids adaptés. Ils ne précisent ni combien de neurones sont nécessaires ni si l’entraînement trouvera ces poids.

## Fonctions courantes

- **[Sigmoïde](entry:sigmoid-function)** (fonction logistique), $\sigma(z) = 1/(1 + e^{-z})$. Elle ramène toute entrée à une valeur comprise entre 0 et 1.
- **Tanh**, la tangente hyperbolique, ramène les entrées à des valeurs comprises entre $-1$ et 1 et est centrée sur zéro.
- **[ReLU](entry:relu)** (unité linéaire rectifiée), $\max(0, z)$. Elle renvoie zéro pour les entrées négatives et laisse passer les entrées positives telles quelles. Elle est rapide à calculer et produit de nombreux zéros exacts, une propriété appelée parcimonie (Glorot et al., 2011).
- **Leaky ReLU**. Elle ressemble à ReLU, mais conserve une faible pente du côté négatif au lieu d’annuler les entrées négatives. Maas et ses collègues (2013) ont utilisé une pente de 0,01.
- **GELU**, $z\,\Phi(z)$, où $\Phi$ est la fonction de répartition de la loi normale centrée réduite. Elle multiplie l’entrée par la probabilité qu’une valeur tirée de cette loi lui soit inférieure, là où ReLU se fonde sur le signe de l’entrée (Hendrycks et Gimpel, 2016). [BERT](entry:bert), un modèle de langage fondé sur le [Transformer](entry:transformer), l’utilise (Devlin et al., 2018).
- **Swish**, $z\,\sigma(\beta z)$, est issue d’une recherche automatisée parmi de nombreuses formules candidates (Ramachandran et al., 2017).

Les couches de sortie utilisent souvent une autre fonction, choisie selon la forme du résultat. Une sigmoïde donne une seule probabilité, tandis que [softmax](entry:softmax) donne une probabilité pour chacune de plusieurs classes.

## Pourquoi le choix influe sur l’entraînement

Les réseaux apprennent par [descente de gradient](entry:gradient-descent) et calculent le gradient par [rétropropagation](entry:backpropagation). Le signal d’erreur remonte les couches et se trouve multiplié à chaque étape par la pente de la fonction d’activation de la couche correspondante. C’est pourquoi Rumelhart, Hinton et Williams (1986) ont utilisé une activation qui possède une dérivée. Une fonction à seuil brutal a une pente nulle presque partout, ce qui empêche le signal d’erreur de passer.

La pente de la sigmoïde est $\sigma(z)\,(1 - \sigma(z))$. Elle atteint un maximum de 0,25 quand $z = 0$ et tombe à environ 0,0066 quand $z = 5$. Sur dix couches sigmoïdes, les activations seules multiplient le signal d’erreur par un facteur d’au plus $0.25^{10}$, soit environ un millionième, avant de tenir compte des poids. Cette diminution est le [problème de la disparition du gradient](entry:vanishing-gradient-problem). Glorot et Bengio (2010) ont constaté que la sigmoïde logistique convenait mal aux réseaux profonds à poids initialisés aléatoirement. Sa sortie moyenne peut notamment faire entrer la dernière couche cachée en saturation, dans la zone où la courbe est plate.

La pente de ReLU vaut 1 pour les entrées positives, de sorte que le signal traverse l’activation sans diminuer. Dans une expérience, Krizhevsky, Sutskever et Hinton (2012) ont entraîné un réseau convolutionnel à quatre couches sur le jeu d’images CIFAR-10. Avec ReLU, le réseau a atteint 25 % d’erreur d’entraînement six fois plus vite qu’avec tanh, en nombre d’itérations. Le [taux d’apprentissage](entry:learning-rate) a été réglé séparément pour chaque réseau. Les auteurs signalent que l’ampleur de l’effet dépend de l’architecture. ReLU présente un inconvénient. Un neurone dont l’entrée est négative pour tous les exemples d’entraînement renvoie zéro et ne reçoit aucun signal d’erreur. Il cesse alors d’apprendre. Leaky ReLU conserve un faible signal pour ces neurones.

## Limites et idées reçues

Aucune fonction d’activation n’est la meilleure dans tous les cas. Pour une tâche de reconnaissance de la parole, Maas et ses collègues ont obtenu des résultats presque identiques avec Leaky ReLU et ReLU, toutes deux devant tanh. Les gains constatés avec les fonctions plus récentes restent modestes et dépendent de la tâche. En remplaçant ReLU par Swish, l’exactitude au premier choix sur ImageNet a augmenté de 0,9 % pour un réseau et de 0,6 % pour un autre (Ramachandran et al., 2017).

ReLU n’est pas dérivable en zéro. Malgré cela, Glorot et ses collègues (2011) ont constaté que les réseaux à unités rectifiées égalaient ou dépassaient les réseaux utilisant tanh.

La fonction d’activation et la [fonction de perte](entry:loss-function) ont des rôles distincts. La fonction de perte évalue les réponses finales du réseau. Dans les modèles usuels, la fonction d’activation est fixée à l’avance et l’entraînement ajuste les poids.
