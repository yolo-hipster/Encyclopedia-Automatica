A student who has seen the exam paper in advance can score full marks without understanding the subject. A model scored on the same examples it learned from has the same advantage: it can repeat answers it has already seen and still fail on anything new. Cross-validation is a way to test a model fairly when data is limited. The data is split into parts, and each part takes a turn as the unseen exam while the model learns from the rest.

## Why one split is not enough

The simplest fair test holds back part of the data, the test set, trains on the remainder and scores the model on what was held back. That works until the score is used to make choices. Most models have settings that are fixed before training, called hyperparameters, such as how strongly to apply [regularization](entry:regularization). If each setting is tried in turn and the one with the best test score is kept, the test set is no longer unseen: the choices have been fitted to it, and its score flatters the model. This is a form of [overfitting](entry:overfitting).

One remedy is a third portion of data, a validation set, used only for making choices. That costs data, which is scarce in many problems. Cross-validation gets the same service out of the training data alone.

## How k-fold cross-validation works

1. Split the training data into k parts of about equal size, called folds.
2. Set one fold aside. Train the model on the other k − 1 folds.
3. Score the trained model on the fold that was set aside.
4. Repeat with each fold taking its turn as the one set aside, so k models are trained in all.
5. Report the average of the k scores.

Every example is used for testing exactly once and for training k − 1 times. The price is computation: the model is trained k times instead of once.

## An example

Take 100 labelled examples for a [classification](entry:classification) task, where the model must assign each example to a category, and k = 5. Each fold holds 20 examples, so every round trains on 80 and tests on 20. Suppose the five rounds classify 16, 17, 15, 18 and 16 of their 20 test examples correctly. The scores are 0.80, 0.85, 0.75, 0.90 and 0.80, and the cross-validated accuracy is their average, 0.82.

The spread matters as well as the average. Here the rounds range from 0.75 to 0.90, which shows how much the result depends on which examples happened to be held back. A single split would have reported any one of those five numbers.

## Variants

Plain k-fold assumes the examples can be shuffled freely. Several variants exist for data where that is not true.

- **Stratified k-fold** keeps the proportion of each class about the same in every fold. Without it, a rare class can be missing from a fold altogether.
- **Leave-one-out** sets aside a single example each time, so n examples need n trained models. It is costly, and its estimate often varies a great deal; five or ten folds are generally preferred.
- **Group k-fold** keeps related examples together, such as all the measurements from one patient, so the model is never tested on a patient it trained on.
- **Time series splits** always train on earlier data and test on later data, because shuffling would let the model learn from the future.

## Limits and common mistakes

Cross-validation replaces the validation set, not the final test. Once its scores have been used to pick a model, those scores are optimistic for the same reason as before, so a test set that played no part in any choice is still needed for the final figure.

Every step that learns from data must be repeated inside each round. Rescaling the features using the average of the whole dataset before splitting, for example, lets information from the held-back fold reach the model. The same applies to creating extra training examples by [data augmentation](entry:data-augmentation): split first, then augment.

The number of folds is a trade-off between cost and the quality of the estimate. In 1995 Ron Kohavi ran over half a million training runs of two learning algorithms on real datasets and concluded that, for datasets like those, ten-fold stratified cross-validation was the best choice for selecting a model, even where more folds were affordable.

## History

In 1974 the statistician M. Stone set the method out in a general form in the *Journal of the Royal Statistical Society*, applying a cross-validation criterion both to choosing among prediction methods and to assessing the one chosen. Those two uses, selecting a model and estimating how well it will do, are still what the technique is for.
