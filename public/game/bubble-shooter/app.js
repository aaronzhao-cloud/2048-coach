const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');

const COLS = 9;
const COLORS = ['#e8735a', '#edc22e', '#7bb36b', '#6d9bd6', '#b98fd0'];
const BEST_KEY = 'bubble.best';

const LOSE_TITLES = [
  'The bubbles won.',
  'Too many bubbles. Rude.',
  'Board says no.',
  'Bubble economy collapsed.',
  'That escalated bubbly.',
];

const WIN_TITLES = [
  'Board cleared.',
  'All popped. Show-off.',
  'Nothing left. Suspiciously tidy.',
];

const el = {
  score: document.getElementById('score'),
  best: document.getElementById('best'),
  newBtn: document.getElementById('new'),
  over: document.getElementById('over'),
  overTitle: document.getElementById('overTitle'),
  overSub: document.getElementById('overSub'),
  again: document.getElementById('again'),
  tip: document.getElementById('tip'),
};

let W = 0, H = 0, R = 20, ROW_H = 34;
let rows = [];
let flying = null;
let queued = 0;
let nextColor = 0;
let aim = -Math.PI / 2;
let score = 0;
let shots = 0;
let state = 'aim';
let aiming = false;
let drops = [];
let lastT = 0;

const PUSH_EVERY = 7;

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function best() { return Number(localStorage.getItem(BEST_KEY) || 0); }

function paintBest() {
  const b = best();
  el.best.textContent = b > 0 ? String(b) : '—';
}

function colsIn(r) { return rows[r].off ? COLS - 1 : COLS; }
function cellX(r, c) { return R + c * 2 * R + rows[r].off * R; }
function cellY(r) { return R + r * ROW_H; }

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  R = W / (COLS * 2);
  ROW_H = R * 1.732;
}

function newRow(off, fill) {
  const n = off ? COLS - 1 : COLS;
  const cells = new Array(n).fill(null);
  if (fill) for (let i = 0; i < n; i++) cells[i] = Math.floor(Math.random() * COLORS.length);
  return { off, cells };
}

function reset() {
  sizeCanvas();
  rows = [];
  for (let i = 0; i < 6; i++) rows.push(newRow(i % 2, true));
  flying = null;
  drops = [];
  score = 0;
  shots = 0;
  state = 'aim';
  aim = -Math.PI / 2;
  nextColor = Math.floor(Math.random() * COLORS.length);
  queued = Math.floor(Math.random() * COLORS.length);
  el.score.textContent = '0';
  el.tip.textContent = 'Drag to aim · release to shoot';
  el.over.hidden = true;
  paintBest();
  draw();
}

function shooter() {
  return { x: W / 2, y: H - R * 2.3 };
}

function angleOf(px, py) {
  const s = shooter();
  let a = Math.atan2(py - s.y, px - s.x);
  a = clamp(a, -Math.PI + 0.18, -0.18);
  return a;
}

function bubbleColorAt(r, c) {
  if (r < 0 || r >= rows.length) return null;
  if (c < 0 || c >= colsIn(r)) return null;
  return rows[r].cells[c];
}

function neighbors(r, c) {
  const out = [];
  const tryAdd = (rr, cc) => {
    if (rr < 0 || rr >= rows.length || cc < 0 || cc >= colsIn(rr)) return;
    const dx = cellX(rr, cc) - cellX(r, c);
    const dy = cellY(rr) - cellY(r);
    if (Math.hypot(dx, dy) < 2 * R * 1.12) out.push([rr, cc]);
  };
  tryAdd(r, c - 1); tryAdd(r, c + 1);
  for (let dc = -1; dc <= 1; dc++) {
    tryAdd(r - 1, c + dc);
    tryAdd(r + 1, c + dc);
  }
  return out;
}

function hasNeighborBubble(r, c) {
  if (r === 0) return true;
  return neighbors(r, c).some(([rr, cc]) => bubbleColorAt(rr, cc) !== null);
}

function nearestEmpty(x, y) {
  if (rows.length === 0) rows.push(newRow(0, false));
  rows.push(newRow(1 - rows[rows.length - 1].off, false));
  const maxR = rows.length;
  let bestD = Infinity;
  let spot = null;
  for (let r = 0; r < maxR; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      if (rows[r].cells[c] !== null) continue;
      if (!hasNeighborBubble(r, c)) continue;
      const d = Math.hypot(cellX(r, c) - x, cellY(r) - y);
      if (d < bestD) { bestD = d; spot = [r, c]; }
    }
  }
  if (!spot || spot[0] !== maxR - 1) rows.pop();
  return spot;
}

