Imagine an old diary that records only how many ice creams its author ate each day, and the task of working out which days were hot. The weather is never written down, but it leaves traces: hot days bring more ice cream, and hot days tend to follow hot days. A **hidden Markov model** (HMM) is the probability model for exactly this situation. A sequence of hidden states, each depending only on the one before it, produces a sequence of observations that can be seen. Given the observations, the model can say which hidden sequence most likely produced them.

## How it works

An HMM has a set of $N$ hidden states and three tables of probabilities:

- **Start probabilities** $\pi_i$: the chance that the sequence begins in state $i$.
- **Transition probabilities** $a_{ij}$: the chance of moving from state $i$ to state $j$ at the next step.
- **Emission probabilities** $b_j(o)$: the chance that state $j$ produces observation $o$.

Two assumptions keep it simple. The hidden states form a [Markov chain](entry:markov-chain): the next state depends only on the current one. And each observation depends only on the state that produced it. Under these assumptions, the probability that a particular hidden sequence $q_1, \dots, q_T$ produced the observations $o_1, \dots, o_T$ is a product of one start, one emission per step and one transition per step:

$$
P(O, Q) = \pi_{q_1}\, b_{q_1}(o_1) \prod_{t=2}^{T} a_{q_{t-1} q_t}\, b_{q_t}(o_t)
$$

Here $O$ is the observation sequence, $Q$ the hidden sequence and $T$ its length. The states are "hidden" only in the sense that the data never show them: the model itself, with all its probabilities, is fully specified.

## Three questions and their algorithms

Lawrence Rabiner's influential 1989 tutorial framed HMM work as three questions, each with its own efficient algorithm.

1. **How likely are these observations?** Summing $P(O, Q)$ over every possible hidden sequence would mean $N^T$ terms, which is hopeless for long sequences. The **forward algorithm** instead keeps, for each step $t$ and state $j$, the probability $\alpha_t(j)$ of the observations so far ending in state $j$, and updates it one step at a time:
   $$
   \alpha_t(j) = \Big[\sum_{i} \alpha_{t-1}(i)\, a_{ij}\Big]\, b_j(o_t)
   $$
   This costs on the order of $N^2 T$ operations. For 5 states and 100 observations, Rabiner counts roughly $10^{72}$ operations the direct way and about 3,000 with the forward algorithm.
2. **Which hidden sequence is most likely?** The [Viterbi algorithm](entry:viterbi-algorithm) runs the same recursion with a maximum in place of the sum, and remembers which earlier state gave each maximum so the best path can be traced back. It is a form of [dynamic programming](entry:dynamic-programming).
3. **What should the probabilities be?** Given only observations, the **Baum–Welch** (or forward–backward) algorithm estimates the start, transition and emission tables. It is a special case of the [expectation–maximisation](entry:expectation-maximization) algorithm: it alternates between estimating how often each transition and emission was used and resetting the probabilities to match.

## A worked example

The textbook by Daniel Jurafsky and James Martin uses the ice-cream diary, an example due to Jason Eisner, with two hidden states, HOT and COLD, and observations of 1, 2 or 3 ice creams. A day starts HOT with probability 0.8. A HOT day is followed by another HOT day with probability 0.6, a COLD day by a HOT one with probability 0.5. HOT days give 1, 2 or 3 ice creams with probabilities 0.2, 0.4 and 0.4; COLD days with 0.5, 0.4 and 0.1.

Take the diary 3, 1, 3. There are $2^3 = 8$ possible weather sequences. The first day starts the forward algorithm at $0.8 \times 0.4 = 0.32$ for HOT and $0.2 \times 0.1 = 0.02$ for COLD. Two more steps give a total probability of the diary of about 0.0286. Running Viterbi on the same numbers picks HOT, COLD, HOT, with probability 0.0128. That is the single best path, yet it accounts for less than half of the total: the other seven sequences share the rest. Try your own diary in the demo above.

## Where it is used

HMMs were introduced in the late 1960s by Leonard Baum and colleagues, and first applied to speech in the 1970s by Baker at Carnegie Mellon University and by Jelinek's group at IBM. In [speech recognition](entry:speech-recognition) the hidden states stand for units of speech, such as words or the sounds within them, and the observations for measurements of short stretches of the audio signal. In language processing, HMMs were used to tag each word with its part of speech. In biology they underpin gene finding, sequence alignment and profile searches for related sequences, with hidden states marking regions such as exons and introns. The Viterbi algorithm itself was first published in 1967 by Andrew Viterbi, in a paper on error-correcting codes; a 1973 tutorial by G. David Forney showed that it applies to any problem of tracking the hidden states of a finite-state process, HMMs included.

## Limits and misconceptions

- **Short memory.** Because each state depends only on the previous one, an HMM cannot directly capture long-range links, such as the paired bases of a folded RNA molecule that sit far apart in the sequence.
- **Fixed-shape durations.** The chance of staying in state $i$ for exactly $d$ steps is $a_{ii}^{d-1}(1 - a_{ii})$, so long stays always become steadily rarer. Rabiner called this duration model perhaps the major weakness of conventional HMMs.
- **Training finds local answers.** Baum–Welch only climbs to a local maximum of the likelihood, so the result depends on the starting guess.
- **Tiny numbers.** The probabilities shrink exponentially with sequence length, so practical code rescales them or works with logarithms to avoid underflow.
- **The best path is not the whole story.** The Viterbi path can disagree with the most probable state at each individual position, which posterior decoding (using forward and backward probabilities together) gives instead.
