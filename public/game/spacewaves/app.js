const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const elScore = document.getElementById('score');
const elBest = document.getElementById('best');
const elHint = document.getElementById('hint');
const elOver = document.getElementById('over');
const elOverT = document.getElementById('overT');
const elOverS = document.getElementById('overS');
const elAgain = document.getElementById('again');

const BEST_KEY = 'spacewaves.best';
const SEG_W = 118;

let W = 0;
let H = 0;
let dpr = 1;

let state = 'ready';
let hold = false;
let player = { x: 0, y: 0, vy: 0, r: 13, rot: 0 };
let segs = [];
let score = 0;
let passed = 0;
let worldX = 0;
let speed = 3.0;
let particles = [];
let trail = [];
let last = 0;
let best = Number(localStorage.getItem(BEST_KEY) || 0);

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  player.x = W * 0.27;
  if (state === 'ready') {
    player.y = H * 0.5;
    buildTrack();
  }
}

function gapAt(n) {
  // 缝隙高度随通过段数收窄
  const t = Math.min(1, n / 26);
  return H * (0.34 - 0.14 * t);
}

function makeSeg(x, n, prevCenter) {
  const gap = gapAt(n);
  const minC = H * 0.07 + gap / 2;
  const maxC = H - H * 0.07 - gap / 2;
  let c;
  if (prevCenter === null) {
    c = H / 2;
  } else {
    c = prevCenter + (Math.random() * 2 - 1) * H * 0.055 + (H / 2 - prevCenter) * 0.3;
    c = Math.max(minC, Math.min(maxC, c));
  }
  const top = c - gap / 2;
  return { x, top, bot: top + gap, n };
}

function buildTrack() {
  segs = [];
  let x = 0;
  let prevC = null;
  let i = 0;
  while (x < W + SEG_W * 2) {
    const s = makeSeg(x, i, prevC);
    segs.push(s);
    prevC = (s.top + s.bot) / 2;
    x += SEG_W;
    i += 1;
  }
}

function reset() {
  state = 'ready';
  hold = false;
  score = 0;
  passed = 0;
  worldX = 0;
  speed = 3.4;
  player.y = H * 0.5;
  player.vy = 0;
  player.rot = 0;
  particles = [];
  trail = [];
  buildTrack();
  elScore.textContent = '0';
  elBest.textContent = String(best);
  elOver.hidden = true;
  elHint.classList.remove('gone');
  elHint.textContent = 'Hold to rise · release to fall';
}

function start() {
  if (state !== 'ready') return;
  state = 'play';
  hold = true;
  elHint.classList.add('gone');
}

function die() {
  state = 'over';
  hold = false;
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.5 + Math.random() * 4.5;
    particles.push({
      x: player.x,
      y: player.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      gold: i % 3 === 0,
    });
  }
  const isBest = score > best;
  if (isBest) {
    best = score;
    localStorage.setItem(BEST_KEY, String(best));
    elBest.textContent = String(best);
  }
  elOverT.textContent = isBest ? 'New best' : 'Crashed';
  elOverS.textContent = score + ' gates · best ' + best;
  elOver.hidden = false;
}

function update(dt) {
  if (state === 'play') {
    speed = Math.min(7.6, 3.0 + passed * 0.05);
    worldX += speed * dt / 16.67;

    const targetVy = hold ? -5.2 : 5.2;
    player.vy += (targetVy - player.vy) * Math.min(1, 0.16 * dt / 16.67);
    player.y += player.vy * dt / 16.67;

    player.rot += ((player.vy * 0.06) - player.rot) * 0.16 * dt / 16.67;

    // 移动通道
    const dx = speed * dt / 16.67;
    segs.forEach((s) => { s.x -= dx; });
    while (segs.length && segs[0].x + SEG_W < -20) {
      const removed = segs.shift();
      passed = Math.max(passed, removed.n + 1);
      score = passed;
      elScore.textContent = String(score);
    }
    while (segs.length < 2 || segs[segs.length - 1].x < W + SEG_W) {
      const prev = segs[segs.length - 1];
      const next = makeSeg(prev.x + SEG_W, prev.n + 1, (prev.top + prev.bot) / 2);
      segs.push(next);
    }

    // 碰撞
    const cur = segs.find((s) => player.x >= s.x && player.x < s.x + SEG_W);
    if (cur) {
      if (player.y - player.r < cur.top || player.y + player.r > cur.bot) die();
    }
    if (player.y < 0 || player.y > H) die();

    trail.unshift({ y: player.y, a: 1 });
    if (trail.length > 9) trail.pop();
    trail.forEach((t, i) => { t.a = 1 - i / 9; });
  } else if (state === 'ready') {
    player.y = H * 0.5 + Math.sin(performance.now() / 520) * 10;
  }

  particles.forEach((p) => {
    p.x += p.vx * dt / 16.67;
    p.y += p.vy * dt / 16.67;
    p.vy += 0.16 * dt / 16.67;
    p.life -= 0.022 * dt / 16.67;
  });
  particles = particles.filter((p) => p.life > 0);
}

