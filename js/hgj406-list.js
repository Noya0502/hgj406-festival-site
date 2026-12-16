/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 列表页脚本：季节筛选 + 分页 + 数据驱动渲染
 * ============================================================
 */

(function () {
  const listEl = document.getElementById('festList');
  const pagerEl = document.getElementById('pager');
  const filterEl = document.getElementById('filterBar');
  const groupEl = document.getElementById('groupBar');

  const state = { season: 'all', group: 'all', page: 1, size: 8 };

  /** 由 URL 参数读取初始季节，如 list.html?season=autumn */
  function hgj406_initSeason() {
    const season = new URLSearchParams(location.search).get('season');
    if (!season) return;
    state.season = season;
    filterEl.querySelectorAll('.hgj406_chip').forEach(function (btn) {
      btn.classList.toggle('hgj406_is-active', btn.dataset.season === season);
    });
  }

  /** 渲染单张卡片 */
  function hgj406_cardHtml(item) {
    const pic = item.hero
      ? '<img class="hgj406_card__pic" src="' + hgj406_escape(item.hero) + '" alt="' + hgj406_escape(item.name) + '" data-name="' + hgj406_escape(item.name) + '" onerror="hgj406_imgFallback(this)" />'
      : '<div class="hgj406_card__pic--alt">' + hgj406_escape(item.name.charAt(0)) + '</div>';
    return (
      '<a href="detail.html?id=' + item.id + '" class="hgj406_card hgj406_reveal" data-season="' + hgj406_escape(item.season) + '">' +
        pic +
        '<div class="hgj406_card__body">' +
          '<h3>' + hgj406_escape(item.name) + '</h3>' +
          '<p>' + hgj406_escape(item.summary) + '</p>' +
          '<div class="hgj406_card__meta">' +
            '<span><i class="hgj406_icon hgj406_icon--calendar"></i>' + hgj406_escape(item.lunar) + '</span>' +
            '<span>' + hgj406_escape(item.seasonLabel) + '</span>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  /** 渲染分页 */
  function hgj406_renderPager(total) {
    const pages = Math.ceil(total / state.size);
    if (pages <= 1) {
      pagerEl.innerHTML = '';
      return;
    }
    let html = '';
    for (let i = 1; i <= pages; i++) {
      html += i === state.page
        ? '<span class="hgj406_is-active">' + i + '</span>'
        : '<a href="javascript:void(0)" data-page="' + i + '">' + i + '</a>';
    }
    if (state.page < pages) {
      html += '<a href="javascript:void(0)" data-page="' + (state.page + 1) + '">下一页</a>';
    }
    pagerEl.innerHTML = html;
  }

  /** 加载并渲染 */
  async function hgj406_load() {
    listEl.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#8a7f75;padding:40px 0;">正在加载…</p>';
    const data = await hgj406_getFestivals(state);
    if (!data || !data.list.length) {
      listEl.innerHTML = '<div class="hgj406_empty" style="grid-column:1/-1;"><i class="hgj406_icon hgj406_icon--search"></i>该分类下暂无节日</div>';
      pagerEl.innerHTML = '';
      return;
    }
    listEl.innerHTML = data.list.map(hgj406_cardHtml).join('');
    hgj406_renderPager(data.total);
    if (window.hgj406_reveal) window.hgj406_reveal();
  }

  // 事件：季节筛选
  filterEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.hgj406_chip');
    if (!btn) return;
    filterEl.querySelectorAll('.hgj406_chip').forEach(function (b) {
      b.classList.remove('hgj406_is-active');
    });
    btn.classList.add('hgj406_is-active');
    state.season = btn.dataset.season;
    state.page = 1;
    hgj406_load();
  });

  // 事件：类别筛选（核心传统 / 其他传统 / 少数民族）
  if (groupEl) {
    groupEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.hgj406_chip');
      if (!btn) return;
      groupEl.querySelectorAll('.hgj406_chip').forEach(function (b) {
        b.classList.remove('hgj406_is-active');
      });
      btn.classList.add('hgj406_is-active');
      state.group = btn.dataset.group;
      state.page = 1;
      hgj406_load();
    });
  }

  // 事件：分页点击
  pagerEl.addEventListener('click', function (e) {
    const a = e.target.closest('a[data-page]');
    if (!a) return;
    state.page = Number(a.dataset.page);
    hgj406_load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  hgj406_initSeason();
  hgj406_load();
})();
