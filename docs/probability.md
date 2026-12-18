# Exact next-card probabilities

`src/game/core/probability.ts` enumerates the remaining cards in the shoe
instead of estimating with random simulation, so each result is exact for
the shoe composition you pass in.

## API

- `nextCardOutcomes(hand, remaining)` returns counts and probabilities for
  busting, reaching exactly 21, improving the hand total, and staying at
  or below the current total without busting.
- `bustProbability(hand, remaining)` is the bust probability on its own.
- `probabilityOfTotal(hand, remaining, target)` is the probability that
  one more card leaves the hand on a total from 17 to 21.

An empty `remaining` array throws a `RangeError`, as does a target outside
17-21.

## Example

Hard 16 (`10 + 6`) with four cards left in the shoe — `A`, `2`, `5`, `K`:

```ts
import { nextCardOutcomes } from '../src/game/core/probability';

const outcomes = nextCardOutcomes(hand, remaining);
// outcomes.bustProbability === 0.25      (only the K busts)
// outcomes.twentyOneProbability === 0.25 (only the 5 makes 21)
// outcomes.improveProbability === 0.75   (A -> 17, 2 -> 18, 5 -> 21)
```

## Scope and limits

These helpers describe only the next card. They do not model dealer play,
splits, doubles, surrender, insurance, payouts or later decisions, and a
low bust probability on one card does not by itself make hitting the best
play — that is what the basic-strategy table in `strategy.ts` is for.
"Improve" compares totals, so hitting a soft hand can count as
same-or-lower when an ace is demoted (soft 18 + 9 becomes hard 17).

## Tests

`tests/unit/probability.test.ts` covers hard and soft hands, exact
fractions, count totals, and the invalid-input cases. Run them with
`npm test`.