function zig(ctx, x1, x2, y, dir) {
  // dir=1 向下长齿（上墙的底边），dir=-1 向上长齿（下墙的顶边）
  const step = 15;
  const h = 10;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  for (let x = x1; x < x2; x += step) {
    const mid = Math.min(x + step / 2, x2);
    const end = Math.min(x + step, x2);
    ctx.lineTo(mid, y + h * dir);
    ctx.lineTo(end, y);
  }
  ctx.closePath();
  ctx.fill();
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#faf8ef';
  ctx.fillRect(0, 0, W, H);

  // 速度线
  ctx.strokeStyle = 'rgba(160, 145, 128, 0.16)';
  ctx.lineWidth = 1;
  const off = (worldX * 1.1) % 46;
  for (let y = -off; y < H; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  segs.forEach((s) => {
    const x1 = Math.max(-4, s.x);
    const x2 = Math.min(s.x + SEG_W, W + 4);
    if (x2 <= x1) return;

    // 通道底光（缝隙里更亮）
    const lane = ctx.createLinearGradient(0, s.top, 0, s.bot);
    lane.addColorStop(0, 'rgba(255,253,248,0.94)');
    lane.addColorStop(0.5, '#fffdf8');
    lane.addColorStop(1, 'rgba(255,253,248,0.94)');
    ctx.fillStyle = lane;
    ctx.fillRect(x1, s.top, x2 - x1, s.bot - s.top);

    // 上墙
    let g = ctx.createLinearGradient(0, 0, 0, s.top);
    g.addColorStop(0, '#7a6754');
    g.addColorStop(1, '#b09d8b');
    ctx.fillStyle = g;
    ctx.fillRect(x1, 0, x2 - x1, s.top);

    // 下墙
    g = ctx.createLinearGradient(0, s.bot, 0, H);
    g.addColorStop(0, '#b09d8b');
    g.addColorStop(1, '#7a6754');
    ctx.fillStyle = g;
    ctx.fillRect(x1, s.bot, x2 - x1, H - s.bot);

    // 墙面细纹
    ctx.strokeStyle = 'rgba(60, 45, 32, 0.10)';
    ctx.lineWidth = 1;
    for (let y = 18; y < s.top; y += 22) {
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    }
    for (let y = s.bot + 18; y < H; y += 22) {
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    }

    // 锯齿
    ctx.fillStyle = '#a08c7a';
    zig(ctx, x1, x2, s.top, 1);
    zig(ctx, x1, x2, s.bot, -1);
  });

  // 拖尾
  trail.forEach((t, i) => {
    if (i === 0) return;
    ctx.beginPath();
    ctx.arc(player.x - i * 3.6, t.y, player.r * (1 - i * 0.075), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(237, 194, 46, ' + (t.a * 0.3) + ')';
    ctx.fill();
  });

  // 玩家
  if (state !== 'over') {
    ctx.save();
    ctx.translate(player.x, player.y + 1.5);
    ctx.beginPath();
    ctx.ellipse(0, 3, player.r * 0.9, player.r * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(120, 100, 80, 0.16)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.rot);
    const grd = ctx.createLinearGradient(-player.r, -player.r, player.r, player.r);
    grd.addColorStop(0, '#f7d35c');
    grd.addColorStop(1, '#e5b51f');
    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#8f7a66';
    ctx.stroke();
    // 箭头
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(5.5, 5);
    ctx.lineTo(0, 2);
    ctx.lineTo(-5.5, 5);
    ctx.closePath();
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.restore();
  }

  // 粒子
  particles.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.2 * p.life + 1, 0, Math.PI * 2);
    ctx.fillStyle = p.gold ? '#edc22e' : '#8f7a66';
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function loop(now) {
  const dt = Math.min(48, now - (last || now));
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// 控制
function down(e) {
  if (e && e.cancelable) e.preventDefault();
  if (state === 'ready') start();
  hold = true;
}

function up(e) {
  if (e && e.cancelable) e.preventDefault();
  hold = false;
}

cv.addEventListener('pointerdown', down);
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    e.preventDefault();
    down();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') up();
});
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 220));
elAgain.addEventListener('click', reset);
document.addEventListener('contextmenu', (e) => e.preventDefault());

// 安全：切到后台时松开
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hold = false;
});

resize();
reset();
requestAnimationFrame(loop);
window.__dbg = () => ({
  state, W, H, px: player.x, py: Math.round(player.y), r: player.r,
  seg0: segs[0] && { x: Math.round(segs[0].x), top: Math.round(segs[0].top), bot: Math.round(segs[0].bot) },
  segs: segs.slice(0, 4).map((s) => [Math.round(s.x), Math.round(s.top), Math.round(s.bot)]),
});
