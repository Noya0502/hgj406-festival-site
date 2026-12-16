/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 检索页脚本：一次取全量节日数据，前端完成关键词匹配、高亮、类别/季节筛选与排序
 * 附带实时联想、最近搜索（localStorage）、空状态推荐
 * ============================================================
 */

(function () {
  const kwEl = document.getElementById('kw');
  const formEl = document.getElementById('searchForm');
  const clearEl = document.getElementById('kwClear');
  const suggestEl = document.getElementById('suggest');
  const listEl = document.getElementById('resultList');
  const numEl = document.getElementById('resultNum');
  const emptyEl = document.getElementById('emptyBox');
  const emptyTitleEl = document.getElementById('emptyTitle');
  const emptyTagsEl = document.getElementById('emptyTags');
  const recentBoxEl = document.getElementById('recentBox');
  const recentListEl = document.getElementById('recentList');
  const recentClearEl = document.getElementById('recentClear');
  const groupFilterEl = document.getElementById('groupFilter');
  const seasonFilterEl = document.getElementById('seasonFilter');
  const sortSelEl = document.getElementById('sortSel');

  const RECENT_KEY = 'hgj406_recent_kw';
  const GROUP_LABEL = { core: '核心传统', other: '其他传统', minority: '少数民族' };
  const SEASON_ORDER = { spring: 0, summer: 1, autumn: 2, winter: 3 };
  const HOT_KW = ['春节', '月饼', '龙舟', '登高', '汤圆', '踏青'];

  const state = { kw: '', group: 'all', season: 'all', sort: 'relevance' };
  let allFestivals = [];
  let suggestIndex = -1;
  let suggestItems = [];

  const urlKw = new URLSearchParams(location.search).get('kw') || '';
  state.kw = urlKw.trim();
  kwEl.value = state.kw;
  toggleClear();

  /** 清空按钮的显隐 */
  function toggleClear() {
    clearEl.hidden = !kwEl.value;
  }

  /** 正则转义，避免关键词里的特殊字符破坏匹配 */
  function hgj406_escapeReg(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** 渲染文本并对关键词加高亮，返回可插入的 HTML */
  function hgj406_mark(text, kw) {
    const safe = hgj406_escape(String(text == null ? '' : text));
    if (!kw) return safe;
    const re = new RegExp(hgj406_escapeReg(hgj406_escape(kw)), 'gi');
    return safe.replace(re, function (m) {
      return '<mark class="hgj406_mark">' + m + '</mark>';
    });
  }

  /** 在典故与诗词里找命中的条目，命中则返回简短说明 */
  function hgj406_cultureHit(id, kw) {
    const c = window.HGJ406_CULTURE && window.HGJ406_CULTURE[id];
    if (!c || !kw) return '';
    const k = kw.toLowerCase();
    for (let i = 0; i < c.allusions.length; i++) {
      const a = c.allusions[i];
      if ((a.title + a.text).toLowerCase().indexOf(k) > -1) return '典故 · ' + a.title;
    }
    for (let i = 0; i < c.poems.length; i++) {
      const p = c.poems[i];
      if ((p.title + p.author + p.lines.join('')).toLowerCase().indexOf(k) > -1) return '诗词 · ' + p.title;
    }
    return '';
  }

  /** 相关度打分：名称命中权重最高，其次是标签、简介、农历，最后是典故与诗词 */
  function hgj406_score(item, kw) {
    if (!kw) return 1;
    const k = kw.toLowerCase();
    const name = String(item.name || '').toLowerCase();
    let s = 0;
    if (name === k) s += 120;
    else if (name.indexOf(k) > -1) s += 60;
    if ((item.tags || []).join(' ').toLowerCase().indexOf(k) > -1) s += 30;
    if (String(item.summary || '').toLowerCase().indexOf(k) > -1) s += 22;
    if (String(item.lunar || '').toLowerCase().indexOf(k) > -1) s += 14;
    if (hgj406_cultureHit(item.id, kw)) s += 16;
    return s;
  }

  /** 单条结果卡片 */
  function hgj406_cardHtml(item, kw, hit) {
    const pic = item.hero
      ? '<img class="hgj406_card__pic" src="' + hgj406_escape(item.hero) + '" alt="' + hgj406_escape(item.name) + '" onerror="hgj406_imgFallback(this)" />'
      : '<div class="hgj406_card__pic--alt">' + hgj406_escape(String(item.name).charAt(0)) + '</div>';
    const tags = (item.tags || []).slice(0, 3).map(function (t) {
      return '<span class="hgj406_card__tag">' + hgj406_escape(t) + '</span>';
    }).join('');
    return (
      '<a href="detail.html?id=' + item.id + '" class="hgj406_card hgj406_card--search hgj406_reveal">' +
        pic +
        '<span class="hgj406_card__badge">' + hgj406_escape(GROUP_LABEL[item.group] || '核心传统') + '</span>' +
        '<div class="hgj406_card__body">' +
          '<h3>' + hgj406_mark(item.name, kw) + '</h3>' +
          '<p>' + hgj406_mark(item.summary, kw) + '</p>' +
          (hit ? '<div class="hgj406_card__hit"><i class="hgj406_icon hgj406_icon--book"></i>' + hgj406_escape(hit) + '</div>' : '') +
          (tags ? '<div class="hgj406_card__tags">' + tags + '</div>' : '') +
          '<div class="hgj406_card__meta">' +
            '<span><i class="hgj406_icon hgj406_icon--calendar"></i>' + hgj406_escape(item.lunar) + '</span>' +
            '<span><i class="hgj406_icon hgj406_icon--tag"></i>' + hgj406_escape(item.seasonLabel) + '</span>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  /** 过滤 + 排序 + 渲染，并更新统计条 */
  function hgj406_apply() {
    const t0 = performance.now();
    const kw = state.kw.trim();
    let list = allFestivals.slice();

    if (kw) list = list.filter(function (f) { return hgj406_score(f, kw) > 0; });
    if (state.group !== 'all') list = list.filter(function (f) { return (f.group || 'core') === state.group; });
    if (state.season !== 'all') list = list.filter(function (f) { return f.season === state.season; });

    if (state.sort === 'name') {
      list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'zh'); });
    } else if (state.sort === 'season') {
      list.sort(function (a, b) {
        return (SEASON_ORDER[a.season] || 0) - (SEASON_ORDER[b.season] || 0) || a.id - b.id;
      });
    } else if (kw) {
      list.sort(function (a, b) { return hgj406_score(b, kw) - hgj406_score(a, kw) || a.id - b.id; });
    } else {
      list.sort(function (a, b) { return a.id - b.id; });
    }

    const cost = Math.max(1, Math.round(performance.now() - t0));

    if (!list.length) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      emptyTitleEl.textContent = kw ? '没有找到与「' + kw + '」相关的节日' : '当前筛选下没有节日';
      emptyTagsEl.innerHTML = HOT_KW.map(function (k) {
        return '<button type="button" class="hgj406_tag" data-kw="' + k + '">' + k + '</button>';
      }).join('');
      numEl.innerHTML = '共 <b>0</b> 条结果 · 用时 ' + cost + ' ms';
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = list.map(function (f) {
      return hgj406_cardHtml(f, kw, hgj406_cultureHit(f.id, kw));
    }).join('');

    const head = kw
      ? '与「<b>' + hgj406_escape(kw) + '</b>」相关 <b>' + list.length + '</b> 条'
      : '本站共收录 <b>' + list.length + '</b> 个节日';
    const filterNote = (state.group === 'all' ? '' : ' · ' + GROUP_LABEL[state.group]) +
      (state.season === 'all' ? '' : ' · ' + ({ spring: '春', summer: '夏', autumn: '秋', winter: '冬' }[state.season]));
    numEl.innerHTML = head + filterNote + ' <span class="hgj406_sstat__cost">用时 ' + cost + ' ms</span>';

    if (window.hgj406_reveal) window.hgj406_reveal();
  }

  /* ---------------- 实时联想 ---------------- */
  function hgj406_hideSuggest() {
    suggestEl.classList.remove('hgj406_is-open');
    suggestEl.innerHTML = '';
    suggestIndex = -1;
    suggestItems = [];
  }

  function hgj406_renderSuggest(kw) {
    if (!kw) return hgj406_hideSuggest();
    const k = kw.toLowerCase();
    suggestItems = allFestivals.filter(function (f) {
      return String(f.name).toLowerCase().indexOf(k) > -1 ||
        (f.tags || []).join(' ').toLowerCase().indexOf(k) > -1 ||
        String(f.summary).toLowerCase().indexOf(k) > -1;
    }).slice(0, 6);

    if (!suggestItems.length) return hgj406_hideSuggest();

    suggestEl.innerHTML = suggestItems.map(function (f, i) {
      return '<li role="option" class="hgj406_suggest__item" data-kw="' + hgj406_escape(f.name) + '" data-i="' + i + '">' +
        '<i class="hgj406_icon hgj406_icon--search"></i>' +
        '<span>' + hgj406_mark(f.name, kw) + '</span>' +
        '<em>' + hgj406_escape(f.lunar) + ' · ' + hgj406_escape(f.seasonLabel) + '</em>' +
      '</li>';
    }).join('');
    suggestEl.classList.add('hgj406_is-open');
    suggestIndex = -1;
  }

  function hgj406_moveSuggest(step) {
    const items = suggestEl.querySelectorAll('.hgj406_suggest__item');
    if (!items.length) return;
    suggestIndex = (suggestIndex + step + items.length) % items.length;
    items.forEach(function (el, i) {
      el.classList.toggle('hgj406_is-active', i === suggestIndex);
    });
  }

  /** 提交一次检索：写入地址栏、记入最近搜索、重新渲染；keepSuggest 为真时保留联想下拉 */
  function hgj406_runSearch(kw, record, keepSuggest) {
    state.kw = String(kw || '').trim();
    kwEl.value = state.kw;
    toggleClear();
    if (!keepSuggest) hgj406_hideSuggest();
    if (record !== false && state.kw) hgj406_pushRecent(state.kw);
    const url = state.kw ? 'search.html?kw=' + encodeURIComponent(state.kw) : 'search.html';
    history.replaceState(null, '', url);
    hgj406_apply();
  }

  /* ---------------- 最近搜索 ---------------- */
  function hgj406_getRecent() {
    try {
      const arr = JSON.parse(localStorage.getItem(RECENT_KEY));
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function hgj406_renderRecent() {
    const arr = hgj406_getRecent();
    if (!arr.length) {
      recentBoxEl.hidden = true;
      return;
    }
    recentBoxEl.hidden = false;
    recentListEl.innerHTML = arr.map(function (k) {
      return '<button type="button" class="hgj406_tag hgj406_tag--recent" data-kw="' + hgj406_escape(k) + '">' + hgj406_escape(k) + '</button>';
    }).join('');
  }

  function hgj406_pushRecent(kw) {
    const arr = hgj406_getRecent().filter(function (k) { return k !== kw; });
    arr.unshift(kw);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(arr.slice(0, 6))); } catch (e) {}
    hgj406_renderRecent();
  }

  /* ---------------- 事件绑定 ---------------- */
  let inputTimer = null;
  kwEl.addEventListener('input', function () {
    toggleClear();
    hgj406_renderSuggest(kwEl.value.trim());
    clearTimeout(inputTimer);
    inputTimer = setTimeout(function () {
      hgj406_runSearch(kwEl.value, false, true);
    }, 240);
  });

  kwEl.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); hgj406_moveSuggest(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); hgj406_moveSuggest(-1); }
    else if (e.key === 'Enter') {
      if (suggestIndex > -1 && suggestItems[suggestIndex]) {
        e.preventDefault();
        hgj406_runSearch(suggestItems[suggestIndex].name);
      }
    } else if (e.key === 'Escape') {
      hgj406_hideSuggest();
    }
  });

  suggestEl.addEventListener('mousedown', function (e) {
    const li = e.target.closest('.hgj406_suggest__item');
    if (!li) return;
    e.preventDefault();
    hgj406_runSearch(li.dataset.kw);
  });

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    hgj406_runSearch(kwEl.value);
  });

  clearEl.addEventListener('click', function () {
    kwEl.value = '';
    toggleClear();
    hgj406_runSearch('', false);
    kwEl.focus();
  });

  document.addEventListener('click', function (e) {
    if (!formEl.contains(e.target)) hgj406_hideSuggest();
  });

  /** 热门词与空状态推荐共用 */
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-kw]');
    if (!btn || btn.classList.contains('hgj406_suggest__item')) return;
    hgj406_runSearch(btn.dataset.kw);
    window.scrollTo({ top: document.querySelector('.hgj406_sbody').offsetTop - 90, behavior: 'smooth' });
  });

  recentClearEl.addEventListener('click', function () {
    try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
    hgj406_renderRecent();
  });

  groupFilterEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.hgj406_filter');
    if (!btn) return;
    groupFilterEl.querySelectorAll('.hgj406_filter').forEach(function (b) {
      b.classList.toggle('hgj406_is-active', b === btn);
    });
    state.group = btn.dataset.group;
    hgj406_apply();
  });

  seasonFilterEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.hgj406_filter');
    if (!btn) return;
    seasonFilterEl.querySelectorAll('.hgj406_filter').forEach(function (b) {
      b.classList.toggle('hgj406_is-active', b === btn);
    });
    state.season = btn.dataset.season;
    hgj406_apply();
  });

  sortSelEl.addEventListener('change', function () {
    state.sort = sortSelEl.value;
    hgj406_apply();
  });

  /* ---------------- 启动 ---------------- */
  (async function () {
    hgj406_renderRecent();
    const data = await hgj406_getFestivals({ size: 50 });
    allFestivals = (data && data.list) || [];
    hgj406_apply();
    if (state.kw) hgj406_pushRecent(state.kw);
  })();
})();
