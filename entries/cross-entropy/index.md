A weather app says there is a 90% chance of sun, and it rains. Another said 40% chance of sun, and it rains there too. Both were wrong, but the first was more confidently wrong and deserves a bigger penalty. Cross-entropy is the standard way to measure that penalty: it scores a set of predicted probabilities by how surprised they were by what actually happened. It comes from [information theory](entry:information-theory), and it is the usual [loss function](entry:loss-function) for training neural networks that [sort things into categories](entry:classification), including the [large language models](entry:large-language-model) that predict the next word.

## Intuition: surprise and code length

The surprise of an event that was given probability $q$ is $-\log q$. An event called certain ($q = 1$) causes no surprise; one called impossible causes infinite surprise. Cross-entropy is the average surprise of a predictor that believes the probabilities $q$, when outcomes really happen with probabilities $p$.

[Claude Shannon](entry:claude-shannon)'s 1948 theory of communication gives this a concrete meaning. Measured in **bits** (logarithms in base 2), $-\log_2 q$ is the ideal length of the codeword that an efficient code built for $q$ gives to that outcome. Shannon showed that the average length of a code cannot go below the **[entropy](entry:shannon-entropy)** of the source, $H(p) = -\sum_x p(x)\log_2 p(x)$, the average surprise of someone who knows the true odds. Cross-entropy is the average length you actually pay when the code was designed for the wrong odds, $q$, but the messages come from $p$.

## Definition

For two probability distributions over the same outcomes, the cross-entropy of $q$ relative to $p$ is

$$
H(p, q) = -\sum_x p(x) \log q(x)
$$

Here $x$ runs over the possible outcomes, $p(x)$ is how often outcome $x$ really occurs, and $q(x)$ is the probability the model gave it. The logarithm's base only sets the unit: base 2 gives bits, the natural logarithm gives **nats**, the unit numerical libraries use.

Cross-entropy splits into two parts:

$$
H(p, q) = H(p) + D_{\mathrm{KL}}(p \,\|\, q)
$$

The first term, the entropy of $p$, is the unavoidable surprise built into the outcomes themselves. The second, the [Kullback–Leibler divergence](entry:kullback-leibler-divergence) introduced by Solomon Kullback and Richard Leibler in 1951, is the extra cost of believing $q$ instead of $p$. It is never negative and is zero only when $q = p$. So cross-entropy is always at least the entropy, and reaches it exactly when the model's probabilities are the true ones.

## Two worked examples

**A code built for the wrong weather.** Suppose a town is sunny half the time and cloudy or rainy a quarter of the time each. The best code uses 1 bit for sunny and 2 bits for each of the others, an average of 1.5 bits per day: the entropy. A code designed for a town where rain is the common case (1 bit for rainy, 2 bits for sunny and cloudy) averages $0.5 \times 2 + 0.25 \times 2 + 0.25 \times 1 = 1.75$ bits per day in the first town. That is the cross-entropy, and the extra 0.25 bits is the Kullback–Leibler divergence.

**A classifier looking at a photo of a cat.** In training, the true answer is a single label, so $p$ puts all its weight on "cat", and the sum collapses to one term: the loss is $-\log q(\text{cat})$. A network that gives "cat" 70% has a loss of $-\ln 0.7 \approx 0.36$ nats. One that gives "cat" only 10% scores $2.30$ nats, and one that gives it 0.1% scores $6.91$. The penalty grows without limit as the probability of the right answer shrinks, so confident mistakes cost far more than hesitant ones.

## Where it's used

- **Training classifiers.** Minimising the average cross-entropy over a training set is the same as maximising the likelihood the model assigns to the correct labels. It is usually paired with [softmax](entry:softmax), and the combination has an unusually simple gradient: for each class, the predicted probability minus the true one. That makes it well suited to [gradient descent](entry:gradient-descent). With two classes it is called **log loss**, the loss of [logistic regression](entry:logistic-regression).
- **Evaluating language models.** A language model's cross-entropy on held-out text measures how well it predicts each next word. **Perplexity**, a common score, is 2 raised to the cross-entropy in bits, which can be read as a weighted average of how many next words the model is choosing between at each step.

In the demo above, the cross-entropy never drops below the dashed entropy line, and meets it only when the model's bars match the true ones.

## Limits and misconceptions

- **It is not symmetric.** $H(p, q)$ and $H(q, p)$ are generally different, so cross-entropy is not a distance between distributions. The order matters: $p$ supplies the outcomes, $q$ the predictions.
- **It is not zero for a perfect model.** It bottoms out at the entropy of the data. Only when the labels are certain, as with one-hot labels that put all the probability on a single answer, can the loss approach zero. A language model's cross-entropy on real text can never reach zero, because the next word is genuinely uncertain.
- **Low loss is not the same as accuracy.** Cross-entropy rewards good probabilities, not just right answers. Two models that get the same answers right can have very different losses, and a model can keep lowering its training loss just by growing more confident in answers it already gets right.
- **A name with two meanings.** The *cross-entropy method*, a technique for simulating rare events and solving optimisation problems that grew out of work by Reuven Rubinstein in the late 1990s, takes its name from the same quantity but is a different thing. In that literature, "cross-entropy" often means the Kullback–Leibler divergence itself.
