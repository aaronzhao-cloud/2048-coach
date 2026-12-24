const el = {
  time: document.getElementById('time'),
  best: document.getElementById('best'),
  newBtn: document.getElementById('new'),
  levels: document.getElementById('levels'),
  grid: document.getElementById('grid'),
  pad: document.getElementById('pad'),
  over: document.getElementById('over'),
  overTitle: document.getElementById('overTitle'),
  overSub: document.getElementById('overSub'),
  again: document.getElementById('again'),
  tip: document.getElementById('tip'),
  undo: document.getElementById('undo'),
  hint: document.getElementById('hint'),
  hints: document.getElementById('hints'),
  erase: document.getElementById('erase'),
};

const LEVELS = {
  easy: { holes: 36, label: 'Easy' },
  medium: { holes: 45, label: 'Medium' },
  hard: { holes: 53, label: 'Hard' },
};

const WIN_TITLES = [
  'Solved. Quietly brilliant.',
  'Nine by nine. Done.',
  'That was clean.',
  'No notes. Just numbers.',
  'Grid cleared. Tea time.',
];

const WRONG_TITLES = [];

let level = 'easy';
let solution = [];
let puzzle = [];
let values = [];
let given = [];
let sel = -1;
let hist = [];
let hintsLeft = 3;
let startedAt = 0;
let elapsed = 0;
let timerId = null;
let solved = false;

const BEST_KEY = (lv) => 'sudoku.best.' + lv;

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

function bestOf(lv) {
  const v = Number(localStorage.getItem(BEST_KEY(lv)) || 0);
  return v > 0 ? v : 0;
}

function paintBest() {
  const b = bestOf(level);
  el.best.textContent = b > 0 ? fmt(b) : '—';
}

/* ---------- 生成 ---------- */
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function canPlace(g, i, v) {
  const r = Math.floor(i / 9);
  const c = i % 9;
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === v) return false;
    if (g[k * 9 + c] === v) return false;
  }
  for (let rr = br; rr < br + 3; rr++) {
    for (let cc = bc; cc < bc + 3; cc++) {
      if (g[rr * 9 + cc] === v) return false;
    }
  }
  return true;
}

function fill(g, pos) {
  if (pos >= 81) return true;
  if (g[pos] !== 0) return fill(g, pos + 1);
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const v of nums) {
    if (!canPlace(g, pos, v)) continue;
    g[pos] = v;
    if (fill(g, pos + 1)) return true;
    g[pos] = 0;
  }
  return false;
}

function countSolutions(g, limit) {
  let pos = -1;
  let fewest = 10;
  for (let i = 0; i < 81; i++) {
    if (g[i] !== 0) continue;
    let n = 0;
    for (let v = 1; v <= 9; v++) if (canPlace(g, i, v)) n++;
    if (n < fewest) { fewest = n; pos = i; if (n <= 1) break; }
  }
  if (pos === -1) return 1;
  if (fewest === 0) return 0;
  let total = 0;
  for (let v = 1; v <= 9; v++) {
    if (!canPlace(g, pos, v)) continue;
    g[pos] = v;
    total += countSolutions(g, limit - total);
    g[pos] = 0;
    if (total >= limit) break;
  }
  return total;
}

function makePuzzle(holes) {
  const full = new Array(81).fill(0);
  fill(full, 0);
  const puz = full.slice();
  const order = shuffle([...Array(81).keys()]);
  let removed = 0;
  for (const i of order) {
    if (removed >= holes) break;
    const keep = puz[i];
    puz[i] = 0;
    const copy = puz.slice();
    if (countSolutions(copy, 2) !== 1) {
      puz[i] = keep;
    } else {
      removed++;
    }
  }
  return { full, puz };
}

