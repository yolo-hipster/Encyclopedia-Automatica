Before moving, a careful chess player asks: "If I play this, what is the opponent's best answer?" **Minimax** turns that habit into a rule. In a two-player game where one side's gain is the other's loss, it assumes the opponent always picks the reply that is worst for you, and chooses the move whose worst case is best. It is the search behind classic game programs such as [Deep Blue](entry:deep-blue), and it also names a central theorem of [game theory](entry:game-theory).

## How it works

A game can be drawn as a **game tree**: the current position is the root, each legal move a branch, and the leaves are finished games. Each finished game gets a score, for example +1 if the first player wins, 0 for a draw and −1 for a loss. The first player, MAX, wants the score high; the second, MIN, wants it low. The game is **zero-sum**: one player's gain is the other's loss.

Minimax gives every position a value, working back from the leaves:

1. A finished position is worth its score.
2. A position with MAX to move is worth the **largest** value among the positions one move away.
3. A position with MIN to move is worth the **smallest** of them.
4. At the root, MAX plays the move leading to the highest value.

In pseudocode:

```
function minimax(position):
    if position is finished:
        return its score
    values = [minimax(p) for each position p one move away]
    if MAX is to move:
        return max(values)
    else:
        return min(values)
```

A shorter, equivalent form is called **negamax**. It scores each position for the player to move and uses $\max(a, b) = -\min(-a, -b)$: a position is worth the largest of its children's values with their signs flipped.

## A worked example

MAX has three moves, L, M and R. MIN has three replies to each, ending the game with these scores:

| MAX's move | Scores after MIN's three replies | Worst case for MAX |
|---|---|---|
| L | 6, 4, 9 | 4 |
| M | 1, 12, 5 | 1 |
| R | 7, 5, 10 | 5 |

MIN will pick the smallest score in each row, so the three moves are worth 4, 1 and 5. MAX plays R and is guaranteed at least 5. Aiming for the 12 in row M would end with 1, because MIN never allows the 12.

Tic-tac-toe can be searched completely: there are only 255,168 distinct ways to play a game out. Minimax gives the empty board a value of 0, the well-known fact that the game is a draw when both sides play their best. The demo above shows the value of every empty square.

## Choosing its parameters

For real games the tree is far too big. In a 1950 paper on programming a computer to play chess, [Claude Shannon](entry:claude-shannon) described this kind of search and estimated that following every line of play to the end would mean looking at about $10^{120}$ variations. Programs therefore stop at a fixed **search depth**, counted in moves, and score the positions reached with an **evaluation function**, a formula that estimates how good a position is. Shannon's example counted material (queen 9, rook 5, bishop or knight 3, pawn 1) and added terms such as mobility.

- **Depth:** too shallow, and the program walks into traps it cannot see; in the demo, a computer looking two moves ahead can be beaten. Each extra move of depth improves play but multiplies the cost.
- **Evaluation function:** once the search is cut off, the result is only as good as this estimate, and optimal play is no longer guaranteed.

## Guarantees and cost

Searched to the end of the game, minimax plays optimally against an optimal opponent: no other strategy guarantees MAX more. If each position has about $b$ legal moves (the **branching factor**) and games last about $m$ moves, the search looks at roughly $b^m$ positions, written $O(b^m)$. Chess, with about 35 moves per position and games of around 100 moves, is far out of reach.

**[Alpha-beta pruning](entry:alpha-beta-pruning)** gives the same answer while skipping branches that cannot change the decision. In the worked example, once L guarantees 4, the first reply to M (score 1) shows M is worse, so M's other replies need not be looked at. The saving depends on move order: with the strongest move always tried first, the cost drops to about $O(b^{m/2})$, which roughly doubles the depth a program can search in the same time. Donald Knuth and Ronald Moore published a detailed analysis of the method in 1975.

## Weaknesses and variants

- **The horizon problem.** A depth-limited search can stop in the middle of a fight, for example halfway through an exchange of pieces, and misjudge the position. Shannon criticised fixed-depth search for this and proposed following forcing lines further, evaluating only quiet positions.
- **It assumes a perfect opponent.** Against a weak player it may pass up a move that would probably win for one that is merely safe.
- **Its scope is narrow.** The basic method needs two players with opposed interests, taking turns, with nothing hidden and no dice.

## The minimax theorem

When players move at the same time, a guaranteed value may not exist. In matching pennies, each player shows heads or tails, and the first wins a coin if they match while the second wins if they differ. Whichever face the first player commits to, the second can beat it, so the first can guarantee only −1, while the second cannot hold the first below +1.

[John von Neumann](entry:john-von-neumann) proved in 1928 that the gap closes once players may use **mixed strategies**, fixed probabilities for each option. For every two-player zero-sum game with finitely many options,

$$\max_{p} \min_{q} \; p^{\top} A q = \min_{q} \max_{p} \; p^{\top} A q,$$

where $A$ is the table of payoffs to the first player, and the maximum and minimum range over the first player's probabilities $p$ and the second's $q$. The common number is the **value** of the game: on average, the first player can secure at least that much, and the second can hold the first to no more. In matching pennies, each side shows heads half the time and the value is 0. The [Nash equilibrium](entry:nash-equilibrium) is a related idea of a stable choice for games that need not be zero-sum.
