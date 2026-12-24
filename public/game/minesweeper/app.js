const el = {
  left: document.getElementById('left'),
  time: document.getElementById('time'),
  face: document.getElementById('face'),
  board: document.getElementById('board'),
  over: document.getElementById('over'),
  overTitle: document.getElementById('overTitle'),
  overSub: document.getElementById('overSub'),
  again: document.getElementById('again'),
  tip: document.getElementById('tip'),
  flagBtn: document.getElementById('flagBtn'),
  levels: document.getElementById('levels'),
  bubble: document.getElementById('bubble'),
  blame: document.getElementById('blame'),
};

let size = 9;
let mines = 10;
let cells = [];
let started = false;
let finished = false;
let flags = 0;
let opened = 0;
let timer = null;
let seconds = 0;
let flagMode = false;
let shield = true; // 每局一次“踩雷不炸”的护盾

const NUM = ['', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'];

// 恶搞文案（无害吐槽风）
const DEATH_TITLES = [
  'Boom. Rude.',
  'Well. That was a mine.',
  'Kaboom, but make it embarrassing.',
  'You found a mine. It found you first.',
  'That square was taken.',
  'Mine 1 — you 0.',
  'A small explosion. A large lesson.',
];
const DEATH_SUBS = [
  'Nothing hurt except your pride.',
  'The board is fine. Are you?',
  'Somebody has to find them. Statistically, you.',
  'That was not a number.',
  'Happens to everyone. Mostly you.',
  'The mine would like to apologise. It will not.',
];
const WIN_TITLES = [
  'Mines are unemployed.',
  'Board cleared. No notes.',
  'Flawless. Suspiciously flawless.',
  'Every mine, flagged. Show-off.',
  'The squares salute you.',
];
const BUBBLES = [
  'Tapping me will not clear the board.',
  'I believe in you. Mostly.',
  'Flag responsibly.',
  'That one? Probably fine.',
  'Mines are just squares with secrets.',
  'Fresh board. Same chaos.',
  'No pressure. Just mines.',
];
const CUTE = ['🐣', '🍀', '⭐', '🐹', '🍭', '🌼', '☁️', '🐥'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function idx(x, y) {
  return y * size + x;
}

function neighbors(i) {
  const x = i % size;
  const y = Math.floor(i / size);
  const out = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue;
      out.push(idx(nx, ny));
    }
  }
  return out;
}

function build() {
  cells = [];
  for (let i = 0; i < size * size; i++) {
    cells.push({ mine: false, open: false, flag: false, count: 0 });
  }
}

function layMines(safeIndex) {
  const banned = new Set([safeIndex, ...neighbors(safeIndex)]);
  let placed = 0;
  while (placed < mines) {
    const i = Math.floor(Math.random() * cells.length);
    if (cells[i].mine || banned.has(i)) continue;
    cells[i].mine = true;
    placed += 1;
  }
  cells.forEach((c, i) => {
    if (c.mine) return;
    c.count = neighbors(i).filter((j) => cells[j].mine).length;
    if (c.count === 0 && Math.random() < 0.22) c.cute = pick(CUTE);
  });
}

function render() {
  el.board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  el.board.innerHTML = '';
  cells.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cell';
    b.dataset.i = String(i);
    paint(b, c);
    if (size <= 9) b.style.fontSize = '17px';
    else if (size <= 12) b.style.fontSize = '14px';
    else b.style.fontSize = '12px';
    el.board.appendChild(b);
  });
}

function paint(btn, c) {
  btn.className = 'cell';
  btn.textContent = '';
  if (c.open) {
    btn.classList.add('open');
    if (c.mine) {
      btn.classList.add('mine');
      btn.textContent = '💥';
    } else if (c.count) {
      btn.classList.add(NUM[c.count]);
      btn.textContent = String(c.count);
    } else if (c.cute) {
      btn.classList.add('cute');
      btn.textContent = c.cute;
    }
    return;
  }
  if (c.flag) {
    btn.classList.add('flag');
    btn.textContent = '🚩';
  }
}

function setLeft() {
  el.left.textContent = String(Math.max(0, mines - flags));
}

function startTimer() {
  if (timer) return;
  timer = window.setInterval(() => {
    seconds += 1;
    el.time.textContent = String(seconds);
  }, 1000);
}

function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
}

function newGame() {
  stopTimer();
  started = false;
  finished = false;
  flags = 0;
  shield = true;
  opened = 0;
  seconds = 0;
  el.time.textContent = '0';
  el.face.textContent = '🙂';
  el.over.hidden = true;
  el.blame.textContent = 'Blame the mine';
  el.bubble.hidden = true;
  el.tip.textContent = 'Tap to dig · Hold to flag';
  build();
  render();
  setLeft();
}