/* ---------- 渲染 ---------- */
function buildGrid() {
  el.grid.innerHTML = '';
  for (let i = 0; i < 81; i++) {
    const d = document.createElement('div');
    d.className = 'cell';
    const r = Math.floor(i / 9);
    const c = i % 9;
    if (c === 2 || c === 5) d.classList.add('br');
    if (r === 2 || r === 5) d.classList.add('bb');
    d.dataset.i = i;
    el.grid.appendChild(d);
  }
}

function buildPad() {
  el.pad.innerHTML = '';
  for (let v = 1; v <= 9; v++) {
    const b = document.createElement('button');
    b.className = 'key';
    b.type = 'button';
    b.dataset.v = v;
    b.textContent = v;
    el.pad.appendChild(b);
  }
  const x = document.createElement('button');
  x.className = 'key';
  x.type = 'button';
  x.dataset.v = '';
  x.textContent = '×';
  el.pad.appendChild(x);
}

function conflictAt(i) {
  const v = values[i];
  if (!v) return false;
  const r = Math.floor(i / 9);
  const c = i % 9;
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let k = 0; k < 9; k++) {
    const a = r * 9 + k;
    const b = k * 9 + c;
    if (a !== i && values[a] === v) return true;
    if (b !== i && values[b] === v) return true;
  }
  for (let rr = br; rr < br + 3; rr++) {
    for (let cc = bc; cc < bc + 3; cc++) {
      const q = rr * 9 + cc;
      if (q !== i && values[q] === v) return true;
    }
  }
  return false;
}

function render() {
  const selVal = sel >= 0 ? values[sel] : 0;
  const sr = sel >= 0 ? Math.floor(sel / 9) : -1;
  const sc = sel >= 0 ? sel % 9 : -1;
  const sb = sel >= 0 ? [Math.floor(sr / 3), Math.floor(sc / 3)] : [-1, -1];

  for (let i = 0; i < 81; i++) {
    const d = el.grid.children[i];
    const v = values[i];
    d.textContent = v ? String(v) : '';
    d.classList.toggle('given', !!given[i]);
    d.classList.toggle('user', !given[i] && !!v);

    const r = Math.floor(i / 9);
    const c = i % 9;
    let peer = false;
    if (sel >= 0 && i !== sel) {
      if (r === sr || c === sc) peer = true;
      if (Math.floor(r / 3) === sb[0] && Math.floor(c / 3) === sb[1]) peer = true;
    }
    d.classList.toggle('peer', peer);
    d.classList.toggle('same', selVal > 0 && v === selVal && i !== sel);
    d.classList.toggle('sel', i === sel);
    d.classList.toggle('bad', !given[i] && !!v && conflictAt(i));
  }
  el.undo.disabled = hist.length === 0;
  el.hint.disabled = hintsLeft <= 0 || solved;
  el.hints.textContent = String(hintsLeft);
}

