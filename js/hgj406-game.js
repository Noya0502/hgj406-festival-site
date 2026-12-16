/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 小游戏页脚本
 *   1. 年画拼图：3×3 / 4×4 两种难度、步数计时、最佳纪录（localStorage）、
 *      键盘方向键操作、打乱后短暂显示原图、通关可再来一局
 *   2. 节日知识挑战：10 道单选题，逐题判定对错并给出解析，最后结算得分
 * 依赖：game.html 内联脚本提供的 window.hgj406_ART_URL（年画 SVG）
 * ============================================================
 */
(function () {
  'use strict';

  /* ============================================================
     一、年画拼图
     ============================================================ */
  const boardEl = document.getElementById('board');
  const previewEl = document.getElementById('preview');
  const movesEl = document.getElementById('moves');
  const timeEl = document.getElementById('time');
  const bestEl = document.getElementById('best');
  const resultEl = document.getElementById('result');
  const levelsEl = document.getElementById('levels');
  if (!boardEl) return;

  const artUrl = window.hgj406_ART_URL || '';
  let currentArt = artUrl;   // 当前拼图图案：默认年画，可切换为节日实拍
  const BEST_KEY = 'hgj406_puzzle_best_v1';
  let size = 3;              // 3 或 4
  let state = [];            // 每个格位放的拼块编号，最后一个编号为空位
  let moves = 0;
  let seconds = 0;
  let timerId = null;
  let started = false;
  let solved = false;

  previewEl.style.backgroundImage = 'url("' + currentArt + '")';

  /** 同步预览层为当前图案 */
  function syncPreview() {
    previewEl.style.backgroundImage = 'url("' + currentArt + '")';
  }

  /** 读最佳纪录 */
  function readBest() {
    try {
      return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {};
    } catch (err) {
      return {};
    }
  }

  /** 写最佳纪录 */
  function writeBest(all) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (err) { /* 隐私模式忽略 */ }
  }

  /** 格式化秒数 */
  function fmtTime(sec) {
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  /** 刷新「最佳」显示 */
  function showBest() {
    const record = readBest()[size];
    bestEl.textContent = record ? record.moves + ' 步 / ' + fmtTime(record.secs) : '--';
  }

  /** 取拼块的背景定位（按当前难度换算百分比） */
  function bgPos(piece) {
    const col = piece % size;
    const row = (piece - col) / size;
    return (col / (size - 1) * 100) + '% ' + (row / (size - 1) * 100) + '%';
  }

  /** 渲染棋盘 */
  function render() {
    const blankId = size * size - 1;
    boardEl.style.setProperty('--n', size);
    boardEl.innerHTML = '';
    state.forEach(function (piece, pos) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'hgj406_tile' + (piece === blankId ? ' hgj406_tile--blank' : '');
      tile.dataset.pos = String(pos);
      if (piece === blankId) {
        tile.setAttribute('aria-label', '空位');
      } else {
        tile.style.backgroundImage = 'url("' + currentArt + '")';
        tile.style.backgroundPosition = bgPos(piece);
        tile.setAttribute('aria-label', '拼块 ' + (piece + 1));
      }
      tile.addEventListener('click', function () { onTileClick(pos); });
      boardEl.appendChild(tile);
    });
  }

  /** 点击拼块：相邻则滑入空位 */
  function onTileClick(pos) {
    if (solved) return;
    const blankId = size * size - 1;
    const blank = state.indexOf(blankId);
    const sameRow = Math.floor(pos / size) === Math.floor(blank / size);
    const sameCol = pos % size === blank % size;
    const adjacent = (sameRow && Math.abs(pos - blank) === 1) || (sameCol && Math.abs(pos - blank) === size);
    if (!adjacent) return;

    state[blank] = state[pos];
    state[pos] = blankId;
    moves++;
    movesEl.textContent = String(moves);

    if (!started) { started = true; startTimer(); }
    render();
    checkWin();
  }

  /** 键盘方向键：把空位某个方向的方块推入空位 */
  function onKeyDown(e) {
    const blankId = size * size - 1;
    const blank = state.indexOf(blankId);
    let target = -1;
    if (e.key === 'ArrowUp' && blank + size < size * size) target = blank + size;
    if (e.key === 'ArrowDown' && blank - size >= 0) target = blank - size;
    if (e.key === 'ArrowLeft' && blank % size < size - 1) target = blank + 1;
    if (e.key === 'ArrowRight' && blank % size > 0) target = blank - 1;
    if (target < 0) return;
    e.preventDefault();
    onTileClick(target);
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      seconds++;
      timeEl.textContent = fmtTime(seconds);
    }, 1000);
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  /** 判定是否通关，并记录最佳成绩 */
  function checkWin() {
    const win = state.every(function (piece, i) { return piece === i; });
    if (!win) return;
    solved = true;
    stopTimer();

    const record = readBest()[size];
    const better = !record || moves < record.moves || (moves === record.moves && seconds < record.secs);
    if (better) {
      const all = readBest();
      all[size] = { moves: moves, secs: seconds };
      writeBest(all);
      showBest();
    }

    resultEl.classList.add('hgj406_is-on');
    resultEl.innerHTML = '<b>恭喜通关！</b>' +
      '<span>' + size + '×' + size + ' · 共 ' + moves + ' 步，用时 ' + fmtTime(seconds) + (better ? ' · 新纪录' : '') + '</span>' +
      '<button type="button" class="hgj406_btn hgj406_btn--ghost" id="againBtn">再来一局</button>';
    document.getElementById('againBtn').addEventListener('click', shuffle);
  }

  /** 打乱：从通关状态随机走合法步，保证一定可解 */
  function shuffle() {
    stopTimer();
    solved = false;
    started = false;
    moves = 0;
    seconds = 0;
    movesEl.textContent = '0';
    timeEl.textContent = '00:00';
    resultEl.classList.remove('hgj406_is-on');
    resultEl.innerHTML = '';

    const total = size * size;
    state = [];
    for (let i = 0; i < total; i++) state.push(i);

    // 4×4 交错更多步，保证够乱
    const steps = size === 3 ? 260 : 640;
    let last = -1;
    for (let i = 0; i < steps; i++) {
      const blank = state.indexOf(total - 1);
      const cand = [];
      if (blank % size > 0 && blank - 1 !== last) cand.push(blank - 1);
      if (blank % size < size - 1 && blank + 1 !== last) cand.push(blank + 1);
      if (blank >= size && blank - size !== last) cand.push(blank - size);
      if (blank < total - size && blank + size !== last) cand.push(blank + size);
      const pool = cand.length ? cand : [blank - 1];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      state[blank] = state[pick];
      state[pick] = total - 1;
      last = blank;
    }
    render();
    showBest();
    flashPreview(1600);
  }

  /** 短暂显示原图，帮玩家记住画面 */
  let previewTimer = null;
  function flashPreview(ms) {
    previewEl.classList.add('hgj406_is-on');
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () { previewEl.classList.remove('hgj406_is-on'); }, ms);
  }

  /* 难度切换 */
  levelsEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.hgj406_level');
    if (!btn) return;
    levelsEl.querySelectorAll('.hgj406_level').forEach(function (b) {
      b.classList.toggle('hgj406_is-active', b === btn);
    });
    size = Number(btn.dataset.size) || 3;
    shuffle();
  });

  /* 查看原图：按住显示 */
  const peekBtn = document.getElementById('peek');
  peekBtn.addEventListener('mousedown', function () { previewEl.classList.add('hgj406_is-on'); });
  peekBtn.addEventListener('mouseup', function () { previewEl.classList.remove('hgj406_is-on'); });
  peekBtn.addEventListener('mouseleave', function () { previewEl.classList.remove('hgj406_is-on'); });
  peekBtn.addEventListener('click', function () { flashPreview(1200); });

  document.getElementById('shuffle').addEventListener('click', shuffle);
  document.addEventListener('keydown', onKeyDown);

  /* 切换拼图图案：年画 / 节日实拍 */
  const picsEl = document.getElementById('pics');
  if (picsEl) {
    picsEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.hgj406_pick');
      if (!btn) return;
      picsEl.querySelectorAll('.hgj406_pick').forEach(function (b) {
        b.classList.toggle('hgj406_is-active', b === btn);
      });
      currentArt = btn.dataset.img === 'art' ? artUrl : btn.dataset.img;
      syncPreview();
      shuffle();
    });
  }

  shuffle();

  /* ============================================================
     二、节日知识挑战（10 道单选题）
     ============================================================ */
  const QUIZ = [
    { q: '下面哪个节日完全按农历日期确定？', opts: ['清明', '春节', '冬至', '立春'], a: 1, tip: '春节为农历正月初一；清明、冬至、立春都按太阳历（节气）推算。' },
    { q: '「腊八粥」最早与哪件事关系最深？', opts: ['庆祝丰收', '佛成道日施粥', '纪念屈原', '驱逐年兽'], a: 1, tip: '相传释迦牟尼于腊月初八食乳糜悟道，寺院自此煮粥供佛施众。' },
    { q: '「插茱萸、饮菊酒、登高」是哪个节日的习俗？', opts: ['端午', '中秋', '重阳', '元宵'], a: 2, tip: '重阳在农历九月初九，登高、插茱萸、饮菊花酒都取避灾延寿之意。' },
    { q: '七夕「乞巧」中，古代女子主要乞求什么？', opts: ['美满姻缘', '一手好手艺', '家财兴旺', '早生贵子'], a: 1, tip: '乞巧是穿七孔针、看蛛网疏密来「验巧」，求的是女红手艺。' },
    { q: '端午悬艾草、佩香囊，最初主要是为了？', opts: ['庆祝丰收', '驱疫避邪', '祈求子嗣', '祭祀祖先'], a: 1, tip: '古人以五月为「恶月」，用艾草、菖蒲、香囊的气味驱疫防病。' },
    { q: '「冬至大如年」的说法从何而来？', opts: ['周代曾以冬至为岁首', '唐宋冬至放假七天', '明清皇帝生日在冬至', '民间冬至才吃年夜饭'], a: 0, tip: '周代以冬至为岁首，汉代「冬至阳气起，君道长，故贺」，官署放假称贺。' },
    { q: '中秋吃月饼，民间相传与哪段历史有关？', opts: ['唐代祭月', '元末以月饼传递起义消息', '宋代市集贸易', '明代宫廷赏赐'], a: 1, tip: '相传元末义军把「八月十五夜起义」的字条藏进月饼相互传递。' },
    { q: '「东风夜放花千树，更吹落、星如雨」写的是哪个节日？', opts: ['元宵', '中秋', '春节', '七夕'], a: 0, tip: '出自辛弃疾《青玉案·元夕》，写的是上元灯节满城灯火。' },
    { q: '「独在异乡为异客，每逢佳节倍思亲」中的「佳节」指？', opts: ['中秋', '寒食', '重阳', '除夕'], a: 2, tip: '王维《九月九日忆山东兄弟》，写重阳登高插茱萸时的思亲之情。' },
    { q: '二十四节气中，既是节气又是传统节日的是？', opts: ['立春', '惊蛰', '清明', '谷雨'], a: 2, tip: '清明既是节气也是节日，兼具祭扫与踏青两重含义。' }
  ];

  const quizStepEl = document.getElementById('quizStep');
  const quizScoreEl = document.getElementById('quizScore');
  const quizTrackEl = document.getElementById('quizTrack');
  const quizQEl = document.getElementById('quizQ');
  const quizOptsEl = document.getElementById('quizOpts');
  const quizTipEl = document.getElementById('quizTip');
  const quizEndEl = document.getElementById('quizEnd');
  const quizEndScoreEl = document.getElementById('quizEndScore');
  const quizEndTextEl = document.getElementById('quizEndText');

  let quizIndex = 0;
  let quizScore = 0;
  let quizLocked = false;

  /** 渲染当前题目 */
  function renderQuestion() {
    const item = QUIZ[quizIndex];
    quizLocked = false;
    quizStepEl.textContent = '第 ' + (quizIndex + 1) + ' / ' + QUIZ.length + ' 题';
    quizScoreEl.textContent = quizScore + ' 分';
    quizTrackEl.style.width = Math.round((quizIndex + 1) / QUIZ.length * 100) + '%';
    quizQEl.textContent = item.q;
    quizTipEl.textContent = '';
    quizTipEl.className = 'hgj406_quiz__tip';
    quizOptsEl.innerHTML = '';

    item.opts.forEach(function (text, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hgj406_quiz__opt';
      btn.textContent = String.fromCharCode(65 + i) + '. ' + text;
      btn.addEventListener('click', function () { answer(i, btn); });
      quizOptsEl.appendChild(btn);
    });
  }

  /** 作答判定 */
  function answer(pick, btn) {
    if (quizLocked) return;
    quizLocked = true;
    const item = QUIZ[quizIndex];
    const correct = pick === item.a;

    quizOptsEl.querySelectorAll('.hgj406_quiz__opt').forEach(function (opt, i) {
      opt.disabled = true;
      if (i === item.a) opt.classList.add('hgj406_is-right');
    });
    if (!correct) btn.classList.add('hgj406_is-wrong');

    if (correct) quizScore += 10;
    quizScoreEl.textContent = quizScore + ' 分';
    quizTipEl.textContent = (correct ? '答对了。' : '答错了，正确答案是 ' + String.fromCharCode(65 + item.a) + '。') + item.tip;
    quizTipEl.className = 'hgj406_quiz__tip hgj406_is-on ' + (correct ? 'hgj406_is-right' : 'hgj406_is-wrong');

    setTimeout(function () {
      quizIndex++;
      if (quizIndex >= QUIZ.length) finishQuiz();
      else renderQuestion();
    }, 1300);
  }

  /** 结算 */
  function finishQuiz() {
    quizTrackEl.style.width = '100%';
    quizQEl.textContent = '答题结束';
    quizOptsEl.innerHTML = '';
    quizTipEl.textContent = '';
    quizStepEl.textContent = '已完成 ' + QUIZ.length + ' 题';
    quizEndScoreEl.textContent = quizScore + ' 分';
    let level = '再看看节日的典故，会有新发现。';
    if (quizScore >= 90) level = '岁时通，答得漂亮！';
    else if (quizScore >= 60) level = '不错，再补几处细节就满分了。';
    quizEndTextEl.textContent = '满分 100 分 · ' + level;
    quizEndEl.classList.add('hgj406_is-on');
  }

  /** 重新开始 */
  function restartQuiz() {
    quizIndex = 0;
    quizScore = 0;
    quizEndEl.classList.remove('hgj406_is-on');
    renderQuestion();
  }

  document.getElementById('quizAgain').addEventListener('click', restartQuiz);
  renderQuestion();
})();
