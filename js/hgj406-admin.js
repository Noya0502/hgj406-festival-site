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

  /* ---------------- 概览 ---------------- */
  let chart = null;
  let chart2 = null;

  async function loadStats() {
    const json = await api('/admin/stat/overview');
    if (!json || json.code !== 0) return;
    const d = json.data;

    document.getElementById('statFestival').textContent = d.festivalTotal;
    document.getElementById('statCategory').textContent = d.categoryTotal;
    document.getElementById('statUser').textContent = d.userTotal;
    document.getElementById('statViews').textContent = d.views;

    const names = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
    const el = document.getElementById('hgj406Chart');
    if (!window.echarts || !el) return;
    if (!chart) chart = echarts.init(el);

    chart.setOption({
      title: { text: '各季节节日数量', left: 20, top: 12, textStyle: { fontSize: 14, fontWeight: 600, color: '#3b342e' } },
      tooltip: { trigger: 'axis' },
      grid: { left: 50, right: 30, top: 66, bottom: 40 },
      xAxis: {
        type: 'category',
        data: d.bySeason.map(function (x) { return names[x.season] || x.label || x.season; }),
        axisLine: { lineStyle: { color: '#cfc5b6' } },
        axisLabel: { color: '#6b5e52' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f0ebe2' } },
        axisLabel: { color: '#6b5e52' }
      },
      series: [{
        type: 'bar',
        barWidth: 46,
        data: d.bySeason.map(function (x) { return x.count; }),
        itemStyle: { color: '#9e2b23', borderRadius: [6, 6, 0, 0] },
        label: { show: true, position: 'top', color: '#9e2b23' }
      }]
    });
    chart.resize();
    renderLast7(d.last7 || []);
  }

  /** 第二个图表：近 7 天新增（节日期 + 用户数） */
  function renderLast7(rows) {
    const el = document.getElementById('hgj406Chart2');
    if (!window.echarts || !el) return;
    if (!chart2) chart2 = echarts.init(el);

    chart2.setOption({
      title: { text: '近 7 天新增', left: 20, top: 12, textStyle: { fontSize: 14, fontWeight: 600, color: '#3b342e' } },
      tooltip: { trigger: 'axis' },
      legend: { right: 24, top: 14, textStyle: { color: '#6b5e52', fontSize: 12 } },
      grid: { left: 50, right: 30, top: 66, bottom: 40 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: rows.map(function (x) { return x.date; }),
        axisLine: { lineStyle: { color: '#cfc5b6' } },
        axisLabel: { color: '#6b5e52' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#f0ebe2' } },
        axisLabel: { color: '#6b5e52' }
      },
      series: [
        {
          name: '新增节日',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          data: rows.map(function (x) { return x.festivals; }),
          lineStyle: { color: '#9e2b23', width: 2 },
          itemStyle: { color: '#9e2b23' },
          areaStyle: { color: 'rgba(158,43,35,.12)' }
        },
        {
          name: '新增用户',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          data: rows.map(function (x) { return x.users; }),
          lineStyle: { color: '#d4af37', width: 2 },
          itemStyle: { color: '#d4af37' }
        }
      ]
    });
    chart2.resize();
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
    if (chart) chart.resize();
    if (chart2) chart2.resize();
  });

  // 校验 token 有效性，顺带显示当前用户
  (async function init() {
    const me = await api('/user/me');
    if (!me) return;
    if (me.code === 0) document.getElementById('whoami').textContent = me.data.username;
    switchPanel('overview');
  })();
})();
