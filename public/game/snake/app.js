const N = 20;
const KEY = 'snake.best';
const TICK = 120;

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const el = {
  score: document.getElementById('score'),
  best: document.getElementById('best'),
  pause: document.getElementById('pause'),
  over: document.getElementById('over'),
  overTitle: document.getElementById('overTitle'),
  overSub: document.getElementById('overSub'),
  start: document.getElementById('start'),
};

let cell = 0;
let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let timer = null;
let running = false;
let dead = false;

function resize() {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * dpr);
  cv.height = Math.round(r.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cell = r.width / N;
  draw();
}

function readBest() {
  const v = Number(localStorage.getItem(KEY));
  return v > 0 ? v : 0;
}

function paintBest() {
  const b = readBest();
  el.best.textContent = b ? String(b) : '—';
}

function placeFood() {
  let free = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
    }
  }
  food = free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
}

function reset() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  dead = false;
  el.score.textContent = '0';
  placeFood();
  paintBest();
  draw();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function draw() {
  const w = cv.getBoundingClientRect().width;
  ctx.clearRect(0, 0, w, w);

  // 空网格
  ctx.fillStyle = 'rgba(238, 228, 218, 0.28)';
  const pad = cell * 0.06;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      roundRect(x * cell + pad, y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.18);
      ctx.fill();
    }
  }

  // 食物
  ctx.fillStyle = '#edc22e';
  roundRect(food.x * cell + pad, food.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.3);
  ctx.fill();

  // 蛇
  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? '#5c4c3f' : '#8f7a66';
    roundRect(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.28);
    ctx.fill();
  });
}

function step() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N) return die();
  if (snake.some((s) => s.x === head.x && s.y === head.y)) return die();

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 1;
    el.score.textContent = String(score);
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function die() {
  stop();
  dead = true;
  const b = readBest();
  const better = !b || score > b;
  if (better) localStorage.setItem(KEY, String(score));
  paintBest();
  el.overTitle.textContent = 'Game over';
  el.overSub.textContent = better
    ? 'New best: ' + score
    : score + ' points · best is ' + readBest();
  el.start.textContent = 'Play again';
  el.over.hidden = false;
}

function start() {
  reset();
  el.over.hidden = true;
  el.pause.textContent = 'Pause';
  running = true;
  if (timer) clearInterval(timer);
  timer = window.setInterval(step, TICK);
}

function stop() {
  running = false;
  if (timer) clearInterval(timer);
  timer = null;
}

function togglePause() {
  if (dead) return start();
  if (!running) {
    if (!snake.length || el.over.hidden === false) return start();
    running = true;
    el.pause.textContent = 'Pause';
    timer = window.setInterval(step, TICK);
    el.over.hidden = true;
    return;
  }
  stop();
  el.pause.textContent = 'Play';
  el.overTitle.textContent = 'Paused';
  el.overSub.textContent = 'Take your time.';
  el.start.textContent = 'Resume';
  el.over.hidden = false;
}

function turn(x, y) {
  if (dir.x === -x && dir.y === -y) return;
  nextDir = { x, y };
}

document.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'ArrowUp' || k === 'w' || k === 'W') { turn(0, -1); e.preventDefault(); }
  else if (k === 'ArrowDown' || k === 's' || k === 'S') { turn(0, 1); e.preventDefault(); }
  else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { turn(-1, 0); e.preventDefault(); }
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') { turn(1, 0); e.preventDefault(); }
  else if (k === ' ') { togglePause(); e.preventDefault(); }
});

let touch = null;
cv.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  touch = { x: t.clientX, y: t.clientY };
}, { passive: true });

cv.addEventListener('touchend', (e) => {
  if (!touch) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touch.x;
  const dy = t.clientY - touch.y;
  if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
  if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
  else turn(0, dy > 0 ? 1 : -1);
  touch = null;
});

el.pause.addEventListener('click', togglePause);
el.start.addEventListener('click', () => {
  if (running) { el.over.hidden = true; return; }
  if (!dead && snake.length && el.start.textContent === 'Resume') {
    running = true;
    el.pause.textContent = 'Pause';
    el.over.hidden = true;
    timer = window.setInterval(step, TICK);
    return;
  }
  start();
});

window.addEventListener('resize', resize);

reset();
resize();
el.over.hidden = false;