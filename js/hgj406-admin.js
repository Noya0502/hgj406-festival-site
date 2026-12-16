/**
 * ============================================================
 * 姓名：胡国静 | 学号：24003140406 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash
 * ============================================================
 * 后台管理脚本：3 个实体的增删改查、搜索、分页、概览图表
 * 未登录或无 token 时跳转登录页；接口返回 401 时清除登录态并跳转
 * ============================================================
 */

(function () {
  const HGJ406_API = 'http://localhost:3000/api/hgj406';
  const token = localStorage.getItem('hgj406_token');

  // 未登录直接拦截
  if (!token) {
    location.replace('login.html');
    return;
  }

  const TITLES = {
    overview: '数据概览',
    festivals: '节日管理',
    categories: '分类管理',
    users: '用户管理'
  };

  const CONF = {
    festivals: {
      api: '/admin/festivals',
      kw: 'festKw',
      body: 'festBody',
      pager: 'festPager',
      cols: [
        { k: 'id', t: 'ID' },
        { k: 'name', t: '名称' },
        { k: 'group', t: '类别', map: { core: '核心传统', other: '其他传统', minority: '少数民族' } },
        { k: 'seasonLabel', t: '季节' },
        { k: 'lunar', t: '农历' },
        { k: 'summary', t: '简介', short: true },
        { k: 'views', t: '浏览' }
      ],
      fields: [
        { k: 'name', l: '节日名称', type: 'text', req: true },
        { k: 'group', l: '节日类别', type: 'select', opts: [['core', '核心传统'], ['other', '其他传统'], ['minority', '少数民族']], req: true },
        { k: 'season', l: '季节标识', type: 'select', opts: [['spring', 'spring'], ['summer', 'summer'], ['autumn', 'autumn'], ['winter', 'winter']], req: true },
        { k: 'seasonLabel', l: '季节显示名', type: 'text' },
        { k: 'lunar', l: '农历日期', type: 'text' },
        { k: 'duration', l: '时长说明', type: 'text' },
        { k: 'summary', l: '简介', type: 'textarea' },
        { k: 'hero', l: '配图路径（如 images/fest-cny.jpg）', type: 'text' },
        { k: 'tags', l: '标签（多个用逗号分隔）', type: 'text' }
      ]
    },
    categories: {
      api: '/admin/categories',
      kw: 'catKw',
      body: 'catBody',
      pager: 'catPager',
      cols: [
        { k: 'id', t: 'ID' },
        { k: 'key', t: '标识' },
        { k: 'name', t: '名称' },
        { k: 'desc', t: '说明' },
        { k: 'sort', t: '排序' }
      ],
      fields: [
        { k: 'key', l: '分类标识（英文）', type: 'text', req: true },
        { k: 'name', l: '分类名称', type: 'text', req: true },
        { k: 'desc', l: '说明', type: 'text' },
        { k: 'sort', l: '排序值', type: 'number' }
      ]
    },
    users: {
      api: '/admin/users',
      kw: 'userKw',
      body: 'userBody',
      pager: 'userPager',
      cols: [
        { k: 'id', t: 'ID' },
        { k: 'username', t: '用户名' },
        { k: 'email', t: '邮箱' },
        { k: 'createdAt', t: '注册时间' }
      ],
      fields: [
        { k: 'username', l: '用户名（4–16 位字母数字下划线）', type: 'text', req: true },
        { k: 'email', l: '邮箱', type: 'text' },
        { k: 'password', l: '密码（至少 6 位，编辑时留空表示不改）', type: 'password' }
      ]
    }
  };

  const state = {
    panel: 'overview',
    festivals: { page: 1, kw: '' },
    categories: { page: 1, kw: '' },
    users: { page: 1, kw: '' },
    editing: null // { type, row }
  };

  /** 转义 HTML */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /** 统一请求：自动带 token，401 时跳转登录 */
  async function api(path, options) {
    const opt = options || {};
    opt.headers = Object.assign(
      { 'Content-Type': 'application/json' },
      opt.headers || {},
      { Authorization: 'Bearer ' + token }
    );
    const res = await fetch(HGJ406_API + path, opt);
    const json = await res.json();
    if (json.code === 401) {
      localStorage.removeItem('hgj406_token');
      location.replace('login.html');
      return null;
    }
    return json;
  }

  /* ---------------- 面板切换 ---------------- */
  function switchPanel(panel) {
    state.panel = panel;
    document.getElementById('panelTitle').textContent = TITLES[panel];
    document.querySelectorAll('.hgj406_admin__nav[data-panel]').forEach(function (b) {
      b.classList.toggle('hgj406_is-active', b.dataset.panel === panel);
    });
    document.querySelectorAll('.hgj406_admin__panel').forEach(function (p) {
      p.classList.toggle('hgj406_is-on', p.dataset.panel === panel);
    });
    if (panel === 'overview') {
      loadStats();
    } else {
      loadList(panel);
    }
  }

  /* ---------------- 概览：数据大屏 ---------------- */
  let chartDonut = null;
  let chartTrend = null;
  let chartSeasonBar = null;
  let chartRank = null;
  let statCache = null;
  let trendRange = 7;

  const DASH_COLORS = ['#4fd1ff', '#ffd166', '#ff7a90'];
  const SEASON_NAMES = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };

  /** 顶部时间：日期 + 实时时钟 */
  function startClock() {
    const dateEl = document.getElementById('dashDate');
    const clockEl = document.getElementById('dashClock');
    if (!dateEl || !clockEl) return;
    function p(n) { return String(n).padStart(2, '0'); }
    function tick() {
      const now = new Date();
      dateEl.textContent = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
      clockEl.textContent = p(now.getHours()) + ':' + p(now.getMinutes()) + ':' + p(now.getSeconds());
    }
    tick();
    setInterval(tick, 1000);
  }

  /** KPI 列表：数值 + 进度条动画 */
  function renderKpi(d) {
    const box = document.getElementById('dashKpi');
    if (!box) return;
    const items = [
      { name: '节日总数', value: d.festivalTotal },
      { name: '分类总数', value: d.categoryTotal },
      { name: '注册用户', value: d.userTotal },
      { name: '累计浏览', value: d.views }
    ];
    const max = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;

    box.innerHTML = items.map(function (i) {
      return '<li class="hgj406_kpi__item">' +
        '<span class="hgj406_kpi__name">' + i.name + '</span>' +
        '<span class="hgj406_kpi__bar"><i data-w="' + Math.round(i.value / max * 100) + '"></i></span>' +
        '<b class="hgj406_kpi__val">' + i.value + '</b>' +
      '</li>';
    }).join('');

    requestAnimationFrame(function () {
      box.querySelectorAll('.hgj406_kpi__bar i').forEach(function (el) {
        el.style.width = el.dataset.w + '%';
      });
    });
  }

  /** 环形图：节日类别占比 */
  /** 环形图：节日类别占比（左环 + 右占比条，横向铺满面板） */
  function renderDonut(rows, total) {
    const el = document.getElementById('hgj406Chart');
    const legendBox = document.getElementById('dashLegend');
    if (!window.echarts || !el) return;
    if (!chartDonut) chartDonut = echarts.init(el);

    const sum = rows.reduce(function (s, r) { return s + (r.count || 0); }, 0) || 1;

    // 右侧占比图例：色点 + 名称 + 数量 + 百分比 + 进度条
    if (legendBox) {
      legendBox.innerHTML = rows.map(function (r, i) {
        const n = r.count || 0;
        const pct = Math.round(n / sum * 100);
        const color = DASH_COLORS[i % DASH_COLORS.length];
        return '<li class="hgj406_donut__item">' +
          '<span class="hgj406_donut__row">' +
            '<i class="hgj406_donut__dot" style="background:' + color + ';box-shadow:0 0 10px ' + color + '"></i>' +
            '<span class="hgj406_donut__name">' + esc(r.label) + '</span>' +
            '<b class="hgj406_donut__val">' + n + '</b>' +
            '<span class="hgj406_donut__pct">' + pct + '%</span>' +
          '</span>' +
          '<span class="hgj406_donut__track"><em style="width:' + pct + '%;background:' + color + '"></em></span>' +
        '</li>';
      }).join('');
    }

    chartDonut.setOption({
      color: DASH_COLORS,
      tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
      animationDuration: 1100,
      animationEasing: 'cubicOut',
      animationDelay: function (idx) { return idx * 90; },
      graphic: [
        { type: 'text', left: 'center', top: '39%', style: { text: String(total), fill: '#7fe0ff', fontSize: 30, fontFamily: 'Songti SC, SimSun, serif', textAlign: 'center' } },
        { type: 'text', left: 'center', top: '56%', style: { text: '节日总数', fill: '#7fa6c9', fontSize: 11, textAlign: 'center' } }
      ],
      series: [{
        type: 'pie',
        radius: ['58%', '94%'],
        center: ['50%', '50%'],
        padAngle: 2,
        itemStyle: { borderRadius: 10, borderWidth: 0, shadowBlur: 20, shadowColor: 'rgba(79,209,255,.3)' },
        label: { show: false },
        labelLine: { show: false },
        emphasis: { scaleSize: 10, itemStyle: { shadowBlur: 30, shadowColor: 'rgba(79,209,255,.85)' } },
        data: rows.map(function (r) { return { name: r.label, value: r.count }; })
      }]
    });
    chartDonut.resize();
  }

  /** 3D 环塔：中心数字 + 环绕节日标签（可点击跳转前台详情） */
  const STAGE_FESTIVALS = [
    { id: 1, name: '春节' }, { id: 2, name: '元宵' }, { id: 3, name: '清明' }, { id: 4, name: '端午' },
    { id: 5, name: '七夕' }, { id: 6, name: '中秋' }, { id: 7, name: '重阳' }, { id: 8, name: '冬至' }
  ];

  function renderStage(total) {
    const totalEl = document.getElementById('stageTotal');
    const labelBox = document.getElementById('stageLabels');
    if (!totalEl || !labelBox) return;
    totalEl.textContent = total;

    labelBox.innerHTML = STAGE_FESTIVALS.map(function (f, i) {
      const angle = (Math.PI * 2 * i) / STAGE_FESTIVALS.length - Math.PI / 2;
      const x = 50 + Math.cos(angle) * 39;
      const y = 50 + Math.sin(angle) * 31;
      return '<button type="button" class="hgj406_stage__label" data-id="' + f.id + '" ' +
        'style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%">' + f.name + '</button>';
    }).join('');
  }

  /** 3D 场景随鼠标倾斜 + 标签点击跳转 */
  function bindStage() {
    const stage = document.getElementById('dashStage');
    const scene = document.getElementById('stageScene');
    if (!stage || !scene) return;

    stage.addEventListener('mousemove', function (e) {
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      scene.style.transform = 'rotateX(' + (58 - dy * 16).toFixed(1) + 'deg) rotateZ(' + (-16 + dx * 22).toFixed(1) + 'deg)';
    });
    stage.addEventListener('mouseleave', function () {
      scene.style.transform = '';
    });

    stage.addEventListener('click', function (e) {
      const btn = e.target.closest('.hgj406_stage__label');
      if (!btn) return;
      window.open('detail.html?id=' + btn.dataset.id, '_blank');
    });
  }

  /** 柱状图：四季节日数量（带背景柱轨，逐根错峰生长，铺满面板） */
  function renderSeasonBar(rows) {
    const el = document.getElementById('hgj406Chart4');
    if (!window.echarts || !el) return;
    if (!chartSeasonBar) chartSeasonBar = echarts.init(el);

    chartSeasonBar.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      animationDuration: 1100,
      animationEasing: 'elasticOut',
      animationDelay: function (idx) { return idx * 130; },
      grid: { left: 26, right: 14, top: 24, bottom: 18 },
      xAxis: {
        type: 'category',
        data: rows.map(function (r) { return SEASON_NAMES[r.season] || r.season; }),
        axisLine: { lineStyle: { color: 'rgba(90,170,255,.3)' } },
        axisLabel: { color: '#9dbcd8', fontSize: 12 },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(90,170,255,.1)' } },
        axisLabel: { color: '#7fa6c9', fontSize: 10 }
      },
      series: [{
        type: 'bar',
        barWidth: '46%',
        showBackground: true,
        backgroundStyle: { color: 'rgba(64,140,220,.1)', borderRadius: [8, 8, 0, 0] },
        data: rows.map(function (r) { return r.count; }),
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#b3f3ff' },
            { offset: .45, color: '#4fd1ff' },
            { offset: 1, color: 'rgba(31,127,214,.28)' }
          ])
        },
        label: { show: true, position: 'top', color: '#cdefff', fontSize: 13 },
        emphasis: { itemStyle: { shadowBlur: 20, shadowColor: 'rgba(79,209,255,.8)' } }
      }]
    });
    chartSeasonBar.resize();
  }

  /** 横向条形图：节日浏览排行 */
  function renderRank(rows) {
    const el = document.getElementById('hgj406Chart5');
    if (!window.echarts || !el) return;
    if (!chartRank) chartRank = echarts.init(el);

    const data = rows.slice().reverse();
    chartRank.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      animationDelay: function (idx) { return idx * 90; },
      grid: { left: 54, right: 28, top: 8, bottom: 8 },
      xAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(90,170,255,.1)' } },
        axisLabel: { color: '#7fa6c9', fontSize: 10 }
      },
      yAxis: {
        type: 'category',
        data: data.map(function (r) { return r.name; }),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#9dbcd8', fontSize: 12 }
      },
      series: [{
        type: 'bar',
        barWidth: 18,
        showBackground: true,
        backgroundStyle: { color: 'rgba(64,140,220,.1)', borderRadius: [7, 7, 7, 7] },
        data: data.map(function (r) { return r.views; }),
        itemStyle: {
          borderRadius: [7, 7, 7, 7],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: 'rgba(255,209,102,.3)' },
            { offset: .5, color: '#ffd166' },
            { offset: 1, color: '#fff0b8' }
          ])
        },
        label: { show: true, position: 'right', color: '#ffe4a3', fontSize: 12 },
        emphasis: { itemStyle: { shadowBlur: 18, shadowColor: 'rgba(255,209,102,.85)' } }
      }]
    });
    chartRank.resize();
  }

  /**
   * 监听图表容器尺寸变化并同步 ECharts 画布
   * 面板由 flex/grid 撑开，初始化时可能还没定尺寸，这里保证图表始终铺满
   */
  function bindChartResize() {
    const targets = [
      { id: 'hgj406Chart', get: function () { return chartDonut; } },
      { id: 'hgj406Chart2', get: function () { return chartTrend; } },
      { id: 'hgj406Chart4', get: function () { return chartSeasonBar; } },
      { id: 'hgj406Chart5', get: function () { return chartRank; } }
    ];
    targets.forEach(function (t) {
      const box = document.getElementById(t.id);
      if (!box || !window.ResizeObserver) return;
      new ResizeObserver(function () {
        const chart = t.get();
        if (chart) chart.resize();
      }).observe(box);
    });
  }

  /** 布局稳定后统一重算一次尺寸 */
  function resizeCharts() {
    [chartDonut, chartTrend, chartSeasonBar, chartRank].forEach(function (c) {
      if (c) c.resize();
    });
  }

  async function loadStats() {
    const json = await api('/admin/stat/overview');
    if (!json || json.code !== 0) return;
    statCache = json.data;

    renderKpi(statCache);
    renderDonut(statCache.byGroup || [], statCache.festivalTotal);
    renderStage(statCache.festivalTotal);
    renderTrend(statCache.last14 || [], trendRange);
    renderRecent(statCache.recent || []);
    renderSeasonBar(statCache.bySeason || []);
    renderRank(statCache.topFestivals || []);

    // 元素渲染完成后再对齐一次画布尺寸，避免图表比面板小一圈
    requestAnimationFrame(resizeCharts);
    setTimeout(resizeCharts, 120);
  }

  /** 最近新增节日表格 */
  function renderRecent(rows) {
    const box = document.getElementById('dashRecent');
    if (!box) return;
    box.innerHTML = rows.map(function (r) {
      return '<tr data-name="' + esc(r.name) + '">' +
        '<td>' + esc(r.name) + '</td>' +
        '<td>' + esc(r.group) + '</td>' +
        '<td>' + esc(r.lunar || '—') + '</td>' +
        '<td>' + esc(r.createdAt) + '</td>' +
        '<td>' + esc(r.views) + '</td>' +
      '</tr>';
    }).join('');
  }

  /** 折线图：新增趋势（可切 7 / 14 天） */
  function renderTrend(rows, range) {
    const el = document.getElementById('hgj406Chart2');
    if (!window.echarts || !el) return;
    if (!chartTrend) chartTrend = echarts.init(el);

    const data = rows.slice(-range);

    chartTrend.setOption({
      tooltip: { trigger: 'axis' },
      animationDuration: 1200,
      animationEasing: 'cubicOut',
      legend: {
        right: 4,
        top: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#9dbcd8', fontSize: 11 }
      },
      grid: { left: 34, right: 12, top: 32, bottom: 22 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.map(function (x) { return x.date; }),
        axisLine: { lineStyle: { color: 'rgba(90,170,255,.3)' } },
        axisLabel: { color: '#7fa6c9', fontSize: 10 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(90,170,255,.12)' } },
        axisLabel: { color: '#7fa6c9', fontSize: 10 }
      },
      series: [
        {
          name: '新增节日',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: data.map(function (x) { return x.festivals; }),
          lineStyle: { color: '#4fd1ff', width: 2 },
          itemStyle: { color: '#4fd1ff' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(79,209,255,.45)' },
              { offset: 1, color: 'rgba(79,209,255,0)' }
            ])
          }
        },
        {
          name: '新增用户',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: data.map(function (x) { return x.users; }),
          lineStyle: { color: '#ffd166', width: 2 },
          itemStyle: { color: '#ffd166' }
        }
      ]
    });
    chartTrend.resize();
  }

  /* ---------------- 列表 ---------------- */
  async function loadList(type) {
    const conf = CONF[type];
    const st = state[type];
    const kw = document.getElementById(conf.kw).value.trim();
    st.kw = kw;

    const body = document.getElementById(conf.body);
    body.innerHTML = '<tr><td colspan="' + (conf.cols.length + 1) + '" style="text-align:center;color:#8a7f75;padding:26px;">加载中…</td></tr>';

    const json = await api(
      conf.api + '?page=' + st.page + '&size=' + 8 + '&kw=' + encodeURIComponent(kw)
    );
    if (!json || json.code !== 0) {
      body.innerHTML = '<tr><td colspan="' + (conf.cols.length + 1) + '" style="text-align:center;color:#c0392b;padding:26px;">加载失败</td></tr>';
      return;
    }

    const list = json.data.list;
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="' + (conf.cols.length + 1) + '" style="text-align:center;color:#8a7f75;padding:26px;">暂无数据</td></tr>';
    } else {
      body.innerHTML = list.map(function (row) {
        const tds = conf.cols.map(function (c) {
          let v = row[c.k];
          if (Array.isArray(v)) v = v.join('、');
          if (c.map) v = c.map[v] || v;
          if (c.short) v = String(v || '').slice(0, 28);
          return '<td>' + esc(v) + '</td>';
        }).join('');
        return '<tr>' + tds +
          '<td class="hgj406_td-actions">' +
            '<button type="button" class="hgj406_link-btn" data-edit="' + type + '" data-id="' + row.id + '">编辑</button>' +
            '<button type="button" class="hgj406_link-btn hgj406_link-btn--danger" data-del="' + type + '" data-id="' + row.id + '">删除</button>' +
          '</td></tr>';
      }).join('');
    }

    renderPager(type, json.data.total, st.page);
    // 缓存当前页数据，供编辑时回填
    state[type].rows = list;
  }

  function renderPager(type, total, page) {
    const el = document.getElementById(CONF[type].pager);
    const pages = Math.ceil(total / 8);
    if (pages <= 1) {
      el.innerHTML = '';
      return;
    }
    let html = '<span style="font-size:.82rem;color:#8a7f75;margin-right:8px;">共 ' + total + ' 条</span>';
    for (let i = 1; i <= pages; i++) {
      html += i === page
        ? '<span class="hgj406_is-active">' + i + '</span>'
        : '<a href="javascript:void(0)" data-page="' + i + '">' + i + '</a>';
    }
    el.innerHTML = html;
  }

  /* ---------------- 弹窗表单 ---------------- */
  function openModal(type, row) {
    state.editing = { type: type, row: row || null };
    const conf = CONF[type];
    document.getElementById('modalTitle').textContent = (row ? '编辑' : '新增') + TITLES[type].replace('管理', '');

    const html = conf.fields.map(function (f) {
      let v = row ? row[f.k] : '';
      if (Array.isArray(v)) v = v.join(',');
      if (row && f.k === 'password') v = '';

      let control = '';
      if (f.type === 'textarea') {
        control = '<textarea class="hgj406_input" id="f_' + f.k + '" rows="3">' + esc(v) + '</textarea>';
      } else if (f.type === 'select') {
        control = '<select class="hgj406_input" id="f_' + f.k + '">' + f.opts.map(function (o) {
          return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select>';
      } else {
        const disabled = (row && f.k === 'username') ? ' disabled' : '';
        control = '<input class="hgj406_input" type="' + f.type + '" id="f_' + f.k + '" value="' + esc(v) + '"' + disabled + ' />';
      }

      return '<div class="hgj406_field"><label for="f_' + f.k + '">' + f.l + (f.req ? ' *' : '') + '</label>' + control + '</div>';
    }).join('');

    document.getElementById('modalFields').innerHTML = html;
    document.getElementById('modal').classList.add('hgj406_is-on');
  }

  function closeModal() {
    document.getElementById('modal').classList.remove('hgj406_is-on');
    state.editing = null;
  }

  async function submitModal(e) {
    e.preventDefault();
    if (!state.editing) return;
    const { type, row } = state.editing;
    const conf = CONF[type];

    const payload = {};
    conf.fields.forEach(function (f) {
      const el = document.getElementById('f_' + f.k);
      if (!el) return;
      let v = el.value.trim();
      if (f.k === 'tags') v = v ? v.split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
      payload[f.k] = v;
    });

    const json = row
      ? await api(conf.api + '/' + row.id, { method: 'PUT', body: JSON.stringify(payload) })
      : await api(conf.api, { method: 'POST', body: JSON.stringify(payload) });

    if (!json) return;
    if (json.code !== 0) {
      alert(json.msg || '保存失败');
      return;
    }
    closeModal();
    loadList(type);
    if (type === 'festivals' || type === 'categories') loadStats();
  }

  /* ---------------- 删除 ---------------- */
  async function removeRow(type, id) {
    if (!confirm('确定删除这条数据吗？删除后不可恢复。')) return;
    const json = await api(CONF[type].api + '/' + id, { method: 'DELETE' });
    if (!json) return;
    if (json.code !== 0) {
      alert(json.msg || '删除失败');
      return;
    }
    loadList(type);
    loadStats();
  }

  /* ---------------- 事件绑定 ---------------- */
  const who = localStorage.getItem('hgj406_user');
  if (who) {
    try { document.getElementById('whoami').textContent = JSON.parse(who).username; } catch (e) {}
  }

  document.querySelectorAll('.hgj406_admin__nav[data-panel]').forEach(function (btn) {
    btn.addEventListener('click', function () { switchPanel(btn.dataset.panel); });
  });

  document.querySelectorAll('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(btn.dataset.add, null); });
  });

  document.querySelectorAll('[data-search]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const type = btn.dataset.search;
      state[type].page = 1;
      loadList(type);
    });
  });

  // 回车即搜索
  Object.keys(CONF).forEach(function (type) {
    document.getElementById(CONF[type].kw).addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        state[type].page = 1;
        loadList(type);
      }
    });
    document.getElementById(CONF[type].body).addEventListener('click', function (e) {
      const editBtn = e.target.closest('[data-edit]');
      const delBtn = e.target.closest('[data-del]');
      if (editBtn) {
        const row = (state[type].rows || []).find(function (r) { return String(r.id) === editBtn.dataset.id; });
        openModal(type, row);
      }
      if (delBtn) removeRow(type, delBtn.dataset.id);
    });
    document.getElementById(CONF[type].pager).addEventListener('click', function (e) {
      const a = e.target.closest('a[data-page]');
      if (!a) return;
      state[type].page = Number(a.dataset.page);
      loadList(type);
    });
  });

  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalForm').addEventListener('submit', submitModal);
  document.getElementById('modal').addEventListener('click', function (e) {
    if (e.target.id === 'modal') closeModal();
  });

  document.getElementById('logoutBtn').addEventListener('click', function () {
    localStorage.removeItem('hgj406_token');
    localStorage.removeItem('hgj406_user');
    location.href = 'login.html';
  });

  window.addEventListener('resize', function () {
    if (chartDonut) chartDonut.resize();
    if (chartTrend) chartTrend.resize();
    if (chartSeasonBar) chartSeasonBar.resize();
    if (chartRank) chartRank.resize();
  });

  // 时间范围切换（7 天 / 14 天）
  document.querySelectorAll('.hgj406_seg__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.hgj406_seg__btn').forEach(function (b) {
        b.classList.remove('hgj406_is-on');
      });
      btn.classList.add('hgj406_is-on');
      trendRange = Number(btn.dataset.range) || 7;
      if (statCache) renderTrend(statCache.last14 || [], trendRange);
    });
  });

  // 最近新增表格：点击行跳转到节日管理并按名称搜索
  const recentBox = document.getElementById('dashRecent');
  if (recentBox) {
    recentBox.addEventListener('click', function (e) {
      const tr = e.target.closest('tr[data-name]');
      if (!tr) return;
      switchPanel('festivals');
      document.getElementById('festKw').value = tr.dataset.name;
      state.festivals.page = 1;
      loadList('festivals');
    });
  }

  startClock();
  bindStage();
  bindChartResize();

  // 校验 token 有效性，顺带显示当前用户
  (async function init() {
    const me = await api('/user/me');
    if (!me) return;
    if (me.code === 0) document.getElementById('whoami').textContent = me.data.username;
    switchPanel('overview');
  })();
})();
