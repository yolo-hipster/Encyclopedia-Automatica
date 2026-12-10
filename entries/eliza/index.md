A user types "Well, my boyfriend made me come here." The computer answers "YOUR BOYFRIEND MADE YOU COME HERE." It has only swapped "my" for "your" and "me" for "you", yet to many users it felt like being listened to. ELIZA, the program behind this exchange, was written by Joseph Weizenbaum at MIT and described in 1966 as a tool for studying [natural language](entry:natural-language-processing) conversation between people and machines. It held typed conversations in English without any knowledge of what the words meant, and it is usually called the first [chatbot](entry:chatbot).

## The rules

ELIZA is split into two parts. The program itself knows nothing about any topic. What it says comes from a **script**, a separate list of keywords and rules that Weizenbaum treated as data rather than code. Swapping the script changes the conversation, and by 1966 scripts existed in Welsh and German as well as English. For each sentence the user types, ELIZA does roughly this:

1. **Swap pronouns.** First-person words become second-person words and the reverse: "I" becomes "YOU", "my" becomes "YOUR".
2. **Find the keyword.** Each keyword in the script has a **rank**, a number saying how interesting it is. ELIZA scans the sentence and keeps the highest-ranked keyword it finds. If it reaches a comma or full stop after finding a keyword, it throws away the rest of the input; if it hasn't found one yet, it throws away the part before the punctuation and keeps reading.
3. **Take the sentence apart.** The keyword comes with one or more **decomposition rules**, patterns such as (0 YOU 0 ME), where 0 stands for any number of words. The first pattern that fits splits the sentence into numbered pieces.
4. **Put a reply together.** Each pattern has **reassembly rules**, reply templates that can reuse the pieces by number. ELIZA cycles through a pattern's templates in turn, so the same kind of sentence doesn't always get the same answer.

Weizenbaum's own example is "It seems that you hate me". The pattern (0 YOU 0 ME) cuts it into four pieces: "It seems that", "you", "hate" and "me". The template (WHAT MAKES YOU THINK I 3 YOU) then produces "WHAT MAKES YOU THINK I HATE YOU", with piece 3 dropped into place.

Two fallbacks cover sentences with no keyword. A reserved keyword, NONE, supplies content-free remarks such as "PLEASE GO ON" or "I SEE". A second mechanism, MEMORY, sounds smarter: when "my" is the winning keyword, ELIZA also files away a transformed copy of the sentence, and later, when a sentence has no keyword, it can bring that copy back as its reply.

## A conversation, step by step

Weizenbaum's paper prints a sample conversation with the script that imitates a therapist. Its lines show each rule at work, and the demo above replays them:

| The user typed | ELIZA replied | What happened |
|---|---|---|
| Men are all alike. | IN WHAT WAY | the keyword "alike" has a stock reply |
| They're always bugging us about something or other. | CAN YOU THINK OF A SPECIFIC EXAMPLE | the keyword "always" |
| Well, my boyfriend made me come here. | YOUR BOYFRIEND MADE YOU COME HERE | keyword "my"; pronouns swapped and echoed |
| He says I'm depressed much of the time. | I AM SORRY TO HEAR YOU ARE DEPRESSED | a pattern catches a word for sadness |
| It's true. I am unhappy. | DO YOU THINK COMING HERE WILL HELP YOU NOT TO BE UNHAPPY | same pattern, next template |

The conversation ends with the user typing "Bullies.", a sentence with no keyword. ELIZA reaches into its memory and replies "DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR BOYFRIEND MADE YOU COME HERE", which looks like insight but is bookkeeping.

## Why a psychotherapist

The best-known script, DOCTOR, made ELIZA act like a Rogerian psychotherapist, one who mostly reflects a client's words back instead of offering facts or advice. Weizenbaum chose this role on purpose. In a psychiatric interview, he wrote, the listener can act as if they know almost nothing about the real world, so a program that truly knows nothing gives itself away less often.

The name comes from Eliza Doolittle of *Pygmalion* fame: like her, Weizenbaum wrote, the program could be taught to speak better.

## The ELIZA effect

Weizenbaum was disturbed by how readily people confided in the program. His secretary, who had watched him build it, asked him to leave the room so she could talk to it in private. Some psychiatrists, notably Kenneth Colby at Stanford, saw it as a first step towards automated therapy. Weizenbaum detested the idea, and in 1976 he published *Computer Power and Human Reason*, a book arguing that there are tasks computers ought not to be given, whether or not they can do them, above all tasks that call for wisdom.

His 1966 paper already drew the lesson: ELIZA shows how easy it is to create and keep up "the illusion of understanding". The tendency to read understanding and feeling into a program's output is now called the **ELIZA effect**. ELIZA is often compared with today's chatbots built on [large language models](entry:large-language-model), though the gap is vast: one Stanford researcher likened the comparison to setting a 747 beside the Wright brothers' plane.

## Lost and found

The original ELIZA ran on MIT's time-sharing system, an early way for many users at terminals to share one computer, on an IBM 7094. It was written in MAD-SLIP: the programming language MAD plus SLIP, a library for handling lists of words that Weizenbaum had built himself. Most people later met ELIZA through rewrites. A version in the language Lisp by Bernie Cosell spread among universities over the ARPANET, an early forerunner of the internet, and a BASIC version by Jeff Shrager spread with the personal computers of the late 1970s.

The original MAD-SLIP code, meanwhile, went unseen for at least 50 years. In 2021 Jeff Shrager and MIT archivist Myles Crowley found a printout of it among Weizenbaum's papers at MIT: about 2,600 lines of mostly uncommented code, attached to an early version of the DOCTOR script. A team of researchers then got it running again on an emulated IBM 7094, which they described in 2025.
