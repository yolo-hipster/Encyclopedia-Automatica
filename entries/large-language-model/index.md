Given the opening of a sentence, a large language model (LLM) can finish it; given a question, it can answer, translate a paragraph or write code. Such a model is a neural network trained on a very large body of text to guess the next piece of text, and repeating that simple objective over a huge corpus produces these abilities. The "large" refers to two things: the number of adjustable parameters and the amount of training text.

## Predicting the next token

A language model works with [tokens](entry:tokenization), the chunks of text produced by a tokenizer. [Byte-pair encoding](entry:byte-pair-encoding) is a common way to build the vocabulary: frequent words become one token, rare ones are split into pieces. Given a sequence of tokens, the model outputs a score for every token in its vocabulary, and [softmax](entry:softmax) turns those scores into probabilities. The probability of a whole piece of text is the product of its next-token probabilities:

$$P(w_1,\dots,w_n) = \prod_{t=1}^{n} P(w_t \mid w_1,\dots,w_{t-1})$$

Each factor is the probability the model gives token $w_t$ after reading the earlier tokens. Training adjusts the parameters to make the text in the corpus more likely, which is the same as minimizing [cross-entropy](entry:cross-entropy).

To generate text, the model samples a token from the distribution, appends it to the input, and repeats. Because each new token is chosen using the previous ones, this is called autoregressive generation. The [temperature](entry:temperature-sampling) setting controls how sharply the distribution is sampled: a low temperature makes the top choice almost certain, while a high temperature gives unlikely tokens a chance.

## Inside the model

Almost all large language models are built from [transformer](entry:transformer) layers. Each token is first mapped to an [embedding](entry:embedding), a list of numbers; [attention](entry:attention-mechanism) then lets every position mix in information from the other positions, and a feed-forward network transforms each result. Stacking many such layers lets the model combine information across a long span of text. The trained parameters are the weights of these layers, and the training signal is next-token prediction, which needs no human labels: any text is its own answer key. This first, expensive stage is called pretraining.

## From pretraining to an assistant

Pretraining produces a model that continues text plausibly, not one that follows instructions. The second stage, post-training, adapts it. Instruction tuning [fine-tunes](entry:fine-tuning) the model on examples of instructions paired with good responses. It can then be trained further from human preferences: people rank pairs of outputs, a reward model learns from those rankings, and [reinforcement learning from human feedback](entry:reinforcement-learning-from-human-feedback) pushes the model toward the preferred answers. Ouyang and colleagues (2022) found that human raters preferred outputs from their 1.3-billion-parameter InstructGPT model to those from the 175-billion-parameter [GPT-3](entry:gpt), a hundredfold difference in size. This work belongs to the broader problem of [AI alignment](entry:ai-alignment): making a system pursue what its users actually want.

Large models also show [in-context learning](entry:in-context-learning). Brown and colleagues (2020) gave GPT-3, a 175-billion-parameter model, a few examples of a task in the prompt and asked it to continue; performance improved as models grew, without any change to the weights. This [few-shot learning](entry:few-shot-learning) differs from fine-tuning: the examples are just text in the [context window](entry:context-window), and they are available only while that window holds them.

## Scaling laws

In 2020, Kaplan and colleagues reported that the cross-entropy loss of a language model falls as a power law as model size, dataset size or training compute grows, with the trend holding over more than seven orders of magnitude. Within a wide range, details such as the network's width or depth mattered less than these three quantities. The relationships let researchers predict a bigger run's results and divide a fixed compute budget. A bigger model, however, is not automatically better at following a user's intent; Ouyang and colleagues make that point when motivating post-training.

## A worked example

Suppose the prompt is "The capital of France is". The model outputs one score per token in its vocabulary; after softmax, much of the probability sits on the token or tokens that spell "Paris". Sampling picks one, appends it, and repeats to produce the rest of the answer. Nothing in this step looks up a fact in a database. The knowledge is stored, imperfectly, in the trained weights, which is why a model can state a fact confidently and still be wrong.

## Limits and misconceptions

Three limits follow from how these models are built.

- **Hallucination.** A model is trained to produce likely text, not to check facts. It can write a fluent, confident sentence that is false, a failure called [hallucination](entry:hallucination). Post-training can reduce it but does not remove it; Ouyang and colleagues reported improved truthfulness alongside remaining simple mistakes.
- **A fixed context window.** At each step the model sees only the tokens in its context window, which has a maximum size. Text outside it is unavailable, and there is no persistent memory unless a system supplies information again.
- **Frozen knowledge.** Pretraining ends on a fixed body of text, so later facts are missing unless supplied in the prompt or added by later training.

Whether such a system understands language is contested. It produces text by statistical pattern completion, and critics note that this need not involve meaning in the human sense. Others argue that predicting text well enough requires building usable internal representations of the world. The question remains open. The contrast with [ELIZA](entry:eliza), a 1960s program that matched keywords to canned replies, is instructive: ELIZA had no model of language at all, while a large language model learns regularities from data, yet both can invite users to read understanding into fluent replies.

They now power chatbots, translation, summarisation and coding assistants.
