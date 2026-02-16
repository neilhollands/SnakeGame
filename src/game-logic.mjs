export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function keyForCell(cell) {
  return `${cell.x},${cell.y}`;
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function randomFood(snake, cols, rows, rng = Math.random) {
  const occupied = new Set(snake.map(keyForCell));
  const free = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const cell = { x, y };
      if (!occupied.has(keyForCell(cell))) {
        free.push(cell);
      }
    }
  }

  if (free.length === 0) {
    return null;
  }

  const idx = Math.floor(rng() * free.length);
  return free[idx];
}

export function createInitialState({ cols = 20, rows = 20, rng = Math.random } = {}) {
  const centerX = Math.floor(cols / 2);
  const centerY = Math.floor(rows / 2);
  const snake = [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY },
  ];

  return {
    cols,
    rows,
    snake,
    direction: 'right',
    food: randomFood(snake, cols, rows, rng),
    score: 0,
    status: 'running',
    reason: null,
  };
}

export function withDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  if (OPPOSITES[state.direction] === nextDirection) {
    return state;
  }

  return {
    ...state,
    direction: nextDirection,
  };
}

function isWallCollision(head, cols, rows) {
  return head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
}

function isSelfCollision(snake, nextHead, willGrow) {
  const body = willGrow ? snake : snake.slice(0, -1);
  return body.some((part) => sameCell(part, nextHead));
}

export function tick(state, rng = Math.random) {
  if (state.status !== 'running') {
    return state;
  }

  const delta = DIRECTIONS[state.direction];
  const currentHead = state.snake[0];
  const nextHead = { x: currentHead.x + delta.x, y: currentHead.y + delta.y };

  const willEat = state.food && sameCell(nextHead, state.food);

  if (isWallCollision(nextHead, state.cols, state.rows) || isSelfCollision(state.snake, nextHead, willEat)) {
    return {
      ...state,
      status: 'gameover',
      reason: 'collision',
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willEat) {
    nextSnake.pop();
  }

  if (!willEat) {
    return {
      ...state,
      snake: nextSnake,
    };
  }

  const nextFood = randomFood(nextSnake, state.cols, state.rows, rng);
  if (!nextFood) {
    return {
      ...state,
      snake: nextSnake,
      score: state.score + 1,
      food: null,
      status: 'gameover',
      reason: 'filled-grid',
    };
  }

  return {
    ...state,
    snake: nextSnake,
    score: state.score + 1,
    food: nextFood,
  };
}
