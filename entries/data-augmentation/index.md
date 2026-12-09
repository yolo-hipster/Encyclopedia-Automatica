A dog photographed close up and the same dog photographed from farther away are still both dogs. Data augmentation makes new training examples from existing ones by introducing variations like that. It gives a model more ways to see the same task, as long as the variation keeps the correct answer or changes it in a known way.

## What can change

For image [classification](entry:classification), which means assigning a category to a picture, small crops, shifts and changes to brightness or colour can vary the view while leaving the category intact. If the model also has to locate the dog, the crop must move and clip the bounding box, the rectangle that records the dog's position. Some transformations are unsuitable even when they look harmless: flipping a left-turn sign changes its meaning unless the label changes too.

The same principle works outside images, but the operations differ. In speech recognition, background noise can be mixed into recordings that remain intelligible, keeping the transcript as the answer. SpecAugment instead hides short stretches of time or ranges of frequencies on a map of the sound. In machine translation, back-translation can start with a sentence in the target language, automatically translate it into the source language and pair that synthetic input with the original sentence as the answer. An automatic translation can introduce mistakes, so the resulting pairs are not equivalent to newly collected human translations.

## Why the variations can help

A model trained on photographs taken in similar lighting may treat brightness as a clue, even when brightness has nothing to do with the category. Showing several plausible lighting conditions discourages that shortcut. This is one form of [regularization](entry:regularization), a way to discourage a model from relying on accidental patterns in its training data.

Some methods change the answer as well as the input. Mixup combines two inputs and their answers in the same proportion. A blend of one quarter of a class-A image and three quarters of a class-B image gets training targets of 0.25 for A and 0.75 for B, instead of a single category. This asks the model to change its predictions gradually between examples. Neither approach supplies genuinely new conditions that are missing from the original data.

## Split first, then augment

Set aside validation examples for choosing an approach and test examples for the final check before creating variants. Otherwise, a crop of a training image might appear in the test set. That is data leakage: information from training crosses into evaluation and makes a score less representative of unseen material. When examples share a source, treat them as a group. For instance, if the goal is to work on new videos, all frames from one video should stay in one split. Grouped [cross-validation](entry:cross-validation) applies that idea when repeatedly dividing data for evaluation.

Compare an augmented run with an unaugmented run on the same held-out examples. Check relevant subsets such as low-light photographs, not just the overall average: a transformation may help one condition and hurt another. Keep random training variations out of the ordinary evaluation pipeline. Test-time augmentation is a separate prediction method: a trained model predicts from several transformed versions of the same held-out input and combines the predictions. It does not add training examples or justify changing the held-out split.
