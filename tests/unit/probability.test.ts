import { describe, expect, it } from 'vitest';
import {
  bustProbability,
  nextCardOutcomes,
  probabilityOfTotal
} from '../../src/game/core/probability';
import type { Card } from '../../src/game/core/cards';

const card = (rank: Card['rank'], suit: Card['suit'] = '♠'): Card => ({
  rank,
  suit,
  value: rank === 'A' ? 11 : ['J', 'Q', 'K'].includes(rank) ? 10 : Number(rank),
  count: ['2', '3', '4', '5', '6'].includes(rank)
    ? 1
    : ['10', 'J', 'Q', 'K', 'A'].includes(rank)
      ? -1
      : 0,
  red: suit === '♥' || suit === '♦'
});

describe('nextCardOutcomes', () => {
  it('counts bust, improve and 21 cards exactly for hard 16', () => {
    // Remaining A,2,5,K: A->17, 2->18, 5->21 improve; K busts.
    const outcomes = nextCardOutcomes(
      [card('10'), card('6')],
      [card('A'), card('2'), card('5'), card('K')]
    );
    expect(outcomes.totalCards).toBe(4);
    expect(outcomes.bustCount).toBe(1);
    expect(outcomes.twentyOneCount).toBe(1);
    expect(outcomes.improveCount).toBe(3);
    expect(outcomes.sameOrLowerCount).toBe(0);
    expect(outcomes.bustProbability).toBe(0.25);
    expect(outcomes.twentyOneProbability).toBe(0.25);
  });

  it('never busts a soft hand on one card', () => {
    // Soft 18 + 9 demotes the ace: hard 17, counted as same-or-lower.
    const outcomes = nextCardOutcomes(
      [card('A'), card('7')],
      [card('9'), card('3'), card('K')]
    );
    expect(outcomes.bustCount).toBe(0);
    expect(outcomes.sameOrLowerCount).toBe(2); // 9 -> hard 17, K -> hard 18
    expect(outcomes.improveCount).toBe(1); // 3 -> 21
    expect(outcomes.twentyOneCount).toBe(1);
  });

  it('counts add up to the number of remaining cards', () => {
    const outcomes = nextCardOutcomes(
      [card('9'), card('3')],
      [card('2'), card('7'), card('10'), card('A'), card('K')]
    );
    expect(
      outcomes.bustCount + outcomes.improveCount + outcomes.sameOrLowerCount
    ).toBe(outcomes.totalCards);
  });

  it('rejects an empty remaining shoe', () => {
    expect(() => nextCardOutcomes([card('10'), card('6')], [])).toThrow(
      RangeError
    );
  });
});

describe('bustProbability', () => {
  it('is zero for hard 11 against any single card', () => {
    expect(
      bustProbability([card('5'), card('6')], [card('K'), card('A')])
    ).toBe(0);
  });

  it('is one for hard 20 when only ten-value cards remain', () => {
    expect(
      bustProbability([card('K'), card('Q')], [card('10'), card('J')])
    ).toBe(1);
  });
});

describe('probabilityOfTotal', () => {
  it('gives the exact chance of landing on 21 from hard 16', () => {
    expect(
      probabilityOfTotal(
        [card('10'), card('6')],
        [card('5'), card('4'), card('K'), card('2')],
        21
      )
    ).toBe(0.25);
  });

  it('rejects targets outside 17-21', () => {
    expect(() =>
      probabilityOfTotal([card('10'), card('6')], [card('5')], 16)
    ).toThrow(RangeError);
    expect(() =>
      probabilityOfTotal([card('10'), card('6')], [card('5')], 22)
    ).toThrow(RangeError);
  });
});
