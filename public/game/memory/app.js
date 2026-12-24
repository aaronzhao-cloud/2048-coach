const ICONS = ['🍩', '🐱', '🌵', '🍋', '🚀', '🎈', '🍄', '🐟'];
const KEY = 'memoryflip.best';

const el = {
  grid: document.getElementById('grid'),
  moves: document.getElementById('moves'),
  best: document.getElementById('best'),
  tip: document.getElementById('tip'),
  over: document.getElementById('over'),
  overSub: document.getElementById('overSub'),
  newBtn: document.getElementById('new'),
  again: document.getElementById('again'),
};

let first = null;
let lock = false;
let moves = 0;
let matched = 0;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function readBest() {
  const v = Number(localStorage.getItem(KEY));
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

function reset() {
  el.grid.innerHTML = '';
  first = null;
  lock = false;
  matched = 0;
  setMoves(0);
  el.over.hidden = true;
  el.tip.textContent = 'Flip two cards. Matching pairs stay open.';

  const deck = shuffle(ICONS.concat(ICONS));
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
  btn.classList.add('flip');

  if (!first) {
    first = { btn, icon };
    return;
  }

  setMoves(moves + 1);

  if (first.icon === icon) {
    btn.classList.add('done');
    first.btn.classList.add('done');
    first = null;
    matched += 1;
    if (matched === ICONS.length) win();
    return;
  }

  lock = true;
  el.tip.textContent = 'No match — they turn back over.';
  const a = first.btn;
  first = null;
  window.setTimeout(() => {
    a.classList.remove('flip');
    btn.classList.remove('flip');
    lock = false;
  }, 700);
}

function win() {
  const b = readBest();
  const better = !b || moves < b;
  if (better) localStorage.setItem(KEY, String(moves));
  paintBest();
  el.overSub.textContent = better
    ? 'New best: ' + moves + ' moves'
    : moves + ' moves · best is ' + readBest();
  el.over.hidden = false;
}

el.newBtn.addEventListener('click', reset);
el.again.addEventListener('click', reset);

reset();