function snap(x, y) {
  const spot = nearestEmpty(x, y);
  if (!spot) return endGame(false);
  const [r, c] = spot;
  rows[r].cells[c] = flying.color;
  flying = null;

  const group = sameGroup(r, c);
  if (group.length >= 3) {
    let gained = 0;
    group.forEach(([rr, cc]) => {
      spawnDrop(cellX(rr, cc), cellY(rr), rows[rr].cells[cc]);
      rows[rr].cells[cc] = null;
      gained += 10;
    });
    score += gained;

    const floating = findFloating();
    floating.forEach(([rr, cc]) => {
      spawnDrop(cellX(rr, cc), cellY(rr), rows[rr].cells[cc]);
      rows[rr].cells[cc] = null;
      score += 20;
    });
  }

  trimEmptyRows();
  el.score.textContent = String(score);
  nextColor = Math.floor(Math.random() * COLORS.length);
  state = 'aim';
  checkEnd();
}

function sameGroup(r0, c0) {
  const color = rows[r0].cells[c0];
  const seen = new Set([r0 + ':' + c0]);
  const stack = [[r0, c0]];
  const out = [[r0, c0]];
  while (stack.length) {
    const [r, c] = stack.pop();
    neighbors(r, c).forEach(([rr, cc]) => {
      const k = rr + ':' + cc;
      if (seen.has(k)) return;
      if (rows[rr].cells[cc] !== color) return;
      seen.add(k);
      stack.push([rr, cc]);
      out.push([rr, cc]);
    });
  }
  return out;
}

function findFloating() {
  const seen = new Set();
  const stack = [];
  for (let c = 0; c < colsIn(0); c++) {
    if (rows[0].cells[c] !== null) { seen.add('0:' + c); stack.push([0, c]); }
  }
  while (stack.length) {
    const [r, c] = stack.pop();
    neighbors(r, c).forEach(([rr, cc]) => {
      const k = rr + ':' + cc;
      if (seen.has(k) || rows[rr].cells[cc] === null) return;
      seen.add(k);
      stack.push([rr, cc]);
    });
  }
  const out = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      if (rows[r].cells[c] === null) continue;
      if (!seen.has(r + ':' + c)) out.push([r, c]);
    }
  }
  return out;
}

function trimEmptyRows() {
  while (rows.length > 1) {
    const last = rows[rows.length - 1];
    if (last.cells.every((v) => v === null)) rows.pop();
    else break;
  }
}

function pushRow() {
  const off = 1 - rows[0].off;
  rows.unshift(newRow(off, true));
}

function spawnDrop(x, y, color) {
  drops.push({
    x, y,
    vx: (Math.random() - 0.5) * 3.2,
    vy: -1 - Math.random() * 2,
    color: color === null ? '#cfc3b4' : COLORS[color],
    life: 1,
  });
}

function shoot() {
  if (state !== 'aim') return;
  const s = shooter();
  flying = {
    x: s.x,
    y: s.y,
    vx: Math.cos(aim) * R * 0.62,
    vy: Math.sin(aim) * R * 0.62,
    color: nextColor,
  };
  state = 'fly';
  nextColor = queued;
  queued = Math.floor(Math.random() * COLORS.length);
  shots += 1;
  if (shots > 0 && shots % PUSH_EVERY === 0) pushRow();
}

function checkEnd() {
  if (state === 'over') return;
  const s = shooter();
  let lowest = 0;
  for (let r = 0; r < rows.length; r++) {
    if (rows[r].cells.some((v) => v !== null)) lowest = cellY(r);
  }
  if (lowest > s.y - R * 1.6) return endGame(false);

  let left = 0;
  rows.forEach((row) => row.cells.forEach((v) => { if (v !== null) left++; }));
  if (left === 0) return endGame(true);
}

function endGame(won) {
  state = 'over';
  flying = null;
  const b = best();
  const better = score > 0 && score > b;
  if (better) localStorage.setItem(BEST_KEY, String(score));
  paintBest();
  el.overTitle.textContent = won ? pick(WIN_TITLES) : pick(LOSE_TITLES);
  el.overSub.textContent = score > 0
    ? (better ? 'New best: ' + score : score + ' points · best is ' + best())
    : 'Zero points. The bubbles are delighted.';
  el.again.textContent = won ? 'Play again' : 'Try again';
  el.over.hidden = false;
}

