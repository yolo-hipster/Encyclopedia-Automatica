Picture a country where everyone drives on the right. No single driver gains anything by switching to the left, so the habit holds. A **Nash equilibrium** is this kind of resting point in a game: a choice for every player such that nobody can do better by changing only their own choice while everyone else keeps theirs. It is the central solution concept of non-cooperative [game theory](entry:game-theory), named after the mathematician John Nash, who proved in 1950 that every finite game has one, provided players are allowed to randomize.

## Intuition

Think of it as a state with no regrets about strategy. Each player looks at the strategies the others are using and finds that their own pays at least as much, on average, as anything else they could do. A strategy like that is called a **best response**, so a Nash equilibrium is a combination in which every player's strategy is a best response to all the others. When players randomize, a single round can still turn out badly: the guarantee is about what a strategy pays on average before the moves are revealed.

The analogy has limits. An equilibrium resists one player changing course alone, not a group changing together, and it says nothing about whether the outcome is good: some equilibria leave everyone worse off than they could be.

## Definition

A game has players numbered $1$ to $n$. Each player $i$ picks a strategy $s_i$ from a set $S_i$ of options and receives a payoff $u_i(s_1, \dots, s_n)$, a number that measures how much they like the result. Write $s_{-i}$ for the strategies of everyone except player $i$. A combination $s^* = (s_1^*, \dots, s_n^*)$ is a Nash equilibrium if, for every player $i$ and every alternative $s_i$ in $S_i$,

$$u_i(s_i^*, s_{-i}^*) \ge u_i(s_i, s_{-i}^*).$$

In words: holding the others fixed at their equilibrium choices, no player's payoff goes up when they swap their own choice for any other.

Players may also use a **mixed strategy**, a rule that picks among their options at random with fixed probabilities. Payoffs are then averages, weighted by those probabilities. A choice made without randomizing is called a pure strategy.

## Examples in a 2×2 table

Two friends each pick a café without talking. Each gets 2 if both go to A, 1 if both go to B, and 0 if they end up apart. Each cell lists the first friend's payoff, then the second's:

| | Friend 2: A | Friend 2: B |
|---|---|---|
| **Friend 1: A** | 2, 2 | 0, 0 |
| **Friend 1: B** | 0, 0 | 1, 1 |

To find the equilibria, check each cell: can either friend gain by moving alone? From (A, A), a lone switch drops the switcher from 2 to 0; from (B, B), from 1 to 0. So both are equilibria, even though both friends prefer A. The mismatched cells are not, because either friend gains by joining the other.

There is also a mixed equilibrium. If friend 2 goes to A with probability $q$, then A pays friend 1 an average of $2q$ and B pays $1 - q$. These are equal when $q = 1/3$. By symmetry, if each friend picks A one time in three, neither can gain by changing. Each then expects only $2/3$, less than either pure equilibrium gives.

The [prisoner's dilemma](entry:prisoners-dilemma) shows the other way an equilibrium can disappoint. Defecting is each player's best reply whatever the other does, so mutual defection is the unique equilibrium, although both would earn more by cooperating.

Some games have no pure equilibrium at all. In matching pennies, each player shows heads or tails, and the first player wins a coin if the faces match while the second wins if they differ. From every cell, the loser wants to switch. The only equilibrium is for both to pick heads or tails with probability $1/2$ each, which leaves the opponent nothing to exploit. Try all three games, plus a fourth, in the demo above.

## Nash's theorem

Nash's result is that every finite game, meaning finitely many players each with finitely many pure strategies, has at least one equilibrium if mixed strategies are allowed. He announced it in a two-page note in the *Proceedings of the National Academy of Sciences* in 1950. The proof there rests on Kakutani's [fixed-point theorem](entry:fixed-point-theorem), a tool he credited David Gale with suggesting. In a 1951 paper in the *Annals of Mathematics*, Nash gave a different proof, based on Brouwer's fixed-point theorem.

"Non-cooperative" here means that players act independently, without collaboration or communication. Nash contrasted this with the theory of [John von Neumann](entry:john-von-neumann) and Oskar Morgenstern, which studied coalitions. In 1994 Nash shared the Prize in Economic Sciences with John Harsanyi and Reinhard Selten "for their pioneering analysis of equilibria in the theory of non-cooperative games".

## Where it's used

- **Economics.** The Nobel committee noted that the equilibrium had become a standard tool across economic theory, from competition between firms to trade and macroeconomic policy.
- **Evolutionary biology.** John Maynard Smith's [evolutionarily stable strategy](entry:evolutionarily-stable-strategy) describes a behaviour that, once common in a population, cannot be invaded by rare mutants. Every evolutionarily stable strategy is a Nash equilibrium, but not every Nash equilibrium is evolutionarily stable.
- **Machine learning.** A [generative adversarial network](entry:generative-adversarial-network) pits a generator that makes fake data against a discriminator that tries to spot it. Its inventors framed training as a two-player [minimax](entry:minimax) game whose ideal solution has the generator reproducing the data and the discriminator reduced to guessing, with probability 1/2 for every input.

## Limits and misconceptions

- **An equilibrium is not an optimum.** It guarantees only that nobody gains by deviating alone. The prisoner's dilemma and the café game both have equilibria that every player would gladly trade for another outcome.
- **It does not always predict what happens.** When a game has several equilibria, the definition alone cannot say which one players will reach. This motivated refinements such as Selten's subgame-perfect equilibrium (1965), which demands an equilibrium in every subgame, meaning every self-contained continuation of a game played in stages, so that only credible threats count. A monopolist's threat of a price war, say, is ignored if the war would be too costly to wage.
- **It assumes a lot of knowledge.** In its classic form, each player knows the others' options and payoffs. Harsanyi showed in 1967–68 how to analyse games in which players have only beliefs about one another.
