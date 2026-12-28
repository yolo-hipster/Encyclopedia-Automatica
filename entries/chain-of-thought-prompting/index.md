Ask a person "the cafeteria had 23 apples, used 20 and bought 6 more; how many now?" and they will probably work it out in two small steps. Ask a [large language model](entry:large-language-model) to answer in one go and it may blurt out a wrong number. **Chain-of-thought prompting** is the trick of getting the model to write out those intermediate steps, in plain language, before it gives its answer. On maths word problems and other multi-step tasks, this simple change made large models far more accurate, and it became one of the standard techniques of [prompt engineering](entry:prompt-engineering).

## How it works

A language model writes text one [token](entry:tokenization) (a word or piece of a word) at a time, predicting what comes next from everything before it, starting from a prompt. In **[few-shot](entry:few-shot-learning) prompting**, the prompt holds a handful of solved examples followed by a new question, and the model copies the pattern; this is called [in-context learning](entry:in-context-learning), because the model's weights do not change.

Chain-of-thought prompting changes only the examples. Instead of question–answer pairs, each example shows a question, a short worked solution in sentences, and then the answer. The model imitates the format, so for the new question it also writes a reasoning chain first and the answer last. Jason Wei and colleagues at Google named and tested the method in 2022, using eight hand-written examples for most of their maths benchmarks.

There is also a **[zero-shot](entry:zero-shot-learning)** version, with no examples at all. Takeshi Kojima and colleagues showed in 2022 that appending the phrase "Let's think step by step" after the question is often enough to make a model write a reasoning chain. A second prompt then asks for the final answer on its own.

A forerunner came in 2021, when Maxwell Nye and colleagues trained models to write intermediate results into a "scratchpad" before answering, which helped on tasks such as long addition and tracing what a program does.

## An example

The figure that opens Wei and colleagues' paper shows the idea with a single example in the prompt: Roger has 5 tennis balls and buys 2 cans of 3 balls each. The worked answer says that 2 cans of 3 is 6 balls, and 5 + 6 = 11.

Given the cafeteria question after a plain version of that example, which states only "The answer is 11", the figure shows the model answering 27. Given the same question after the worked version, it wrote that 23 − 20 = 3 apples were left, that 3 + 6 = 9, and answered 9, which is correct.

## How much it helps, and when

On GSM8K, a benchmark of grade-school maths word problems, Google's 540-billion-parameter PaLM model solved 17.9% of problems with standard prompting and 56.9% with chain-of-thought prompting. At the time that beat the best published result, about 55%, from a fine-tuned [GPT-3](entry:gpt) that ranked candidate solutions with a separately trained verifier.

In the models Wei and colleagues tested, gains appeared only at roughly 100 billion parameters or more. Their smaller models wrote fluent but illogical chains and often did worse than with standard prompting, so the authors described chain-of-thought reasoning as an [emergent ability](entry:emergent-abilities) of model scale. Zero-shot chain of thought also gave large jumps: with OpenAI's InstructGPT model text-davinci-002, Kojima and colleagues reported accuracy rising from 17.7% to 78.7% on the MultiArith benchmark and from 10.4% to 40.7% on GSM8K.

Later work found the benefit is narrower than those headline results suggest. Zayne Sprague and colleagues reviewed more than 100 papers and ran their own tests of 14 models on 20 datasets. Chain of thought helped mostly on maths and symbolic logic, with much smaller gains on other tasks.

## Self-consistency

A model usually writes one chain by greedy decoding, picking the most likely next token at each step, which does not guarantee the most likely chain overall (see [beam search](entry:beam-search)). Xuezhi Wang and colleagues proposed [sampling](entry:temperature-sampling) many different chains instead and keeping the final answer that the most chains agree on, a method they called **self-consistency**. In symbols, if a chain of reasoning $r$ leads to answer $a$, the method looks for

$$\hat a = \arg\max_a \sum_{r} P(r, a \mid x),$$

the answer $a$ with the most total probability over all the reasoning chains $r$ that lead to it, given the question $x$. A majority vote over sampled chains estimates this. On GSM8K it added 17.9 percentage points to chain-of-thought accuracy. Voting helps when wrong chains scatter over many different answers; if most errors land on the same wrong answer, the vote can favour it instead. The demo above shows both cases with a toy model.

## From prompts to reasoning models

Chain of thought began as a prompting trick, but it can also be trained in. In 2025 DeepSeek-AI described a model, DeepSeek-R1-Zero, trained with [reinforcement learning](entry:reinforcement-learning) without any human-written example chains. It was rewarded for correct, automatically checkable answers and for putting its reasoning between marker tags before the answer. Over training its reasoning grew longer, and behaviours such as checking and reflecting on its own steps appeared.

## Limits and misconceptions

- **A chain is not a proof.** Wei and colleagues noted that nothing guarantees the chain is correct, and that their results do not settle whether the network is "reasoning" in a human sense.
- **A chain may not be the real reason.** Miles Turpin and colleagues reordered the options in multiple-choice examples so that the right answer was always "(A)". Models then picked (A) more often, even when it was wrong, and wrote plausible explanations that never mentioned the pattern. With GPT-3.5 and Claude 1.0, accuracy fell by up to 36% across 13 tasks. A chain of thought can be a persuasive story rather than a faithful account of how the answer was reached, which limits its use for [explaining](entry:explainable-ai) a model's decisions.
- **More words cost more.** Every reasoning token has to be generated, so answers get slower and costlier; Sprague and colleagues suggest using chain of thought only where it helps.
