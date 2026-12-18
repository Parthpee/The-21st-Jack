import type { Card } from './cards';
import { evaluateHand } from './hand';

/**
 * Exact one-card probabilities for a blackjack hand.
 *
 * These helpers enumerate the supplied remaining cards instead of using a
 * Monte Carlo estimate, so the result is exact for that shoe composition.
 * They describe only the next card: they do not model dealer play, splits,
 * doubles, surrender, payouts, or later decisions, and they are not a
 * betting recommendation.
 */
export interface NextCardOutcomes {
  /** Number of remaining cards that were enumerated. */
  totalCards: number;
  /** Cards that take the hand over 21. */
  bustCount: number;
  /** Cards that take the hand to exactly 21 without busting. */
  twentyOneCount: number;
  /** Non-busting cards whose resulting total is above the current total. */
  improveCount: number;
  /** Non-busting cards whose resulting total is at or below the current total. */
  sameOrLowerCount: number;
  bustProbability: number;
  twentyOneProbability: number;
  improveProbability: number;
  sameOrLowerProbability: number;
}

function requireRemaining(remaining: readonly Card[]): void {
  if (remaining.length === 0) {
    throw new RangeError('remaining must contain at least one card');
  }
}

/**
 * Enumerate every possible next card from `remaining`.
 *
 * "Improve" compares hand totals, so hitting a soft hand can land in
 * `sameOrLowerCount` when an ace is demoted from 11 to 1 (for example,
 * soft 18 + 9 becomes hard 17). Bust, improve and same-or-lower counts
 * always add up to `totalCards`; the 21 count is a subset of improve
 * unless the hand already totals 21.
 */
export function nextCardOutcomes(
  hand: readonly Card[],
  remaining: readonly Card[]
): NextCardOutcomes {
  requireRemaining(remaining);
  const currentTotal = evaluateHand([...hand]).total;

  let bustCount = 0;
  let twentyOneCount = 0;
  let improveCount = 0;
  let sameOrLowerCount = 0;

  for (const card of remaining) {
    const value = evaluateHand([...hand, card]);
    if (value.bust) {
      bustCount += 1;
    } else if (value.total > currentTotal) {
      improveCount += 1;
    } else {
      sameOrLowerCount += 1;
    }
    if (!value.bust && value.total === 21) {
      twentyOneCount += 1;
    }
  }

  const totalCards = remaining.length;
  return {
    totalCards,
    bustCount,
    twentyOneCount,
    improveCount,
    sameOrLowerCount,
    bustProbability: bustCount / totalCards,
    twentyOneProbability: twentyOneCount / totalCards,
    improveProbability: improveCount / totalCards,
    sameOrLowerProbability: sameOrLowerCount / totalCards
  };
}

/** Exact probability that one more card busts `hand`. */
export function bustProbability(
  hand: readonly Card[],
  remaining: readonly Card[]
): number {
  return nextCardOutcomes(hand, remaining).bustProbability;
}

/**
 * Exact probability that one more card leaves `hand` on `target`
 * (17-21). Targets outside that range are rejected because a standing
 * total below 17 or above 21 is not a meaningful one-card outcome here.
 */
export function probabilityOfTotal(
  hand: readonly Card[],
  remaining: readonly Card[],
  target: number
): number {
  requireRemaining(remaining);
  if (!Number.isInteger(target) || target < 17 || target > 21) {
    throw new RangeError('target must be an integer between 17 and 21');
  }
  let matches = 0;
  for (const card of remaining) {
    const value = evaluateHand([...hand, card]);
    if (!value.bust && value.total === target) matches += 1;
  }
  return matches / remaining.length;
}
