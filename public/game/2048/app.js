/*
 * 2048Coach — board engine, UI and coach.
 * Move logic is a clean-room rewrite; the original 2048 by Gabriele Cirulli
 * (MIT) is credited on the page.
 */
(function () {
  'use strict';

  var N = 4;
  var BEST_KEY = '2048coach.best';
  var UNDO_MAX = 12;

  var boardEl = document.getElementById('board');
  var bgEl = document.getElementById('bg');
  var tilesEl = document.getElementById('tiles');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var gainEl = document.getElementById('gain');
  var pillScore = document.getElementById('pillScore');
  var coachEl = document.getElementById('coach');
  var btnUndo = document.getElementById('btnUndo');
  var btnHint = document.getElementById('btnHint');
  var btnWatch = document.getElementById('btnWatch');
  var btnNew = document.getElementById('btnNew');
  var overEl = document.getElementById('over');
  var overTitle = document.getElementById('overTitle');
  var overSub = document.getElementById('overSub');
  var btnKeep = document.getElementById('btnKeep');
  var btnAgain = document.getElementById('btnAgain');

  var grid = [];
  var tiles = new Map();
  var uid = 1;
  var score = 0;
  var best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  var over = false;
  var won = false;
  var keepGoing = false;
  var undoStack = [];
  var animating = false;
  var watchTimer = 0;
  var coachToken = 0;
  var cell = 0;
  var gap = 0;

  var ARROW = { up: '\u2191', down: '\u2193', left: '\u2190', right: '\u2192' };
  var MOVES = [
    ['up', -1, 0],
    ['down', 1, 0],
    ['left', 0, -1],
    ['right', 0, 1]
  ];

  /* ---------------- layout ---------------- */

  function measure() {
    var w = boardEl.clientWidth || 320;
    gap = Math.round(w * 0.024);
    cell = (w - gap * (N + 1)) / N;
    boardEl.style.setProperty('--gap', gap + 'px');
    boardEl.style.setProperty('--cell', cell + 'px');
  }

  function px(r, c) {
    return { x: gap + c * (cell + gap), y: gap + r * (cell + gap) };
  }

  function fontFor(v) {
    if (v < 100) return Math.round(cell * 0.46);
    if (v < 1000) return Math.round(cell * 0.38);
    if (v < 10000) return Math.round(cell * 0.3);
    return Math.round(cell * 0.24);
  }

  function emptyGrid() {
    var g = [];
    for (var r = 0; r < N; r++) g.push([0, 0, 0, 0]);
    return g;
  }

  for (var i = 0; i < N * N; i++) bgEl.appendChild(document.createElement('i'));

  /* ---------------- tiles ---------------- */

  function makeTile(v, r, c, anim) {
    var id = uid++;
    var el = document.createElement('div');
    el.className = 'tile' + (anim === 'new' ? ' new' : '') + (anim === 'merge' ? ' merged' : '');
    el.dataset.v = v;
    el.textContent = v;
    if (v > 2048) el.classList.add('big');
    el.style.width = cell + 'px';
    el.style.height = cell + 'px';
    el.style.fontSize = fontFor(v) + 'px';
    var p = px(r, c);
    el.style.left = p.x + 'px';
    el.style.top = p.y + 'px';
    tilesEl.appendChild(el);
    tiles.set(id, { id: id, v: v, r: r, c: c, el: el });
    grid[r][c] = id;
    return id;
  }

  function place(t, r, c) {
    t.r = r;
    t.c = c;
    var p = px(r, c);
    t.el.style.left = p.x + 'px';
    t.el.style.top = p.y + 'px';
  }

  function setValue(t, v) {
    t.v = v;
    t.el.dataset.v = v;
    t.el.textContent = v;
    t.el.style.fontSize = fontFor(v) + 'px';
    if (v > 2048) t.el.classList.add('big');
  }

  function repop(t) {
    t.el.classList.remove('merged');
    void t.el.offsetWidth;
    t.el.classList.add('merged');
  }

  function clearBoard() {
    tilesEl.innerHTML = '';
    tiles.clear();
    grid = emptyGrid();
  }

  function relayout() {
    measure();
    tiles.forEach(function (t) {
      t.el.style.width = cell + 'px';
      t.el.style.height = cell + 'px';
      t.el.style.fontSize = fontFor(t.v) + 'px';
      place(t, t.r, t.c);
    });
  }

  /* ---------------- score ---------------- */

  function showScore(gained) {
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
    }
    bestEl.textContent = best;
    if (gained) {
      gainEl.textContent = '+' + gained;
      gainEl.classList.remove('on');
      void gainEl.offsetWidth;
      gainEl.classList.add('on');
      pillScore.classList.remove('bump');
      void pillScore.offsetWidth;
      pillScore.classList.add('bump');
    }
  }

  /* ---------------- move ---------------- */

  function inside(r, c) {
    return r >= 0 && r < N && c >= 0 && c < N;
  }

  function farthest(r, c, dr, dc) {
    var pr = -1, pc = -1;
    var nr = r + dr, nc = c + dc;
    while (inside(nr, nc) && !grid[nr][nc]) {
      pr = nr;
      pc = nc;
      nr += dr;
      nc += dc;
    }
    return { far: pr >= 0 ? { r: pr, c: pc } : null, next: inside(nr, nc) ? { r: nr, c: nc } : null };
  }

  function order(dir) {
    var rows = [0, 1, 2, 3], cols = [0, 1, 2, 3];
    if (dir === 'down') rows = [3, 2, 1, 0];
    if (dir === 'right') cols = [3, 2, 1, 0];
    return { rows: rows, cols: cols };
  }

  function snapshot() {
    var arr = [];
    tiles.forEach(function (t) {
      arr.push({ v: t.v, r: t.r, c: t.c });
    });
    return { tiles: arr, score: score, won: won, keepGoing: keepGoing };
  }

  function pushUndo(snap) {
    undoStack.push(snap);
    if (undoStack.length > UNDO_MAX) undoStack.shift();
    btnUndo.disabled = false;
  }

  function restore(snap) {
    stopWatch();
    over = false;
    overEl.hidden = true;
    won = snap.won;
    keepGoing = snap.keepGoing;
    score = snap.score;
    clearBoard();
    snap.tiles.forEach(function (t) {
      makeTile(t.v, t.r, t.c, '');
    });
    showScore(0);
    btnUndo.disabled = undoStack.length === 0;
    scheduleCoach();
  }

  function move(dir) {
    if (over || animating) return false;
    var vec = dir === 'up' ? [-1, 0] : dir === 'down' ? [1, 0] : dir === 'left' ? [0, -1] : [0, 1];
    var ord = order(dir);
    var merges = [];
    var moved = false;
    var gained = 0;

    tiles.forEach(function (t) {
      t.locked = false;
    });

    ord.rows.forEach(function (r) {
      ord.cols.forEach(function (c) {
        var id = grid[r][c];
        if (!id) return;
        var t = tiles.get(id);
        var f = farthest(r, c, vec[0], vec[1]);
        if (f.next) {
          var other = tiles.get(grid[f.next.r][f.next.c]);
          if (other && other.v === t.v && !other.locked) {
            grid[r][c] = 0;
            place(t, f.next.r, f.next.c);
            other.locked = true;
            merges.push({ from: t, into: other });
            moved = true;
            return;
          }
        }
        if (f.far) {
          var fr = f.far.r, fc = f.far.c;
          grid[r][c] = 0;
          grid[fr][fc] = id;
          place(t, fr, fc);
          moved = true;
        }
      });
    });

    if (!moved) return false;

    pushUndo(snapshot());
    animating = true;

    setTimeout(function () {
      merges.forEach(function (m) {
        m.from.el.remove();
        tiles.delete(m.from.id);
        var nv = m.into.v * 2;
        setValue(m.into, nv);
        repop(m.into);
        score += nv;
        gained += nv;
      });
      showScore(gained);
      spawn();
      animating = false;
      checkState();
      scheduleCoach();
    }, 118);

    return true;
  }

  function spawn() {
    var free = [];
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (!grid[r][c]) free.push([r, c]);
      }
    }
    if (!free.length) return;
    var pick = free[Math.floor(Math.random() * free.length)];
    makeTile(Math.random() < 0.9 ? 2 : 4, pick[0], pick[1], 'new');
  }

  function canMove() {
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        var id = grid[r][c];
        if (!id) return true;
        var v = tiles.get(id).v;
        if (c + 1 < N && grid[r][c + 1] && tiles.get(grid[r][c + 1]).v === v) return true;
        if (r + 1 < N && grid[r + 1][c] && tiles.get(grid[r + 1][c]).v === v) return true;
      }
    }
    return false;
  }

  function checkState() {
    if (!won) {
      var hit = false;
      tiles.forEach(function (t) {
        if (t.v >= 2048) hit = true;
      });
      if (hit) {
        won = true;
        if (!keepGoing) {
          over = true;
          overTitle.textContent = 'You made 2048 \u2014 nice.';
          overSub.textContent = 'Most runs die before this tile. Keep going for 4096, or start clean.';
          btnKeep.hidden = false;
          overEl.hidden = false;
          stopWatch();
          return;
        }
      }
    }
    if (!canMove()) {
      over = true;
      overTitle.textContent = 'No moves left.';
      overSub.textContent = 'Score ' + score + ' \u00b7 best ' + best + '. The guides below the board explain what to change next run.';
      btnKeep.hidden = true;
      overEl.hidden = false;
      stopWatch();
      btnHint.disabled = true;
    }
  }

  /* ---------------- new game / undo ---------------- */

  function newGame() {
    stopWatch();
    clearBoard();
    score = 0;
    over = false;
    won = false;
    keepGoing = false;
    undoStack = [];
    btnUndo.disabled = true;
    btnHint.disabled = false;
    overEl.hidden = true;
    measure();
    spawn();
    spawn();
    showScore(0);
    scheduleCoach();
  }

  function undo() {
    if (!undoStack.length || animating) return;
    var snap = undoStack.pop();
    restore(snap);
  }

  /* ---------------- coach (expectimax) ---------------- */

  function nums() {
    var g = [];
    for (var r = 0; r < N; r++) {
      var row = [];
      for (var c = 0; c < N; c++) {
        var id = grid[r][c];
        row.push(id ? tiles.get(id).v : 0);
      }
      g.push(row);
    }
    return g;
  }

  function slideArray(g, dr, dc) {
    var res = [];
    for (var r = 0; r < N; r++) res.push(g[r].slice());
    var gained = 0;
    var moved = false;

    for (var i = 0; i < N; i++) {
      var line = [];
      for (var j = 0; j < N; j++) {
        if (dr !== 0) line.push([dr === -1 ? j : N - 1 - j, i]);
        else line.push([i, dc === -1 ? j : N - 1 - j]);
      }
      var vals = [];
      for (var k = 0; k < line.length; k++) {
        var v = res[line[k][0]][line[k][1]];
        if (v) vals.push(v);
      }
      var out = [];
      for (var m = 0; m < vals.length; m++) {
        if (m + 1 < vals.length && vals[m] === vals[m + 1]) {
          var merged = vals[m] * 2;
          out.push(merged);
          gained += merged;
          m++;
        } else {
          out.push(vals[m]);
        }
      }
      for (var n = 0; n < line.length; n++) {
        var nv = out[n] || 0;
        var rr = line[n][0], cc = line[n][1];
        if (res[rr][cc] !== nv) moved = true;
        res[rr][cc] = nv;
      }
    }
    return { g: res, gained: gained, moved: moved };
  }

  function evaluate(g) {
    var empties = 0;
    var smooth = 0;
    var monoRow = 0, monoCol = 0;
    var max = 0, maxR = 0, maxC = 0;
    var logs = [];

    for (var r = 0; r < N; r++) {
      logs.push([]);
      for (var c = 0; c < N; c++) {
        var v = g[r][c];
        if (!v) {
          empties++;
          logs[r].push(0);
        } else {
          var l = Math.log2(v);
          logs[r].push(l);
          if (v > max) {
            max = v;
            maxR = r;
            maxC = c;
          }
        }
      }
    }

    for (var r2 = 0; r2 < N; r2++) {
      for (var c2 = 0; c2 < N; c2++) {
        var cur = logs[r2][c2];
        if (!cur) continue;
        if (c2 + 1 < N && logs[r2][c2 + 1]) smooth -= Math.abs(cur - logs[r2][c2 + 1]);
        if (r2 + 1 < N && logs[r2 + 1][c2]) smooth -= Math.abs(cur - logs[r2 + 1][c2]);
      }
    }

    for (var r3 = 0; r3 < N; r3++) {
      var inc = 0, dec = 0;
      for (var c3 = 1; c3 < N; c3++) {
        var d = logs[r3][c3] - logs[r3][c3 - 1];
        if (d > 0) dec += d;
        else inc -= d;
      }
      monoRow += Math.max(inc, dec);
    }
    for (var c4 = 0; c4 < N; c4++) {
      var inc2 = 0, dec2 = 0;
      for (var r4 = 1; r4 < N; r4++) {
        var d2 = logs[r4][c4] - logs[r4 - 1][c4];
        if (d2 > 0) dec2 += d2;
        else inc2 -= d2;
      }
      monoCol += Math.max(inc2, dec2);
    }

    var corner = (maxR === 0 || maxR === N - 1) && (maxC === 0 || maxC === N - 1);
    var cornerBonus = corner ? Math.log2(Math.max(max, 2)) * 42 : -Math.log2(Math.max(max, 2)) * 30;

    return empties * 260 + smooth * 14 + (monoRow + monoCol) * 44 + cornerBonus;
  }

  function chanceNode(g, depth) {
    var empties = [];
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (!g[r][c]) empties.push([r, c]);
      }
    }
    if (!empties.length) return playerNode(g, depth);
    if (empties.length > 6) {
      for (var i = empties.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = empties[i];
        empties[i] = empties[j];
        empties[j] = tmp;
      }
      empties.length = 6;
    }
    var total = 0;
    for (var k = 0; k < empties.length; k++) {
      var rr = empties[k][0], cc = empties[k][1];
      g[rr][cc] = 2;
      total += 0.9 * playerNode(g, depth);
      g[rr][cc] = 4;
      total += 0.1 * playerNode(g, depth);
      g[rr][cc] = 0;
    }
    return total / empties.length;
  }

  function playerNode(g, depth) {
    if (depth <= 0) return evaluate(g);
    var bestVal = -Infinity;
    for (var i = 0; i < MOVES.length; i++) {
      var res = slideArray(g, MOVES[i][1], MOVES[i][2]);
      if (!res.moved) continue;
      var v = chanceNode(res.g, depth - 1) + res.gained * 3;
      if (v > bestVal) bestVal = v;
    }
    if (bestVal === -Infinity) return -1e7;
    return bestVal;
  }

  function bestMove() {
    var g = nums();
    var bestVal = -Infinity;
    var pick = null;
    for (var i = 0; i < MOVES.length; i++) {
      var res = slideArray(g, MOVES[i][1], MOVES[i][2]);
      if (!res.moved) continue;
      var v = chanceNode(res.g, 2) + res.gained * 3;
      if (v > bestVal) {
        bestVal = v;
        pick = { dir: MOVES[i][0], gained: res.gained };
      }
    }
    return pick;
  }

  function say(html) {
    coachEl.innerHTML = html;
  }

  function scheduleCoach() {
    if (over) return;
    var token = ++coachToken;
    setTimeout(function () {
      if (token !== coachToken || over) return;
      var pick = bestMove();
      if (token !== coachToken || !pick) return;
      var why = pick.gained ? 'merges +' + pick.gained : 'protects your corner';
      say('<span class="arrow">' + ARROW[pick.dir] + '</span><span>Swipe <b>' + pick.dir + '</b> \u2014 ' + why + '</span>');
    }, 60);
  }

  function showHint() {
    var pick = bestMove();
    if (!pick) {
      say('No moves left \u2014 hit New and try the corner method.');
      return;
    }
    var why = pick.gained ? 'that merge is worth +' + pick.gained : 'it protects your corner';
    say('<span class="arrow">' + ARROW[pick.dir] + '</span><span>Go <b>' + pick.dir + '</b> \u2014 ' + why + '</span>');
  }

  function stopWatch(silent) {
    if (watchTimer) {
      clearInterval(watchTimer);
      watchTimer = 0;
      btnWatch.classList.remove('on');
      btnWatch.textContent = 'Watch';
      if (!silent && !over) scheduleCoach();
    }
  }

  function toggleWatch() {
    if (watchTimer) {
      stopWatch();
      return;
    }
    if (over) newGame();
    btnWatch.classList.add('on');
    btnWatch.textContent = 'Stop';
    say('<span class="arrow">\u25b6</span><span>Coach is playing \u2014 watch the corner build up.</span>');
    watchTimer = setInterval(function () {
      if (over) {
        stopWatch();
        return;
      }
      var pick = bestMove();
      if (!pick) {
        stopWatch();
        return;
      }
      move(pick.dir);
    }, 420);
  }

  /* ---------------- input ---------------- */

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    var dir = null;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') dir = 'up';
    else if (k === 'ArrowDown' || k === 's' || k === 'S') dir = 'down';
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') dir = 'left';
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') dir = 'right';
    if (!dir) return;
    e.preventDefault();
    stopWatch(true);
    move(dir);
  }, { passive: false });

  var touchX = 0, touchY = 0, touching = false;

  boardEl.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
    touching = true;
  }, { passive: true });

  boardEl.addEventListener('touchmove', function (e) {
    if (touching) e.preventDefault();
  }, { passive: false });

  boardEl.addEventListener('touchend', function (e) {
    if (!touching) return;
    touching = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    stopWatch(true);
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  }, { passive: true });

  /* 鼠标拖拽（桌面演示也用得上） */
  var mouseX = 0, mouseY = 0, down = false;
  boardEl.addEventListener('mousedown', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    down = true;
  });
  window.addEventListener('mouseup', function (e) {
    if (!down) return;
    down = false;
    var dx = e.clientX - mouseX;
    var dy = e.clientY - mouseY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  });

  btnNew.addEventListener('click', newGame);
  btnAgain.addEventListener('click', newGame);
  btnUndo.addEventListener('click', undo);
  btnHint.addEventListener('click', showHint);
  btnWatch.addEventListener('click', toggleWatch);
  btnKeep.addEventListener('click', function () {
    keepGoing = true;
    over = false;
    overEl.hidden = true;
    scheduleCoach();
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(relayout, 120);
  });

  /* ---------------- boot ---------------- */
  measure();
  bestEl.textContent = best;
  newGame();
})();