function startTimer() {
  stopTimer();
  startedAt = Date.now() - elapsed * 1000;
  timerId = setInterval(() => {
    elapsed = Math.floor((Date.now() - startedAt) / 1000);
    el.time.textContent = fmt(elapsed);
  }, 500);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

/* ---------- 游戏流程 ---------- */
function newGame(lv) {
  level = lv || level;
  [...el.levels.children].forEach((b) => b.classList.toggle('on', b.dataset.lv === level));
  const { full, puz } = makePuzzle(LEVELS[level].holes);
  solution = full;
  puzzle = puz;
  values = puz.slice();
  given = puz.map((v) => v !== 0);
  sel = -1;
  hist = [];
  hintsLeft = 3;
  solved = false;
  elapsed = 0;
  el.time.textContent = '0:00';
  el.over.hidden = true;
  el.tip.textContent = 'Tap a cell, then tap a number';
  paintBest();
  render();
  stopTimer();
  startTimer();
}

function isComplete() {
  for (let i = 0; i < 81; i++) if (!values[i]) return false;
  for (let i = 0; i < 81; i++) if (conflictAt(i)) return false;
  return true;
}

function win() {
  solved = true;
  stopTimer();
  const b = bestOf(level);
  const better = elapsed > 0 && (b === 0 || elapsed < b);
  if (better) localStorage.setItem(BEST_KEY(level), String(elapsed));
  paintBest();
  el.overTitle.textContent = WIN_TITLES[Math.floor(Math.random() * WIN_TITLES.length)];
  el.overSub.textContent =
    LEVELS[level].label + ' · ' + fmt(elapsed) + (better ? ' · new best' : '');
  el.over.hidden = false;
  el.again.textContent = 'Play again';
}

function place(v) {
  if (solved || sel < 0) return;
  if (given[sel]) {
    el.tip.textContent = 'That one is locked in. Pick an empty cell.';
    return;
  }
  if (values[sel] === v) v = 0;
  hist.push({ i: sel, prev: values[sel], next: v });
  values[sel] = v;
  if (v && conflictAt(sel)) {
    el.tip.textContent = 'That number clashes — check the row, column or box.';
  } else if (v) {
    el.tip.textContent = 'Nice. Keep going.';
  }
  render();
  if (isComplete()) win();
}

function hint() {
  if (solved || hintsLeft <= 0) return;
  const empties = [];
  for (let i = 0; i < 81; i++) if (values[i] !== solution[i]) empties.push(i);
  if (!empties.length) return;
  const i = empties[Math.floor(Math.random() * empties.length)];
  hist.push({ i, prev: values[i], next: solution[i] });
  values[i] = solution[i];
  hintsLeft--;
  el.grid.children[i].classList.add('hinted');
  setTimeout(() => el.grid.children[i].classList.remove('hinted'), 520);
  el.tip.textContent = 'Gave you one. Use it well.';
  render();
  if (isComplete()) win();
}

function undo() {
  if (!hist.length || solved) return;
  const h = hist.pop();
  values[h.i] = h.prev;
  sel = h.i;
  render();
}

function erase() {
  if (solved || sel < 0 || given[sel]) return;
  if (!values[sel]) return;
  hist.push({ i: sel, prev: values[sel], next: 0 });
  values[sel] = 0;
  render();
}

/* ---------- 事件 ---------- */
el.grid.addEventListener('click', (e) => {
  const t = e.target.closest('.cell');
  if (!t) return;
  sel = Number(t.dataset.i);
  render();
});

el.pad.addEventListener('click', (e) => {
  const t = e.target.closest('.key');
  if (!t) return;
  const raw = t.dataset.v;
  if (raw === '') { erase(); return; }
  if (sel < 0) {
    el.tip.textContent = 'Pick a cell first, then the number.';
    return;
  }
  place(Number(raw));
});

el.undo.addEventListener('click', undo);
el.erase.addEventListener('click', erase);
el.hint.addEventListener('click', hint);
el.newBtn.addEventListener('click', () => newGame(level));
el.again.addEventListener('click', () => newGame(level));

el.levels.addEventListener('click', (e) => {
  const b = e.target.closest('.lv');
  if (!b) return;
  newGame(b.dataset.lv);
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '9') { place(Number(e.key)); return; }
  if (e.key === 'Backspace' || e.key === 'Delete') { erase(); return; }
  if (e.key.startsWith('Arrow')) {
    if (sel < 0) sel = 40;
    const r = Math.floor(sel / 9);
    const c = sel % 9;
    if (e.key === 'ArrowUp' && r > 0) sel -= 9;
    if (e.key === 'ArrowDown' && r < 8) sel += 9;
    if (e.key === 'ArrowLeft' && c > 0) sel -= 1;
    if (e.key === 'ArrowRight' && c < 8) sel += 1;
    render();
    e.preventDefault();
  }
});

buildGrid();
buildPad();
newGame('easy');
window.__dbg = () => ({
  level, solved, elapsed, hintsLeft,
  empties: values.filter((v) => !v).length,
  wrongGiven: given.filter((g, i) => g && values[i] !== solution[i]).length,
  conflicts: values.reduce((n, v, i) => n + (v && conflictAt(i) ? 1 : 0), 0),
});