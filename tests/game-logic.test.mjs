import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, tick, withDirection, randomFood } from '../src/game-logic.mjs';

function stubRng(values) {
  let i = 0;
  return () => {
    const value = values[Math.min(i, values.length - 1)] ?? 0;
    i += 1;
    return value;
  };
}

test('moves one cell per tick in current direction', () => {
  const state = createInitialState({ cols: 8, rows: 8, rng: () => 0 });
  const next = tick(state, () => 0);

  assert.deepEqual(next.snake[0], {
    x: state.snake[0].x + 1,
    y: state.snake[0].y,
  });
  assert.equal(next.score, 0);
  assert.equal(next.status, 'running');
});

test('rejects opposite direction changes', () => {
  const state = createInitialState({ cols: 8, rows: 8, rng: () => 0 });
  const changed = withDirection(state, 'left');
  assert.equal(changed.direction, 'right');
});

test('grows and increases score after eating food', () => {
  const base = {
    cols: 6,
    rows: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    direction: 'right',
    food: { x: 3, y: 2 },
    score: 0,
    status: 'running',
    reason: null,
  };

  const next = tick(base, () => 0);
  assert.equal(next.snake.length, 4);
  assert.equal(next.score, 1);
  assert.equal(next.status, 'running');
  assert.notDeepEqual(next.food, { x: 3, y: 2 });
});

test('ends game on wall collision', () => {
  const base = {
    cols: 4,
    rows: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ],
    direction: 'right',
    food: { x: 0, y: 0 },
    score: 0,
    status: 'running',
    reason: null,
  };

  const next = tick(base);
  assert.equal(next.status, 'gameover');
  assert.equal(next.reason, 'collision');
});

test('randomFood only places food in empty cells', () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];

  const food = randomFood(snake, 2, 2, stubRng([0]));
  assert.deepEqual(food, { x: 1, y: 1 });
});