function openCell(i) {
  const c = cells[i];
  if (c.open || c.flag || finished) return;

  if (!started) {
    started = true;
    layMines(i);
    startTimer();
  }

  if (c.mine) {
    if (shield) {
      shield = false;
      c.flag = true;
      flags += 1;
      paint(el.board.children[i], c);
      setLeft();
      say('That was a mine. Not today — one free save used.', 3200);
      el.face.textContent = '😮';
      return;
    }
    c.open = true;
    return lose(i);
  }

  const stack = [i];
  while (stack.length) {
    const k = stack.pop();
    const cc = cells[k];
    if (cc.open || cc.flag || cc.mine) continue;
    cc.open = true;
    opened += 1;
    paint(el.board.children[k], cc);
    if (cc.count === 0) {
      neighbors(k).forEach((n) => {
        if (!cells[n].open && !cells[n].mine) stack.push(n);
      });
    }
  }

  if (opened === size * size - mines) win();
}

function toggleFlag(i) {
  const c = cells[i];
  if (c.open || finished) return;
  if (!c.flag && flags >= mines) return;
  c.flag = !c.flag;
  flags += c.flag ? 1 : -1;
  paint(el.board.children[i], c);
  setLeft();
  if (!finished) el.face.textContent = flags >= mines ? '😅' : '🙂';
}

function lose(bombIndex) {
  finished = true;
  stopTimer();
  cells.forEach((c, i) => {
    if (c.mine) {
      c.open = true;
      paint(el.board.children[i], c);
    }
    if (c.flag && !c.mine) {
      el.board.children[i].classList.add('wrong');
      el.board.children[i].textContent = '✕';
    }
  });
  el.face.textContent = '😵‍💫';
  el.overTitle.textContent = pick(DEATH_TITLES);
  el.overSub.textContent = opened + ' cells cleared · ' + pick(DEATH_SUBS);
  el.blame.hidden = false;
  el.over.hidden = false;
}

function win() {
  finished = true;
  stopTimer();
  cells.forEach((c, i) => {
    if (c.mine && !c.flag) {
      c.flag = true;
      paint(el.board.children[i], c);
    }
  });
  flags = mines;
  setLeft();
  el.face.textContent = '😎';
  el.overTitle.textContent = pick(WIN_TITLES);
  el.overSub.textContent = seconds + ' seconds · ' + mines + ' mines · zero regrets';
  el.blame.hidden = true;
  el.over.hidden = false;
}

// 交互：点击翻开，长按插旗
let pressTimer = null;
let longPressed = false;

el.board.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest('.cell');
  if (!btn) return;
  longPressed = false;
  pressTimer = window.setTimeout(() => {
    longPressed = true;
    toggleFlag(Number(btn.dataset.i));
  }, 300);
});

function cancelPress() {
  if (pressTimer) clearTimeout(pressTimer);
  pressTimer = null;
}

el.board.addEventListener('pointerup', (e) => {
  cancelPress();
  const btn = e.target.closest('.cell');
  if (!btn || longPressed) return;
  const i = Number(btn.dataset.i);
  if (flagMode) toggleFlag(i);
  else openCell(i);
});

el.board.addEventListener('pointerleave', cancelPress);
el.board.addEventListener('pointercancel', cancelPress);
el.board.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const btn = e.target.closest('.cell');
  if (btn) toggleFlag(Number(btn.dataset.i));
});

el.flagBtn.addEventListener('click', () => {
  flagMode = !flagMode;
  el.flagBtn.setAttribute('aria-pressed', flagMode ? 'true' : 'false');
  el.flagBtn.textContent = flagMode ? '🚩 Flag on' : '🚩 Flag mode';
  el.tip.textContent = flagMode
    ? 'Flag mode on · tap cells to flag'
    : 'Tap to dig · Hold to flag';
});

el.levels.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-size]');
  if (!btn) return;
  el.levels.querySelectorAll('button[data-size]').forEach((b) => b.classList.remove('on'));
  btn.classList.add('on');
  size = Number(btn.dataset.size);
  mines = Number(btn.dataset.mines);
  newGame();

});

function say(text, ms = 2400) {
  el.bubble.textContent = text;
  el.bubble.hidden = false;
  const box = document.querySelector('.g').getBoundingClientRect();
  const face = el.face.getBoundingClientRect();
  el.bubble.style.bottom = (box.height - (face.top - box.top) + 12) + 'px';
  el.bubble.classList.remove('pop');
  void el.bubble.offsetWidth;
  el.bubble.classList.add('pop');
  clearTimeout(say._t);
  say._t = setTimeout(() => { el.bubble.hidden = true; }, ms);
}

el.face.addEventListener('click', () => {
  newGame();
  say(pick(BUBBLES));
});

el.blame.addEventListener('click', () => {
  if (el.blame.textContent === 'Blame the mine') {
    el.blame.textContent = 'Fine, play again';
    el.overSub.textContent = 'The mine says: skill issue.';
  } else {
    newGame();
  }
});
el.again.addEventListener('click', newGame);

document.addEventListener('dblclick', (e) => e.preventDefault());

newGame();

if (!localStorage.getItem('mines.hintSeen')) {
  setTimeout(() => {
    say('Tap a square to dig. Press and hold it to flag a mine.', 5200);
    localStorage.setItem('mines.hintSeen', '1');
  }, 700);
}