function aimPath() {
  const s = shooter();
  const pts = [s];
  let x = s.x, y = s.y;
  let dx = Math.cos(aim), dy = Math.sin(aim);
  const step = R * 0.35;
  for (let i = 0; i < 700; i++) {
    x += dx * step;
    y += dy * step;
    if (x < R) { x = R; dx = -dx; pts.push({ x, y, bounce: true }); }
    else if (x > W - R) { x = W - R; dx = -dx; pts.push({ x, y, bounce: true }); }
    if (y < R) break;
    if (hitsBubble(x, y)) break;
  }
  pts.push({ x, y });
  return pts;
}

function hitsBubble(x, y) {
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      if (rows[r].cells[c] === null) continue;
      if (Math.hypot(cellX(r, c) - x, cellY(r) - y) < 2 * R * 0.92) return true;
    }
  }
  return false;
}

function drawBubble(x, y, color, scale) {
  const rad = R * (scale || 1) * 0.94;
  const g = ctx.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.15, x, y, rad);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, color);
  g.addColorStop(1, shade(color, -0.18));
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - rad * 0.32, y - rad * 0.36, rad * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r * (1 + amt)), 0, 255);
  g = clamp(Math.round(g * (1 + amt)), 0, 255);
  b = clamp(Math.round(b * (1 + amt)), 0, 255);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  // 顶线
  ctx.strokeStyle = 'rgba(143, 122, 102, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, R * 0.5);
  ctx.lineTo(W, R * 0.5);
  ctx.stroke();

  // 网格泡
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      const v = rows[r].cells[c];
      if (v === null) continue;
      drawBubble(cellX(r, c), cellY(r), COLORS[v]);
    }
  }

  // 掉落
  drops.forEach((d) => {
    ctx.globalAlpha = Math.max(0, d.life);
    drawBubble(d.x, d.y, d.color);
    ctx.globalAlpha = 1;
  });

  // 瞄准虚线
  if (state === 'aim') {
    const pts = aimPath();
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = 'rgba(92, 76, 63, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();
  }

  // 发射器
  const s = shooter();
  ctx.fillStyle = 'rgba(143, 122, 102, 0.18)';
  ctx.beginPath();
  ctx.arc(s.x, s.y, R * 0.95, 0, Math.PI * 2);
  ctx.fill();

  if (flying) drawBubble(flying.x, flying.y, COLORS[flying.color]);
  else if (state !== 'over') drawBubble(s.x, s.y, COLORS[nextColor]);

  // 下一颗预览
  if (state !== 'over') {
    const nx = s.x + R * 3.2;
    ctx.globalAlpha = 0.8;
    drawBubble(nx, s.y, COLORS[queued], 0.58);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#a1937f';
    ctx.font = '700 9px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEXT', nx, s.y - R * 0.95);
  }

  // 失败线
  if (state === 'aim' || state === 'fly') {
    const dy = shooter().y - R * 1.55;
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(200, 88, 74, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, dy);
    ctx.lineTo(W, dy);
    ctx.stroke();
    ctx.restore();
  }
}

function tick(t) {
  const dt = Math.min(32, t - (lastT || t));
  lastT = t;
  const k = dt / 16.67;

  if (state === 'fly' && flying) {
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      flying.x += (flying.vx * k) / steps;
      flying.y += (flying.vy * k) / steps;
      if (flying.x < R) { flying.x = R; flying.vx = Math.abs(flying.vx); }
      if (flying.x > W - R) { flying.x = W - R; flying.vx = -Math.abs(flying.vx); }
      if (flying.y < R) { snap(flying.x, flying.y); break; }
      if (hitsBubble(flying.x, flying.y)) { snap(flying.x, flying.y); break; }
    }
  }

  drops.forEach((d) => {
    d.x += d.vx * k;
    d.y += d.vy * k;
    d.vy += 0.42 * k;
    d.life -= 0.016 * k;
    if (d.y > H + R * 2 || d.x < -R * 2 || d.x > W + R * 2) d.life = 0;
  });
  drops = drops.filter((d) => d.life > 0);

  draw();
  requestAnimationFrame(tick);
}

function pointerPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

cv.addEventListener('pointerdown', (e) => {
  if (state === 'over') return;
  aiming = true;
  const p = pointerPos(e);
  aim = angleOf(p.x, p.y);
  cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
});

cv.addEventListener('pointermove', (e) => {
  const p = pointerPos(e);
  if (aiming) aim = angleOf(p.x, p.y);
});

cv.addEventListener('pointerup', (e) => {
  if (!aiming) return;
  aiming = false;
  const p = pointerPos(e);
  aim = angleOf(p.x, p.y);
  if (state === 'aim') shoot();
});

window.addEventListener('resize', () => {
  sizeCanvas();
  draw();
});

el.newBtn.addEventListener('click', reset);
el.again.addEventListener('click', reset);

reset();
requestAnimationFrame(tick);