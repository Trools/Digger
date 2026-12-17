import { describe, expect, it } from 'vitest';
import { bagFullMessage } from '../../src/ui/hud';
import { newGame } from '../../src/core/game';
import { BAG_LEVELS } from '../../src/core/balance';

const full = { copper: BAG_LEVELS[0].capacity, silver: 0, gold: 0 };

describe('T20 bagFullMessage', () => {
  it('shows nothing while there is room in the bag', () => {
    const g = newGame(1);
    expect(bagFullMessage(g)).toBeNull();
    expect(bagFullMessage({ ...g, cargo: { ...full, copper: full.copper - 1 } })).toBeNull();
  });

  it('tells you to go up when the bag is full underground', () => {
    const g = { ...newGame(1), cargo: full, player: { x: 3, y: 8 } };
    expect(bagFullMessage(g)).toBe('Bag full! Go up to sell');
  });

  it('tells you to sell when the bag is full at the surface', () => {
    const g = { ...newGame(1), cargo: full, player: { x: 3, y: 0 } };
    expect(bagFullMessage(g)).toBe('Bag full! Sell your cargo');
  });
});
