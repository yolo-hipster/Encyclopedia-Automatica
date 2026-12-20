Picture a message passed down a line of fifty people, where each one repeats it at nine-tenths of the volume they heard. By the end it is a whisper about two hundred times quieter than at the start. Deep [neural networks](entry:neural-network) learn by sending an error signal backwards through their layers in much the same way, and at each layer the signal is multiplied by some factor. If those factors are mostly below 1, the signal fades to almost nothing before it reaches the first layers, and those layers barely learn. This is the **vanishing gradient problem**. Its mirror image, where the factors are mostly above 1 and the signal grows out of control, is the exploding gradient problem.

## Intuition

A network learns by [gradient descent](entry:gradient-descent): it nudges each weight by an amount proportional to the gradient, the slope of the error with respect to that weight. [Backpropagation](entry:backpropagation) computes these gradients by starting at the output and working backwards, one layer at a time. Each step back multiplies the running signal by how sensitive that layer's output is to its input.

Fifty multiplications by 0.9 give $0.9^{50} \approx 0.005$; fifty by 1.1 give $1.1^{50} \approx 117$ (Grosse, 2019). The whisper analogy breaks down in one respect: in a real network each factor is a matrix, not a single number, and it changes from layer to layer and from one input to the next.

## Why it happens

Write $h_l$ for the outputs of layer $l$, so that $h_l = \varphi(W_l h_{l-1})$, where $W_l$ is the layer's weight matrix and $\varphi$ is its [activation function](entry:activation-function), applied to each neuron's weighted sum. By the chain rule, the gradient of the error $E$ with respect to an early layer is the gradient at the last layer $L$ multiplied by one factor per layer in between:

$$\frac{\partial E}{\partial h_1} = \frac{\partial E}{\partial h_L}\,\frac{\partial h_L}{\partial h_{L-1}}\cdots\frac{\partial h_2}{\partial h_1}.$$

Each factor $\partial h_l / \partial h_{l-1}$ combines the weights $W_l$ with the slope $\varphi'$ of the activation function at that layer. For a chain of single neurons, Hochreiter (1998) showed that if, at every step, the weight times the slope is smaller than 1 in size, the error flow shrinks exponentially with the number of steps; if it is larger than 1, it grows exponentially. In layers of many neurons each factor is a matrix, and small individual weights do not settle the matter, since many of them add up. What counts is how much each layer's matrix stretches or shrinks the signal as a whole, and a long product of such matrices still tends to grow or shrink exponentially (Grosse, 2019).

```mermaid
flowchart RL
  E["Error at the output"] -->|"× factor"| L3["Layer 3"]
  L3 -->|"× factor"| L2["Layer 2"]
  L2 -->|"× factor"| L1["Layer 1: what's left"]
```

The same thing happens in a [recurrent neural network](entry:recurrent-neural-network), which reads a sequence one step at a time and reuses the same weights at every step. Training it unrolls the sequence into one layer per time step, so an input seen 100 steps ago sits 100 layers away from the error. Bengio, Simard and Frasconi (1994) proved a trade-off for such networks: a network that stores information reliably over time is, for the same reason, in a regime where the gradients from distant inputs vanish. Gradient descent then struggles to learn dependencies that span long stretches of a sequence.

## An example

The widely used logistic [sigmoid](entry:sigmoid-function) has a slope of at most 0.25, reached when its input is zero (Hochreiter, 1998). Take a chain of ten sigmoid neurons, each joined to the next by a weight of 1. Passing back through a neuron multiplies the error signal by its slope, at most 0.25, and each weight of 1 passes it on unchanged. After all ten neurons, the signal at the input of the first one is therefore at most $0.25^{10} \approx 9.5 \times 10^{-7}$ of the error at the output, roughly one millionth. The gradient of a weight is the signal arriving at its neuron times the input that weight carries, so with inputs of similar size and a [learning rate](entry:learning-rate) suited to the last weights, the first weight's updates are about a million times smaller. Making the weights larger does not rescue this, because large weighted sums push the sigmoid onto its flat tails, where the slope is close to zero (Hochreiter, 1998).

The demo above runs this calculation on a randomly initialised network. Sigmoid layers lose many orders of magnitude; [ReLU](entry:relu) layers with a well-chosen weight scale keep the signal roughly level; and a slightly larger weight scale makes it explode.

## History

Sepp Hochreiter analysed the problem in his 1991 diploma thesis at the Technical University of Munich, written in German. Schmidhuber, Hochreiter and Bengio later wrote that this thesis was the first to show that error signals flowing back in time tend to decay exponentially. Bengio, Simard and Frasconi published their analysis for recurrent networks in 1994. Hochreiter's 1998 paper, titled after the vanishing gradient problem, set out the analysis in English and reviewed the remedies tried so far.

## Remedies

- **Gated memory.** Hochreiter and Schmidhuber (1997) designed the [long short-term memory](entry:long-short-term-memory) (LSTM) network around a memory cell whose error flow stays constant, with gates that decide what enters and leaves it. They report it bridging time lags of more than 1000 steps. Grosse (2019) notes that LSTM resists vanishing and exploding gradients but does not eliminate them.
- **Careful initialisation.** Glorot and Bengio (2010) chose the scale of random starting weights aiming for the spread of activations and of backpropagated gradients to stay the same from layer to layer; with it, they no longer saw the gradients shrink towards the input layer. He and colleagues (2015) adapted the rule for ReLU, drawing weights with standard deviation $\sqrt{2/n}$ for $n$ inputs per neuron. A 30-layer network of theirs trained with it, while the same network started with Glorot and Bengio's rule stalled, its gradients diminishing.
- **Non-saturating activations.** ReLU has slope 1 for every positive input, so it does not shrink the signal there the way a sigmoid's flat tails do.
- **Gradient clipping.** For exploding gradients, Pascanu, Mikolov and Bengio (2013) rescale the gradient whenever its overall size exceeds a threshold.
- **Shortcuts and normalisation.** A residual layer outputs $x + F(x)$: its input plus a learned correction. Its slope is the identity plus the slope of $F$, so when $F$ changes little the error signal passes through almost unchanged (Grosse, 2019). He and colleagues reported that by 2015 vanishing and exploding gradients had been largely addressed by normalised initialisation and by normalisation layers such as [batch normalization](entry:batch-normalization); with [residual connections](entry:residual-connection) they trained networks up to 152 layers deep.

## Limits and misconceptions

- **It is not only about the activation function.** The weights matter as much as the slopes: He and colleagues (2015) set the weight scale so that signals are neither shrunk nor magnified exponentially, and a ReLU network started with weights that are too small still loses its signal, while one with weights too large explodes, as the demo shows.
- **It is not the only reason deep networks are hard to train.** He and colleagues found that a plain 34-layer image classifier had higher training error throughout training than an 18-layer one, even with batch normalization. They checked that its backpropagated gradients had healthy sizes, argued that this degradation is unlikely to be caused by vanishing gradients, and left its cause open.
