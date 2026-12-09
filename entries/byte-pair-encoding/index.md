A program that reads text has to decide what its smallest units are. Whole words are too many: no list can hold every name, typo and compound that will ever turn up. Single letters are too few: each one carries almost no meaning. Byte-pair encoding (BPE) settles on something in between. It starts from single characters and repeatedly glues together the pair that appears most often, until it has a vocabulary of word pieces of the size its user asked for. Common words end up as one piece, and rare words are spelled out of several.

## How it works

Training needs a body of text and one number: how many merges to perform.

1. Split every word into its characters, and add a marker for the end of the word.
2. Count every pair of neighbouring symbols across the whole text.
3. Replace the most frequent pair, everywhere it occurs, with one new symbol made of the two.
4. Repeat from step 2 until the chosen number of merges is reached, or until no pair is left to merge.

Pairs are never formed across the boundary between two words. The result is an ordered list of merges. The final vocabulary is the starting characters plus one new symbol per merge performed, so its largest possible size is known in advance. That matters for [tokenization](entry:tokenization) in neural networks, which keep one learned [embedding](entry:embedding) per vocabulary item.

To split new text, each word is broken into characters, the same end-of-word marker is added, and the merges are replayed in the order they were learned. This works for words that never appeared in training.

## A worked example

Take a tiny text in which "tan" appears 4 times, "ten" 3 times, "ant" 3 times, "tent" twice and "tanned" twice. With `_` as the end-of-word marker, it starts as:

```
t a n _  (4)    t e n _  (3)    a n t _  (3)    t e n t _  (2)    t a n n e d _  (2)
```

The pair `a n` occurs 9 times, more than any other, so the first merge creates `an`. The most frequent pair is then `t an`, 6 times, which creates `tan`. For the third merge, three pairs are tied at 5 occurrences; suppose the tie goes to `e n`, creating `en`. The text is now:

```
tan _    t en _    an t _    t en t _    tan n e d _
```

The vocabulary began with 6 symbols (`t`, `a`, `n`, `e`, `d`, `_`) and now has 9. The word "tenant" was never in the text, but replaying the three merges still splits it into known pieces: `t en an t _`.

## Choosing the number of merges

The number of merges is the only setting. With too few, text is cut into very short pieces, and a sentence becomes a long sequence for the model to read. With too many, almost every word in the training text gets a symbol of its own, and the method drifts back towards a plain word list. Tens of thousands of merges are typical: the original GPT model's vocabulary has 478 base symbols plus 40,000 merges.

## Guarantees

Each merge is chosen greedily: the algorithm takes the most frequent pair at that moment and never reconsiders, so nothing guarantees the best possible vocabulary of its size. What it does guarantee is coverage. Any word made of known characters can be written with the vocabulary, so no word has to be replaced by an "unknown" placeholder.

## Weaknesses and variants

The pieces follow frequency, not meaning. They sometimes line up with real word parts such as a stem and an ending, but nothing in the method requires it.

Text containing a character that never appeared in training still cannot be represented. Byte-level BPE removes that gap by starting from the 256 possible byte values instead of characters: GPT-2's vocabulary of 50,257 items is those 256 bytes, 50,000 merges and one end-of-text marker. Joint BPE learns a single set of merges from two languages together, so that a name tends to be split the same way in both.

Other subword methods choose their pieces differently. WordPiece scores a candidate pair by how much more often its parts occur together than their separate frequencies would predict. Unigram works in the opposite direction, starting from a large set of candidate pieces and pruning it.

## History

Philip Gage described byte-pair encoding in the *C Users Journal* in February 1994 as a way to compress files. His version replaced the most frequent pair of adjacent bytes with a byte value that did not occur in the data, and stored the table of replacements ahead of the packed data. He reported compression close to that of the widely used LZW method, with slower compression but faster expansion.

In 2016 Rico Sennrich, Barry Haddow and Alexandra Birch adapted the idea to machine translation. Translation systems of the time had a fixed vocabulary and handled a rare word by looking it up in a back-off dictionary. Encoding rare words as sequences of subword units instead improved translation quality by up to 1.1 BLEU, a standard score for comparing a translation with human references, from English to German, and by up to 1.3 from English to Russian. The approach spread to language models generally. The Hugging Face Transformers library, a widely used collection of models, describes BPE as its most popular tokenization algorithm, used by model families such as Llama and Gemma. A [large language model](entry:large-language-model) built on the [transformer](entry:transformer) design reads and writes these pieces, called tokens, and its [context window](entry:context-window) is counted in them.
