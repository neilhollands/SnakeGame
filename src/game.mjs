import { createInitialState, tick, withDirection } from './game-logic.mjs';

const GRID_SIZE = 20;
const TICK_MS = 150;

const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const pauseBtn = document.getElementById('pause');
const restartBtn = document.getElementById('restart');
const dirButtons = document.querySelectorAll('[data-dir]');

const cells = [];
for (let y = 0; y < GRID_SIZE; y += 1) {
  for (let x = 0; x < GRID_SIZE; x += 1) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.x = String(x);
    cell.dataset.y = String(y);
    gridEl.appendChild(cell);
    cells.push(cell);
  }
}

function idx(x, y) {
  return y * GRID_SIZE + x;
}

let state = createInitialState({ cols: GRID_SIZE, rows: GRID_SIZE });
let paused = false;

function applyDirection(direction) {
  state = withDirection(state, direction);
}

function statusText() {
  if (state.status === 'gameover') {
    return 'Game over. Press Restart to play again.';
  }

  if (paused) {
    return 'Paused';
  }

  return 'Use Arrow Keys or WASD to move.';
}

function render() {
  cells.forEach((cell) => {
    cell.className = 'cell';
  });

  for (const part of state.snake) {
    const cell = cells[idx(part.x, part.y)];
    if (cell) {
      cell.classList.add('snake');
    }
  }

  if (state.food) {
    const foodCell = cells[idx(state.food.x, state.food.y)];
    if (foodCell) {
      foodCell.classList.add('food');
    }
  }

  scoreEl.textContent = String(state.score);
  statusEl.textContent = statusText();
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
}

function reset() {
  state = createInitialState({ cols: GRID_SIZE, rows: GRID_SIZE });
  paused = false;
  render();
}

function step() {
  if (paused || state.status !== 'running') {
    return;
  }

  state = tick(state);
  render();
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const mapping = {
    arrowup: 'up',
    w: 'up',
    arrowdown: 'down',
    s: 'down',
    arrowleft: 'left',
    a: 'left',
    arrowright: 'right',
    d: 'right',
  };

  if (mapping[key]) {
    event.preventDefault();
    applyDirection(mapping[key]);
    return;
  }

  if (key === ' ') {
    event.preventDefault();
    if (state.status === 'running') {
      paused = !paused;
      render();
    }
  }
});

for (const button of dirButtons) {
  button.addEventListener('click', () => {
    applyDirection(button.dataset.dir);
    render();
  });
}

pauseBtn.addEventListener('click', () => {
  if (state.status !== 'running') {
    return;
  }
  paused = !paused;
  render();
});

restartBtn.addEventListener('click', reset);

setInterval(step, TICK_MS);
render();
