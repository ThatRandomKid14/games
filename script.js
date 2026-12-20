const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');

const GRID_SIZE = 20;
const TILE_SIZE = canvas.width / GRID_SIZE;
const BASE_SPEED = 140; // ms per move
const MIN_SPEED = 65;

let snake = [];
let food = { x: 0, y: 0 };
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = Number(localStorage.getItem('neonSnakeHighScore')) || 0;
let gameLoop = null;
let speed = BASE_SPEED;
let isRunning = false;
let isPaused = false;

highScoreEl.textContent = highScore;

function initGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = BASE_SPEED;
  scoreEl.textContent = score;
  isPaused = false;
  spawnFood();
  draw();
}

function startGame() {
  if (gameLoop) clearTimeout(gameLoop);
  initGame();
  isRunning = true;
  overlay.classList.add('hidden');
  pauseBtn.disabled = false;
  pauseBtn.textContent = 'PAUSE';
  tick();
}

function togglePause() {
  if (!isRunning) return;
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? 'RESUME' : 'PAUSE';

  if (isPaused) {
    clearTimeout(gameLoop);
    overlayTitle.textContent = 'PAUSED';
    overlaySubtitle.textContent = 'Press Space or Resume to continue';
    startBtn.textContent = 'RESUME';
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
    tick();
  }
}

function gameOver() {
  isRunning = false;
  clearTimeout(gameLoop);
  pauseBtn.disabled = true;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('neonSnakeHighScore', highScore);
    highScoreEl.textContent = highScore;
  }

  overlayTitle.textContent = 'GAME OVER';
  overlaySubtitle.textContent = `Final Score: ${score}`;
  startBtn.textContent = 'PLAY AGAIN';
  overlay.classList.remove('hidden');
}

function tick() {
  if (!isRunning || isPaused) return;

  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Wall collision
  if (
    head.x < 0 ||
    head.x >= GRID_SIZE ||
    head.y < 0 ||
    head.y >= GRID_SIZE
  ) {
    return gameOver();
  }

  // Self collision
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    return gameOver();
  }

  snake.unshift(head);

  // Food collision
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    speed = Math.max(MIN_SPEED, speed - 3);
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
  gameLoop = setTimeout(tick, speed);
}

function spawnFood() {
  let valid = false;
  while (!valid) {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    valid = !snake.some(seg => seg.x === food.x && seg.y === food.y);
  }
}

function draw() {
  // Background
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle Grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i++) {
    ctx.beginPath();
    ctx.moveTo(i * TILE_SIZE, 0);
    ctx.lineTo(i * TILE_SIZE, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * TILE_SIZE);
    ctx.lineTo(canvas.width, i * TILE_SIZE);
    ctx.stroke();
  }

  // Food
  const fx = food.x * TILE_SIZE + TILE_SIZE / 2;
  const fy = food.y * TILE_SIZE + TILE_SIZE / 2;
  ctx.save();
  ctx.shadowColor = '#ff2e63';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ff2e63';
  ctx.beginPath();
  ctx.arc(fx, fy, TILE_SIZE * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Snake
  snake.forEach((seg, index) => {
    const isHead = index === 0;
    const x = seg.x * TILE_SIZE + 2;
    const y = seg.y * TILE_SIZE + 2;
    const size = TILE_SIZE - 4;

    ctx.save();
    ctx.fillStyle = isHead ? '#00ff88' : '#00c975';
    if (isHead) {
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, isHead ? 6 : 4);
    ctx.fill();
    ctx.restore();
  });
}

function setDirection(dir) {
  const dirs = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const d = dirs[dir];
  if (!d) return;

  // Prevent reversing directly into itself
  if (d.x === -direction.x && d.y === -direction.y) return;
  nextDirection = d;
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    e.preventDefault();
  }

  if (key === ' ') {
    if (isRunning) togglePause();
    else startGame();
    return;
  }

  if (key === 'arrowup' || key === 'w') setDirection('up');
  if (key === 'arrowdown' || key === 's') setDirection('down');
  if (key === 'arrowleft' || key === 'a') setDirection('left');
  if (key === 'arrowright' || key === 'd') setDirection('right');
});

// Button controls
startBtn.addEventListener('click', () => {
  if (isPaused) togglePause();
  else startGame();
});
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', startGame);

// On-screen D-Pad controls
document.querySelectorAll('.d-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    setDirection(btn.dataset.dir);
  });
});

// Touch Swipe controls
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const minSwipe = 25;

  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > minSwipe) {
    setDirection(dx > 0 ? 'right' : 'left');
  } else if (Math.abs(dy) > minSwipe) {
    setDirection(dy > 0 ? 'down' : 'up');
  }
}, { passive: true });

// Initial render
initGame();