Feed any number into the **sigmoid function** and a number between 0 and 1 comes out: large positive inputs give answers close to 1, large negative inputs give answers close to 0, and an input of exactly 0 gives one half. Plotted, it is a smooth S-shaped curve. In machine learning, "sigmoid" usually means one particular S-curve, the logistic function. It turns a raw score into something that can be read as a probability, it was the standard [activation function](entry:activation-function) of early [neural networks](entry:neural-network), and its flat tails are a textbook cause of the [vanishing gradient problem](entry:vanishing-gradient-problem).

## Intuition

Think of a dimmer switch with soft ends. Turning it in the middle changes the light a lot. Near either end, further turning hardly changes anything, because the light is already almost fully on or almost fully off. The sigmoid behaves the same way: it is most sensitive to its input around 0 and nearly insensitive far from it, a condition called saturation. The analogy breaks down in one respect: a real dimmer stops at its ends, while the sigmoid never quite reaches 0 or 1, however large its input.

## Definition

The logistic sigmoid is usually written with the Greek letter sigma:

$$\sigma(z) = \frac{1}{1 + e^{-z}}$$

Here $z$ is any real number, often a weighted sum of inputs computed by an [artificial neuron](entry:artificial-neuron), and $e \approx 2.718$ is the base of the natural logarithm. When $z$ is large, $e^{-z}$ is tiny and $\sigma(z)$ is close to 1. When $z$ is very negative, $e^{-z}$ is huge and $\sigma(z)$ is close to 0 (Jurafsky and Martin, chapter 4).

Three properties do most of the work:

- **Symmetry.** $\sigma(-z) = 1 - \sigma(z)$. Flipping the sign of the score swaps the probability of "yes" for the probability of "no".
- **A simple slope.** The derivative, which says how fast the output changes as $z$ changes, is $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$. It is largest at $z = 0$, where it equals $0.5 \times 0.5 = 0.25$, and it falls towards 0 on both sides (Zhang et al.).
- **An inverse.** If $p = \sigma(z)$, then $z = \ln\big(p / (1 - p)\big)$. This inverse is called the logit, and it means that $z$ can be read as the log odds of the event (Jurafsky and Martin, chapter 4).

The hyperbolic tangent, the other classic S-curve, is the same shape stretched and shifted: $\tanh(z) = 2\sigma(2z) - 1$. It runs from $-1$ to 1 instead of 0 to 1, and is centred on zero (Goodfellow et al., section 6.3.2).

## An example

A spam filter computes a score $z = 2$ for an email. The sigmoid turns this into $\sigma(2) = 1/(1 + e^{-2}) \approx 0.881$, an 88% chance of spam, and by symmetry $\sigma(-2) \approx 0.119$ for "not spam". With the usual cut-off of 0.5 the email is flagged as spam; the cut-off corresponds to a score of exactly 0 (Jurafsky and Martin, chapter 4).

The slope at that point is $0.881 \times 0.119 \approx 0.105$. At $z = 5$ the output is about 0.993 and the slope only about 0.0066, so nudging the score barely moves the output. Learning by [gradient descent](entry:gradient-descent) relies on that slope, which is why saturation matters.

At the output, a well-chosen loss keeps learning going despite this. With [cross-entropy](entry:cross-entropy) loss, the slope of the loss with respect to $z$ simplifies to $\sigma(z) - y$, where $y$ is 1 for spam and 0 otherwise (Jurafsky and Martin, chapter 4). If the email at $z = 5$ was in fact not spam, that slope is $0.993 - 0 = 0.993$: a strong correction, even though the sigmoid's own slope there is tiny. The sigmoid is still saturated, but the logarithm in the loss undoes its exponential, so the loss's gradient becomes small only when the model already has the right answer (Goodfellow et al., section 6.2.2.2).

The demo above plots $\sigma$ and its slope. Drag the input to see where the curve flattens, and switch on tanh to compare the two.

## History

The logistic curve is far older than neural networks. The Belgian mathematician Pierre-François Verhulst introduced it in 1838 as a model of population growth: growth that starts out exponential and then levels off at a ceiling. He gave it the name "logistic" in 1845. Over the next eight decades it was rediscovered several times, for population growth and for chemical reactions that speed themselves up. Pearl and Reed spread it as a growth law from 1920 onwards, Yule established Verhulst's priority, and Berkson brought it into bio-assay, the measurement of how strongly a dose acts. It became widely accepted in statistics around 1950 (Bacaër, 2011; Cramer, 2004).

## Where it's used

- **Yes/no predictions.** [Logistic regression](entry:logistic-regression) passes a weighted sum of features through a sigmoid to give the probability of one of two classes. Neural networks use a sigmoid output unit for the same job. For two classes, [softmax](entry:softmax) gives the same answer, since $e^{z_1}/(e^{z_1} + e^{z_2}) = \sigma(z_1 - z_2)$.
- **Gates.** In a [long short-term memory](entry:long-short-term-memory) network, each gate is a layer with a sigmoid activation whose output, between 0 and 1, multiplies another signal. Because the sigmoid tends to push outputs towards 0 or 1, the gate acts much like a mask that lets a value through or erases it (Jurafsky and Martin, chapter 14).
- **Hidden layers, formerly.** Before the [ReLU](entry:relu), most neural networks used the logistic sigmoid or tanh in their hidden layers (Goodfellow et al., section 6.3.2). Today they appear mostly as gates in recurrent networks (Zhang et al.).

## Limits and misconceptions

- **Not ideal for deep hidden layers.** Glorot and Bengio (2010) found the logistic sigmoid poorly suited to deep networks trained from random starting weights, because its outputs average above zero and can drive the top hidden layer into saturation. [Backpropagation](entry:backpropagation) multiplies the error signal by the slope at every layer, and since that slope is at most 0.25, ten sigmoid layers scale it by at most $0.25^{10}$, about one millionth, before the weights are even counted. Where an S-curve is needed, tanh usually trains better, partly because $\tanh(0) = 0$ while $\sigma(0) = 1/2$ (Goodfellow et al., section 6.3.2).
- **"Sigmoid" can mean more than one curve.** Strictly, a sigmoid or sigmoidal function is any S-shaped curve; tanh is one, and Goodfellow and colleagues count it among sigmoidal activation functions. In machine learning the bare word usually means the logistic function.
