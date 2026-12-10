Ask several rough rules of thumb instead of one, and the answer gets better. A house price decided by a single split on floor area catches the cheap flats and misses the rest; a second tree that looks only at the cases the first one got wrong catches some of them. Gradient boosting does that deliberately, hundreds of times, with each new [decision tree](entry:decision-tree) fitted to the error the trees before it left behind. On tabular data it is usually the strongest method available off the shelf.

## How it works

The model is a sum of small trees, added one stage at a time. It starts from a single number: with squared error, the mean of the training targets. Each stage fits a small tree, usually a few leaves deep, and adds a fraction of it to the running prediction:

$$F_m(x) = F_{m-1}(x) + \nu\, h_m(x)$$

Here $h_m$ is the tree built at stage $m$, $\nu$ is the learning rate (also called shrinkage, typically between 0.01 and 0.2), and $F_m$ is the prediction after that stage.

What the tree is fitted to is the clever part: rather than the target, it learns the negative gradient of the loss at the current predictions:

$$g_i = -\left.\frac{\partial L(y_i, F)}{\partial F}\right|_{F = F_{m-1}(x_i)}$$

With squared error that gradient is the residual, $y_i - F_{m-1}(x_i)$, which is why the method reads as "fit the next tree to the error". With logistic loss for classification it is not a residual, but it still points in the direction that lowers the loss fastest for that row. The name records both halves: *boosting* for the stagewise scheme AdaBoost introduced, and *gradient* for Friedman's 2001 reading of it as [gradient descent](entry:gradient-descent) in the space of functions.

```mermaid
flowchart LR
  A[predictions so far] --> B[error on every row]
  B --> C[grow a small tree]
  C --> D[add a fraction of it]
  D --> A
```

Each pass through that loop lowers the training loss, and the loop stops after a fixed number of trees or when a held-out set stops improving.

## A worked example

Four flats, one feature: floor area from 1 to 4 units, and prices of 10, 20, 30 and 40 units. The first prediction is the mean, 25, so the errors are −15, −5, 5 and 15.

The first tree splits at area 2.5 and puts the average error of each side in its leaves: −10 and 10. With a learning rate of 0.5 the predictions become 20, 20, 30 and 30, and the squared error falls from 500 to 200.

The second tree sees errors of −10, 0, 0 and 10, splits at 2.5 again into leaves of −5 and 5, so the predictions become 17.5, 17.5, 32.5 and 32.5 and the squared error drops to 125.

The predictions crawl toward the true prices. A single deep tree could fit all four exactly, which is the danger: on real data it would fit the noise too.

## Choosing its parameters

The number of trees and the learning rate trade against each other. A rate near 1 makes every tree a full replacement, which fits the training rows in a few steps and overfits straight after; a very small rate needs thousands of trees and converges more smoothly. The usual choice is a small rate with early stopping, validated under [cross-validation](entry:cross-validation).

Tree size sets how complex an interaction a single stage can capture. Stumps underfit, depths of 3 to 8 or 8 to 32 leaves are common, and unrestricted depth overfits almost immediately. Fitting each tree on a random part of the rows, described as stochastic gradient boosting in 2002, speeds training up and reduces overfitting, as does splitting on a random subset of columns.

## Guarantees and cost

Each stage lowers the training loss whenever the new tree follows the negative gradient, so the training error falls and settles when no further tree of that size helps. Nothing is proved about error on unseen data, which is what the held-out set is for.

Training time grows with the number of trees and, per tree, roughly with rows times columns while splits are searched. Histogram implementations bin each feature into a few hundred buckets first, so the per-split cost depends on the bucket count. Prediction is one pass down each tree, so it grows only with the number of trees and their depth.

## Weaknesses and variants

A tree can only return values in its leaves, so the ensemble cannot extrapolate: asked for a price beyond the largest area it was trained on, it answers with the value of the last leaf it visited. The stages cannot be built in parallel either, because each depends on the one before, though split finding inside a tree is parallelised.

Training is sensitive to mislabelled rows, since every stage fits whatever error is left, noise included. Raw categorical columns are awkward for a split rule based on thresholds, and handling them is where the main implementations differ.

AdaBoost came first and reweights the rows it got wrong instead of fitting a gradient. XGBoost, LightGBM and CatBoost are the libraries most used in practice: LightGBM grows trees leaf by leaf and bins features into histograms, and CatBoost builds ordered target statistics so that a category encoding does not leak the row's own label. LambdaMART applies the same stagewise idea to ranking, where the loss is defined on the order of a list.

## History

AdaBoost grew out of a theoretical question: whether a learner barely better than guessing could be combined into a strong one. Published by Yoav Freund and Robert Schapire in 1997, it answered with an algorithm that resamples the rows it keeps getting wrong.

Friedman's 2001 paper generalised that to any differentiable loss and gave the functional gradient view the method is named after. XGBoost, published at KDD in 2016, turned the idea into a system fast and robust enough to win machine learning competitions. LightGBM and CatBoost followed in 2017 and 2018. Credit scoring, fraud detection and ad click prediction now treat gradient boosted trees as the baseline anything else has to beat.
