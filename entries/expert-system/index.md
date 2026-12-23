A doctor who wants a second opinion on an infection, an engineer checking that a computer order has every cable it needs, a chemist puzzling over an unknown molecule: in the 1970s and 1980s, programs called **expert systems** were built to stand in for the specialist in each of these jobs. An expert system stores a human expert's know-how as hundreds of if-then rules, and a general-purpose reasoning program chains those rules together to reach a conclusion and explain how it got there. A 1985 report by the US Congress's Office of Technology Assessment called them the first real commercial products of [artificial intelligence](entry:artificial-intelligence) research, and their boom and bust shaped the field for a generation.

## Intuition

Picture a binder of rules of thumb written by a senior specialist, and a junior colleague who knows nothing about the subject but follows the binder exactly. The colleague finds the rules that could settle the question, checks their conditions one by one, and asks the client only for facts no rule can work out. Asked "why do you want to know?", the colleague points to the page. The analogy breaks down at the edges: a human junior notices when a case is unlike anything in the binder, and an expert system does not.

## Definition

An expert system has three parts:

- a **knowledge base**, the domain knowledge, mostly written as rules of the form IF *conditions* THEN *conclusion*;
- an **inference engine**, a program that knows nothing about the domain and decides which rules to apply and in what order;
- an **explanation facility**, which shows the user the rules behind a question or a conclusion.

Keeping the knowledge apart from the engine was the key design idea: the rules could be read and extended without touching the program, and one engine could serve many domains.

```mermaid
flowchart LR
  E[Human expert] --> K[Knowledge engineer]
  K --> B[Knowledge base: if-then rules]
  B --> I[Inference engine]
  U[User] <--> I
  I --> X[Explanation of the reasoning]
```

The diagram shows the usual division of labour. A **knowledge engineer** interviews the expert, turns what they say into rules and tests them on real cases; the user only talks to the inference engine.

The engine can run the rules in two directions. **Forward chaining** starts from the known facts and fires every rule whose conditions they satisfy, adding the conclusions as new facts until nothing more follows. **Backward chaining** starts from a goal, such as "is the organism *E. coli*?", looks for rules that would conclude it, and treats each of their conditions as a new goal. It asks the user only for facts no rule can supply, which keeps the questions few and relevant.

## An example

MYCIN, built at Stanford in the 1970s to advise doctors on antibiotics for bacterial infections, used backward chaining. One of its rules, RULE037, says in effect: IF the organism's identity is not yet known with certainty, AND it stains gram-negative (a standard laboratory stain for sorting bacteria), AND it is rod-shaped, AND it grows in air, THEN there is strongly suggestive evidence (0.8) that the organism belongs to the Enterobacteriaceae, the family of bacteria that includes *E. coli*.

The 0.8 is a **certainty factor**, MYCIN's way of handling the hedged judgements real doctors make. Certainty factors run from −1 (definitely false) through 0 (no evidence either way) to +1 (definitely true). To decide the organism's class, the engine finds RULE037, then tries to establish the stain, shape and growth conditions, from other rules or by asking for laboratory results. Typing WHY during a consultation made MYCIN explain the rule it was working on.

The demo above runs a small backward-chaining engine on a toy set of 13 rules for identifying animals. Watch it ask only the questions its current rule needs, ask WHY at any point, then let a fruit bat or a spotted house cat answer to see what happens to cases its rules never anticipated.

## Three landmark systems

**DENDRAL**, begun at Stanford in 1965 after Joshua Lederberg suggested the problem to Edward Feigenbaum, worked out the structure of organic molecules from [mass spectrometry](entry:mass-spectrometry) data, with Bruce Buchanan and chemists from Carl Djerassi's laboratory supplying the chemistry. It led its authors to what they called the knowledge principle: a program's competence comes mainly from the specific knowledge it holds, not from the cleverness of its reasoning method. Its authors describe it as the first AI program applied to scientific reasoning, and note that whether it was the first expert system is debated, since some give that title to MYCIN.

**MYCIN** ended up with about 450 rules and about 1,000 further facts in tables. In a 1979 blinded test, eight infectious-disease specialists from outside Stanford rated treatment choices for ten patients with meningitis, without knowing that one of the prescribers was a program. MYCIN's choices were judged acceptable 65% of the time, against an average of 55.5% for five Stanford faculty members, and it scored higher than any of the nine human prescribers. It was never used routinely, and a planned trial on hospital wards never took place. It ran only on research computers that hospitals did not have, its builders judged it not cost-effective for such a narrow problem, and the team's medical work largely stopped after 1977. Its engine, stripped of the medical rules, became EMYCIN, an early expert-system **shell** into which other rule sets could be loaded.

**R1**, later called **XCON**, was written by John McDermott at Carnegie Mellon for Digital Equipment Corporation (DEC). It took a customer's order for a VAX-11/780 computer, added missing components and laid out how they fitted together. In 1980 it had 772 rules and was already in regular use in DEC's manufacturing, having configured over 500 orders. DEC later said XCON and a related system saved it more than $40 million a year.

## Boom and bust

Successes like XCON set off a boom in the early 1980s. Start-ups selling shells, consulting, and workstations built to run the AI programming language Lisp appeared at what one founder recalled as about one a week, and Feigenbaum held up Japan's Fifth Generation computer project as a threat that called for a national plan in response. The industry proved short-lived. Most companies struggled to build the in-house skills that building and maintaining the systems required, the market for Lisp computers collapsed as general-purpose workstations from firms such as Sun spread, and expert systems faded from discussion during the 1990s, a central part of the second [AI winter](entry:ai-winter). The rule-based approach did not vanish: expert-system shells were sold into the 1990s, smaller rule systems were built into other software, and many users preferred the humbler name **knowledge-based systems**.

## Limits and misconceptions

- **Knowledge acquisition was the bottleneck.** MYCIN's builders concluded that getting knowledge out of experts and into rules, not the reasoning, was the hard part. Rules also had to be maintained: by 1989 DEC employed 59 technical staff to keep XCON's rules up to date.
- **Rules are shallow and brittle.** MYCIN's rules mostly recorded associations without the causal knowledge behind them, and John McCarthy called expert systems brittle, because small changes in the domain left them out of date. Outside its rules a system does not know that it is lost: it either gives up or answers confidently anyway, as the demo's house cat shows.
- **Classic expert systems did not learn from data.** Their rules were written by hand, and automating that step was itself a research goal of the DENDRAL team. This is the main contrast with [machine learning](entry:machine-learning), in which a program's behaviour is learned from examples rather than written in by an expert. Some learned models, such as decision trees, still produce readable rules; others, such as [large language models](entry:large-language-model), offer no explicit rule for each step.
- **Good test results did not mean use in practice.** MYCIN matched experts on paper but was never used routinely: fitting into hospitals' computers and budgets was a separate problem.
