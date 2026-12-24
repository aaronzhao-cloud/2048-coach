const ICONS = ['🍩', '🐱', '🌵', '🍋', '🚀', '🎈', '🍄', '🐟', '🍉', '🦊', '🌙', '🍦', '🪐', '🐙', '🧁', '🍒', '🦆', '🎃'];
const TIP = 'Flip two cards · matching pairs stay open';
const NO_MATCH = ['Nope.', 'Not those two.', 'Close. Ish.', 'Wrong pair, right effort.'];

const WIN_TITLES = [
  'All matched.',
  'Memory: intact.',
  'Perfect. Show-off.',
  'You remembered everything. Weirdly impressive.',
  'Pairs: 0 left. Ego: +1.',
];

const el = {
  grid: document.getElementById('grid'),
  moves: document.getElementById('moves'),
  time: document.getElementById('time'),
  best: document.getElementById('best'),
  tip: document.getElementById('tip'),
  over: document.getElementById('over'),
  overTitle: document.getElementById('overTitle'),
  overSub: document.getElementById('overSub'),
  newBtn: document.getElementById('new'),
  again: document.getElementById('again'),
};

const levels = Array.prototype.slice.call(document.querySelectorAll('.lv'));

let pairs = 8;
let first = null;
let lock = false;
let moves = 0;
let matched = 0;
let started = 0;
let tick = null;

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function bestKey() { return 'memoryflip.best.' + pairs; }

function readBest() {
  const v = Number(localStorage.getItem(bestKey()));
  return v > 0 ? v : 0;
}

function paintBest() {
  const b = readBest();
  el.best.textContent = b ? String(b) : '—';
}

function setMoves(n) {
  moves = n;
  el.moves.textContent = String(n);
}

function setTime(ms) {
  const s = Math.floor(ms / 1000);
  el.time.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function startClock() {
  if (tick) return;
  started = Date.now();
  tick = window.setInterval(() => setTime(Date.now() - started), 250);
}

function stopClock() {
  if (!tick) return;
  window.clearInterval(tick);
  tick = null;
}

function cols(p) {
  return p >= 12 ? 5 : p >= 10 ? 5 : 4;
}

function reset() {
  el.grid.innerHTML = '';
  el.grid.style.setProperty('--cols', String(cols(pairs)));
  first = null;
  lock = false;
  matched = 0;
  setMoves(0);
  stopClock();
  setTime(0);
  el.over.hidden = true;
  el.tip.textContent = TIP;

  const icons = ICONS.slice(0, pairs);
  const deck = shuffle(icons.concat(icons));
  deck.forEach((icon) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.setAttribute('aria-label', 'card');
    btn.innerHTML = '<span class="inner"><span class="face back"></span><span class="face front">' + icon + '</span></span>';
    btn.addEventListener('click', () => flip(btn, icon));
    el.grid.appendChild(btn);
  });
  paintBest();
}

function flip(btn, icon) {
  if (lock || btn.classList.contains('flip')) return;
  startClock();
  btn.classList.add('flip');

  if (!first) {
    first = { btn, icon };
    return;
  }

  setMoves(moves + 1);

  if (first.icon === icon) {
    btn.classList.add('done', 'pop');
    first.btn.classList.add('done', 'pop');
    window.setTimeout(() => btn.classList.remove('pop'), 320);
    first = null;
    matched += 1;
    if (matched === pairs) win();
    return;
  }

  lock = true;
  el.tip.textContent = pick(NO_MATCH);
  const a = first.btn;
  first = null;
  window.setTimeout(() => {
    a.classList.remove('flip');
    btn.classList.remove('flip');
    lock = false;
    el.tip.textContent = TIP;
  }, 720);
}

function win() {
  stopClock();
  const secs = Math.max(1, Math.round((Date.now() - started) / 1000));
  const b = readBest();
  const better = !b || moves < b;
  if (better) localStorage.setItem(bestKey(), String(moves));
  paintBest();
  el.overTitle.textContent = pick(WIN_TITLES);
  el.overSub.textContent = moves + ' moves · ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') +
    (better ? ' · new best' : ' · best is ' + readBest());
  el.over.hidden = false;
}

el.newBtn.addEventListener('click', reset);
el.again.addEventListener('click', reset);
levels.forEach((b) => {
  b.addEventListener('click', () => {
    levels.forEach((x) => x.classList.toggle('on', x === b));
    pairs = Number(b.dataset.pairs) || 8;
    reset();
  });
});

reset();